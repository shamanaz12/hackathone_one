import React, { useState } from 'react';
import clsx from 'clsx';
import styles from './Quiz.module.css';

export default function Quiz({ title, questions }) {
  const [answers, setAnswers] = useState(Array(questions.length).fill(null));
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const handleAnswerChange = (questionIndex, value) => {
    if (!submitted) {
      const newAnswers = [...answers];
      newAnswers[questionIndex] = value;
      setAnswers(newAnswers);
    }
  };

  const handleSubmit = () => {
    let correctCount = 0;
    questions.forEach((question, index) => {
      if (answers[index] === question.correctAnswer) {
        correctCount++;
      }
    });
    
    setScore(correctCount);
    setSubmitted(true);
  };

  const handleReset = () => {
    setAnswers(Array(questions.length).fill(null));
    setSubmitted(false);
    setScore(0);
  };

  return (
    <div className={clsx('interactive-element', styles.quiz)}>
      <h3>Quiz: {title}</h3>
      
      {questions.map((question, qIndex) => (
        <div key={qIndex} className={styles.question}>
          <h4>Question {qIndex + 1}: {question.text}</h4>
          
          <div className={styles.options}>
            {question.options.map((option, oIndex) => (
              <div key={oIndex} className={styles.option}>
                <label>
                  <input
                    type="radio"
                    name={`question-${qIndex}`}
                    value={option}
                    checked={answers[qIndex] === option}
                    onChange={() => handleAnswerChange(qIndex, option)}
                    disabled={submitted}
                  />
                  <span className={styles.optionText}>{option}</span>
                </label>
              </div>
            ))}
          </div>
          
          {submitted && answers[qIndex] !== null && (
            <div className={clsx(styles.feedback, {
              [styles.correct]: answers[qIndex] === question.correctAnswer,
              [styles.incorrect]: answers[qIndex] !== question.correctAnswer
            })}>
              {answers[qIndex] === question.correctAnswer 
                ? '✓ Correct!' 
                : `✗ Incorrect. The correct answer is: ${question.correctAnswer}`}
              {answers[qIndex] !== question.correctAnswer && question.explanation && (
                <div className={styles.explanation}>
                  <strong>Explanation:</strong> {question.explanation}
                </div>
              )}
            </div>
          )}
        </div>
      ))}
      
      {!submitted ? (
        <button 
          className={clsx('button button--primary', styles.submitButton)} 
          onClick={handleSubmit}
        >
          Submit Quiz
        </button>
      ) : (
        <div className={styles.results}>
          <h4>Results: {score} out of {questions.length} correct</h4>
          <button 
            className={clsx('button button--secondary', styles.resetButton)} 
            onClick={handleReset}
          >
            Retake Quiz
          </button>
        </div>
      )}
    </div>
  );
}