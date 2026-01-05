// API service for communicating with the basic chat backend
class ChatApiService {
  constructor(baseURL = 'http://localhost:8000') {
    this.baseURL = baseURL;
  }

  // Send a message to the backend
  async sendMessage(text, sender = 'user', chatId = 'default') {
    try {
      const response = await fetch(`${this.baseURL}/send-message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          sender,
          chatId
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error in sendMessage:', error);
      throw error;
    }
  }

  // Get chat history from the backend
  async getChatHistory(chatId = 'default') {
    try {
      const response = await fetch(`${this.baseURL}/chat-history/${chatId}`);
      
      if (!response.ok) {
        // If the chat doesn't exist yet, return an empty history
        if (response.status === 404) {
          return { chatId, messages: [] };
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error in getChatHistory:', error);
      throw error;
    }
  }

  // Health check for the backend
  async healthCheck() {
    try {
      const response = await fetch(`${this.baseURL}/health`);
      return await response.json();
    } catch (error) {
      console.error('Error in healthCheck:', error);
      return { status: 'unhealthy', error: error.message };
    }
  }
}

// Create a singleton instance
const chatApiService = new ChatApiService();
export default chatApiService;