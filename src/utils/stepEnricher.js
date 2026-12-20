/**
 * Step Recorder / Normalizer
 *
 * Wraps existing sorting generators WITHOUT modifying them, attaching the
 * unified educational step contract to every recorded frame in steps[]:
 *
 *   {
 *     array: [],          // current array snapshot
 *     caption: "",        // plain-English explanation of what happens right now
 *     line: 0,            // 1-based pseudocode line number
 *     vars: {},           // live loop/pointer variables (i, j, pivot, min, key...)
 *     comparisons: 0,     // running comparison counter
 *     swaps: 0,           // running swap/write counter
 *     highlights: { comparing: [], swapping: [], sorted: [] },
 *     tutorialNote: "",   // populated at key moments for Guided Tutorial auto-pause
 *     extra: {}           // algo-specific data (merge sub-arrays, quick range, buckets)
 *   }
 *
 * All original fields (type, indices, arraySnapshot, description, etc.) are
 * preserved verbatim so existing visualizers and colors remain untouched.
 */

// 1-based pseudocode line lookup (aligned with PseudocodeHighlight.jsx)
const DEFAULT_LINE_BY_TYPE = {
  init: 1,
  pass_start: 1,
  compare: 3,
  compare_left: 3,
  compare_right: 3,
  swap: 4,
  swap_pivot: 8,
  heap_swap: 4,
  heapify_swap: 7,
  sorted_element: 5,
  early_exit: 6,
  pick_key: 2,
  shift: 5,
  insert: 7,
  find_min: 2,
  new_min: 5,
  pivot_select: 3,
  select_pivot: 3,
  partition: 9,
  partition_complete: 8,
  split: 3,
  start_merge: 6,
  take_left: 7,
  take_right: 7,
  append_remaining: 7,
  merge_complete: 6,
  count_init: 2,
  count_increment: 4,
  cumulative_count: 5,
  count_prefix: 5,
  place_output: 6,
  digit_pass_start: 2,
  digit_count: 3,
  digit_place: 4,
  bucket_fill: 4,
  bucket_sort: 5,
  bucket_concat: 6,
  completed: 7,
};

const COMPARE_TYPES = new Set([
  'compare',
  'compare_left',
  'compare_right',
  'heapify_inspect',
  'inspect_parent_children',
  'no_swap',
  'no_swap_same_index',
]);

const SWAP_TYPES = new Set([
  'swap',
  'heap_swap',
  'heapify_swap',
  'swap_pivot',
  'swap_pivot_to_end',
  'swap_root_with_last',
  'shift',
  'overwrite',
  'insert',
  'place_output',
  'take_left',
  'take_right',
  'append_remaining',
  'digit_place',
]);

const TUTORIAL_PAUSE_TYPES = new Set([
  'pass_start',
  'swap',
  'heap_swap',
  'swap_pivot',
  'sorted_element',
  'early_exit',
  'pivot_select',
  'select_pivot',
  'partition_complete',
  'merge_complete',
  'completed',
]);

/**
 * Turn technical descriptions into clear plain-English captions for beginners.
 */
function buildPlainCaption(raw, arr) {
  const idx = raw.indices || [];
  if (raw.type === 'compare' && idx.length === 2 && arr[idx[0]] !== undefined && arr[idx[1]] !== undefined) {
    const a = arr[idx[0]];
    const b = arr[idx[1]];
    if (a > b) return `Comparing ${a} and ${b}. ${a} is bigger than ${b}.`;
    if (a < b) return `Comparing ${a} and ${b}. ${a} is smaller than ${b}.`;
    return `Comparing ${a} and ${b}. Both values are equal.`;
  }
  if (raw.type === 'swap' && idx.length === 2 && arr[idx[0]] !== undefined && arr[idx[1]] !== undefined) {
    return `Swapped positions ${idx[0]} and ${idx[1]} — array now has ${arr[idx[0]]} at index ${idx[0]} and ${arr[idx[1]]} at index ${idx[1]}.`;
  }
  if (raw.type === 'sorted_element' && idx.length >= 1 && arr[idx[0]] !== undefined) {
    return `${arr[idx[0]]} has reached its final sorted position (index ${idx[0]}).`;
  }
  if (raw.type === 'early_exit') {
    return 'No swaps happened in this full pass, so the array is already sorted — stopping early!';
  }
  if (raw.type === 'completed') {
    return 'All elements are now in sorted order!';
  }
  return raw.description || 'Advancing algorithm step.';
}

/**
 * Generate a helpful guided-tutorial tooltip note for key moments.
 */
function buildTutorialNote(raw, arr) {
  if (!TUTORIAL_PAUSE_TYPES.has(raw.type)) return '';
  const idx = raw.indices || [];
  switch (raw.type) {
    case 'pass_start':
      return `Pass ${raw.pass || 1} begins! Each pass locks at least one element into its final place.`;
    case 'swap':
      return `A swap happened! These two elements were out of order, so we traded their positions (${idx[0]} ↔ ${idx[1]}).`;
    case 'swap_pivot':
    case 'heap_swap':
      return raw.description || 'Key structural swap completed to restore the algorithm invariant.';
    case 'pivot_select':
    case 'select_pivot':
      return `Pivot chosen: ${raw.pivotVal ?? arr[raw.pivotIdx] ?? 'value'}. Next we move smaller items left and larger items right.`;
    case 'partition_complete':
      return 'Partition finished! The pivot is now sitting in its exact final sorted index.';
    case 'merge_complete':
      return 'Two sorted halves just merged into one larger sorted segment.';
    case 'sorted_element':
      return `Locked in! Value ${arr[idx[0]] ?? ''} at index ${idx[0]} will never need to move again.`;
    case 'early_exit':
      return 'Optimization triggered: zero swaps means the entire array is already sorted!';
    case 'completed':
      return 'Congratulations — you walked through the entire sort from start to finish!';
    default:
      return raw.description || '';
  }
}

