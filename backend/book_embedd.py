import os
import uuid
from pathlib import Path
import markdown
from tqdm import tqdm
from qdrant_client import QdrantClient
from qdrant_client.http import models
from qdrant_client.local.qdrant_local import QdrantLocal


# ------------------------------
# Configuration for local Qdrant
# ------------------------------
collection_name = "text_book"

# Initialize local Qdrant client
client_qdrant = QdrantLocal(location="../qdrant_data")  # Store data in parent directory

# Check if collection exists, if not create it (don't delete existing data)
if not client_qdrant.collection_exists(collection_name):
    client_qdrant.create_collection(
        collection_name=collection_name,
        vectors_config=models.VectorParams(size=1536, distance=models.Distance.COSINE)  # Updated to 1536
    )
    print(f"Created new collection: {collection_name}")
else:
    print(f"Using existing collection: {collection_name}")

# No external embedding service needed - using local mock embeddings
embedding_model = "mock-embedding-001"

def get_embedding(text: str):
    """
    Generate a mock embedding for the text.
    In a real implementation, you would use a local embedding model.
    """
    # Simple hash-based embedding for demo purposes
    embedding = [0.0] * 1536
    for i, char in enumerate(text[:100]):  # Use first 100 characters
        embedding[i % 1536] += ord(char) / 1536.0

    # Normalize the embedding
    norm = sum(x**2 for x in embedding) ** 0.5
    if norm > 0:
        embedding = [x / norm for x in embedding]

    return embedding

# ------------------------------
# Load Book Content (Supports both Markdown and plain text files)
# ------------------------------
def load_book_content(base_path='docs'):
    docs = []
    base_path = Path(base_path)
    # Ensure base_path exists
    if not base_path.exists():
        print(f"Directory '{base_path}' not found.")
        return []

    for subfolder in base_path.iterdir():
        if subfolder.is_dir():
            # Process markdown files
            for file in subfolder.glob('*.md'):
                with open(file, 'r', encoding='utf-8') as f:
                    text = f.read()
                    # Convert Markdown to plain text
                    html_text = markdown.markdown(text)
                    # Simple stripping (BeautifulSoup is better, but this works for now)
                    plain_text = ''.join(html_text.splitlines())
                    docs.append({
                        "title": file.stem,
                        "content": plain_text
                    })

            # Process text files
            for file in subfolder.glob('*.txt'):
                with open(file, 'r', encoding='utf-8') as f:
                    text = f.read()
                    docs.append({
                        "title": file.stem,
                        "content": text
                    })

    return docs

import os
# Get the project root directory (two levels up from backend)
project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
docs_path = os.path.join(project_root, 'docs')
book_docs = load_book_content(docs_path)  # Use absolute path to docs
print(f"Loaded {len(book_docs)} documents")

# ------------------------------
# Upload to Qdrant
# ------------------------------
for doc in tqdm(book_docs, desc="Uploading documents"):
    try:
        embedding = get_embedding(doc['content'])

        # Qdrant IDs must be Int or UUID.
        # We generate a deterministic UUID based on the title.
        doc_id = str(uuid.uuid5(uuid.NAMESPACE_DNS, doc['title']))

        client_qdrant.upsert(
            collection_name=collection_name,
            points=[
                models.PointStruct(
                    id=doc_id,
                    vector=embedding,
                    payload={
                        "title": doc['title'], # Store title in payload so you can retrieve it
                        "content": doc['content']
                    }
                )
            ]
        )
    except Exception as e:
        print(f"Error processing {doc['title']}: {e}")

print("All documents successfully uploaded to Qdrant!")