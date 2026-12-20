import React from 'react';
import { TableProperties } from 'lucide-react';

/**
 * Variable Watcher Table showing live loop/pointer vars from steps[currentStep].vars
 * plus running comparison and swap counters.
 */
export default function VariableWatcher({ currentStep }) {
  const vars = currentStep?.vars || {};
  const comparisons = currentStep?.comparisons ?? currentStep?.comparisonsCount ?? 0;
  const swaps = currentStep?.swaps ?? currentStep?.swapsCount ?? 0;
  const entries = Object.entries(vars);

  return (
    <div className="edu-watcher-card">
      <div className="edu-watcher-header">
        <TableProperties className="w-4 h-4" />
        <span>Variable Watcher</span>
      </div>

      <table className="edu-watcher-table">
        <thead>
          <tr>
            <th>Variable</th>
            <th>Value</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>comparisons</code></td>
            <td><strong>{comparisons}</strong></td>
          </tr>
          <tr>
            <td><code>swaps / writes</code></td>
            <td><strong>{swaps}</strong></td>
          </tr>
          {entries.map(([key, value]) => (
            <tr key={key}>
              <td><code>{key}</code></td>
              <td><strong>{String(value)}</strong></td>
            </tr>
          ))}
          {entries.length === 0 && (
            <tr>
              <td colSpan={2} className="edu-watcher-empty">
                No active pointer variables on this step
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
