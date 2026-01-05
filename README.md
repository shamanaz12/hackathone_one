# RAG Chatbot for Physical AI & Humanoid Robotics Textbook

This project implements a Retrieval-Augmented Generation (RAG) chatbot that allows users to interact with the Physical AI & Humanoid Robotics textbook content through natural language queries.

## Features

- **Local Vector Database**: Uses local Qdrant for document storage (no external API required)
- **Textbook Content**: Full integration with Physical AI & Humanoid Robotics textbook
- **Natural Language Queries**: Ask questions about the textbook content in plain English
- **Fast Retrieval**: Vector similarity search for relevant content
- **Contextual Responses**: AI-generated answers based on textbook content

## Architecture

- **Frontend**: HTML/CSS/JS chat interface in `chat-integrated-app/frontend/`
- **Backend**: Node.js API server in `chat-integrated-app/backend/`
- **Database**: Local Qdrant vector database with textbook embeddings
- **AI**: Google GenAI for response generation (with fallback to local processing)

## Setup

1. **Install Dependencies**:
   ```bash
   cd chat-integrated-app/backend
   npm install
   ```

2. **Start Backend Server**:
   ```bash
   cd chat-integrated-app/backend
   node server.js
   ```
   The backend will be available at `http://localhost:3001`

3. **Access Frontend**:
   Open `chat-integrated-app/frontend/index.html` in your browser

## Data Processing

The textbook content has already been processed and stored in the local Qdrant database. To re-process or update the content:

```bash
cd backend
python run_local_qdrant.py
```

To verify the data is accessible:

```bash
python test_qdrant_data.py
```

## How It Works

1. User asks a question in the chat interface
2. Question is sent to the backend API
3. Backend generates an embedding for the question
4. Vector search finds relevant textbook content in Qdrant
5. Most relevant content is sent to the AI model
6. AI generates a contextual response based on the textbook content
7. Response is returned to the user in the chat interface

## Local Development

For local development without an internet connection or API key:
- The system uses mock embeddings (1536 dimensions) for local testing
- All data is stored locally in the `qdrant_data/` directory
- The chatbot can function without external dependencies

## Files Structure

```
├── backend/                    # Python backend services
│   ├── book_embedd.py         # Processes textbook content
│   ├── services/              # Backend services
│   └── models/                # Data models
├── chat-integrated-app/       # Integrated chat application
│   ├── frontend/              # HTML/CSS/JS chat interface
│   └── backend/               # Node.js API server
├── docs/                      # Physical AI & Humanoid Robotics textbook
├── qdrant_data/               # Local vector database storage
├── run_local_qdrant.py        # Script to process textbook content
└── test_qdrant_data.py        # Script to verify data retrieval
```

## Troubleshooting

- If the backend doesn't start, ensure Node.js is installed
- If the chat doesn't work, check that the backend server is running on port 3001
- If no responses are returned, verify that the Qdrant data was processed successfully