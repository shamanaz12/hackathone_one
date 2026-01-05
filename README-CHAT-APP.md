# Chat Application

This is a complete chat application with both frontend and backend components.

## Features

- Real-time chat UI with message display
- LocalStorage for frontend message persistence
- Backend API with message storage in JSON files
- API endpoints for sending messages and retrieving chat history
- Responsive design with typing indicators

## Project Structure

```
backend/
├── main.py                 # FastAPI application with chat endpoints
├── requirements.txt        # Python dependencies
└── data/chats/            # Directory for storing chat history JSON files

src/
├── components/
│   ├── ChatComponent.jsx   # React chat component
│   └── ChatComponent.css   # Styles for the chat component
└── services/
    └── chatApiService.js   # API service for backend communication
```

## Setup and Installation

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Start the backend server:
   ```bash
   python main.py
   ```
   Or using uvicorn:
   ```bash
   uvicorn main:app --reload
   ```

The backend will be available at `http://localhost:8000`

### Frontend Setup

1. Install Node.js dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:3000` (or as specified by Docusaurus)

## API Endpoints

- `POST /send-message` - Send a new message
  - Request body: `{ "text": "message text", "sender": "user|bot", "chatId": "chat identifier" }`
  - Response: `{ "status": "success", "message": { ...message object } }`

- `GET /chat-history/{chatId}` - Get chat history for a specific chat
  - Response: `{ "chatId": "chat identifier", "messages": [...] }`

- `GET /health` - Health check endpoint
  - Response: `{ "status": "healthy", "timestamp": "datetime" }`

## Testing

To test the backend API functionality:

1. Make sure the backend server is running
2. Run the test script:
   ```bash
   npm run test-chat-api
   ```

## Data Storage

- Frontend: Uses browser's localStorage for temporary message storage
- Backend: Stores chat history in JSON files in `./data/chats/{chatId}.json`

## Integration

The frontend component `ChatComponent.jsx` is integrated with the backend API through the `chatApiService.js` service. It handles:
- Loading chat history from the backend on component mount
- Sending messages to the backend
- Updating the UI with responses from the backend
- Error handling for API failures