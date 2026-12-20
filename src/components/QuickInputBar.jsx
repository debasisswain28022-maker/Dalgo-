import React, { useState } from 'react';
import { Shuffle, ListFilter } from 'lucide-react';

const PRESETS = [
  { id: 'random', label: 'Random' },
  { id: 'reversed', label: 'Reversed' },
  { id: 'nearly-sorted', label: 'Nearly Sorted' },
  { id: 'few-unique', label: 'Few Unique' },
];

/**
 * Inline input presets + custom comma-separated input bar.
 * Validates: numbers only, between 2 and 30 items.
 */
export default function QuickInputBar({
  presetType,
  onPresetSelect,
  onApplyCustomArray,
  maxItems = 30,
}) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const trimmed = text.trim();
    if (!trimmed) {
      setError('Enter comma-separated numbers (e.g. 5, 3, 8, 1, 4).');
      return;
    }

    const parts = trimmed.split(',').map((s) => s.trim()).filter((s) => s !== '');
    if (parts.length < 2) {
      setError('Enter at least 2 numbers.');
      return;
    }
    if (parts.length > maxItems) {
      setError(`Maximum ${maxItems} items allowed (got ${parts.length}).`);
      return;
    }

    // Strict numbers-only validation (allows integers, decimals, and negative numbers)
    const numberPattern = /^-?\d+(\.\d+)?$/;
    if (parts.some((p) => !numberPattern.test(p))) {
      setError('Numbers only! Separate values with commas (e.g. 12, 5, 29, 7).');
      return;
    }

    const parsed = parts.map(Number);
    onApplyCustomArray(parsed);
  };

  return (
    <div className="edu-input-bar">
      <div className="edu-input-presets">
        <span className="edu-input-label">
          <ListFilter className="w-3.5 h-3.5" /> Presets
        </span>
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`btn btn-sm ${presetType === p.id ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setError('');
              onPresetSelect(p.id);
            }}
          >
            {p.id === 'random' && <Shuffle className="w-3.5 h-3.5" />}
            <span>{p.label}</span>
          </button>
        ))}
      </div>

      <form className="edu-input-form" onSubmit={handleSubmit} noValidate>
        <input
          type="text"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError('');
          }}
          placeholder={`Custom (e.g. 38, 12, 45, 7, 24) — max ${maxItems}`}
          className="edu-input-field"
          aria-label="Custom comma-separated numbers"
        />
        <button type="submit" className="btn btn-sm btn-secondary">
          Apply
        </button>
      </form>

      {error && (
        <p className="edu-input-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
