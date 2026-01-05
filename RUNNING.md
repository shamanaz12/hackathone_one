# Running the RAG Chatbot Application

## Quick Start

To run the complete RAG chatbot application with the Physical AI & Humanoid Robotics textbook:

### 1. Start the Backend Server

```bash
cd chat-integrated-app/backend
node server.js
```

The backend server will start on `http://localhost:3001`

### 2. Access the Frontend

Open your browser and navigate to:
`chat-integrated-app/frontend/index.html`

Or simply double-click the `index.html` file to open it in your default browser.

### 3. Using the Chatbot

Once both backend and frontend are running:
1. Type your questions about Physical AI or Humanoid Robotics in the chat interface
2. The system will search the textbook content for relevant information
3. You'll receive AI-generated responses based on the textbook content

## Alternative: Python Backend

If you prefer to use the Python backend instead of Node.js:

```bash
cd backend
python -m uvicorn main:app --reload
```

## Data Verification

To verify that the textbook content is properly stored in the vector database:

```bash
python test_qdrant_data.py
```

This will confirm that the 12 textbook documents (intro + 6 chapters) are properly indexed and searchable.

## Troubleshooting

- If the backend doesn't respond, ensure it's running on port 3001
- If you get CORS errors, check that the frontend and backend are properly communicating
- If responses seem irrelevant, the vector search may need tuning
- For API key issues, the system has fallbacks to work without external APIs

## Features

- ✅ Local vector database (no external API required)
- ✅ Full textbook content integration
- ✅ Natural language querying
- ✅ Context-aware responses
- ✅ Persistent chat history
- ✅ Error handling and fallback mechanisms

The RAG chatbot is now ready to answer questions about Physical AI, Humanoid Robotics, ROS 2, Digital Twins, Vision-Language-Action systems, and other topics covered in the textbook!