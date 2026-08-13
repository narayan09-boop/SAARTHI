from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime
from database import Base
import datetime

class UserSettings(Base):
    __tablename__ = "user_settings"
    user_id = Column(String, primary_key=True, index=True)
    # Basic / Existing
    theme = Column(String, default="light")
    
    # 1. RETRIEVAL
    top_k = Column(Integer, default=5)
    similarity_threshold = Column(Float, default=0.7)
    retrieval_strategy = Column(String, default="hybrid")
    reranking_enabled = Column(Boolean, default=True)
    reranker_model = Column(String, default="cohere-rerank-english-v3.0")
    mmr_diversity = Column(Float, default=0.5)
    max_retrieved_context = Column(Integer, default=10)
    metadata_filtering = Column(Boolean, default=False)

    # 2. CHUNKING & INDEXING
    chunking_strategy = Column(String, default="recursive")
    chunk_size = Column(Integer, default=512)
    chunk_overlap = Column(Integer, default=50)
    preserve_document_structure = Column(Boolean, default=True)
    include_metadata = Column(Boolean, default=True)
    embedding_model = Column(String, default="text-embedding-004")
    vector_database = Column(String, default="chroma")
    distance_metric = Column(String, default="cosine")

    # 3. GENERATION
    model = Column(String, default="gemini-flash-lite-latest")
    temperature = Column(Float, default=0.3)
    top_p = Column(Float, default=0.9)
    max_output_tokens = Column(Integer, default=1024)
    citation_mode = Column(String, default="inline")
    strict_grounding = Column(Boolean, default=True)
    fallback_behavior = Column(String, default="apologize")

    # 4. ADVANCED RAG
    query_rewriting = Column(Boolean, default=True)
    multi_query_retrieval = Column(Boolean, default=False)
    hyde = Column(Boolean, default=False)
    context_compression = Column(Boolean, default=False)
    conversation_memory = Column(Boolean, default=True)
    follow_up_query_resolution = Column(Boolean, default=True)

    # 6. SYSTEM PROMPT
    system_prompt = Column(String, default="You are a knowledgeable AI assistant. Answer using the provided context only.")

class QueryLog(Base):
    __tablename__ = "query_logs"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, index=True)
    query_text = Column(String)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    latency = Column(Float)
    is_successful = Column(Boolean)
    primary_topic = Column(String)

class AgentStat(Base):
    __tablename__ = "agent_stats"
    id = Column(Integer, primary_key=True, index=True)
    agent_name = Column(String, index=True) # e.g. "Router Agent"
    calls = Column(Integer, default=0)
    total_latency = Column(Float, default=0.0)
    successes = Column(Integer, default=0)

class Conversation(Base):
    __tablename__ = "conversations"
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, index=True)
    title = Column(String, default="New Conversation")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

class ChatMessage(Base):
    __tablename__ = "chat_messages"
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    conversation_id = Column(Integer, index=True)
    role = Column(String)  # "user" or "ai"
    text = Column(String)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