/**
 * Extract algorithm-specific helper panel data into steps[].extra.
 */
function extractExtra(algoId, raw) {
  const extra = {};

  // Merge family: temporary left / right sub-arrays & active range
  if (
    raw.leftSub ||
    raw.rightSub ||
    raw.leftArray ||
    raw.rightArray ||
    raw.leftArr ||
    raw.rightArr ||
    raw.activeRange
  ) {
    const leftSub = raw.leftSub || raw.leftArray || raw.leftArr || null;
    const rightSub = raw.rightSub || raw.rightArray || raw.rightArr || null;
    if (leftSub) extra.leftSub = leftSub;
    if (rightSub) extra.rightSub = rightSub;
    if (raw.activeRange) extra.activeRange = raw.activeRange;
  }

  // Quick / partition family: range, pivot, pointers
  if (algoId.includes('quick') || algoId === 'intro-sort' || raw.pivotIdx !== undefined || raw.pivotVal !== undefined) {
    if (raw.activeRange) extra.range = raw.activeRange;
    if (raw.pivotIdx !== null && raw.pivotIdx !== undefined) extra.pivotIdx = raw.pivotIdx;
    if (raw.pivotVal !== null && raw.pivotVal !== undefined) extra.pivotVal = raw.pivotVal;
    if (raw.pointerI !== undefined && raw.pointerI >= 0) extra.pointerI = raw.pointerI;
    if (raw.pointerJ !== undefined && raw.pointerJ >= 0) extra.pointerJ = raw.pointerJ;
  }

  // Counting / Radix / Bucket / Library
  if (raw.countArray && raw.countArray.length > 0) {
    extra.countArray = raw.countArray;
    extra.minOffset = raw.minOffset ?? 0;
  }
  if (raw.digitPlace !== undefined) extra.digitPlace = raw.digitPlace;
  if (raw.buckets && raw.buckets.length > 0) extra.buckets = raw.buckets;
  if (raw.libraryGaps && raw.libraryGaps.length > 0) extra.libraryGaps = raw.libraryGaps;

  return extra;
}

/**
 * Extract live watcher variables cleanly for the Variable Watcher table.
 */
function extractVars(raw) {
  const vars = {};
  const idx = raw.indices || [];

  if (raw.pass > 0) vars.pass = raw.pass;
  if (raw.pointerI !== undefined && raw.pointerI >= 0) vars.i = raw.pointerI;
  else if (idx.length >= 1 && raw.type !== 'sorted_element') vars.i = idx[0];

  if (raw.pointerJ !== undefined && raw.pointerJ >= 0) vars.j = raw.pointerJ;
  else if (idx.length >= 2) vars.j = idx[1];

  if (raw.pivotIdx !== null && raw.pivotIdx !== undefined) {
    vars.pivot = raw.pivotVal !== undefined && raw.pivotVal !== null
      ? `${raw.pivotVal} [@${raw.pivotIdx}]`
      : `@${raw.pivotIdx}`;
  }
  if (raw.minIdx !== null && raw.minIdx !== undefined) vars.min = `@${raw.minIdx}`;
  if (raw.keyVal !== null && raw.keyVal !== undefined) vars.key = raw.keyVal;
  if (raw.gap > 0) vars.gap = raw.gap;
  if (raw.digitPlace > 0) vars.digit = `${raw.digitPlace}s`;
  if (raw.activeRange && raw.activeRange.length === 2) {
    vars.range = `[${raw.activeRange[0]}..${raw.activeRange[1]}]`;
  }

  return vars;
}

/**
 * Enrich a full array of steps produced by any Dalgo sorting generator.
 */
export function enrichSteps(algoId, rawSteps = []) {
  let comparisons = 0;
  let swaps = 0;

  return rawSteps.map((raw) => {
    const arr = raw.array ?? raw.arraySnapshot ?? [];

    // Prefer generator's own running counters when available, else compute accurately
    if (COMPARE_TYPES.has(raw.type)) comparisons += 1;
    if (SWAP_TYPES.has(raw.type)) swaps += 1;

    const finalComparisons = raw.comparisonsCount !== undefined ? raw.comparisonsCount : comparisons;
    const finalSwaps = raw.swapsCount !== undefined ? raw.swapsCount : swaps;

    const idx = raw.indices || [];
    const comparing = COMPARE_TYPES.has(raw.type) ? [...idx] : [];
    const swapping = SWAP_TYPES.has(raw.type) ? [...idx] : [];
    const sorted = raw.sortedIndices
      ? [...raw.sortedIndices]
      : (raw.phase === 'COMPLETED' || raw.type === 'completed' ? arr.map((_, i) => i) : []);

    const line = raw.codeLine || DEFAULT_LINE_BY_TYPE[raw.type] || 1;
    const extra = extractExtra(algoId, raw);

    return {
      ...raw,
      // Canonical fields requested by the learning architecture
      array: arr,
      caption: buildPlainCaption(raw, arr),
      line,
      vars: extractVars(raw),
      comparisons: finalComparisons,
      swaps: finalSwaps,
      comparisonsCount: finalComparisons,
      swapsCount: finalSwaps,
      highlights: { comparing, swapping, sorted },
      tutorialNote: buildTutorialNote(raw, arr),
      extra,
    };
  });
}
