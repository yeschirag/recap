import { useId, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, RotateCcw, RotateCw } from 'lucide-react';
import { flashcards, quizQuestions } from './preview-data.js';

export function StudyPanel({
  samples,
  enableSamples,
}: {
  samples: boolean;
  enableSamples(): void;
}) {
  const [mode, setMode] = useState<'cards' | 'quiz'>('cards');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reviewed, setReviewed] = useState<number[]>([]);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selection, setSelection] = useState<number>();
  const [checked, setChecked] = useState(false);
  const cardContentId = useId();
  const card = flashcards[index];
  const question = quizQuestions[answers.length];
  function reset() {
    setAnswers([]);
    setSelection(undefined);
    setChecked(false);
  }
  if (!samples)
    return (
      <div className="desk-empty">
        <h2>A little practice goes a long way.</h2>
        <p>
          Study tools will use your course material once processing is connected. For now, try a
          small programming sample.
        </p>
        <button className="primary" onClick={enableSamples}>
          Load sample study pack
        </button>
      </div>
    );
  return (
    <section className="study-panel" aria-label="Practice workspace">
      <div className="view-title">
        <div>
          <h1>Make it stick.</h1>
          <p>Recall first. Check your understanding next.</p>
        </div>
        <span className="sample-badge">Sample study pack</span>
      </div>
      <div className="segmented" aria-label="Practice type">
        <button aria-pressed={mode === 'cards'} onClick={() => setMode('cards')}>
          Flashcards
        </button>
        <button aria-pressed={mode === 'quiz'} onClick={() => setMode('quiz')}>
          Quick quiz
        </button>
      </div>
      <p className="preview-note">
        Authored examples about binary search. Progress stays on this screen and resets when you
        leave the workspace.
      </p>
      {mode === 'cards' && card ? (
        <div className="flashcard-area">
          <div className="study-meta">
            <span>
              Card {index + 1} of {flashcards.length}
            </span>
            <span>{reviewed.length} reviewed</span>
          </div>
          <button
            className={`flashcard ${flipped ? 'flipped' : ''}`}
            aria-label={flipped ? 'Show question' : 'Reveal answer'}
            aria-describedby={cardContentId}
            onClick={() => setFlipped((value) => !value)}
          >
            <span className="card-side">{flipped ? 'Answer' : 'Question'}</span>
            <span className="card-content" id={cardContentId} aria-live="polite">
              {flipped ? card.answer : card.question}
            </span>
            <span className="card-hint">
              <RotateCw size={15} />
              {flipped ? 'Click to see the question' : 'Click to reveal the answer'}
            </span>
          </button>
          <div className="study-controls">
            <button
              className="icon-button"
              aria-label="Previous card"
              disabled={index === 0}
              onClick={() => {
                setIndex((v) => v - 1);
                setFlipped(false);
              }}
            >
              <ArrowLeft size={19} />
            </button>
            <button
              className="primary"
              disabled={!flipped || reviewed.includes(index)}
              onClick={() => setReviewed((previous) => [...previous, index])}
            >
              <Check size={16} />
              {reviewed.includes(index) ? 'Reviewed' : 'Mark reviewed'}
            </button>
            <button
              className="icon-button"
              aria-label="Next card"
              disabled={index === flashcards.length - 1}
              onClick={() => {
                setIndex((v) => v + 1);
                setFlipped(false);
              }}
            >
              <ArrowRight size={19} />
            </button>
          </div>
          {reviewed.length === flashcards.length && (
            <p className="study-result" role="status">
              All three cards reviewed. Ready to try the quiz?
            </p>
          )}
        </div>
      ) : mode === 'quiz' ? (
        <div className="quiz-area">
          {question ? (
            <>
              <div className="study-meta">
                <span>
                  Question {answers.length + 1} of {quizQuestions.length}
                </span>
                <span>One answer per question</span>
              </div>
              <h2>{question.question}</h2>
              <fieldset className="quiz-options">
                <legend className="sr-only">Choose your answer</legend>
                {question.options.map((option, i) => (
                  <label
                    key={option}
                    className={`quiz-option ${checked && i === question.correct ? 'correct' : ''}`}
                  >
                    <input
                      type="radio"
                      name="quiz-answer"
                      checked={selection === i}
                      disabled={checked}
                      onChange={() => setSelection(i)}
                    />
                    <span>{option}</span>
                    {checked && i === question.correct && <Check size={18} />}
                  </label>
                ))}
              </fieldset>
              {checked && (
                <p className="quiz-explanation" role="status">
                  {selection === question.correct ? 'That’s right. ' : 'Not quite. '}
                  {question.explanation}
                </p>
              )}
              <button
                className="primary"
                disabled={selection === undefined}
                onClick={() => {
                  if (!checked) setChecked(true);
                  else if (selection !== undefined) {
                    setAnswers((previous) => [...previous, selection]);
                    setSelection(undefined);
                    setChecked(false);
                  }
                }}
              >
                {checked
                  ? answers.length === quizQuestions.length - 1
                    ? 'See results'
                    : 'Next question'
                  : 'Check answer'}
                <ArrowRight size={16} />
              </button>
            </>
          ) : (
            <div className="quiz-complete">
              <Check size={32} />
              <h2>You’ve checked the basics.</h2>
              <p>
                You answered{' '}
                {answers.filter((answer, i) => answer === quizQuestions[i]?.correct).length} of{' '}
                {quizQuestions.length} correctly.
              </p>
              <button className="primary" onClick={reset}>
                <RotateCcw size={16} />
                Try again
              </button>
              <button className="quiet" onClick={() => setMode('cards')}>
                Review flashcards
              </button>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
