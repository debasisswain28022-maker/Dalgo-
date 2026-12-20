/**
 * Selection Sort Step Generator
 * @param {number[]} initialArray 
 * @returns {{ steps: Array, stats: { comparisons: number, swaps: number } }}
 */
export function generateSelectionSortSteps(initialArray, options = {}) {
  const order = typeof options === 'object' && options?.order === 'desc' ? 'desc' : 'asc';
  const targetLabel = order === 'desc' ? 'maximum' : 'minimum';
  const arr = [...initialArray];
  const n = arr.length;
  const steps = [];
  let comparisons = 0;
  let swaps = 0;
  const sortedIndices = [];

  if (n === 0) {
    return {
      steps: [{
        type: 'completed',
        indices: [],
        array: [],
        sortedIndices: [],
        description: 'Array is empty! Nothing to sort.',
        pass: 0
      }],
      stats: { comparisons: 0, swaps: 0 }
    };
  }

  steps.push({
    type: 'init',
    indices: [],
    array: [...arr],
    sortedIndices: [...sortedIndices],
    description: 'Initial unsorted array',
    pass: 0
  });

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    
    steps.push({
      type: 'find_min',
      indices: [i],
      minIdx: minIdx,
      array: [...arr],
      sortedIndices: [...sortedIndices],
      description: `Finding ${targetLabel} element starting from index ${i} (current value: ${arr[i]})`,
      pass: i + 1
    });

    for (let j = i + 1; j < n; j++) {
      comparisons++;
      
      steps.push({
        type: 'compare',
        indices: [j, minIdx],
        minIdx: minIdx,
        array: [...arr],
        sortedIndices: [...sortedIndices],
        description: `Comparing index ${j} (${arr[j]}) with current ${targetLabel} index ${minIdx} (${arr[minIdx]})`,
        pass: i + 1
      });

      const isBetter = order === 'desc' ? arr[j] > arr[minIdx] : arr[j] < arr[minIdx];
      if (isBetter) {
        minIdx = j;
        steps.push({
          type: 'new_min',
          indices: [j],
          minIdx: minIdx,
          array: [...arr],
          sortedIndices: [...sortedIndices],
          description: `New ${targetLabel} found: ${arr[j]} at index ${j}`,
          pass: i + 1
        });
      }
    }

    if (minIdx !== i) {
      swaps++;
      const temp = arr[i];
      arr[i] = arr[minIdx];
      arr[minIdx] = temp;

      steps.push({
        type: 'swap',
        indices: [i, minIdx],
        minIdx: null,
        array: [...arr],
        sortedIndices: [...sortedIndices],
        description: `Swapping element ${arr[minIdx]} at index ${i} with ${targetLabel} ${arr[i]} at index ${minIdx}`,
        pass: i + 1
      });
    }

    sortedIndices.push(i);
    steps.push({
      type: 'sorted_element',
      indices: [i],
      array: [...arr],
      sortedIndices: [...sortedIndices],
      description: `Index ${i} (${arr[i]}) is now sorted`,
      pass: i + 1
    });
  }

  sortedIndices.push(n - 1);
  steps.push({
    type: 'completed',
    indices: [],
    array: [...arr],
    sortedIndices: Array.from({ length: n }, (_, k) => k),
    description: 'Selection Sort complete! Array is fully sorted.',
    pass: n
  });

  return { steps, stats: { comparisons, swaps } };
}
