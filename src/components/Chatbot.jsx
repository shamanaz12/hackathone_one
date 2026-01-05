import React, { useState, useEffect, useRef } from 'react';
import apiService from '../services/api';
import { TextSelectionUtil, TextSelectionListener } from '../utils/textSelection';
import './Chatbot.css';

const Chatbot = () => {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Function to scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Function to handle sending a message
  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    // Add user message to the chat
    const userMessage = {
      id: Date.now(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // For streaming, we'll create a bot message that will be updated as chunks arrive
      const initialBotMessage = {
        id: Date.now() + 1,
        text: '',
        sources: [],
        sender: 'bot',
        timestamp: new Date()
      };

      // Add initial bot message to the chat
      setMessages(prev => [...prev, initialBotMessage]);

      // Function to handle each chunk of the streaming response
      const handleStreamChunk = (chunk) => {
        setMessages(prev => {
          const updatedMessages = [...prev];
          const botMessageIndex = updatedMessages.findIndex(msg => msg.id === initialBotMessage.id);

          if (botMessageIndex !== -1) {
            // Regular text chunk
            updatedMessages[botMessageIndex] = {
              ...updatedMessages[botMessageIndex],
              text: updatedMessages[botMessageIndex].text + chunk
            };
          }

          return updatedMessages;
        });
      };

      // Call the backend API using the streaming service
      const result = await apiService.streamChatMessage(inputValue, null, 'user123', handleStreamChunk);

      // Update the sources after streaming is complete
      setMessages(prev => {
        const updatedMessages = [...prev];
        const botMessageIndex = updatedMessages.findIndex(msg => msg.id === initialBotMessage.id);

        if (botMessageIndex !== -1) {
          updatedMessages[botMessageIndex] = {
            ...updatedMessages[botMessageIndex],
            sources: result.sources || []
          };
        }

        return updatedMessages;
      });
    } catch (error) {
      console.error('Error sending message:', error);

      // Add error message to the chat
      const errorMessage = {
        id: Date.now() + 1,
        text: 'Sorry, I encountered an error. Please try again.',
        sender: 'bot',
        timestamp: new Date(),
        isError: true
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Function to handle key press (Enter to send, Shift+Enter for new line)
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Function to handle text selection
  const handleTextSelection = (selectedText) => {
    if (selectedText) {
      // Pre-fill the input with selected text
      setInputValue(prev => prev + selectedText);
    }
  };

  // Add event listener for text selection
  useEffect(() => {
    const textSelectionListener = new TextSelectionListener(handleTextSelection);

    return () => {
      // Cleanup the event listener
      textSelectionListener.destroy();
    };
  }, []);

  return (
    <div className="chatbot-container">
      <div className="chatbot-header">
        <h2>RAG Chatbot</h2>
      </div>
      
      <div className="chatbot-messages">
        {messages.length === 0 ? (
          <div className="welcome-message">
            <p>Hello! I'm your RAG (Retrieval-Augmented Generation) assistant.</p>
            <p>Ask me anything about your documents and knowledge base.</p>
          </div>
        ) : (
          messages.map((message) => (
            <div 
              key={message.id} 
              className={`message ${message.sender}-message`}
            >
              <div className="message-content">
                <p>{message.text}</p>
                {message.sources && message.sources.length > 0 && (
                  <div className="sources">
                    <small>Sources: {message.sources.slice(0, 3).join(', ')}</small>
                  </div>
                )}
                {message.isError && (
                  <small className="error-message">Error occurred while processing your request</small>
                )}
              </div>
            </div>
          ))
        )}
        {isLoading && (
          <div className="message bot-message">
            <div className="message-content">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="chatbot-input-area">
        <textarea
          ref={textareaRef}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message here... (Press Enter to send, Shift+Enter for new line)"
          rows="3"
          disabled={isLoading}
        />
        <button 
          onClick={handleSendMessage} 
          disabled={!inputValue.trim() || isLoading}
          className="send-button"
        >
          {isLoading ? 'Sending...' : 'Send'}
        </button>
      </div>
    </div>
  );
};

export default Chatbot;