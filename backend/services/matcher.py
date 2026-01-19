from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from langchain_pinecone import PineconeVectorStore
from langchain_core.documents import Document
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import PydanticOutputParser
from pydantic import BaseModel, Field
from typing import List, Dict
import os
import uuid

class CandidateScore(BaseModel):
    filename: str = Field(description="Name of the file/resume (Candidate ID)")
    name: str = Field(description="Extracted name of the candidate")
    score: int = Field(description="Suitability score out of 100")
    summary: str = Field(description="Brief summary of why this score was given")
    skills_match: List[str] = Field(description="List of matching skills found in resume")
    missing_skills: List[str] = Field(description="List of important skills missing from resume")

class RankedCandidates(BaseModel):
    candidates: List[CandidateScore]

async def analyze_and_rank(job_description: str, resumes: List[Dict[str, str]]) -> RankedCandidates:
    """
    Analyzes resumes against a job description using Pinecone for retrieval and OpenAI for analysis.
    resumes: List of dicts with 'filename' and 'content' keys.
    """
    
    # 1. Validation
    if not os.getenv("OPENAI_API_KEY"):
        raise ValueError("OpenAI API Key not found")
    if not os.getenv("PINECONE_API_KEY"):
        raise ValueError("Pinecone API Key not found")
    
    index_name = os.getenv("PINECONE_INDEX_NAME")
    if not index_name:
        raise ValueError("PINECONE_INDEX_NAME not found in environment variables")

    # 2. Add Resumes to Pinecone (Indexing)
    documents = []
    ids = []
    
    for r in resumes:
        # Create a deterministic ID based on filename (simple deduplication)
        # Using uuid5 with a namespace avoids collision with other random IDs if any
        doc_id = str(uuid.uuid5(uuid.NAMESPACE_DNS, r['filename']))
        
        doc = Document(
            page_content=r['content'],
            metadata={
                "filename": r['filename'],
                "source": "resume_upload",
                "candidate_id": doc_id 
            }
        )
        documents.append(doc)
        ids.append(doc_id)

    embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
    
    # Use a specific namespace for candidates, or None for default. 
    # Let's use "candidates" to keep it organized.
    namespace = "candidates"
    
    vectorstore = PineconeVectorStore(
        index_name=index_name,
        embedding=embeddings,
        namespace=namespace
    )
    
    # Ensure index exists and add documents with explicit IDs
    # This acts as an UPSERT (update if exists)
    if documents:
        vectorstore.add_documents(documents=documents, ids=ids)

    # 3. Retrieve Relevant Resumes
    # We search the ENTIRE candidate pool (persisted) for the best matches.
    # This allows identifying candidates from previous uploads too, IF the user wants that.
    # But usually, the user context is "Analyze THESE files". 
    # However, to support "records are not stored", we definitely persist them.
    # We will retrieve top matches.
    
    k_to_retrieve = 10 # Get top 10 relevant candidates from the DB
    relevant_docs = vectorstore.similarity_search(job_description, k=k_to_retrieve)

    # 4. Analyze Retrieved Resumes with LLM
    llm = ChatOpenAI(model_name="gpt-4o", temperature=0)
    parser = PydanticOutputParser(pydantic_object=RankedCandidates)
    
    prompt = PromptTemplate(
        template="""
        You are an expert technical recruiter.
        
        Job Description:
        {job_description}
        
        I have identified the following top candidates from the database based on vector similarity.
        Each candidate is marked with a Candidate ID (Filename).
        
        {resumes_text}
        
        Analyze each retrieved candidate against the job description.
        Rank them based on suitability.
        Provide a score (0-100), a summary, matching skills, and missing skills for each.
        IMPORTANT: Your output 'filename' field MUST match the 'Candidate ID' provided in the text exactly.
        
        {format_instructions}
        """,
        input_variables=["job_description", "resumes_text"],
        partial_variables={"format_instructions": parser.get_format_instructions()}
    )
    
    chain = prompt | llm | parser
    
    # Prepare text from RELEVANT docs only
    resumes_text = ""
    for doc in relevant_docs:
        filename = doc.metadata.get("filename", "Unknown")
        # Explicitly label the ID for the LLM
        resumes_text += f"\n--- Candidate ID: {filename} ---\n{doc.page_content}\n"
        
    try:
        result = await chain.ainvoke({
            "job_description": job_description,
            "resumes_text": resumes_text
        })
        
        # NO DELETION - Persist the records
        
        return result
    except Exception as e:
        print(f"Error in analysis: {e}")
        raise e
