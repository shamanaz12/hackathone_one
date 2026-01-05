import React, { useState } from 'react';
import clsx from 'clsx';
import styles from './Simulation.module.css';

export default function Simulation({ title, description, onRun, onStop, onReset }) {
  const [isRunning, setIsRunning] = useState(false);
  const [status, setStatus] = useState('Ready');

  const handleRun = () => {
    setIsRunning(true);
    setStatus('Running...');
    if (onRun) onRun();
  };

  const handleStop = () => {
    setIsRunning(false);
    setStatus('Stopped');
    if (onStop) onStop();
  };

  const handleReset = () => {
    setIsRunning(false);
    setStatus('Ready');
    if (onReset) onReset();
  };

  return (
    <div className={clsx('interactive-element', styles.simulation)}>
      <div className={styles.header}>
        <h3>{title}</h3>
        <div className={styles.status}>
          Status: <span className={styles.statusText}>{status}</span>
        </div>
      </div>
      
      {description && (
        <div className={styles.description}>
          {description}
        </div>
      )}
      
      <div className={styles.controls}>
        <button 
          className={clsx('button button--primary', styles.runButton)} 
          onClick={handleRun}
          disabled={isRunning}
        >
          Run Simulation
        </button>
        <button 
          className={clsx('button button--secondary', styles.stopButton)} 
          onClick={handleStop}
          disabled={!isRunning}
        >
          Stop
        </button>
        <button 
          className={clsx('button button--secondary', styles.resetButton)} 
          onClick={handleReset}
        >
          Reset
        </button>
      </div>
      
      <div className={styles.simulationArea}>
        {/* This would contain the actual simulation visualization */}
        <div className={styles.simulationPlaceholder}>
          Simulation visualization would appear here
        </div>
      </div>
    </div>
  );
}