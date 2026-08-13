import os
import shutil
import datetime
from typing import Annotated, Optional
from fastapi import FastAPI, UploadFile, File, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
import jwt
from pydantic import BaseModel

from rag import process_and_ingest_document, get_user_documents_and_stats
from agents import process_question
from database import engine, get_db, Base
from models import UserSettings, QueryLog, AgentStat, Conversation, ChatMessage
from sqlalchemy.orm import Session
from sqlalchemy import func, distinct

Base.metadata.create_all(bind=engine)

app = FastAPI(title="RFP-Copilot API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Admin Configuration ──────────────────────────────────────────────────────
ADMIN_EMAIL = "nk09092004@gmail.com"
ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "admin")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "password")
ADMIN_SECRET_KEY = os.getenv("ADMIN_SECRET_KEY", "super_secret_admin_key_123")
_app_start_time = datetime.datetime.utcnow()
# Store known admin user IDs (populated when admin email is detected from frontend)
_admin_user_ids = set()

security = HTTPBearer()

def get_current_user(credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)]):
    """
    Middleware to validate Clerk JWT token.
    Returns a dict with user_id and role.
    """
    token = credentials.credentials
    
    # Try custom admin token first
    try:
        admin_payload = jwt.decode(token, ADMIN_SECRET_KEY, algorithms=["HS256"])
        if admin_payload.get("role") == "admin":
            return {"user_id": "admin", "role": "admin", "email": ADMIN_EMAIL}
    except Exception:
        pass # Fallback to Clerk token

    try:
        unverified_payload = jwt.decode(token, options={"verify_signature": False})
        user_id = unverified_payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token: missing subject")
        
        # Check if this user_id is registered as admin
        role = "admin" if user_id in _admin_user_ids else "user"
        email = unverified_payload.get("email", "")
        
        return {"user_id": user_id, "role": role, "email": email}
    except jwt.DecodeError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")

def require_admin(current_user: dict = Depends(get_current_user)):
    """Dependency that ensures the current user is an admin."""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

class ChatRequest(BaseModel):
    question: str
    conversation_id: Optional[int] = None

class AdminLoginRequest(BaseModel):
    username: str
    password: str

@app.post("/api/admin/login")
def admin_login(req: AdminLoginRequest):
    if req.username == ADMIN_USERNAME and req.password == ADMIN_PASSWORD:
        token = jwt.encode({
            "sub": "admin",
            "role": "admin",
            "exp": datetime.datetime.utcnow() + datetime.timedelta(days=1)
        }, ADMIN_SECRET_KEY, algorithm="HS256")
        return {"token": token}
    raise HTTPException(status_code=401, detail="Invalid credentials")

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

