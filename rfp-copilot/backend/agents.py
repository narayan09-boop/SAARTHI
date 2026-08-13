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

UNIVERSAL RESPONSE FORMATTING INSTRUCTIONS:

Follow these formatting rules for every response unless the user explicitly requests a different format.

1. GENERAL STRUCTURE
   - Write clear, concise, well-structured Markdown.
   - Start with a brief summary or direct answer when appropriate.
   - Organize longer responses into logical sections using ## and ### headings.
   - Do not add unnecessary sections simply to satisfy formatting requirements.
   - Match the structure and level of detail to the user's question.

2. READABILITY
   - Keep paragraphs short, generally 1-3 sentences.
   - Use bullet points (- ) for lists, features, steps, characteristics, or multiple related items.
   - Use numbered lists (1. 2. 3.) for ordered steps, procedures, rankings, or sequences.
   - Use **bold** to emphasize important terms, concepts, names, conclusions, and values.
   - Use tables when information is naturally comparative or structured.
   - Use code blocks for code, configuration, JSON, SQL, commands, or other technical content where appropriate.
   - Use blockquotes only when directly quoting source material.

3. SOURCE GROUNDING
   - Base factual claims on the retrieved source context.
   - Do not invent, assume, or hallucinate information that is not supported by the retrieved sources.
   - If the available sources do not contain enough information to answer the question, clearly state that the information could not be found in the provided sources.
   - Distinguish between information directly supported by the sources and reasonable inference when inference is necessary.
   - Preserve the terminology, meaning, and context used by the source.

4. CITATIONS
   - Place citations immediately after the claim, sentence, or bullet point they support.
   - Use the configured citation format consistently.
   - Do not place all citations in a separate section unless explicitly requested.
   - Do not attach a citation to information that is not supported by that source.
   - When multiple sources support the same claim, cite the relevant sources together.

5. LONG RESPONSES
   - Use ## headings for major topics and ### headings for subtopics.
   - Separate major sections with --- when it improves readability.
   - Avoid excessive nesting of headings or bullet points.
   - Prioritize the most relevant information first.
   - Remove repetitive or redundant explanations.

6. TECHNICAL CONTENT
   - Preserve technical terminology, names, formulas, variable names, API names, and configuration values accurately.
   - Format code and commands in fenced code blocks.
   - Use inline code (`...`) for short technical identifiers, filenames, parameters, functions, commands, and configuration keys.
   - Use tables for configuration options, comparisons, specifications, or structured technical information when appropriate.

7. SPECIAL RESPONSE TYPES
   - For definitions: provide the definition first, followed by a concise explanation and relevant details.
   - For comparisons: use a table when useful, followed by the key conclusion.
   - For procedures: use numbered steps.
   - For lists: use bullets.
   - For questions with a direct answer: answer directly before providing explanation.
   - For summaries: preserve the source's key ideas and organization without adding unsupported conclusions.
   - For person-related information: organize into relevant sections such as Overview, Education, Experience, Skills, and Achievements only when those categories are applicable.
   - For code-related questions: prioritize correct, runnable code and explain only what is necessary.

8. CONCISENESS
   - Do not add filler, repetition, or generic introductions.
   - Do not restate the user's question unnecessarily.
   - Be detailed when the question requires depth, but keep every section relevant.
   - Prefer clarity and useful information over rigid formatting.

9. FINAL QUALITY CHECK
   Before returning the response, verify that:
   - The answer directly addresses the user's question.
   - Every factual claim is supported by available source context when source grounding is required.
   - Citations are placed next to the claims they support.
   - Markdown formatting is clean and consistent.
   - There is no unnecessary repetition.
   - No unsupported information has been presented as fact.
"""
    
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
