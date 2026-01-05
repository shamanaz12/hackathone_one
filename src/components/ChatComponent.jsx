import React, { useState, useEffect, useRef } from 'react';
import chatApiService from '../services/chatApiService';
import './ChatComponent.css';

const ChatComponent = () => {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatId, setChatId] = useState('default'); // Default chat ID
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Load messages from backend on component mount
  useEffect(() => {
    const loadChatHistory = async () => {
      try {
        const response = await chatApiService.getChatHistory(chatId);
        if (response.messages && response.messages.length > 0) {
          // Convert string timestamps back to Date objects
          const messagesWithDates = response.messages.map(msg => ({
            ...msg,
            timestamp: new Date(msg.timestamp)
          }));
          setMessages(messagesWithDates);
        } else {
          // Initialize with a welcome message if no history exists
          const welcomeMessage = {
            id: 'welcome-' + Date.now(),
            text: 'Hello! Welcome to the chat. How can I help you today?',
            sender: 'bot',
            timestamp: new Date(),
            type: 'text'
          };
          setMessages([welcomeMessage]);
        }
      } catch (error) {
        console.error('Error loading chat history:', error);

        // Initialize with a welcome message if there's an error
        const welcomeMessage = {
          id: 'welcome-' + Date.now(),
          text: 'Hello! Welcome to the chat. How can I help you today?',
          sender: 'bot',
          timestamp: new Date(),
          type: 'text'
        };
        setMessages([welcomeMessage]);
      }
    };

    loadChatHistory();
  }, [chatId]);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    // Create user message
    const userMessage = {
      id: 'user-' + Date.now(),
      text: inputText,
      sender: 'user',
      timestamp: new Date(),
      type: 'text'
    };

    // Add user message to the chat immediately
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputText('');
    setIsLoading(true);

    try {
      // Send message to backend
      await chatApiService.sendMessage(inputText, 'user', chatId);

      // Get updated chat history from backend to include bot response
      const response = await chatApiService.getChatHistory(chatId);
      if (response.messages && response.messages.length > 0) {
        // Convert string timestamps back to Date objects
        const messagesWithDates = response.messages.map(msg => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }));
        setMessages(messagesWithDates);
      }
    } catch (error) {
      console.error('Error sending message:', error);

      // Add error message to the chat
      const errorMessage = {
        id: 'error-' + Date.now(),
        text: 'Sorry, there was an error sending your message. Please try again.',
        sender: 'bot',
        timestamp: new Date(),
        type: 'text'
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearChat = async () => {
    const confirmClear = window.confirm('Are you sure you want to clear the chat history?');
    if (confirmClear) {
      try {
        // Create a new chat ID to start fresh
        const newChatId = 'chat-' + Date.now();
        setChatId(newChatId);

        // Initialize with a welcome message
        const welcomeMessage = {
          id: 'welcome-' + Date.now(),
          text: 'Hello! Welcome to the chat. How can I help you today?',
          sender: 'bot',
          timestamp: new Date(),
          type: 'text'
        };
        setMessages([welcomeMessage]);
      } catch (error) {
        console.error('Error clearing chat:', error);
      }
    }
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h2>Chat Application</h2>
        <button onClick={clearChat} className="clear-chat-btn">Clear Chat</button>
      </div>

      <div className="chat-messages">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`message ${message.sender}-message`}
          >
            <div className="message-content">
              <p>{message.text}</p>
              <small className="timestamp">
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </small>
            </div>
          </div>
        ))}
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

      <div className="chat-input-area">
        <textarea
          ref={inputRef}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message here..."
          rows="3"
          disabled={isLoading}
        />
        <button
          onClick={handleSendMessage}
          disabled={!inputText.trim() || isLoading}
          className="send-btn"
        >
          {isLoading ? 'Sending...' : 'Send'}
        </button>
      </div>
    </div>
  );
};

export default ChatComponent;