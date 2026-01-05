import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import Chatbot from '../Chatbot';

// Mock the API service
jest.mock('../../services/api', () => ({
  sendChatMessage: jest.fn()
}));

// Mock the text selection utilities
jest.mock('../../utils/textSelection', () => ({
  TextSelectionUtil: {},
  TextSelectionListener: jest.fn().mockImplementation((callback) => ({
    destroy: jest.fn()
  }))
}));

describe('Chatbot Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders chatbot container', () => {
    render(<Chatbot />);
    
    expect(screen.getByText('RAG Chatbot')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/type your message/i)).toBeInTheDocument();
  });

  test('allows user to type and send a message', async () => {
    // Mock the API response
    const mockApiResponse = {
      response: 'This is a test response',
      sources: ['source1', 'source2']
    };
    
    const { sendChatMessage } = require('../../services/api');
    sendChatMessage.mockResolvedValue(mockApiResponse);
    
    render(<Chatbot />);
    
    // Type a message
    const input = screen.getByPlaceholderText(/type your message/i);
    fireEvent.change(input, { target: { value: 'Hello, world!' } });
    
    // Click send button
    const sendButton = screen.getByText('Send');
    fireEvent.click(sendButton);
    
    // Wait for the response to be displayed
    await waitFor(() => {
      expect(screen.getByText('Hello, world!')).toBeInTheDocument();
      expect(screen.getByText('This is a test response')).toBeInTheDocument();
    });
    
    // Verify the API was called
    expect(sendChatMessage).toHaveBeenCalledWith('Hello, world!', null, 'user123');
  });

  test('shows loading state when sending message', async () => {
    // Mock the API to take some time
    const { sendChatMessage } = require('../../services/api');
    sendChatMessage.mockImplementation(() => new Promise(resolve => {
      setTimeout(() => resolve({ response: 'Delayed response' }), 100);
    }));
    
    render(<Chatbot />);
    
    // Type a message
    const input = screen.getByPlaceholderText(/type your message/i);
    fireEvent.change(input, { target: { value: 'Test message' } });
    
    // Click send button
    const sendButton = screen.getByText('Send');
    fireEvent.click(sendButton);
    
    // Check that loading state is shown
    expect(screen.getByText('Sending...')).toBeInTheDocument();
    
    // Wait for the response to be displayed
    await waitFor(() => {
      expect(screen.getByText('Test message')).toBeInTheDocument();
      expect(screen.getByText('Delayed response')).toBeInTheDocument();
    });
  });

  test('shows error message when API call fails', async () => {
    // Mock the API to throw an error
    const { sendChatMessage } = require('../../services/api');
    sendChatMessage.mockRejectedValue(new Error('API Error'));
    
    render(<Chatbot />);
    
    // Type a message
    const input = screen.getByPlaceholderText(/type your message/i);
    fireEvent.change(input, { target: { value: 'Test message' } });
    
    // Click send button
    const sendButton = screen.getByText('Send');
    fireEvent.click(sendButton);
    
    // Wait for the error message to be displayed
    await waitFor(() => {
      expect(screen.getByText('Sorry, I encountered an error. Please try again.')).toBeInTheDocument();
    });
  });

  test('disables send button when input is empty', () => {
    render(<Chatbot />);
    
    const sendButton = screen.getByText('Send');
    expect(sendButton).toBeDisabled();
    
    // Type a message
    const input = screen.getByPlaceholderText(/type your message/i);
    fireEvent.change(input, { target: { value: 'Test' } });
    
    expect(sendButton).not.toBeDisabled();
  });

  test('handles Enter key to send message', async () => {
    // Mock the API response
    const mockApiResponse = {
      response: 'Response to enter key test'
    };
    
    const { sendChatMessage } = require('../../services/api');
    sendChatMessage.mockResolvedValue(mockApiResponse);
    
    render(<Chatbot />);
    
    // Type a message
    const input = screen.getByPlaceholderText(/type your message/i);
    fireEvent.change(input, { target: { value: 'Enter key test' } });
    
    // Press Enter key
    fireEvent.keyPress(input, { key: 'Enter', code: 'Enter', char: 'Enter' });
    
    // Wait for the response to be displayed
    await waitFor(() => {
      expect(screen.getByText('Enter key test')).toBeInTheDocument();
      expect(screen.getByText('Response to enter key test')).toBeInTheDocument();
    });
  });
});