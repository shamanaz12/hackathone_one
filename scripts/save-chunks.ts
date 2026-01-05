import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { chunkText, saveChunksToQdrant } from '../lib/qdrant';

async function processDocs() {
  console.log('Starting to process docs for Qdrant pipeline...');
  
  // Read all markdown files from the docs directory
  const docsDir = join(process.cwd(), 'docs');
  let totalChunksProcessed = 0;

  // Function to recursively read all markdown files
  async function readMarkdownFiles(dir: string, basePath: string = '') {
    const files = readdirSync(dir, { withFileTypes: true });

    for (const file of files) {
      const filePath = join(dir, file.name);
      
      if (file.isDirectory()) {
        await readMarkdownFiles(filePath, join(basePath, file.name));
      } else if (file.name.endsWith('.md') || file.name.endsWith('.mdx')) {
        console.log(`Processing file: ${join(basePath, file.name)}`);
        
        const content = readFileSync(filePath, 'utf8');
        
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
        
        // Save this file's chunks to Qdrant
        if (chunksToSave.length > 0) {
          const savedCount = await saveChunksToQdrant(chunksToSave);
          totalChunksProcessed += savedCount;
          console.log(`Saved ${savedCount} chunks from ${join(basePath, file.name)} to Qdrant. Total: ${totalChunksProcessed}`);
        }
        
        // Clear the content to free memory (commenting out to avoid error)
        // content = null;
      }
    }
  }

  await readMarkdownFiles(docsDir);

  console.log(`Processing completed. Total chunks saved to Qdrant: ${totalChunksProcessed}`);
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