# How It Works: AI Resume Screening System

This document outlines the architecture, components, and tools used in the AI Resume Screening application.

## 1. Project Structure

The project is divided into two main parts:
- **`backend/`**: A Python-based API server that handles resume parsing, embedding, and analysis.
- **`frontend/`**: A React-based web interface for users to upload resumes and input job descriptions.

## 2. Tools & Technologies

### Backend
- **FastAPI**: A modern, high-performance web framework for building APIs.
- **LangChain**: A framework for developing applications powered by language models. It orchestrates the flow between data sources and the LLM.
- **OpenAI (GPT-4o)**: The Large Language Model (LLM) used to analyze resumes and rank candidates.
- **Pinecone**: A vector database used to store and retrieve resume embeddings for semantic search.
- **PyPDF & Python-docx**: Libraries used to extract text from PDF and Word documents.
- **Pydantic**: Used for data validation and defining the structured output format for the LLM.

### Frontend
- **React**: A JavaScript library for building user interfaces.
- **Vite**: A fast build tool and development server.
- **Tailwind CSS**: A utility-first CSS framework for styling.
- **Axios**: A promise-based HTTP client for making API requests to the backend.
- **Lucide React**: An icon library for consistent visual elements.

## 3. Detailed Workflow

### Step 1: Input (Frontend)
User interaction occurs in the `App.jsx` component:
1.  **Job Description**: The user enters a job description text.
2.  **Resume Upload**: The user uploads one or multiple files (PDF or DOCX).
3.  **Action**: The user clicks "Analyze Candidates", triggering an API call (`handleAnalyze`).

### Step 2: Data Processing (Backend)
The request hits the `/analyze` endpoint in `main.py`:
1.  **Parsing**: The `parse_resume` service iterates through uploaded files.
    -   `pypdf` extracts text from PDFs.
    -   `python-docx` extracts text from Word docs.
2.  **Error Handling**: If a file cannot be parsed, it is skipped with an error log.

### Step 3: Intelligence & Ranking (Backend)
The `analyze_and_rank` function in `services/matcher.py` performs the core logic:
1.  **Embedding & Indexing**:
    -   Resume text is converted into vector embeddings using `OpenAIEmbeddings`.
    -   These vectors are stored (upserted) into a **Pinecone** index under the `candidates` namespace.
    -   This allows for semantic search—finding resumes that roughly "mean" the same thing as the job description.
2.  **Retrieval**:
    -   The system performs a similarity search (`vectorstore.similarity_search`) against the Job Description to find the top 10 most relevant resumes from the database.
3.  **LLM Analysis**:
    -   A prompt assumes the persona of an "expert technical recruiter".
    -   It is fed the Job Description and the text of the retrieved resumes.
    -   **GPT-4o** analyzes each candidate, assigning a score (0-100), summary, skills found, and missing skills.
    -   The output is strictly formatted using `PydanticOutputParser` to ensure reliable JSON structure.

### Step 4: Results Display (Frontend)
1.  The structured JSON response is returned to the frontend.
2.  The `Results` component renders the data, showing a leaderboard of candidates with their scores and analysis details.

## 4. Key Files

- **`backend/main.py`**: Entry point for the API; handles HTTP requests and CORS.
- **`backend/services/matcher.py`**: Contains the "Brain" of the operation—LangChain pipelines, Pinecone interaction, and LLM calls.
- **`backend/services/resume_parser.py`**: Utility functions for extracting raw text from file binaries.
- **`frontend/src/App.jsx`**: Main UI logic and state management.
