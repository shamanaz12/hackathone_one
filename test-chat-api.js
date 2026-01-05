// Simple test script to verify the chat API functionality
const axios = require('axios');

async function testChatAPI() {
  const baseURL = 'http://localhost:8000';
  const chatId = 'test-chat-' + Date.now();

  console.log('Testing Chat API...\n');

  try {
    // Test health check
    console.log('1. Testing health check endpoint...');
    const healthResponse = await axios.get(`${baseURL}/health`);
    console.log('✓ Health check successful:', healthResponse.data);

    // Test sending a message
    console.log('\n2. Testing send-message endpoint...');
    const messageResponse = await axios.post(`${baseURL}/send-message`, {
      text: 'Hello, this is a test message!',
      sender: 'user',
      chatId: chatId
    });
    console.log('✓ Message sent successfully:', messageResponse.data);

    // Test getting chat history
    console.log('\n3. Testing chat-history endpoint...');
    const historyResponse = await axios.get(`${baseURL}/chat-history/${chatId}`);
    console.log('✓ Chat history retrieved:', historyResponse.data);

    // Send another message to test multiple messages
    console.log('\n4. Testing additional message...');
    const secondMessageResponse = await axios.post(`${baseURL}/send-message`, {
      text: 'This is a second test message!',
      sender: 'user',
      chatId: chatId
    });
    console.log('✓ Second message sent successfully:', secondMessageResponse.data);

    // Get updated history
    console.log('\n5. Testing updated chat history...');
    const updatedHistoryResponse = await axios.get(`${baseURL}/chat-history/${chatId}`);
    console.log('✓ Updated chat history retrieved. Message count:', updatedHistoryResponse.data.messages.length);

    console.log('\n✓ All tests passed successfully!');
  } catch (error) {
    console.error('\n✗ Test failed:', error.response?.data || error.message);
  }
}

// Run the test
testChatAPI();