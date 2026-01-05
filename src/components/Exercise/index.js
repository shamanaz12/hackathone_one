import React, { useState } from 'react';
import clsx from 'clsx';
import styles from './Exercise.module.css';

export default function Exercise({ question, options, correctAnswer, explanation }) {
  const [selectedOption, setSelectedOption] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [feedback, setFeedback] = useState('');

  const handleOptionChange = (option) => {
    if (!submitted) {
      setSelectedOption(option);
    }
  };

  const handleSubmit = () => {
    if (selectedOption === null) {
      setFeedback('Please select an option.');
      return;
    }

    if (selectedOption === correctAnswer) {
      setFeedback('Correct! Well done.');
    } else {
      setFeedback(`Incorrect. The correct answer is: ${correctAnswer}`);
    }
    
    setSubmitted(true);
  };

  const handleReset = () => {
    setSelectedOption(null);
    setSubmitted(false);
    setFeedback('');
  };

  return (
    <div className={clsx('interactive-element', styles.exercise)}>
      <h3>Exercise: {question}</h3>
      
      <div className={styles.options}>
        {options.map((option, index) => (
          <div key={index} className={styles.option}>
            <label>
              <input
                type="radio"
                name="exercise-option"
                value={option}
                checked={selectedOption === option}
                onChange={() => handleOptionChange(option)}
                disabled={submitted}
              />
              <span className={styles.optionText}>{option}</span>
            </label>
          </div>
        ))}
      </div>
      
      <div className={styles.controls}>
        <button 
          className={clsx('button button--primary', styles.submitButton)} 
          onClick={handleSubmit}
          disabled={submitted}
        >
          Submit
        </button>
        <button 
          className={clsx('button button--secondary', styles.resetButton)} 
          onClick={handleReset}
        >
          Reset
        </button>
      </div>
      
      {feedback && (
        <div className={clsx(styles.feedback, {
          [styles.correct]: feedback.startsWith('Correct'),
          [styles.incorrect]: feedback.startsWith('Incorrect')
        })}>
          {feedback}
          {submitted && explanation && (
            <div className={styles.explanation}>
              <strong>Explanation:</strong> {explanation}
            </div>
          )}
        </div>
      )}
    </div>
  );
}