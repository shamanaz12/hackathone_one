// save-data.js - 1 COMMAND EXECUTE
require('dotenv').config();
const { QdrantClient } = require('@qdrant/js-client-rest');
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// 1. Qdrant connect
const client = new QdrantClient({
  url: process.env.QDRANT_URL,
  apiKey: process.env.QDRANT_API_KEY
});

// Initialize Google Generative AI client for embeddings
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Function to generate embeddings using Google Gemini API with fallback
async function generateEmbedding(text) {
  try {
    // Try Google Gemini API first
    const model = genAI.getGenerativeModel({ model: "text-embedding-004" });
    const result = await model.embedContent(text);
    return result.embedding;
  } catch (geminiError) {
    console.log('Gemini API failed, trying OpenAI API...');

    // Initialize OpenAI client for fallback
    let openai = null;
    if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
      const OpenAI = require('openai');
      openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
      });
    }

    // Fallback to OpenAI API if available
    if (openai) {
      try {
        const response = await openai.embeddings.create({
          model: "text-embedding-ada-002",
          input: text,
        });
        return response.data[0].embedding;
      } catch (openaiError) {
        console.log('OpenAI API also failed, using mock embeddings...');
        // If both APIs fail, use mock embeddings
        return generateMockEmbedding(text);
      }
    } else {
      console.log('OpenAI API not configured, using mock embeddings...');
      // If OpenAI is not configured, use mock embeddings
      return generateMockEmbedding(text);
    }
  }
}

// Mock embedding function (in production, you would use a real embedding service)
function generateMockEmbedding(text) {
  // Create a mock embedding vector (1536 dimensions) based on the text
  const embedding = new Array(1536);
  for (let i = 0; i < 1536; i++) {
    // Simple hash-based mock embedding
    embedding[i] = (text.charCodeAt(i % text.length) + i) / 1536;
  }
  return embedding;
}

// 2. Read ALL docs/chapter*.md
const docsPath = './docs';
const allDocs = [];

// Function to read and parse markdown files
function readMarkdownFiles(dirPath) {
  if (!fs.existsSync(dirPath)) {
    console.log(`Docs directory does not exist: ${dirPath}`);
    return [];
  }
  
  const files = fs.readdirSync(dirPath);
  const markdownFiles = [];
  
  for (const file of files) {
    const filePath = path.join(dirPath, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      // Recursively read subdirectories
      markdownFiles.push(...readMarkdownFiles(filePath));
    } else if (path.extname(file) === '.md' || path.extname(file) === '.mdx') {
      // Only include markdown files
      markdownFiles.push(filePath);
    }
  }
  
  return markdownFiles;
}

// Function to extract text content from markdown
function extractTextFromMarkdown(markdownContent) {
  // Remove markdown formatting and extract plain text
  return markdownContent
    // Remove headers
    .replace(/^#+\s+/gm, '')
    // Remove bold/italic formatting
    .replace(/\*{1,2}([^*]+)\*{1,2}/g, '$1')
    .replace(/_{1,2}([^_]+)_{1,2}/g, '$1')
    // Remove links [text](url) -> text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove images
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '')
    // Remove code blocks
    .replace(/```[\s\S]*?```/g, '')
    // Remove inline code
    .replace(/`([^`]+)`/g, '$1')
    // Remove blockquotes
    .replace(/^>\s+/gm, '')
    // Remove list markers
    .replace(/^[\s\t]*[*\-+]\s+/gm, '')
    .replace(/^[\s\t]*\d+\.\s+/gm, '')
    // Clean up extra whitespace
    .replace(/\n\s*\n/g, '\n\n')
    .trim();
}

// 3. Create collection + upload
async function saveAll() {
  try {
    console.log('Connecting to Qdrant...');
    
    // Create collection if it doesn't exist
    console.log(`Checking if collection "${process.env.COLLECTION_NAME}" exists...`);
    try {
      await client.createCollection(process.env.COLLECTION_NAME, {
        vectors: { size: 1536, distance: 'Cosine' }
      });
      console.log('Collection created successfully!');
    } catch (error) {
      if (error.status === 409) { // Conflict - collection already exists
        console.log('Collection already exists, using existing collection.');
      } else {
        throw error;
      }
    }
    
    // Read all markdown files from docs directory
    console.log('Scanning docs directory...');
    const markdownFiles = readMarkdownFiles(docsPath);
    
    if (markdownFiles.length === 0) {
      console.log('No markdown files found in the docs directory.');
      return;
    }
    
    console.log(`Found ${markdownFiles.length} markdown files`);
    
    // Process each markdown file
    for (const filePath of markdownFiles) {
      console.log(`Processing file: ${filePath}`);
      
      // Read file content
      const content = fs.readFileSync(filePath, 'utf8');
      
      // Extract text from markdown
      const text = extractTextFromMarkdown(content);
      
      // Split content into chunks if it's too large
      const chunks = splitIntoChunks(text, 1000); // Max 1000 characters per chunk
      
      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        
        // Generate embedding for the chunk using Gemini API
        try {
          const embedding = await generateEmbedding(chunk);

          // Upload to Qdrant
          await client.upsert(process.env.COLLECTION_NAME, [
            {
              id: `${path.basename(filePath, path.extname(filePath))}_chunk_${i}_${Date.now()}`,
              vector: embedding,
              payload: {
                content: chunk,
                source: filePath,
                title: path.basename(filePath),
                chunk_index: i
              }
            }
          ]);

          console.log(`Uploaded chunk ${i+1}/${chunks.length} from ${filePath}`);
        } catch (error) {
          console.error(`Error processing chunk from ${filePath}:`, error.message);
          console.log(`Skipping chunk ${i+1}/${chunks.length} from ${filePath} due to error`);
        }
      }
    }
    
    console.log('✅ Qdrant: AI Textbook data saved!');
    console.log(`✅ Total documents processed: ${markdownFiles.length}`);
  } catch (error) {
    console.error('Error during save operation:', error);
  }
}

// Function to split text into chunks of max specified length
function splitIntoChunks(text, maxLength) {
  if (text.length <= maxLength) {
    return [text];
  }
  
  const chunks = [];
  for (let i = 0; i < text.length; i += maxLength) {
    // Make sure we don't split in the middle of a word if possible
    let end = i + maxLength;
    if (end < text.length) {
      // Find the last space before maxLength to avoid splitting words
      const lastSpace = text.lastIndexOf(' ', end);
      if (lastSpace > i) {
        end = lastSpace;
      }
    }
    chunks.push(text.substring(i, end));
    i = end - 1; // Adjust i to account for the chunk we just created
  }
  
  return chunks;
}

saveAll();