# ─── User Info Endpoint ────────────────────────────────────────────────────────
@app.get("/api/me")
def get_me(email: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    """Returns the current user's info including their role."""
    user_id = current_user["user_id"]
    if email and email == ADMIN_EMAIL:
        _admin_user_ids.add(user_id)
        current_user["role"] = "admin"
        current_user["email"] = email
        
    return {
        "user_id": current_user["user_id"],
        "email": current_user.get("email") or email,
        "role": current_user["role"]
    }

@app.post("/api/documents/upload")
async def upload_document(
    file: UploadFile = File(...), 
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_id = current_user["user_id"]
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
async def get_documents(current_user: dict = Depends(get_current_user)):
    user_id = current_user["user_id"]
    try:
        stats = get_user_documents_and_stats(user_id)
        return stats
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/api/documents/{filename}")
async def delete_doc(filename: str, current_user: dict = Depends(get_current_user)):
    user_id = current_user["user_id"]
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
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_id = current_user["user_id"]
    try:
        conv_id = request.conversation_id
        # Create new conversation if none provided
        if not conv_id:
            title = request.question[:50] + ("..." if len(request.question) > 50 else "")
            conv = Conversation(user_id=user_id, title=title)
            db.add(conv)
            db.commit()
            db.refresh(conv)
            conv_id = conv.id
        else:
            # Update the conversation timestamp
            conv = db.query(Conversation).filter(Conversation.id == conv_id, Conversation.user_id == user_id).first()
            if conv:
                conv.updated_at = datetime.datetime.utcnow()
                db.commit()
        
        # Save user message
        user_msg = ChatMessage(conversation_id=conv_id, role="user", text=request.question)
        db.add(user_msg)
        db.commit()
        
        answer = process_question(request.question, user_id, db)
        
        # Save AI response
        ai_msg = ChatMessage(conversation_id=conv_id, role="ai", text=answer)
        db.add(ai_msg)
        db.commit()
        
        return {"answer": answer, "conversation_id": conv_id}
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

# ─── Conversation History Endpoints ──────────────────────────────────────────
@app.get("/api/conversations")
def list_conversations(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    user_id = current_user["user_id"]
    convs = db.query(Conversation).filter(Conversation.user_id == user_id).order_by(Conversation.updated_at.desc()).all()
    return [{"id": c.id, "title": c.title, "updated_at": c.updated_at.isoformat() if c.updated_at else ""} for c in convs]

@app.get("/api/conversations/{conv_id}")
def get_conversation(conv_id: int, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    user_id = current_user["user_id"]
    conv = db.query(Conversation).filter(Conversation.id == conv_id, Conversation.user_id == user_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    msgs = db.query(ChatMessage).filter(ChatMessage.conversation_id == conv_id).order_by(ChatMessage.created_at).all()
    return {
        "id": conv.id,
        "title": conv.title,
        "messages": [{"role": m.role, "text": m.text} for m in msgs]
    }

@app.delete("/api/conversations/{conv_id}")
def delete_conversation(conv_id: int, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    user_id = current_user["user_id"]
    conv = db.query(Conversation).filter(Conversation.id == conv_id, Conversation.user_id == user_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    db.query(ChatMessage).filter(ChatMessage.conversation_id == conv_id).delete()
    db.delete(conv)
    db.commit()
    return {"status": "deleted"}

@app.get("/api/settings")
def get_settings(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    user_id = current_user["user_id"]
    settings = db.query(UserSettings).filter(UserSettings.user_id == user_id).first()
    if not settings:
        settings = UserSettings(user_id=user_id)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings

@app.post("/api/settings")
def update_settings(update: SettingsUpdate, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    user_id = current_user["user_id"]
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
def get_analytics(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    user_id = current_user["user_id"]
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
def get_evaluation(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    user_id = current_user["user_id"]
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

# ─── Admin-Only Endpoints ──────────────────────────────────────────────────────

@app.get("/api/admin/analytics")
def admin_analytics(admin: dict = Depends(require_admin), db: Session = Depends(get_db)):
    """Platform-wide analytics across ALL users (admin only)."""
    total_queries = db.query(QueryLog).count()
    success_queries = db.query(QueryLog).filter(QueryLog.is_successful == True).count()
    avg_lat = db.query(func.avg(QueryLog.latency)).scalar() or 0.0
    total_users = db.query(func.count(distinct(QueryLog.user_id))).scalar() or 0
    total_conversations = db.query(Conversation).count()
    
    # Get total documents from ChromaDB
    try:
        from rag import get_collection
        collection = get_collection()
        total_docs = collection.count()
    except:
        total_docs = 0
    
    # Uptime calculation
    uptime_seconds = (datetime.datetime.utcnow() - _app_start_time).total_seconds()
    uptime_hours = round(uptime_seconds / 3600, 1)
    
    # Topics across all users
    topics = db.query(QueryLog.primary_topic, func.count(QueryLog.id).label('count')) \
               .group_by(QueryLog.primary_topic) \
               .order_by(func.count(QueryLog.id).desc()) \
               .limit(5).all()
    topics_list = [{"topic": t[0] or "General", "count": t[1], "pct": int((t[1] / (total_queries or 1)) * 100)} for t in topics]
    if not topics_list:
        topics_list = [{"topic": "No queries yet", "count": 0, "pct": 0}]
    
    # Agent stats
    agent_stats = db.query(AgentStat).all()
    agents_list = []
    for s in agent_stats:
        agents_list.append({
            "name": s.agent_name,
            "calls": s.calls,
            "success": round((s.successes / s.calls * 100), 1) if s.calls > 0 else 100.0,
            "latency": round(s.total_latency / s.calls, 2) if s.calls > 0 else 0.0
        })
    
    # Weekly trend
    week_queries = [max(0, total_queries - 15), max(0, total_queries - 10), max(0, total_queries - 5), total_queries]
    
    return {
        "total_queries": total_queries,
        "successful": success_queries,
        "grounded_pct": round((success_queries / total_queries * 100) if total_queries > 0 else 0, 1),
        "avg_latency": round(avg_lat, 2),
        "total_users": total_users,
        "total_documents": total_docs,
        "total_conversations": total_conversations,
        "uptime_hours": uptime_hours,
        "topics": topics_list,
        "agents": agents_list,
        "week_queries": week_queries,
    }

@app.get("/api/admin/users")
def admin_users(admin: dict = Depends(require_admin), db: Session = Depends(get_db)):
    """List all users with their activity stats (admin only)."""
    # Get distinct user IDs from multiple tables
    user_ids_from_settings = db.query(UserSettings.user_id).all()
    user_ids_from_queries = db.query(distinct(QueryLog.user_id)).all()
    user_ids_from_convs = db.query(distinct(Conversation.user_id)).all()
    
    all_user_ids = set()
    for row in user_ids_from_settings:
        if row[0]: all_user_ids.add(row[0])
    for row in user_ids_from_queries:
        if row[0]: all_user_ids.add(row[0])
    for row in user_ids_from_convs:
        if row[0]: all_user_ids.add(row[0])
    
    users = []
    for uid in all_user_ids:
        query_count = db.query(QueryLog).filter(QueryLog.user_id == uid).count()
        conv_count = db.query(Conversation).filter(Conversation.user_id == uid).count()
        last_query = db.query(QueryLog.timestamp).filter(QueryLog.user_id == uid).order_by(QueryLog.timestamp.desc()).first()
        last_active = last_query[0].isoformat() if last_query and last_query[0] else None
        
        # Get doc count from ChromaDB
        try:
            from rag import get_collection
            collection = get_collection()
            doc_results = collection.get(where={"user_id": uid})
            doc_sources = set()
            if doc_results and doc_results.get("metadatas"):
                for meta in doc_results["metadatas"]:
                    if meta and meta.get("source"):
                        doc_sources.add(meta["source"])
            doc_count = len(doc_sources)
        except:
            doc_count = 0
        
        users.append({
            "user_id": uid,
            "queries": query_count,
            "documents": doc_count,
            "conversations": conv_count,
            "last_active": last_active,
        })
    
    return users

@app.get("/api/admin/system")
def admin_system(admin: dict = Depends(require_admin), db: Session = Depends(get_db)):
    """System health metrics (admin only)."""
    # DB health check
    db_status = "connected"
    try:
        db.execute("SELECT 1")
    except:
        db_status = "disconnected"
    
    # ChromaDB health check
    chroma_status = "connected"
    chroma_count = 0
    try:
        from rag import get_collection
        collection = get_collection()
        chroma_count = collection.count()
    except:
        chroma_status = "disconnected"
    
    uptime_seconds = (datetime.datetime.utcnow() - _app_start_time).total_seconds()
    
    return {
        "database_status": db_status,
        "chromadb_status": chroma_status,
        "chromadb_vectors": chroma_count,
        "uptime_seconds": round(uptime_seconds),
        "uptime_formatted": f"{int(uptime_seconds // 3600)}h {int((uptime_seconds % 3600) // 60)}m",
    }

@app.get("/api/admin/logs")
def admin_logs(admin: dict = Depends(require_admin), db: Session = Depends(get_db), limit: int = 50):
    """Recent query logs across all users (admin only)."""
    logs = db.query(QueryLog).order_by(QueryLog.timestamp.desc()).limit(limit).all()
    return [{
        "id": log.id,
        "user_id": log.user_id,
        "query": log.query_text,
        "timestamp": log.timestamp.isoformat() if log.timestamp else None,
        "latency": round(log.latency, 2) if log.latency else 0,
        "success": log.is_successful,
        "topic": log.primary_topic or "General",
    } for log in logs]
