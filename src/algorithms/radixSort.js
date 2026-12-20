/**
 * Radix Sort Step Generator (LSD - Least Significant Digit)
 * Supports negative numbers via non-negative shift offset and both asc/desc order.
 * @param {number[]} initialArray
 * @param {{ order?: 'asc' | 'desc' }} [options]
 * @returns {{ steps: Array, stats: { comparisons: number, swaps: number } }}
 */
export function generateRadixSortSteps(initialArray, options = {}) {
  const order = typeof options === 'object' && options?.order === 'desc' ? 'desc' : 'asc';
  const arr = [...initialArray];
  const n = arr.length;
  const steps = [];
  let comparisons = 0;
  let swaps = 0;

  if (n === 0) {
    return {
      steps: [{
        type: 'completed',
        indices: [],
        array: [],
        digitPlace: 1,
        sortedIndices: [],
        description: 'Array is empty! Nothing to sort.'
      }],
      stats: { comparisons: 0, swaps: 0 }
    };
  }

  steps.push({
    type: 'init',
    indices: [],
    array: [...arr],
    digitPlace: 1,
    sortedIndices: [],
    description: 'Initial array for Radix Sort'
  });

  // Shift negative values into non-negative range for digit bucketing while preserving displayed values
  const minNum = Math.min(...arr);
  const shift = minNum < 0 ? -minNum : 0;
  const maxShifted = Math.max(...arr.map((v) => v + shift));

  let exp = 1; // 1s digit, 10s digit, 100s digit...

  while (maxShifted > 0 && Math.floor(maxShifted / exp) > 0) {
    steps.push({
      type: 'digit_pass_start',
      indices: [],
      array: [...arr],
      digitPlace: exp,
      sortedIndices: [],
      description: `Sorting by digit place: ${exp}s (${exp === 1 ? 'Ones' : exp === 10 ? 'Tens' : exp === 100 ? 'Hundreds' : exp + 's'} position)`
    });

    countSortByDigit(exp);
    exp *= 10;
  }

  steps.push({
    type: 'completed',
    indices: [],
    array: [...arr],
    sortedIndices: Array.from({ length: n }, (_, k) => k),
    description: 'Radix Sort complete! Array sorted across all digit places.'
  });

  function countSortByDigit(exp) {
    const output = new Array(n).fill(0);
    const count = new Array(10).fill(0);

    // Count digit occurrences on non-negative shifted values
    for (let i = 0; i < n; i++) {
      const digit = Math.floor((arr[i] + shift) / exp) % 10;
      count[digit]++;
      swaps++;

      steps.push({
        type: 'digit_count',
        indices: [i],
        digit: digit,
        digitPlace: exp,
        array: [...arr],
        countArray: [...count],
        sortedIndices: [],
        description: shift > 0
          ? `Inspecting ${arr[i]} (shifted ${arr[i] + shift}): digit at ${exp}s place is ${digit}`
          : `Inspecting ${arr[i]}: digit at ${exp}s place is ${digit}`
      });
    }

    // Cumulative count (forward for asc, backward for desc to stay stable)
    if (order === 'desc') {
      for (let i = 8; i >= 0; i--) {
        count[i] += count[i + 1];
      }
    } else {
      for (let i = 1; i < 10; i++) {
        count[i] += count[i - 1];
      }
    }

    // Place into output array backwards for stability
    for (let i = n - 1; i >= 0; i--) {
      const digit = Math.floor((arr[i] + shift) / exp) % 10;
      const pos = count[digit] - 1;
      output[pos] = arr[i];
      count[digit]--;
      swaps++;

      steps.push({
        type: 'digit_place',
        indices: [i],
        outputIdx: pos,
        placedVal: arr[i],
        digitPlace: exp,
        array: [...output],
        sortedIndices: [],
        description: `Placing element ${arr[i]} into digit-bucket position ${pos}`
      });
    }

    // Copy to main array
    for (let i = 0; i < n; i++) {
      arr[i] = output[i];
    }
  }

  return { steps, stats: { comparisons, swaps } };
}
