import React from 'react';
import clsx from 'clsx';
import styles from './LearningObjectives.module.css';

export default function LearningObjectives({ items }) {
  return (
    <div className={clsx('learning-objectives', styles.learningObjectives)}>
      <h3>Learning Objectives</h3>
      <ul>
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </div>
  );
}