from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List
import os
from dotenv import load_dotenv
from services.resume_parser import parse_resume
from services.matcher import analyze_and_rank

# Load environment variables
load_dotenv()

app = FastAPI(title="AI Resume Screening API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "AI Resume Screening API is running"}

@app.post("/analyze")
async def analyze_resumes(
    job_description: str = Form(...),
    files: List[UploadFile] = File(...)
):
    if not os.getenv("OPENAI_API_KEY"):
        raise HTTPException(status_code=500, detail="OpenAI API Key not configured")
    
    resumes_data = []
    for file in files:
        try:
            content = await parse_resume(file)
            resumes_data.append({"filename": file.filename, "content": content})
        except Exception as e:
            print(f"Error parsing {file.filename}: {e}")
            continue
            
    if not resumes_data:
        raise HTTPException(status_code=400, detail="No valid resumes found")
        
    try:
        results = await analyze_and_rank(job_description, resumes_data)
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
