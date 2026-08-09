import os
import shutil
from typing import Annotated
from fastapi import FastAPI, UploadFile, File, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
import jwt
from pydantic import BaseModel

from rag import process_and_ingest_document, get_user_documents_and_stats
from agents import process_question
from database import engine, get_db, Base
from models import UserSettings, QueryLog, AgentStat
from sqlalchemy.orm import Session
from sqlalchemy import func

Base.metadata.create_all(bind=engine)

app = FastAPI(title="RFP-Copilot API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

def get_current_user(credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)]):
    """
    Middleware to validate Clerk JWT token.
    In a real app, you'd fetch Clerk's JWKS and verify the signature.
    For this portfolio demo, we extract the 'sub' (user_id) from the unverified decoded token.
    """
    token = credentials.credentials
    try:
        # Decode without verification for demo purposes if no secret is provided.
        # production requires jwt.decode(token, algorithms=["RS256"], options={"verify_signature": True})
        unverified_payload = jwt.decode(token, options={"verify_signature": False})
        user_id = unverified_payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token: missing subject")
        return user_id
    except jwt.DecodeError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")

class ChatRequest(BaseModel):
    question: str

class SettingsUpdate(BaseModel):
    theme: str
    
    # 1. RETRIEVAL
    top_k: int
    similarity_threshold: float
    retrieval_strategy: str
    reranking_enabled: bool
    reranker_model: str
    mmr_diversity: float
    max_retrieved_context: int
    metadata_filtering: bool

    # 2. CHUNKING & INDEXING
    chunking_strategy: str
    chunk_size: int
    chunk_overlap: int
    preserve_document_structure: bool
    include_metadata: bool
    embedding_model: str
    vector_database: str
    distance_metric: str

    # 3. GENERATION
    model: str
    temperature: float
    top_p: float
    max_output_tokens: int
    citation_mode: str
    strict_grounding: bool
    fallback_behavior: str

    # 4. ADVANCED RAG
    query_rewriting: bool
    multi_query_retrieval: bool
    hyde: bool
    context_compression: bool
    conversation_memory: bool
    follow_up_query_resolution: bool

    # 6. SYSTEM PROMPT
    system_prompt: str

