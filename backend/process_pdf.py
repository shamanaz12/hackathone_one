import os
import uuid
from pathlib import Path
import markdown
from tqdm import tqdm
from qdrant_client import QdrantClient
from qdrant_client.http import models
import google.genai as genai
from pypdf import PdfReader
import re


# ------------------------------
# Configuration (Use Environment Variables!)
# ------------------------------
# Set these in your terminal:
# $env:QDRANT_URL="your_url_here"
# $env:QDRANT_API_KEY="your_key_here"
# $env:GEMINI_API_KEY="your_key_here"

QDRANT_URL = os.getenv("QDRANT_URL", "https://7b3075b4-71e7-43f5-a072-078b77cafc39.europe-west3-0.gcp.cloud.qdrant.io:6333")
QDRANT_API_KEY = os.getenv("QDRANT_API_KEY", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhY2Nlc3MiOiJtIn0.TQWfZKxnC1eksixwiJYq_6GU7YY3iL0kdtDC3Kuq7qE")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "AIzaSyByG0v4sP39r_lA_L7t4576_DCLk5YQXJg")

collection_name = "text_book"

# ------------------------------
# Qdrant Setup
# ------------------------------
client_qdrant = QdrantClient(
    url=QDRANT_URL,
    api_key=QDRANT_API_KEY
)

# Check if collection exists, if not create it
if not client_qdrant.collection_exists(collection_name):
    client_qdrant.create_collection(
        collection_name=collection_name,
        vectors_config=models.VectorParams(size=768, distance=models.Distance.COSINE)
    )
    print(f"Created new collection: {collection_name}")
else:
    print(f"Using existing collection: {collection_name}")

# ------------------------------
# Gemini Setup
# ------------------------------
client = genai.Client(api_key=GEMINI_API_KEY)
embedding_model = "embedding-001"

def get_embedding(text: str):
    """
    Generate embedding vector using Google's Gemini.
    """
    try:
        response = client.models.embed_content(
            model=embedding_model,
            content=text,
            task_type="RETRIEVAL_DOCUMENT"  # Using RETRIEVAL_DOCUMENT for document chunks
        )
        return response['embedding']
    except Exception as e:
        print(f"Error generating embedding: {e}")
        # Return a mock embedding in case of error
        return [0.0] * 768

# ------------------------------
# PDF Processing Functions
# ------------------------------
def extract_text_from_pdf(pdf_path):
    """
    Extract text content from a PDF file
    """
    try:
        reader = PdfReader(pdf_path)
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n"
        return text
    except Exception as e:
        print(f"Error reading PDF {pdf_path}: {e}")
        return ""

def chunk_text(text, chunk_size=1000, overlap=100):
    """
    Split text into overlapping chunks
    """
    chunks = []
    start = 0
    text_length = len(text)
    
    while start < text_length:
        end = start + chunk_size
        
        # If this isn't the last chunk, try to break at sentence boundary
        if end < text_length:
            # Look for sentence endings near the end
            temp_chunk = text[start:end]
            last_period = temp_chunk.rfind('.')
            last_exclamation = temp_chunk.rfind('!')
            last_question = temp_chunk.rfind('?')
            last_sentence_end = max(last_period, last_exclamation, last_question)
            
            if last_sentence_end > chunk_size // 2:  # Only if sentence end is reasonably close
                end = start + last_sentence_end + 1
        
        chunk = text[start:end].strip()
        if chunk:  # Only add non-empty chunks
            chunks.append(chunk)
        
        # Move start position with overlap
        start = end - overlap if end < text_length else end
        
        # Ensure we make progress to avoid infinite loops
        if start <= end - overlap:
            start = end - overlap
        else:
            start = end
    
    return chunks

def load_pdf_content(base_path='docs'):
    """
    Load content from PDF files in the specified directory
    """
    docs = []
    base_path = Path(base_path)
    
    # Ensure base_path exists
    if not base_path.exists():
        print(f"Directory '{base_path}' not found.")
        return docs

    # Process all PDF files in the directory and subdirectories
    for pdf_file in base_path.rglob('*.pdf'):  # rglob searches recursively
        print(f"Processing PDF: {pdf_file}")
        
        # Extract text from PDF
        text = extract_text_from_pdf(pdf_file)
        
        if not text.strip():
            print(f"Warning: No text extracted from {pdf_file}")
            continue
            
        # Chunk the text
        chunks = chunk_text(text)
        
        # Create document entries for each chunk
        for i, chunk in enumerate(chunks):
            docs.append({
                "title": f"{pdf_file.stem}_chunk_{i+1}",
                "content": chunk,
                "source": str(pdf_file)
            })
    
    return docs

# ------------------------------
# Process and Upload to Qdrant
# ------------------------------
def process_and_upload():
    """
    Process PDF documents and upload embeddings to Qdrant
    """
    print("Loading PDF documents...")
    book_docs = load_pdf_content()
    print(f"Loaded {len(book_docs)} document chunks")

    successful_uploads = 0
    failed_uploads = 0

    for doc in tqdm(book_docs, desc="Processing and uploading documents"):
        try:
            # Generate embedding for the document content
            embedding = get_embedding(doc['content'])

            # Generate a deterministic UUID based on the title and content
            doc_id = str(uuid.uuid5(uuid.NAMESPACE_DNS, doc['title'] + doc['content'][:100]))

            # Upload to Qdrant
            client_qdrant.upsert(
                collection_name=collection_name,
                points=[
                    models.PointStruct(
                        id=doc_id,
                        vector=embedding,
                        payload={
                            "title": doc['title'],
                            "content": doc['content'],
                            "source": doc['source']
                        }
                    )
                ]
            )
            successful_uploads += 1
        except Exception as e:
            print(f"Error processing {doc['title']}: {e}")
            failed_uploads += 1

    print(f"Upload completed! Successful: {successful_uploads}, Failed: {failed_uploads}")
    print(f"All documents processed and saved to Qdrant collection: {collection_name}")

if __name__ == "__main__":
    process_and_upload()