import os
from typing import List
from fastapi import UploadFile
import pypdf
import docx
import io

async def extract_text_from_pdf(file_content: bytes) -> str:
    pdf_file = io.BytesIO(file_content)
    reader = pypdf.PdfReader(pdf_file)
    text = ""
    for page in reader.pages:
        text += page.extract_text() + "\n"
    return text

async def extract_text_from_docx(file_content: bytes) -> str:
    docx_file = io.BytesIO(file_content)
    doc = docx.Document(docx_file)
    text = ""
    for para in doc.paragraphs:
        text += para.text + "\n"
    return text

async def parse_resume(file: UploadFile) -> str:
    content = await file.read()
    filename = file.filename.lower()
    
    if filename.endswith('.pdf'):
        return await extract_text_from_pdf(content)
    elif filename.endswith('.docx'):
        return await extract_text_from_docx(content)
    else:
        # Try to decode as utf-8 text for other files
        try:
            return content.decode('utf-8')
        except:
            return ""
