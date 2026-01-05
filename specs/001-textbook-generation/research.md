# Research: AI-Native Textbook Generation

## Decision: Docusaurus as the Documentation Framework
**Rationale**: Docusaurus is a modern, React-based static site generator specifically designed for documentation. It supports auto-generated sidebars, responsive design, and interactive elements. It's well-maintained, has a strong community, and integrates well with Vercel for deployment.

**Alternatives considered**: 
- GitBook: Less customizable and modern features
- Hugo: More complex setup, less React-focused
- Custom React app: More development time, reinventing existing solutions

## Decision: Vercel for Deployment
**Rationale**: Vercel offers free-tier hosting that aligns with the project's "Free-Tier Friendly Deployment" principle. It provides fast global CDN, automatic builds, and seamless GitHub integration. It's optimized for React/Next.js apps like Docusaurus.

**Alternatives considered**:
- Netlify: Similar features but slightly less optimized for React apps
- GitHub Pages: More limited features and slower performance
- AWS/Azure: More complex setup and costs that exceed free tier

## Decision: Markdown for Content Creation
**Rationale**: Markdown is the standard for documentation content. It's simple, readable, and integrates well with Docusaurus. It allows for easy content creation and maintenance while supporting rich formatting and interactive elements.

**Alternatives considered**:
- HTML: More complex and verbose for content authors
- reStructuredText: Less common and requires different tooling
- LaTeX: More complex for web display

## Decision: React Components for Interactive Elements
**Rationale**: Docusaurus allows embedding React components directly in Markdown, enabling interactive elements like code runners, diagrams, and exercises. This provides a rich learning experience while maintaining content simplicity.

**Alternatives considered**:
- Static content only: Would limit educational value
- External tools: Would complicate the build process
- JavaScript-only components: Less maintainable than React components

## Decision: Auto-Generated Sidebar Navigation
**Rationale**: Docusaurus provides built-in support for auto-generating sidebars from the file structure. This reduces maintenance overhead and ensures navigation stays consistent with content organization.

**Alternatives considered**:
- Manual sidebar configuration: More maintenance overhead
- Custom navigation: More complex implementation