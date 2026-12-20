import React from 'react';
import { GraduationCap, Play, X } from 'lucide-react';

/**
 * Fixed 5-element array used when Guided Tutorial mode starts so every
 * algorithm walks through a crisp, easy-to-follow example.
 */
export const TUTORIAL_SAMPLE_ARRAY = [38, 12, 45, 7, 24];

/**
 * Guided Tutorial tooltip banner.
 * Auto-pauses at key moments (pass start, swap, pivot, sorted placement)
 * and lets the learner read tutorialNote before clicking Continue.
 */
export default function TutorialOverlay({
  isActive,
  isPausedAtNote,
  note,
  onContinue,
  onExit,
}) {
  if (!isActive) return null;

  return (
    <div className="edu-tutorial-banner" role="dialog" aria-live="polite" aria-label="Guided tutorial note">
      <div className="edu-tutorial-left">
        <GraduationCap className="w-5 h-5 edu-tutorial-icon" />
        <div>
          <div className="edu-tutorial-title">
            Guided Tutorial Mode (5-element walkthrough)
          </div>
          <p className="edu-tutorial-note">
            {isPausedAtNote && note
              ? note
              : 'Press Play or Next — the visualizer will automatically pause at key moments to explain what just happened.'}
          </p>
        </div>
      </div>

      <div className="edu-tutorial-actions">
        {isPausedAtNote && (
          <button type="button" className="btn btn-sm btn-primary" onClick={onContinue}>
            <Play className="w-3.5 h-3.5" />
            <span>Continue</span>
          </button>
        )}
        <button type="button" className="btn btn-sm btn-secondary" onClick={onExit}>
          <X className="w-3.5 h-3.5" />
          <span>Exit</span>
        </button>
      </div>
    </div>
  );
}
