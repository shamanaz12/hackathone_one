# Data Model for Docusaurus-Qdrant Ingestion

## Content Chunk Schema
Each content chunk stored in Qdrant will have the following structure:

```json
{
  "page_title": "String",
  "chapter": "String",
  "chunk_id": "String",
  "content": "String",
  "url": "String"
}
```

## Qdrant Collection Configuration
- Collection name: `docusaurus_complete`
- Vector dimensions: 384 (matching all-MiniLM-L6-v2 model)
- Distance metric: Cosine
- Vector field name: `vector`

## Embedding Model
- Model: `all-MiniLM-L6-v2`
- Dimensions: 384
- Purpose: Generate semantic embeddings for content chunks