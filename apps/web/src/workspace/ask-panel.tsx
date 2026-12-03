import { useState } from 'react';
import { ArrowUp, BookOpen, Bookmark, Check, FileText } from 'lucide-react';
import { sampleQuestion } from './preview-data.js';

export function AskPanel({
  samples,
  onSource,
  showAnswer,
  onSample,
  saved,
  onSave,
}: {
  samples: boolean;
  onSource(): void;
  showAnswer: boolean;
  onSample(): void;
  saved: boolean;
  onSave(): void;
}) {
  const [draft, setDraft] = useState('');
  const [submitted, setSubmitted] = useState('');
  return (
    <section className="ask-panel" aria-label="Ask workspace">
      <div className="view-title">
        <div>
          <h1>Follow your curiosity.</h1>
          <p>Understand the answer. Go back to the source.</p>
        </div>
        <span className="sample-badge">Q&A preview</span>
      </div>
      <div className="ask-layout">
        <div className="conversation">
          {samples && showAnswer ? (
            <>
              <div className="question-message">
                <span>You · Sample question</span>
                <h2>{sampleQuestion}</h2>
              </div>
              <article className="answer-message" aria-label="Sample answer">
                <div className="answer-byline">
                  <span className="mini-wordmark">r.</span>
                  <strong>Recap</strong>
                  <span>Written example, not generated</span>
                </div>
                <p>
                  Each comparison cuts the remaining search space roughly in half. You keep the half
                  that could contain the target and discard the other.
                </p>
                <div
                  className="halving-example"
                  aria-label="Search space halves from 16 to 8 to 4 to 2 to 1"
                >
                  16 <span>→</span> 8 <span>→</span> 4 <span>→</span> 2 <span>→</span> 1
                </div>
                <p>
                  After <em>k</em> steps, about <em>n / 2ᵏ</em> items remain. Setting that to 1
                  gives <em>k ≈ log₂(n)</em>. With constant-time indexed access, this makes the
                  worst-case running time <strong>O(log n)</strong>.
                </p>
                <button className="citation-link" onClick={onSource}>
                  <FileText size={15} />
                  Algorithms & complexity · p. 2<BookOpen size={14} />
                </button>
                <p className="answer-footnote">
                  The sequence must already be sorted. Sorting it first is a separate cost.
                </p>
                <div className="answer-actions">
                  <button className="text-button" aria-pressed={saved} onClick={onSave}>
                    {saved ? <Check size={15} /> : <Bookmark size={15} />}
                    {saved ? 'Saved for this visit' : 'Save answer'}
                  </button>
                  <button className="text-button" onClick={onSource}>
                    Check the source
                  </button>
                </div>
              </article>
            </>
          ) : (
            <div className="ask-welcome">
              <span className="large-wordmark" aria-hidden="true">
                r.
              </span>
              <h2>Start with a good question.</h2>
              <p>Answers will draw on the material in this section, with pages you can check.</p>
              {samples && (
                <button className="suggested-question" onClick={onSample}>
                  {sampleQuestion}
                  <ArrowUp size={16} />
                </button>
              )}
            </div>
          )}
          {submitted && (
            <div className="draft-message" role="status">
              <strong>Your question</strong>
              <p>{submitted}</p>
              <p className="preview-note">
                This is a UI preview. Q&A is not connected yet, so no answer has been generated or
                saved.
              </p>
            </div>
          )}
          <form
            className="ask-composer"
            onSubmit={(event) => {
              event.preventDefault();
              if (draft.trim()) {
                setSubmitted(draft.trim());
                setDraft('');
              }
            }}
          >
            <label className="sr-only" htmlFor="course-question">
              Ask about this course
            </label>
            <textarea
              id="course-question"
              rows={2}
              maxLength={2000}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="What would you like to understand?"
            />
            <div className="composer-footer">
              <span>{samples ? 'Sample pack' : 'No processed sources'} · Preview only</span>
              <button
                className="primary icon-button"
                type="submit"
                aria-label="Preview question"
                disabled={!draft.trim()}
              >
                <ArrowUp size={19} />
              </button>
            </div>
          </form>
          <p className="composer-note">
            AI answers will appear here once course processing is connected.
          </p>
        </div>
        <aside className="ask-sources">
          <h2>At your fingertips</h2>
          <p>A citation takes you straight to the page behind an answer.</p>
          {samples ? (
            <button className="source-reference" onClick={onSource}>
              <FileText size={20} />
              <span>
                <strong>Algorithms & complexity</strong>
                <small>Sample slides · Page 2</small>
              </span>
            </button>
          ) : (
            <p className="preview-note">No processed sources yet.</p>
          )}
          <div className="source-principle">
            <BookOpen size={19} />
            <p>Read the page. See the context. Make the idea your own.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
