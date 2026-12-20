import React from 'react';
import AlgorithmPicker from './AlgorithmPicker';

/**
 * Backward-compatible wrapper around the unified AlgorithmPicker.
 */
export default function MoreAlgorithmsModal({
  isOpen,
  onClose,
  onSelectAlgo,
  selectedAlgo,
  onBackToStandard,
}) {
  return (
    <AlgorithmPicker
      isOpen={isOpen}
      onClose={onClose}
      onSelectAlgo={onSelectAlgo}
      selectedAlgo={selectedAlgo}
      restrictDomain="sorting"
      initialSubcategory="divide-and-conquer"
      title="Sorting Algorithms Library"
      subtitle="Browse all 28 sorting algorithms grouped by family, difficulty, and stability traits."
      onBackToStandard={onBackToStandard}
    />
  );
}
