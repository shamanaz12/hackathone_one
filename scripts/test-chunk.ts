import { chunkText } from '../lib/qdrant';

// Test the chunkText function
const testText = `# Chapter 1: Introduction to Physical AI

This chapter introduces the fundamental concepts of Physical AI - the intersection of artificial intelligence and physical systems. Physical AI encompasses the development of intelligent systems that interact with the physical world, combining perception, reasoning, and action in real-world environments.

## Learning Objectives

After completing this chapter, you will be able to:
- Define Physical AI and distinguish it from traditional AI
- Identify key components of Physical AI systems
- Understand the relationship between Physical AI and robotics
- Recognize applications of Physical AI in various domains

## Prerequisites

- Basic understanding of artificial intelligence concepts
- Familiarity with robotics fundamentals (optional but helpful)

## Table of Contents

- [What is Physical AI?](what-is-physical-ai)
- [Key Components](key-components)
- [Applications](applications)
- [Challenges and Opportunities](challenges-opportunities)`;

console.log('Testing chunkText function...');
try {
  const chunks = chunkText(testText, 500, 50);
  console.log(`Generated ${chunks.length} chunks`);
  console.log('First chunk:', chunks[0]);
  console.log('Second chunk (if exists):', chunks.length > 1 ? chunks[1] : 'N/A');
} catch (error) {
  console.error('Error in chunkText:', error);
}