# Chat Integrated Application

A complete chat application with both frontend and backend components that runs locally.

## Features

- Offline support using localStorage
- Chat history persistence using JSON files
- Message syncing between frontend and backend
- Responsive UI
- Error handling
- Chat ID based conversation separation
- Real-time response simulation

## Project Structure

```
chat-integrated-app/
├── backend/
│   ├── server.js          # Express.js backend server
│   ├── package.json       # Backend dependencies
│   └── data/
│       └── chats/         # Directory for storing chat history JSON files
└── frontend/
    ├── index.html         # Main HTML file
    ├── style.css          # Styling for the chat UI
    └── chat-ui.js         # Frontend JavaScript logic
```

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd chat-integrated-app/backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the backend server:
   ```bash
   npm start
   ```
   
   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

The backend will run on `http://localhost:3001`

### Frontend Setup

1. Open `chat-integrated-app/frontend/index.html` in your web browser directly, or serve it using a local server:
   ```bash
   # If you have Python installed
   cd chat-integrated-app/frontend
   python -m http.server 3000
   ```
   
   Or using Node.js with `serve` package:
   ```bash
   # Install serve globally if you don't have it
   npm install -g serve
   
   # Serve the frontend
   cd chat-integrated-app/frontend
   serve -p 3000
   ```

2. Open your browser and go to `http://localhost:3000`

## API Endpoints

- `GET /chat/:chatId` - Get chat history for a specific chat ID
- `POST /message` - Send a new message
- `GET /chats` - Get list of all available chat IDs
- `GET /health` - Health check endpoint

## How It Works

1. User types a message in the frontend
2. Frontend stores the message temporarily in localStorage
3. Frontend sends the message to the backend
4. Backend processes the message and saves it to a JSON file
5. Backend sends a simulated response after 1-2 seconds
6. Frontend receives the response and displays it
7. Frontend updates localStorage with the new messages

## Key Implementation Details

- **Frontend Storage**: Uses localStorage for temporary message storage
- **Backend Storage**: Uses JSON files in the `data/chats/` directory
- **CORS**: Enabled for cross-origin requests
- **Chat Separation**: Each conversation has a unique ID
- **Real-time Simulation**: Bot responses are simulated with 1-2 second delays
- **Responsive UI**: Works on both desktop and mobile devices

## Troubleshooting

- Make sure the backend server is running on port 3001 before using the frontend
- If you get CORS errors, ensure the backend is running
- Chat history is stored in JSON files in the `backend/data/chats/` directory