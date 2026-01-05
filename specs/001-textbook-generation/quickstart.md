# Quickstart Guide: AI-Native Textbook Development

## Prerequisites
- Node.js 18 or higher
- npm or yarn package manager
- Git for version control

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd <repository-name>
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Start the development server**
   ```bash
   npm start
   # or
   yarn start
   ```
   This will start the Docusaurus development server and open the textbook in your browser at `http://localhost:3000`.

4. **Build for production**
   ```bash
   npm build
   # or
   yarn build
   ```
   This will generate the static files in the `build/` directory.

## Adding a New Chapter

1. Create a new directory in the `docs/` folder for your chapter:
   ```
   docs/chapter7/
   ```

2. Add an `index.md` file as the main entry point:
   ```
   docs/chapter7/index.md
   ```

3. Add your chapter content:
   ```
   docs/chapter7/advanced-topics.md
   ```

4. Update the `sidebars.js` file to include your new chapter in the navigation:
   ```js
   module.exports = {
     textbook: [
       // ... existing chapters
       {
         type: 'category',
         label: 'Chapter 7: Advanced Topics',
         items: ['chapter7/index', 'chapter7/advanced-topics'],
       },
     ],
   };
   ```

## Adding Interactive Elements

To add interactive elements like code runners or diagrams, create React components in the `src/components/` directory:

```jsx
// src/components/CodeRunner/index.js
import React from 'react';

export default function CodeRunner({ children, language }) {
  // Implementation for interactive code execution
  return (
    <div className="code-runner">
      <pre><code className={`language-${language}`}>{children}</code></pre>
      {/* Add execution controls */}
    </div>
  );
}
```

Then use the component in your Markdown files:

```markdown
import CodeRunner from '@site/src/components/CodeRunner';

<CodeRunner language="python">
print("Hello, Physical AI!")
</CodeRunner>
```

## Deployment

The textbook is configured for deployment on Vercel:

1. Push your changes to the main branch
2. Vercel will automatically build and deploy the site
3. You can also manually trigger a deployment from the Vercel dashboard

## Troubleshooting

- **Page not loading**: Ensure you're running the development server with `npm start`
- **Build errors**: Check that all Markdown files have proper frontmatter and valid syntax
- **Navigation not updating**: Verify that your new content is added to `sidebars.js`
- **Interactive elements not working**: Ensure React components are properly imported and used