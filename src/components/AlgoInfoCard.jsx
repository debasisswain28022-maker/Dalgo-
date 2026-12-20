import React, { useState } from 'react';
import { Info, ChevronDown, ChevronUp } from 'lucide-react';
import { ALGO_INFO } from '../data/algoInfo';

/**
 * Collapsible Algorithm Info Card reading from ALGO_INFO.
 * Shows real-world analogy, complexity summary, stability, and when to use.
 */
export default function AlgoInfoCard({ algoId, algoName }) {
  const [expanded, setExpanded] = useState(false);
  const info = ALGO_INFO[algoId];
  if (!info) return null;

  return (
    <div className="edu-info-card">
      <button
        type="button"
        className="edu-info-toggle"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
      >
        <span className="edu-info-toggle-left">
          <Info className="w-4 h-4" />
          <strong>About {algoName}</strong>
          <span className="edu-info-analogy-preview">
            {!expanded && `— ${info.analogy}`}
          </span>
        </span>
        {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      {expanded && (
        <div className="edu-info-body">
          <p className="edu-info-analogy">
            <strong>Real-world analogy:</strong> {info.analogy}
          </p>

          <div className="edu-info-grid">
            <div className="edu-info-cell">
              <span className="edu-info-label">Best</span>
              <code className="edu-info-val">{info.best}</code>
            </div>
            <div className="edu-info-cell">
              <span className="edu-info-label">Average</span>
              <code className="edu-info-val">{info.average}</code>
            </div>
            <div className="edu-info-cell">
              <span className="edu-info-label">Worst</span>
              <code className="edu-info-val">{info.worst}</code>
            </div>
            <div className="edu-info-cell">
              <span className="edu-info-label">Space</span>
              <code className="edu-info-val">{info.space}</code>
            </div>
            <div className="edu-info-cell">
              <span className="edu-info-label">Stable</span>
              <code className="edu-info-val">{info.stable ? 'Yes' : 'No'}</code>
            </div>
          </div>

          <p className="edu-info-use">
            <strong>When to use:</strong> {info.whenToUse}
          </p>
        </div>
      )}
    </div>
  );
}
