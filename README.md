<div align="center">
  <img src="https://raw.githubusercontent.com/narayan09-boop/SAARTHI/main/assets/saarthi-logo.png" alt="Saarthi Logo" width="120" />
  <h1>S A A R T H I</h1>
  <p><strong>Your Universal Multi-Modal RFP Copilot & Enterprise Knowledge Base</strong></p>

  [![Docker](https://img.shields.io/badge/Docker-Enabled-blue?logo=docker&style=flat-square)](#)
  [![React](https://img.shields.io/badge/React-18.x-61DAFB?logo=react&style=flat-square)](#)
  [![FastAPI](https://img.shields.io/badge/FastAPI-0.104-009688?logo=fastapi&style=flat-square)](#)
  [![LangChain](https://img.shields.io/badge/LangChain-Integration-green?style=flat-square)](#)
</div>

<br />

> **Saarthi** is an intelligent, high-performance **RFP (Request for Proposal) Copilot** engineered for the modern enterprise. Built on cutting-edge **RAG (Retrieval-Augmented Generation)** architecture, it effortlessly ingests multi-modal documents and instantly answers mission-critical questions with flawless accuracy.

---

## ✨ Features that wow

- **Universal Multi-Modal Ingestion**: Just drop your files. Saarthi natively supports `PDF`, `DOCX`, `PPTX`, `CSV`, `TXT`, and `XML`. No conversions necessary.
- **Enterprise-Grade RAG Pipeline**: Engineered with state-of-the-art chunking, embedding, and highly parallelized retrieval strategies.
- **Dynamic Configuration Control Center**: Live-tweak your chunking logic, overlapping strategies, retrieval top-k, and MMR settings directly from a beautiful UI. 
- **Agentic Chat Workflow**: Powered by LangGraph, our dual-agent system consists of a dynamic researcher and a highly precise drafter that verifies every claim against your knowledge base.
- **Intelligent Analytics Dashboard**: Get real-time visibility into retrieval quality, token usage, latency distribution, and document processing queues.
- **Secure by Design**: Built-in multi-tenant isolation utilizing Clerk Authentication and isolated ChromaDB namespaces.

---

## 🚀 The Tech Stack

Saarthi is built using the most powerful tools in the AI engineering ecosystem.

### Frontend
- **Framework**: React (Vite)
- **Styling**: Vanilla CSS with a bespoke, ultra-premium design system featuring glassmorphism and fluid micro-animations.
- **Auth**: Clerk
- **Routing**: Wouter

### Backend
- **Framework**: FastAPI (Python 3.11)
- **Database**: PostgreSQL (SQLAlchemy)
- **Vector Store**: ChromaDB (Containerized)
- **AI/LLM**: Google Gemini (via LangChain & LangGraph)
- **Embeddings**: `gemini-embedding-2` with exponential backoff & rate-limit handling

---

## 🛠️ Quick Start

Getting Saarthi running on your local machine is incredibly simple. 

### Prerequisites
- [Docker & Docker Compose](https://www.docker.com/)
- Node.js (Optional, for local frontend development)
- A Google Gemini API Key
- A Clerk Publishable & Secret Key

### 1. Clone the repository
```bash
git clone https://github.com/narayan09-boop/SAARTHI.git
cd SAARTHI/rfp-copilot
```

### 2. Environment Variables
Create a `.env` file in the `rfp-copilot` directory:
```env
GEMINI_API_KEY=your_gemini_api_key_here
CLERK_SECRET_KEY=your_clerk_secret_key_here
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key_here
POSTGRES_USER=postgres
POSTGRES_PASSWORD=password
POSTGRES_DB=rfp_db
```

### 3. Launch the Fleet
Fire up the entire stack using Docker Compose:
```bash
docker-compose up -d --build
```
*This will orchestrate PostgreSQL, ChromaDB, the FastAPI backend, and the Vite frontend.*

### 4. Experience Saarthi
Open your browser and navigate to:
**[http://localhost:3000](http://localhost:3000)**

---

## 🧠 Architecture Overview

```mermaid
graph TD
    A[User UI] -->|Uploads Document| B(FastAPI Backend)
    B --> C{Document Parser Engine}
    C -->|PDF| D[PyMuPDF]
    C -->|DOCX| E[python-docx]
    C -->|PPTX| F[python-pptx]
    D & E & F --> G[LangChain Text Splitter]
    G --> H[Gemini Embeddings]
    H --> I[(ChromaDB Vector Store)]
    
    A -->|Asks Question| J(LangGraph Agent)
    J --> K[Retrieval Node]
    K --> I
    K --> L[Drafting Node]
    L --> M[Gemini LLM]
    M --> A
```

---

## 🎨 Design Philosophy

Saarthi rejects the sterile, utilitarian look of traditional enterprise software. We believe that tools built for complex workflows should be **beautiful, responsive, and delightful**. The UI leverages deep contrast, structural minimalism, smooth page transitions, and immediate visual feedback to create a truly premium user experience. 

---

<div align="center">
  <i>Built with passion for the future of Enterprise AI.</i>
</div>
