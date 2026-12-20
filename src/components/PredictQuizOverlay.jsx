import React from 'react';
import { HelpCircle, X, RotateCcw } from 'lucide-react';

/**
 * Predict-the-Next-Step Quiz Mode banner & score tracker.
 * Checks clicks against steps[currentStep + 1].highlights.comparing
 * and communicates feedback ONLY via neutral outline + text (no bar color changes).
 */
export function PredictQuizBanner({
  isActive,
  selectedIndices,
  expectedPair,
  feedback,
  score,
  onResetSelection,
  onSkip,
  onExit,
}) {
  if (!isActive) return null;

  const hasPrompt = Array.isArray(expectedPair) && expectedPair.length === 2;

  return (
    <div className="edu-predict-banner" role="region" aria-label="Predict the next step quiz">
      <div className="edu-predict-top">
        <div className="edu-predict-title-row">
          <HelpCircle className="w-4 h-4" />
          <strong>Predict the Next Step</strong>
          <span className="edu-predict-score">
            Score: {score.correct} / {score.total}
          </span>
        </div>

        <button type="button" className="btn btn-sm btn-secondary" onClick={onExit}>
          <X className="w-3.5 h-3.5" />
          <span>Exit Quiz</span>
        </button>
      </div>

      <p className="edu-predict-prompt">
        {hasPrompt
          ? 'Which two bars will be compared next? Click two bar slots below.'
          : 'No comparison pair on the very next step — press Next or Skip to advance to the next comparison.'}
      </p>

      <div className="edu-predict-controls">
        {hasPrompt && (
          <span className="edu-predict-picked">
            Selected: {selectedIndices.length > 0 ? selectedIndices.map((i) => `#${i}`).join(' & ') : 'none yet'}
          </span>
        )}
        {feedback && (
          <span className={`edu-predict-feedback ${feedback.correct ? 'is-correct' : 'is-wrong'}`}>
            {feedback.message}
          </span>
        )}
        <div className="edu-predict-btns">
          {selectedIndices.length > 0 && !feedback && (
            <button type="button" className="btn btn-sm btn-secondary" onClick={onResetSelection}>
              <RotateCcw className="w-3 h-3" /> Clear
            </button>
          )}
          <button type="button" className="btn btn-sm btn-secondary" onClick={onSkip}>
            {feedback ? 'Next Comparison →' : 'Skip →'}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Transparent clickable overlay rendered ABOVE ArrayBars only during Predict Quiz mode.
 * Uses neutral dashed outlines — never modifies existing bar colors or classes.
 */
export function PredictBarClickOverlay({
  count,
  selectedIndices,
  expectedPair,
  feedback,
  onPickIndex,
}) {
  if (!count || count <= 0) return null;

  return (
    <div className="edu-predict-overlay" role="group" aria-label="Pick two bar indices">
      {Array.from({ length: count }, (_, idx) => {
        const isPicked = selectedIndices.includes(idx);
        const isAnswer = Boolean(feedback) && Array.isArray(expectedPair) && expectedPair.includes(idx);
        const cls = [
          'edu-predict-slot',
          isPicked ? 'is-picked' : '',
          isAnswer ? 'is-answer' : '',
        ]
          .filter(Boolean)
          .join(' ');

        return (
          <button
            key={idx}
            type="button"
            className={cls}
            onClick={() => onPickIndex(idx)}
            aria-label={`Select bar index ${idx}`}
            title={`Pick index ${idx}`}
          >
            <span className="edu-predict-slot-idx">{idx}</span>
          </button>
        );
      })}
    </div>
  );
}
