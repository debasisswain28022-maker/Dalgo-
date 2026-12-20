import React from 'react';
import { MessageSquareText } from 'lucide-react';

/**
 * Plain-English caption bar displayed directly underneath the bars canvas.
 * Additive only — does not touch bar styling or colors.
 */
export default function CaptionBar({ currentStep, currentStepIdx, totalSteps }) {
  const caption = currentStep?.caption || currentStep?.description || 'Press Play or Next to begin stepping through the algorithm.';

  return (
    <div className="edu-caption-bar" role="status" aria-live="polite">
      <MessageSquareText className="w-4 h-4 edu-caption-icon" />
      <span className="edu-caption-text">{caption}</span>
      {totalSteps > 0 && (
        <span className="edu-caption-step">
          {currentStepIdx + 1}/{totalSteps}
        </span>
      )}
    </div>
  );
}
