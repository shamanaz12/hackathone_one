const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Create data directory if it doesn't exist
const dataDir = path.join(__dirname, 'data', 'chats');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Helper function to get chat file path
const getChatFilePath = (chatId) => {
    return path.join(dataDir, `${chatId}.json`);
};

// Helper function to load chat history
const loadChatHistory = (chatId) => {
    const filePath = getChatFilePath(chatId);
    if (fs.existsSync(filePath)) {
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data);
    }
    return [];
};

// Helper function to save chat history
const saveChatHistory = (chatId, messages) => {
    const filePath = getChatFilePath(chatId);
    fs.writeFileSync(filePath, JSON.stringify(messages, null, 2));
};

// API Routes

// Get chat history
app.get('/chat/:chatId', (req, res) => {
    try {
        const { chatId } = req.params;
        const messages = loadChatHistory(chatId);
        res.json({ chatId, messages });
    } catch (error) {
        console.error('Error loading chat history:', error);
        res.status(500).json({ error: 'Failed to load chat history' });
    }
});

// Send a new message
app.post('/message', (req, res) => {
    try {
        const { text, sender, chatId } = req.body;
        
        if (!text || !sender || !chatId) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Load existing messages
        const messages = loadChatHistory(chatId);
        
        // Create new message
        const newMessage = {
            id: uuidv4(),
            text,
            sender,
            timestamp: new Date().toISOString(),
            type: 'text'
        };
        
        // Add message to history
        messages.push(newMessage);
        
        // Save updated history
        saveChatHistory(chatId, messages);
        
        res.json({ success: true, message: newMessage });
    } catch (error) {
        console.error('Error saving message:', error);
        res.status(500).json({ error: 'Failed to save message' });
    }
});

// Get all available chat IDs
app.get('/chats', (req, res) => {
    try {
        const files = fs.readdirSync(dataDir);
        const chatIds = files
            .filter(file => file.endsWith('.json'))
            .map(file => path.basename(file, '.json'));
        
        res.json({ chatIds });
    } catch (error) {
        console.error('Error fetching chat IDs:', error);
        res.status(500).json({ error: 'Failed to fetch chat IDs' });
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
    console.log(`Chat backend server running on http://localhost:${PORT}`);
});