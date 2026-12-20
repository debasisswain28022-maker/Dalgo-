import { runSortingAlgorithm } from '../src/algorithms/index.js';
import { enrichSteps } from '../src/utils/stepEnricher.js';

const STANDARD_ALGORITHMS = [
  'bubble-sort',
  'selection-sort',
  'insertion-sort',
  'counting-sort',
  'radix-sort',
  'bucket-sort',
  'shell-sort'
];

const DIVIDE_AND_CONQUER_ALGORITHMS = [
  'merge-sort',
  'quick-sort',
  'dual-pivot-quick-sort',
  'three-way-quick-sort',
  'heap-sort',
  'intro-sort',
  'tim-sort',
  'block-merge-sort',
  'in-place-merge-sort',
  'patience-sort',
  'smooth-sort',
  'tournament-sort'
];

const OTHER_MORE_ALGORITHMS = [
  'exchange-sort',
  'gnome-sort',
  'cocktail-shaker-sort',
  'comb-sort',
  'odd-even-sort',
  'cycle-sort',
  'strand-sort',
  'binary-insertion-sort',
  'library-sort'
];

const ALL_ALGORITHMS = [
  ...STANDARD_ALGORITHMS,
  ...DIVIDE_AND_CONQUER_ALGORITHMS,
  ...OTHER_MORE_ALGORITHMS
];

const TEST_CASES = [
  { name: '1. Random Array', array: [64, 34, 25, 12, 22, 11, 90] },
  { name: '2. Already Sorted Array', array: [10, 20, 30, 40, 50, 60] },
  { name: '3. Reverse Sorted Array', array: [99, 88, 77, 66, 55, 44] },
  { name: '4. Array with Duplicates', array: [5, 2, 8, 5, 2, 8, 1, 5, 2] },
  { name: '5. Single Element Array', array: [42] },
  { name: '6. Empty Array', array: [] },
  { name: '7. Two Elements Array', array: [15, 3] },
  { name: '8. Negative and Positive Values', array: [-10, 45, -3, 0, 18, -25, 7] },
  { name: '9. All Equal Elements', array: [4, 4, 4, 4, 4] }
];

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

console.log(`\n===============================================================`);
console.log(`RUNNING FULL COMPREHENSIVE SUITE FOR ${ALL_ALGORITHMS.length} ALGORITHMS`);
console.log(`===============================================================\n`);

for (const algoId of ALL_ALGORITHMS) {
  const group = STANDARD_ALGORITHMS.includes(algoId)
    ? 'STANDARD'
    : DIVIDE_AND_CONQUER_ALGORITHMS.includes(algoId)
      ? 'DIVIDE & CONQUER'
      : 'MORE ALGORITHMS';
  console.log(`\n---------------------------------------------------------------`);
  console.log(`[${group}] TESTING: ${algoId}`);
  console.log(`---------------------------------------------------------------`);

  for (const tc of TEST_CASES) {
    for (const order of ['asc', 'desc']) {
      totalTests++;
      const expected = [...tc.array].sort((a, b) => order === 'desc' ? b - a : a - b);

      try {
        const { steps, stats } = runSortingAlgorithm(algoId, tc.array, { order });
        const hasSteps = Array.isArray(steps) && steps.length > 0;
        const lastStep = hasSteps ? steps[steps.length - 1] : null;
        const finalArray = lastStep ? (lastStep.array || lastStep.arraySnapshot || []) : [];

        const missingCompareIdx = tc.array.length >= 2 && steps.some(
          (s) => s.type === 'compare' && (!Array.isArray(s.indices) || s.indices.length === 0)
        );
        const missingSwapIdx = tc.array.length >= 2 && steps.some(
          (s) => s.type === 'swap' && (!Array.isArray(s.indices) || s.indices.length === 0)
        );
        const enriched = enrichSteps(algoId, steps);
        const badEnrich = enriched.some(
          (s) => typeof s.caption !== 'string' || Number.isNaN(s.comparisons) || Number.isNaN(s.swaps)
        );

        const isCorrect =
          hasSteps &&
          JSON.stringify(finalArray) === JSON.stringify(expected) &&
          !missingCompareIdx &&
          !missingSwapIdx &&
          !badEnrich;

        if (isCorrect) {
          passedTests++;
          const compCount = stats?.comparisons ?? stats?.comparisonsCount ?? 0;
          const swapCount = stats?.swaps ?? stats?.swapsCount ?? stats?.movesCount ?? 0;
          console.log(`  ✓ [${order.toUpperCase()}] ${tc.name} (${tc.array.length} items) -> OK (${steps.length} steps, ${compCount} comps, ${swapCount} ops)`);
        } else {
          failedTests++;
          console.error(`  ✗ [${order.toUpperCase()}] ${tc.name} FAILED!`);
          if (!hasSteps) console.error(`    Reason:   Empty steps array`);
          if (JSON.stringify(finalArray) !== JSON.stringify(expected)) {
            console.error(`    Input:    ${JSON.stringify(tc.array)}`);
            console.error(`    Expected: ${JSON.stringify(expected)}`);
            console.error(`    Received: ${JSON.stringify(finalArray)}`);
          }
          if (missingCompareIdx) console.error(`    Reason:   compare step missing indices`);
          if (missingSwapIdx) console.error(`    Reason:   swap step missing indices`);
          if (badEnrich) console.error(`    Reason:   enrichSteps schema error`);
        }
      } catch (err) {
        failedTests++;
        console.error(`  ✗ [${order.toUpperCase()}] ${tc.name} CRASHED!`, err);
      }
    }
  }
}

console.log(`\n===============================================================`);
console.log(`TEST SUMMARY: ${passedTests}/${totalTests} Passed, ${failedTests} Failed.`);
console.log(`===============================================================`);

if (failedTests > 0) {
  process.exit(1);
} else {
  console.log(`ALL ${ALL_ALGORITHMS.length} ALGORITHMS PASSED 100% OF TESTS! 🎉`);
}
