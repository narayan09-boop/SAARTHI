import os
import time
import chromadb
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.text_splitter import CharacterTextSplitter
from langchain.schema import Document
from sqlalchemy.orm import Session
from models import UserSettings
import fitz  # PyMuPDF
import docx
from pptx import Presentation
import csv
import io

# Initialize ChromaDB client (connect to the docker service)
CHROMA_HOST = os.getenv("CHROMA_HOST", "localhost")
CHROMA_PORT = os.getenv("CHROMA_PORT", "8000")

try:
    chroma_client = chromadb.HttpClient(host=CHROMA_HOST, port=CHROMA_PORT)
except Exception as e:
    print(f"Warning: Could not connect to ChromaDB at {CHROMA_HOST}:{CHROMA_PORT}. Running in memory.")
    chroma_client = chromadb.Client()

COLLECTION_NAME = "enterprise_knowledge"

def get_collection():
    return chroma_client.get_or_create_collection(name=COLLECTION_NAME)

def get_embeddings_model():
    return GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-2")

def process_and_ingest_document(file_path: str, user_id: str, db: Session, doc_category: str = "general"):
    """Extracts text from various file formats, chunks it, and saves to ChromaDB."""
    settings = db.query(UserSettings).filter(UserSettings.user_id == user_id).first()
    chunk_size = settings.chunk_size if settings else 512
    chunk_overlap = settings.chunk_overlap if settings else 50
    strategy = settings.chunking_strategy if settings else "recursive"

    ext = file_path.lower().split('.')[-1]
    text = ""
    page_count = 1

    if ext == "pdf":
        doc = fitz.open(file_path)
        page_count = len(doc)
        for page_num in range(page_count):
            page = doc.load_page(page_num)
            text += page.get_text() + "\n"
    elif ext == "docx":
        doc = docx.Document(file_path)
        for para in doc.paragraphs:
            text += para.text + "\n"
    elif ext == "pptx":
        prs = Presentation(file_path)
        page_count = len(prs.slides)
        for slide in prs.slides:
            for shape in slide.shapes:
                if hasattr(shape, "text"):
                    text += shape.text + "\n"
    elif ext in ["txt", "csv", "xml"]:
        with open(file_path, "r", encoding="utf-8", errors="ignore") as file:
            text = file.read()
    elif ext in ["doc", "ppt"]:
        raise ValueError(f"Legacy {ext.upper()} formats are not supported. Please convert to .docx or .pptx first.")
    else:
        # Fallback: try reading as text
        try:
            with open(file_path, "r", encoding="utf-8", errors="ignore") as file:
                text = file.read()
        except:
            raise ValueError(f"Unsupported file format: {ext}")
    
    if strategy == "fixed":
        text_splitter = CharacterTextSplitter(chunk_size=chunk_size, chunk_overlap=chunk_overlap, separator="\n")
    else:
        text_splitter = RecursiveCharacterTextSplitter(chunk_size=chunk_size, chunk_overlap=chunk_overlap)
        
    chunks = text_splitter.split_text(text)
    
    uploaded_at = time.time()
    
    docs = [
        Document(
            page_content=chunk, 
            metadata={
                "user_id": user_id, 
                "category": doc_category, 
                "source": os.path.basename(file_path),
                "page_count": page_count,
                "uploaded_at": uploaded_at
            }
        ) 
        for chunk in chunks
    ]
    
    embeddings = get_embeddings_model()
    collection = get_collection()
    
    # Generate IDs
    ids = [f"{user_id}_{os.path.basename(file_path)}_{i}" for i in range(len(chunks))]
    
    # Embed and store with rate limit handling
    embedded_docs = []
    texts = [d.page_content for d in docs]
    
    batch_size = 50
    for i in range(0, len(texts), batch_size):
        batch = texts[i:i+batch_size]
        try:
            batch_embeds = embeddings.embed_documents(batch)
            embedded_docs.extend(batch_embeds)
            time.sleep(0.5)
        except Exception as e:
            if "429" in str(e) or "Quota exceeded" in str(e):
                print(f"Rate limit hit during ingestion. Sleeping for 22 seconds...")
                time.sleep(22)
                # Retry once after sleeping
                batch_embeds = embeddings.embed_documents(batch)
                embedded_docs.extend(batch_embeds)
            else:
                raise e
    
    collection.add(
        ids=ids,
        embeddings=embedded_docs,
        documents=[d.page_content for d in docs],
        metadatas=[d.metadata for d in docs]
    )
    
    return len(chunks)

def get_user_documents_and_stats(user_id: str):
    """Fetches document stats for a specific user from ChromaDB."""
    collection = get_collection()
    results = collection.get(
        where={"user_id": user_id},
        include=["metadatas"]
    )
    
    metadatas = results.get("metadatas", [])
    if not metadatas:
        return {
            "total_documents": 0,
            "total_chunks": 0,
            "documents": []
        }
        
    doc_map = {}
    for meta in metadatas:
        source = meta.get("source", "unknown")
        if source not in doc_map:
            doc_map[source] = {
                "name": source,
                "type": source.split('.')[-1].upper() if '.' in source else "PDF",
                "pages": meta.get("page_count", 0),
                "chunks": 0,
                "uploaded_at": meta.get("uploaded_at", 0)
            }
        doc_map[source]["chunks"] += 1
        
    docs_list = list(doc_map.values())
    # Sort by uploaded_at descending
    docs_list.sort(key=lambda x: x["uploaded_at"], reverse=True)
    
    return {
        "total_documents": len(docs_list),
        "total_chunks": len(metadatas),
        "documents": docs_list
    }

def retrieve_context(query: str, user_id: str, settings: UserSettings = None, top_k: int = 5):
    """Retrieves chunks from ChromaDB ensuring strict multi-tenant isolation."""
    collection = get_collection()
    embeddings = get_embeddings_model()
    
    k = settings.max_retrieved_context if settings and settings.max_retrieved_context else top_k
    
    query_embedding = embeddings.embed_query(query)
    
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=k,
        where={"user_id": user_id}
    )
    
    context = []
    if results['documents'] and len(results['documents'][0]) > 0:
        for i, doc in enumerate(results['documents'][0]):
            meta = results['metadatas'][0][i]
            context.append(f"[Source: {meta.get('source', 'unknown')}] {doc}")
            
    return context

def delete_document(filename: str, user_id: str):
    collection = get_collection()
    collection.delete(where={"$and": [{"user_id": user_id}, {"source": filename}]})
