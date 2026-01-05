// API service for communicating with the backend
class ApiService {
  constructor(baseURL = 'http://localhost:8000') {
    this.baseURL = baseURL;
  }

  // Method to send a chat message and receive a response
  async sendChatMessage(question, context = null, user_id = null) {
    try {
      const response = await fetch(`${this.baseURL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // In a real app, you would include the auth token here
          // 'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({
          question,
          context,
          user_id
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error in sendChatMessage:', error);
      throw error;
    }
  }

  // Method to check API health
  async healthCheck() {
    try {
      const response = await fetch(`${this.baseURL}/health`);
      return await response.json();
    } catch (error) {
      console.error('Error in healthCheck:', error);
      throw error;
    }
  }

  // Method to stream chat responses (if backend supports streaming)
  async streamChatMessage(question, context = null, user_id = null, onMessage) {
    try {
      // For true streaming, we use the dedicated streaming endpoint
      const response = await fetch(`${this.baseURL}/chat-stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // In a real app, you would include the auth token here
          // 'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({
          question,
          context,
          user_id
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Process the streaming response
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let sources = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop(); // Keep last incomplete line in buffer

        for (const line of lines) {
          if (line.startsWith('__SOURCES__:')) {
            try {
              // Extract sources from the special message
              const sourcesStr = line.substring(12); // Remove '__SOURCES__:' prefix
              sources = JSON.parse(sourcesStr);
            } catch (e) {
              console.error('Error parsing sources:', e);
            }
          } else if (line.trim() !== '') {
            // Regular message data
            onMessage(line);
          }
        }
      }

      return { sources };
    } catch (error) {
      console.error('Error in streamChatMessage:', error);
      throw error;
    }
  }

  // Helper method to split text into chunks
  _splitIntoChunks(text, chunkSize) {
    const chunks = [];
    for (let i = 0; i < text.length; i += chunkSize) {
      chunks.push(text.substring(i, i + chunkSize));
    }
    return chunks;
  }
}

// Create a singleton instance
const apiService = new ApiService();
export default apiService;