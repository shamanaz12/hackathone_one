import React, { useState } from 'react';
import clsx from 'clsx';
import styles from './CodeRunner.module.css';

export default function CodeRunner({ children, language }) {
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);

  const runCode = () => {
    setIsRunning(true);
    // In a real implementation, this would connect to a backend service
    // to execute the code in a secure environment
    setTimeout(() => {
      setOutput(`Code executed successfully!\nOutput would appear here in a real implementation.`);
      setIsRunning(false);
    }, 1000);
  };

  const resetOutput = () => {
    setOutput('');
  };

  return (
    <div className={clsx('interactive-element', styles.codeRunner)}>
      <div className={styles.codeHeader}>
        <span className={styles.language}>{language}</span>
        <div className={styles.controls}>
          <button 
            className={clsx('button button--primary button--sm', styles.runButton)} 
            onClick={runCode}
            disabled={isRunning}
          >
            {isRunning ? 'Running...' : 'Run Code'}
          </button>
          <button 
            className={clsx('button button--secondary button--sm', styles.resetButton)} 
            onClick={resetOutput}
          >
            Clear
          </button>
        </div>
      </div>
      <pre className={styles.codeBlock}>
        <code className={`language-${language}`}>
          {children}
        </code>
      </pre>
      {output && (
        <div className={styles.output}>
          <h4>Output:</h4>
          <pre>{output}</pre>
        </div>
      )}
    </div>
  );
}