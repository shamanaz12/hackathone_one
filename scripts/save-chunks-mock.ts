import { chunkText, createEmbedding } from '../lib/qdrant';

async function processDocs() {
  console.log('Starting to process docs for Qdrant pipeline...');
  
  // Read all markdown files from the docs directory
  const docsDir = require('path').join(process.cwd(), 'docs');
  let totalChunksProcessed = 0;

  // Function to recursively read all markdown files
  async function readMarkdownFiles(dir: string, basePath: string = '') {
    const files = require('fs').readdirSync(dir, { withFileTypes: true });

    for (const file of files) {
      const filePath = require('path').join(dir, file.name);
      
      if (file.isDirectory()) {
        await readMarkdownFiles(filePath, require('path').join(basePath, file.name));
      } else if (file.name.endsWith('.md') || file.name.endsWith('.mdx')) {
        console.log(`Processing file: ${require('path').join(basePath, file.name)}`);
        
        const content = require('fs').readFileSync(filePath, 'utf8');
        
        // Create chunks from the content
        const chunks = chunkText(content);
        
        // Add each chunk with metadata
        const chunksToSave = chunks.map((chunk, index) => ({
          id: `${basePath}/${file.name}-chunk-${index}`,
          content: chunk,
          metadata: {
            source: `${basePath}/${file.name}`,
            chunkIndex: index,
            totalChunks: chunks.length
          }
        }));
        
        // Simulate saving this file's chunks to Qdrant
        if (chunksToSave.length > 0) {
          // Simulate creating embeddings and saving to Qdrant
          for (const chunk of chunksToSave) {
            try {
              const embedding = await createEmbedding(chunk.content);
              console.log(`Mock saved chunk to Qdrant: ${chunk.id}, embedding length: ${embedding.length}`);
            } catch (error) {
              console.error(`Error creating embedding for chunk:`, error);
              continue; // Skip this chunk and continue with the next
            }
          }
          
          totalChunksProcessed += chunksToSave.length;
          console.log(`Mock saved ${chunksToSave.length} chunks from ${require('path').join(basePath, file.name)}. Total: ${totalChunksProcessed}`);
        }
      }
    }
  }

  await readMarkdownFiles(docsDir);

  console.log(`Mock processing completed. Total chunks processed: ${totalChunksProcessed}`);
}

// Run the processing function
processDocs()
  .then(() => {
    console.log('Docs processing completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error processing docs:', error);
    process.exit(1);
  });