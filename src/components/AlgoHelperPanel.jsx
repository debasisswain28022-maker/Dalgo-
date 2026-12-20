import React from 'react';
import { Layers } from 'lucide-react';

/**
 * Algorithm-specific helper panel driven purely by steps[currentStep].extra.
 * Renders:
 *   - Merge: temporary left/right sub-arrays and active merge range
 *   - Quick: partition range, pivot index/value, pointers i/j
 *   - Counting / Radix / Bucket: count frequency array, digit place, buckets
 */
export default function AlgoHelperPanel({ algoId, currentStep }) {
  const extra = currentStep?.extra || {};

  const hasMerge = Boolean(extra.leftSub || extra.rightSub || (algoId === 'merge-sort' && extra.activeRange));
  const hasQuick =
    (algoId.includes('quick') || algoId === 'intro-sort') &&
    (extra.range || extra.pivotIdx !== undefined || extra.pivotVal !== undefined);
  const hasCounts = Array.isArray(extra.countArray) && extra.countArray.length > 0;
  const hasBuckets = Array.isArray(extra.buckets) && extra.buckets.length > 0;
  const hasDigit = extra.digitPlace !== undefined && extra.digitPlace > 0;

  if (!hasMerge && !hasQuick && !hasCounts && !hasBuckets && !hasDigit) {
    return null;
  }

  return (
    <div className="edu-helper-card">
      <div className="edu-helper-header">
        <Layers className="w-4 h-4" />
        <span>Algorithm Helper</span>
      </div>

      {/* Merge Sort helper: temporary left / right sub-arrays */}
      {hasMerge && (
        <div className="edu-helper-section">
          {extra.activeRange && (
            <div className="edu-helper-row">
              <span className="edu-helper-label">Merge Range</span>
              <code className="edu-helper-val">[{extra.activeRange[0]} .. {extra.activeRange[1]}]</code>
            </div>
          )}
          <div className="edu-helper-subarrays">
            {extra.leftSub && (
              <div className="edu-helper-box">
                <span className="edu-helper-label">Temp Left []</span>
                <div className="edu-helper-cells">
                  {extra.leftSub.map((v, i) => (
                    <span key={i} className="edu-helper-cell">{v}</span>
                  ))}
                </div>
              </div>
            )}
            {extra.rightSub && (
              <div className="edu-helper-box">
                <span className="edu-helper-label">Temp Right []</span>
                <div className="edu-helper-cells">
                  {extra.rightSub.map((v, i) => (
                    <span key={i} className="edu-helper-cell">{v}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quick Sort helper: partition range & pivot */}
      {hasQuick && (
        <div className="edu-helper-section">
          <div className="edu-helper-stats">
            {extra.range && (
              <div className="edu-helper-stat">
                <span className="edu-helper-label">Partition Range</span>
                <code className="edu-helper-val">[{extra.range[0]} .. {extra.range[1]}]</code>
              </div>
            )}
            {extra.pivotVal !== undefined && (
              <div className="edu-helper-stat">
                <span className="edu-helper-label">Pivot</span>
                <code className="edu-helper-val">
                  {extra.pivotVal}{extra.pivotIdx !== undefined ? ` (idx ${extra.pivotIdx})` : ''}
                </code>
              </div>
            )}
            {extra.pointerI !== undefined && (
              <div className="edu-helper-stat">
                <span className="edu-helper-label">Pointer i</span>
                <code className="edu-helper-val">{extra.pointerI}</code>
              </div>
            )}
            {extra.pointerJ !== undefined && (
              <div className="edu-helper-stat">
                <span className="edu-helper-label">Pointer j</span>
                <code className="edu-helper-val">{extra.pointerJ}</code>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Counting / Radix helper: active digit place & frequency counts */}
      {hasDigit && (
        <div className="edu-helper-row" style={{ marginBottom: hasCounts ? 8 : 0 }}>
          <span className="edu-helper-label">Active Digit Place</span>
          <code className="edu-helper-val">{extra.digitPlace}s place</code>
        </div>
      )}

      {hasCounts && (
        <div className="edu-helper-section">
          <span className="edu-helper-label">Count / Bucket Frequencies</span>
          <div className="edu-helper-cells" style={{ marginTop: 6 }}>
            {extra.countArray.slice(0, 18).map((c, idx) => (
              <span key={idx} className="edu-helper-cell" title={`Value ${idx + (extra.minOffset || 0)}: count ${c}`}>
                <small>{idx + (extra.minOffset || 0)}:</small> <strong>{c}</strong>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Bucket Sort helper */}
      {hasBuckets && (
        <div className="edu-helper-section">
          <span className="edu-helper-label">Buckets</span>
          <div className="edu-helper-cells" style={{ marginTop: 6 }}>
            {extra.buckets.map((b, idx) => (
              <span key={idx} className="edu-helper-cell">
                <small>#{idx + 1}</small> [{b.join(', ')}]
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
