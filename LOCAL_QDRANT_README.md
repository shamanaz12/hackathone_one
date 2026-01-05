# Local Qdrant Data Storage for Physical AI & Humanoid Robotics Textbook

## Overview
This project successfully processes and stores the "Physical AI & Humanoid Robotics" textbook content in a local Qdrant vector database. The content is loaded from the `docs/` directory and stored with mock embeddings for local development and testing.

## Files Processed
- intro.md
- chapter1/
- chapter2/
- chapter3/
- chapter4/
- chapter5/
- chapter6/

Total: 12 documents

## How It Works
1. The `run_local_qdrant.py` script loads all markdown files from the `docs/` directory
2. For each document, a mock embedding is generated using a simple hash-based algorithm
3. The documents and their embeddings are stored in a local Qdrant database in the `./qdrant_data/` directory
4. The data can be retrieved using similarity search

## Local Qdrant Database
- Location: `./qdrant_data/`
- Collection name: `text_book`
- Vector size: 1536 dimensions
- Total documents: 7 (after processing)

## Usage
To run the data processing:
```bash
python run_local_qdrant.py
```

To test data retrieval:
```bash
python test_qdrant_data.py
```

## Backend Integration
The backend script `backend/book_embedd.py` has been updated to use the local Qdrant database and can be used to re-process the documents as needed.

## Notes
- This implementation uses mock embeddings for local development
- In a production environment, you would replace the mock embedding function with a real embedding model
- The local Qdrant database doesn't require an API key and can be used offline