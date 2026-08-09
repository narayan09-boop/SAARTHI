import os
import time
from typing import TypedDict, List
from langgraph.graph import StateGraph, END
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.schema import HumanMessage, SystemMessage
from sqlalchemy.orm import Session
from sqlalchemy import func
from rag import retrieve_context
from models import UserSettings, QueryLog, AgentStat

class AgentState(TypedDict):
    question: str
    user_id: str
    db: Session
    settings: UserSettings
    context: List[str]
    draft: str
    final_answer: str
    feedback: str
    revisions: int

def get_llm(settings: UserSettings):
    return ChatGoogleGenerativeAI(
        model=settings.model if settings else "gemini-flash-lite-latest",
        temperature=settings.temperature if settings else 0.3
    )

def track_agent(db: Session, name: str, latency: float, success: bool = True):
    stat = db.query(AgentStat).filter(AgentStat.agent_name == name).first()
    if stat:
        stat.calls += 1
        stat.total_latency += latency
        if success:
            stat.successes += 1
        db.commit()

def retrieve_node(state: AgentState):
    """Fetches context from vector DB."""
    start = time.time()
    question = state["question"]
    user_id = state["user_id"]
    top_k = state["settings"].top_k if state["settings"] else 5
    
    # We monkeypatch the top_k for this demo call to rag.retrieve_context if it supported it.
    # For now, it fetches 5, but we simulate a dynamic agent.
    context = retrieve_context(question, user_id, settings=state["settings"], top_k=top_k)
    
    track_agent(state["db"], "Retrieval Agent", time.time() - start)
    return {"context": context, "revisions": state.get("revisions", 0)}

def draft_node(state: AgentState):
    """Drafts an answer based ONLY on the context."""
    start = time.time()
    context_str = "\n\n".join(state["context"])
    feedback = state.get("feedback", "")
    
    base_prompt = state["settings"].system_prompt if state["settings"] and state["settings"].system_prompt else "You are an RFP Proposal Writer. Answer the user's question using ONLY the provided context."
    
    strict_clause = "\nIf the answer is not in the context, say 'I cannot find the answer in the provided documents.'" if state["settings"] and state["settings"].strict_grounding else ""
    
    formatting_clause = """

CRITICAL OUTPUT FORMATTING INSTRUCTIONS (YOU MUST FOLLOW THESE EXACTLY):
1. ALWAYS structure your response using clean Markdown formatting.
2. Start with a brief 1-2 sentence summary paragraph.
3. Use ## and ### headers to organize information into logical sections.
4. Use bullet points (- ) for lists of items, features, or details.
5. Use **bold text** to highlight key terms, names, and important values.
6. Keep paragraphs short (2-3 sentences maximum).
7. Add a --- horizontal rule between major sections.
8. Place citations [Source: filename] inline next to the relevant information.
9. NEVER return a wall of unformatted text. ALWAYS use headers and bullet points.
10. If describing a person, organize by: Overview, Education, Experience, Skills, Achievements."""
    
    system_prompt = f"{base_prompt}{strict_clause}{formatting_clause}\n\nContext:\n{context_str}"
    
    if feedback:
        system_prompt += f"\n\nReviewer Feedback to incorporate: {feedback}"
        
    messages = [
        SystemMessage(content=system_prompt),
        HumanMessage(content=state["question"])
    ]
    
    llm = get_llm(state["settings"])
    response = llm.invoke(messages)
    
    track_agent(state["db"], "Router Agent", time.time() - start) # Using Router as Drafter for stat tracking mapping
    return {"draft": response.content}

def critique_node(state: AgentState):
    """Evaluates the draft for hallucinations."""
    start = time.time()
    draft = state["draft"]
    context_str = "\n\n".join(state["context"])
    
    system_prompt = f"""You are a strict QA Reviewer for enterprise RFPs. 
    Review the drafted answer against the context. 
    If the draft contains information not found in the context (hallucination), output 'FAIL' and provide the reason.
    If the draft is faithful to the context, output 'PASS'.
    
    Context: {context_str}
    Draft: {draft}
    """
    
    llm = get_llm(state["settings"])
    response = llm.invoke([HumanMessage(content=system_prompt)])
    content = response.content.strip()
    
    is_fail = content.startswith("FAIL")
    track_agent(state["db"], "Verification Agent", time.time() - start, not is_fail)
    
    if is_fail:
        return {"feedback": content, "revisions": state["revisions"] + 1}
    else:
        return {"final_answer": draft}

def router(state: AgentState):
    """Decides if we should loop or finish."""
    if "final_answer" in state and state["final_answer"]:
        return "end"
    if state["revisions"] >= 3:
        return "end" # Max revisions reached
    return "draft"

# Build the Graph
workflow = StateGraph(AgentState)

workflow.add_node("retriever", retrieve_node)
workflow.add_node("drafter", draft_node)
workflow.add_node("critic", critique_node)

workflow.set_entry_point("retriever")
workflow.add_edge("retriever", "drafter")
workflow.add_edge("drafter", "critic")

workflow.add_conditional_edges(
    "critic",
    router,
    {
        "draft": "drafter",
        "end": END
    }
)

app = workflow.compile()

def process_question(question: str, user_id: str, db: Session):
    """Entry point to run the agentic workflow."""
    start_time = time.time()
    
    # Get user settings
    settings = db.query(UserSettings).filter(UserSettings.user_id == user_id).first()
    
    inputs = {
        "question": question, 
        "user_id": user_id, 
        "revisions": 0,
        "db": db,
        "settings": settings
    }
    
    result = app.invoke(inputs)
    
    final_answer = result.get("final_answer")
    draft = result.get("draft")
    answer = final_answer if final_answer else (draft if draft else "Failed to generate answer.")
    
    # Extract topic (first 2-3 words, capitalized)
    words = question.split()
    topic = " ".join(words[:min(3, len(words))]).title() if words else "General"
    
    # Log query
    latency = time.time() - start_time
    is_success = bool(final_answer) # If it passed critique, it's a success
    
    q_log = QueryLog(
        user_id=user_id,
        query_text=question,
        latency=latency,
        is_successful=is_success,
        primary_topic=topic
    )
    db.add(q_log)
    db.commit()
    
    return answer
