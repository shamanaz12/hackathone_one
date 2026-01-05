// Chat UI JavaScript
class ChatApp {
    constructor() {
        this.currentChatId = null;
        this.backendUrl = 'http://localhost:3001';
        
        // DOM elements
        this.chatMessagesEl = document.getElementById('chatMessages');
        this.messageInputEl = document.getElementById('messageInput');
        this.sendBtnEl = document.getElementById('sendBtn');
        this.chatSelectEl = document.getElementById('chatSelect');
        this.newChatBtnEl = document.getElementById('newChatBtn');
        
        // Initialize the app
        this.init();
    }
    
    init() {
        // Load available chats
        this.loadAvailableChats();
        
        // Set up event listeners
        this.sendBtnEl.addEventListener('click', () => this.handleSendMessage());
        this.messageInputEl.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.handleSendMessage();
            }
        });
        
        this.chatSelectEl.addEventListener('change', (e) => {
            this.switchChat(e.target.value);
        });
        
        this.newChatBtnEl.addEventListener('click', () => {
            this.createNewChat();
        });
        
        // Load the first chat if available
        if (this.chatSelectEl.options.length > 1) {
            this.chatSelectEl.selectedIndex = 1;
            this.switchChat(this.chatSelectEl.value);
        } else {
            this.createNewChat();
        }
    }
    
    // Load available chats from localStorage and backend
    async loadAvailableChats() {
        try {
            // Clear existing options except the first one
            this.chatSelectEl.innerHTML = '<option value="">Select a chat...</option>';
            
            // Load from backend
            const response = await fetch(`${this.backendUrl}/chats`);
            const { chatIds } = await response.json();
            
            // Add options to the select element
            chatIds.forEach(chatId => {
                const option = document.createElement('option');
                option.value = chatId;
                option.textContent = `Chat ${chatId.substring(0, 8)}...`;
                this.chatSelectEl.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading available chats:', error);
            this.showError('Failed to load available chats');
        }
    }
    
    // Create a new chat
    createNewChat() {
        const newChatId = this.generateChatId();
        
        // Add to select dropdown
        const option = document.createElement('option');
        option.value = newChatId;
        option.textContent = `Chat ${newChatId.substring(0, 8)}...`;
        this.chatSelectEl.appendChild(option);
        
        // Select the new chat
        this.chatSelectEl.value = newChatId;
        this.switchChat(newChatId);
    }
    
    // Switch to a different chat
    async switchChat(chatId) {
        if (!chatId) return;
        
        this.currentChatId = chatId;
        this.clearChatDisplay();
        
        try {
            // Load chat history from backend
            const response = await fetch(`${this.backendUrl}/chat/${chatId}`);
            const { messages } = await response.json();
            
            // Display messages
            messages.forEach(message => {
                this.displayMessage(message);
            });
            
            // Scroll to bottom
            this.scrollToBottom();
        } catch (error) {
            console.error('Error loading chat history:', error);
            this.showError('Failed to load chat history');
        }
    }
    
    // Handle sending a message
    async handleSendMessage() {
        const text = this.messageInputEl.value.trim();
        if (!text || !this.currentChatId) return;
        
        // Create user message object
        const userMessage = {
            id: this.generateMessageId(),
            text,
            sender: 'user',
            timestamp: new Date().toISOString(),
            type: 'text'
        };
        
        // Display the message immediately
        this.displayMessage(userMessage);
        
        // Clear input
        this.messageInputEl.value = '';
        
        // Save to backend
        try {
            await fetch(`${this.backendUrl}/message`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    text,
                    sender: 'user',
                    chatId: this.currentChatId
                })
            });
        } catch (error) {
            console.error('Error sending message:', error);
            this.showError('Failed to send message');
        }
        
        // Show typing indicator
        this.showTypingIndicator();
        
        // Simulate bot response after a delay (1-2 seconds)
        setTimeout(async () => {
            this.hideTypingIndicator();
            
            try {
                // In a real app, this would be the actual response from the backend
                // For now, we'll simulate a response
                const botResponse = {
                    id: this.generateMessageId(),
                    text: `You said: "${text}". This is a simulated response from the chatbot.`,
                    sender: 'bot',
                    timestamp: new Date().toISOString(),
                    type: 'text'
                };
                
                // Display the bot response
                this.displayMessage(botResponse);
                
                // Save bot response to backend
                await fetch(`${this.backendUrl}/message`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        text: botResponse.text,
                        sender: 'bot',
                        chatId: this.currentChatId
                    })
                });
            } catch (error) {
                console.error('Error with bot response:', error);
                this.showError('Failed to get bot response');
            }
        }, 1000 + Math.random() * 1000); // Random delay between 1-2 seconds
    }
    
    // Display a message in the chat
    displayMessage(message) {
        const messageEl = document.createElement('div');
        messageEl.classList.add('message');
        messageEl.classList.add(`${message.sender}-message`);
        
        const timestamp = new Date(message.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
        });
        
        messageEl.innerHTML = `
            <div class="message-content">
                <p>${this.escapeHtml(message.text)}</p>
                <small class="timestamp">${timestamp}</small>
            </div>
        `;
        
        this.chatMessagesEl.appendChild(messageEl);
        this.scrollToBottom();
    }
    
    // Show typing indicator
    showTypingIndicator() {
        const typingEl = document.createElement('div');
        typingEl.classList.add('message', 'bot-message');
        typingEl.id = 'typing-indicator';
        typingEl.innerHTML = `
            <div class="message-content">
                <div class="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;
        
        this.chatMessagesEl.appendChild(typingEl);
        this.scrollToBottom();
    }
    
    // Hide typing indicator
    hideTypingIndicator() {
        const typingEl = document.getElementById('typing-indicator');
        if (typingEl) {
            typingEl.remove();
        }
    }
    
    // Clear chat display
    clearChatDisplay() {
        this.chatMessagesEl.innerHTML = '';
    }
    
    // Scroll to bottom of chat
    scrollToBottom() {
        this.chatMessagesEl.scrollTop = this.chatMessagesEl.scrollHeight;
    }
    
    // Generate a unique chat ID
    generateChatId() {
        return 'chat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    // Generate a unique message ID
    generateMessageId() {
        return 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    // Show error message
    showError(message) {
        const errorEl = document.createElement('div');
        errorEl.classList.add('error-message');
        errorEl.textContent = message;
        
        this.chatMessagesEl.appendChild(errorEl);
        this.scrollToBottom();
        
        // Remove error message after 5 seconds
        setTimeout(() => {
            errorEl.remove();
        }, 5000);
    }
    
    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the chat app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new ChatApp();
});