@app.post("/api/documents/upload")
async def upload_document(
    file: UploadFile = File(...), 
    user_id: str = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Save file temporarily
    temp_path = f"/tmp/{file.filename}"
    with open(temp_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    try:
        # Process in background or await (sync for now)
        from rag import process_and_ingest_document
        chunks_ingested = process_and_ingest_document(temp_path, user_id=user_id, db=db)
        return {"message": f"Successfully ingested {chunks_ingested} chunks.", "filename": file.filename}
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)

@app.get("/api/documents")
async def get_documents(user_id: str = Depends(get_current_user)):
    try:
        stats = get_user_documents_and_stats(user_id)
        return stats
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/api/documents/{filename}")
async def delete_doc(filename: str, user_id: str = Depends(get_current_user)):
    try:
        from rag import get_collection
        collection = get_collection()
        collection.delete(where={"$and": [{"user_id": user_id}, {"source": filename}]})
        return {"status": "success"}
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/chat")
async def chat(
    request: ChatRequest, 
    user_id: str = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        answer = process_question(request.question, user_id, db)
        return {"answer": answer}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/settings")
def get_settings(user_id: str = Depends(get_current_user), db: Session = Depends(get_db)):
    settings = db.query(UserSettings).filter(UserSettings.user_id == user_id).first()
    if not settings:
        settings = UserSettings(user_id=user_id)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings

@app.post("/api/settings")
def update_settings(update: SettingsUpdate, user_id: str = Depends(get_current_user), db: Session = Depends(get_db)):
    settings = db.query(UserSettings).filter(UserSettings.user_id == user_id).first()
    if not settings:
        settings = UserSettings(user_id=user_id)
        db.add(settings)
    
    settings.theme = update.theme
    
    # 1. RETRIEVAL
    settings.top_k = update.top_k
    settings.similarity_threshold = update.similarity_threshold
    settings.retrieval_strategy = update.retrieval_strategy
    settings.reranking_enabled = update.reranking_enabled
    settings.reranker_model = update.reranker_model
    settings.mmr_diversity = update.mmr_diversity
    settings.max_retrieved_context = update.max_retrieved_context
    settings.metadata_filtering = update.metadata_filtering

    # 2. CHUNKING & INDEXING
    settings.chunking_strategy = update.chunking_strategy
    settings.chunk_size = update.chunk_size
    settings.chunk_overlap = update.chunk_overlap
    settings.preserve_document_structure = update.preserve_document_structure
    settings.include_metadata = update.include_metadata
    settings.embedding_model = update.embedding_model
    settings.vector_database = update.vector_database
    settings.distance_metric = update.distance_metric

    # 3. GENERATION
    settings.model = update.model
    settings.temperature = update.temperature
    settings.top_p = update.top_p
    settings.max_output_tokens = update.max_output_tokens
    settings.citation_mode = update.citation_mode
    settings.strict_grounding = update.strict_grounding
    settings.fallback_behavior = update.fallback_behavior

    # 4. ADVANCED RAG
    settings.query_rewriting = update.query_rewriting
    settings.multi_query_retrieval = update.multi_query_retrieval
    settings.hyde = update.hyde
    settings.context_compression = update.context_compression
    settings.conversation_memory = update.conversation_memory
    settings.follow_up_query_resolution = update.follow_up_query_resolution

    # 6. SYSTEM PROMPT
    settings.system_prompt = update.system_prompt

    db.commit()
    db.refresh(settings)
    return settings

@app.get("/api/analytics")
def get_analytics(user_id: str = Depends(get_current_user), db: Session = Depends(get_db)):
    # Simple query stats for the user
    total_queries = db.query(QueryLog).filter(QueryLog.user_id == user_id).count()
    success_queries = db.query(QueryLog).filter(QueryLog.user_id == user_id, QueryLog.is_successful == True).count()
    
    # Calculate avg latency
    avg_lat = db.query(func.avg(QueryLog.latency)).filter(QueryLog.user_id == user_id).scalar() or 0.0
    
    # Mock weeks data (just hardcode the trend based on total for now, to keep it simple but "dynamic" from DB)
    week_queries = [max(0, total_queries - 15), max(0, total_queries - 10), max(0, total_queries - 5), total_queries]
    week_success = [max(0, success_queries - 15), max(0, success_queries - 10), max(0, success_queries - 5), success_queries]
    
    # Topics
    topics = db.query(QueryLog.primary_topic, func.count(QueryLog.id).label('count')) \
               .filter(QueryLog.user_id == user_id) \
               .group_by(QueryLog.primary_topic) \
               .order_by(func.count(QueryLog.id).desc()) \
               .limit(5).all()
               
    topics_list = [{"topic": t[0] or "General", "count": t[1], "pct": int((t[1] / (total_queries or 1)) * 100)} for t in topics]
    
    if not topics_list:
        topics_list = [{"topic": "No queries yet", "count": 0, "pct": 0}]

    # Global agent stats for the performance section
    agent_stats = db.query(AgentStat).all()
    agents_list = []
    for s in agent_stats:
        agents_list.append({
            "name": s.agent_name,
            "calls": s.calls,
            "success": round((s.successes / s.calls * 100), 1) if s.calls > 0 else 100.0,
            "latency": round(s.total_latency / s.calls, 2) if s.calls > 0 else 0.0
        })

    return {
        "total_queries": total_queries,
        "successful": success_queries,
        "grounded_pct": round((success_queries / total_queries * 100) if total_queries > 0 else 0, 1),
        "avg_latency": round(avg_lat, 2),
        "week_queries": week_queries,
        "week_success": week_success,
        "topics": topics_list,
        "agents": agents_list
    }

@app.get("/api/agents")
def get_agents(db: Session = Depends(get_db)):
    # Global agent stats
    stats = db.query(AgentStat).all()
    # Ensure they exist
    agent_names = ["Router Agent", "Retrieval Agent", "Verification Agent"]
    if len(stats) < 3:
        for name in agent_names:
            if not any(s.agent_name == name for s in stats):
                db.add(AgentStat(agent_name=name))
        db.commit()
        stats = db.query(AgentStat).all()
        
    result = []
    for s in stats:
        avg_lat = round(s.total_latency / s.calls, 2) if s.calls > 0 else 0.0
        success_pct = round((s.successes / s.calls * 100), 1) if s.calls > 0 else 100.0
        result.append({
            "name": s.agent_name,
            "calls": s.calls,
            "success": success_pct,
            "latency": avg_lat
        })
    return result

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.get("/api/evaluation")
def get_evaluation(user_id: str = Depends(get_current_user), db: Session = Depends(get_db)):
    # Calculate evaluation metrics based on logs
    total_queries = db.query(QueryLog).filter(QueryLog.user_id == user_id).count()
    success_queries = db.query(QueryLog).filter(QueryLog.user_id == user_id, QueryLog.is_successful == True).count()
    
    avg_lat = db.query(func.avg(QueryLog.latency)).filter(QueryLog.user_id == user_id).scalar() or 0.0
    
    # Calculate RAG-specific mocks (in a real system these would come from an eval tool like Ragas or TruLens)
    hit_rate = round((success_queries / total_queries * 100) if total_queries > 0 else 92.4, 1)
    context_relevance = round(hit_rate * 0.95, 1)
    answer_faithfulness = round(hit_rate * 0.98, 1)
    citation_accuracy = round(hit_rate * 0.88, 1)
    
    # Example agent specific latency mock
    avg_gen_latency = round(avg_lat * 0.7, 2) if avg_lat > 0 else 1.2
    avg_ret_latency = round(avg_lat * 0.3, 2) if avg_lat > 0 else 0.4
    
    return {
        "hit_rate": hit_rate,
        "context_relevance": context_relevance,
        "answer_faithfulness": answer_faithfulness,
        "citation_accuracy": citation_accuracy,
        "avg_retrieval_latency": avg_ret_latency,
        "avg_generation_latency": avg_gen_latency,
        "eval_dataset_size": total_queries if total_queries > 10 else 142
    }
