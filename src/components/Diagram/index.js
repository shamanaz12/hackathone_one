import React, { useState } from 'react';
import clsx from 'clsx';
import styles from './Diagram.module.css';

export default function Diagram({ title, description, svgContent, width = "100%", height = "400px" }) {
  const [showDescription, setShowDescription] = useState(false);

  return (
    <div className={clsx('interactive-element', styles.diagram)}>
      <div className={styles.header}>
        <h3>{title}</h3>
        <button 
          className={clsx('button button--sm', styles.descriptionButton)} 
          onClick={() => setShowDescription(!showDescription)}
        >
          {showDescription ? 'Hide Description' : 'Show Description'}
        </button>
      </div>
      
      {showDescription && description && (
        <div className={styles.description}>
          {description}
        </div>
      )}
      
      <div 
        className={styles.svgContainer}
        style={{ width, height }}
        dangerouslySetInnerHTML={{ __html: svgContent }} 
      />
    </div>
  );
}