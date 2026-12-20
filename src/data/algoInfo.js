/**
 * Beginner-friendly algorithm reference cards (ALGO_INFO).
 * Used by the collapsible AlgoInfoCard component in the Visualizer.
 */

export const ALGO_INFO = {
  'bubble-sort': {
    analogy: 'Air bubbles rising to the top of a soda — the largest value drifts to the end on every pass.',
    best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: true,
    whenToUse: 'Teaching sorting basics, tiny lists, or checking if a list is already nearly sorted.',
  },
  'selection-sort': {
    analogy: 'Scanning your hand of cards to pick the smallest one and placing it at the front, one slot at a time.',
    best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: false,
    whenToUse: 'Small arrays where memory writes/swaps are expensive (makes at most n − 1 swaps).',
  },
  'insertion-sort': {
    analogy: 'Sorting playing cards in your hand by picking the next card and sliding it into the right spot among sorted cards.',
    best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: true,
    whenToUse: 'Small datasets (n < 50), live streaming data, or arrays that are already mostly sorted.',
  },
  'merge-sort': {
    analogy: 'Splitting a messy deck in half until each pile has 1 card, then zipping sorted piles back together.',
    best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', stable: true,
    whenToUse: 'When you need guaranteed O(n log n) speed, stability, or are sorting linked lists / huge files on disk.',
  },
  'quick-sort': {
    analogy: 'Choosing a height line (pivot) and telling shorter people to stand left and taller people to stand right.',
    best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)', stable: false,
    whenToUse: 'Fast general-purpose in-memory sorting where cache speed matters most.',
  },
  'heap-sort': {
    analogy: 'Running a knockout pyramid where the biggest item always sits at the peak and gets plucked off first.',
    best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)', stable: false,
    whenToUse: 'Memory-tight systems needing guaranteed O(n log n) worst-case performance with zero extra arrays.',
  },
  'counting-sort': {
    analogy: 'Tallying votes in labeled bins (0, 1, 2, …) and then reading out each number as many times as it was counted.',
    best: 'O(n + k)', average: 'O(n + k)', worst: 'O(n + k)', space: 'O(n + k)', stable: true,
    whenToUse: 'Sorting integers within a small known range (like exam scores 0–100 or ages).',
  },
  'radix-sort': {
    analogy: 'Sorting mail first by last zip-code digit, then tens, then hundreds, preserving order each time.',
    best: 'O(d·(n+b))', average: 'O(d·(n+b))', worst: 'O(d·(n+b))', space: 'O(n + b)', stable: true,
    whenToUse: 'Large lists of fixed-width integers, phone numbers, dates, or equal-length strings.',
  },
  'bucket-sort': {
    analogy: 'Grouping books by genre shelf, tidying each small shelf individually, then lining them up.',
    best: 'O(n + k)', average: 'O(n + k)', worst: 'O(n²)', space: 'O(n + k)', stable: true,
    whenToUse: 'Uniformly spread numbers or decimals across a known range (such as 0.0 to 1.0).',
  },
  'shell-sort': {
    analogy: 'Tidying widely spaced items first so big jumps happen quickly, then polishing neighbors at the end.',
    best: 'O(n log n)', average: 'O(n^(4/3))', worst: 'O(n²)', space: 'O(1)', stable: false,
    whenToUse: 'Medium-sized embedded arrays where simplicity and O(1) memory matter more than stability.',
  },
  'exchange-sort': {
    analogy: 'Comparing the first runner against every runner behind them and swapping immediately whenever a faster one is found.',
    best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: false,
    whenToUse: 'Educational comparisons against Bubble Sort and Selection Sort on small lists.',
  },
  'gnome-sort': {
    analogy: 'A garden gnome sorting flower pots: step forward if in order, otherwise swap and step back to double-check.',
    best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: true,
    whenToUse: 'Tiny or nearly sorted lists when you want the simplest possible single-loop code.',
  },
  'cocktail-shaker-sort': {
    analogy: 'Shaking a jar back and forth — pushing the heaviest item right and the lightest item left in each round.',
    best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: true,
    whenToUse: 'Almost-sorted arrays with small values trapped near the end ("turtles").',
  },
  'comb-sort': {
    analogy: 'Using a wide-toothed comb first to detangle far-apart knots, then a fine-toothed comb for the finish.',
    best: 'O(n log n)', average: 'O(n²/2^p)', worst: 'O(n²)', space: 'O(1)', stable: false,
    whenToUse: 'When you want a faster, in-place upgrade over Bubble Sort with minimal code.',
  },
  'odd-even-sort': {
    analogy: 'Neighbors pairing up in alternating waves — odd pairs compare, then even pairs compare, until calm.',
    best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: true,
    whenToUse: 'Teaching parallel sorting hardware where non-overlapping pairs can swap simultaneously.',
  },
  'cycle-sort': {
    analogy: 'Rotating misplaced chairs directly into their rightful seat so every person moves as few times as possible.',
    best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: false,
    whenToUse: 'Special memory devices (like flash/EEPROM) where minimizing writes is critical.',
  },
  'strand-sort': {
    analogy: 'Pulling already-ordered ribbons out of a tangled pile one by one and merging each ribbon into the answer.',
    best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(n)', stable: true,
    whenToUse: 'Linked lists or data that already contains long sorted subsequences.',
  },
  'binary-insertion-sort': {
    analogy: 'Looking up where a book belongs using binary search on the sorted shelf, then sliding neighbors right.',
    best: 'O(n log n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: true,
    whenToUse: 'Small arrays where comparing two items is far more expensive than shifting them.',
  },
  'library-sort': {
    analogy: 'Leaving empty shelf gaps between books so new arrivals slide in effortlessly without shifting the whole row.',
    best: 'O(n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(n)', stable: true,
    whenToUse: 'Understanding amortized insertion with periodic rebalancing in real-world indexing.',
  },
  'dual-pivot-quick-sort': {
    analogy: 'Sorting mail into three bins at once (small, medium, large) using two divider values instead of one.',
    best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)', stable: false,
    whenToUse: 'High-speed primitive array sorting (used by Java Arrays.sort).',
  },
  'three-way-quick-sort': {
    analogy: 'Sorting flags into three stripes: less than, equal to, and greater than the pivot so duplicates finish early.',
    best: 'O(n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)', stable: false,
    whenToUse: 'Arrays packed with repeated or duplicate values.',
  },
  'intro-sort': {
    analogy: 'A smart driver who speeds on Quick Sort, switches to Heap Sort if traffic stalls, and uses Insertion Sort for short driveways.',
    best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(log n)', stable: false,
    whenToUse: 'Production standard libraries (like C++ std::sort) needing speed plus worst-case safety.',
  },
  'tim-sort': {
    analogy: 'Spotting already-sorted stretches in real data, tidying tiny stretches, and merging them smoothly.',
    best: 'O(n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', stable: true,
    whenToUse: 'Real-world data with natural runs (default in Python, Java objects, and V8).',
  },
  'block-merge-sort': {
    analogy: 'Rearranging library carts in square-root-sized blocks inside the same aisle so no extra room is needed.',
    best: 'O(n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)', stable: true,
    whenToUse: 'Massive datasets requiring both stability and near-zero extra memory.',
  },
  'in-place-merge-sort': {
    analogy: 'Merging two sorted lines of people in a narrow hallway by shifting folks over one spot at a time.',
    best: 'O(n log n)', average: 'O(n log² n)', worst: 'O(n²)', space: 'O(1)', stable: true,
    whenToUse: 'Strict memory environments where allocating a second array is disallowed.',
  },
  'patience-sort': {
    analogy: 'Dealing solitaire cards onto piles where each card tops a larger card, then repeatedly taking the smallest top card.',
    best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', stable: true,
    whenToUse: 'Finding the Longest Increasing Subsequence (LIS) while sorting streaming inputs.',
  },
  'smooth-sort': {
    analogy: 'Maintaining a forest of neat Leonardo-sized heaps that barely need rearranging if the input is already close to sorted.',
    best: 'O(n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)', stable: false,
    whenToUse: 'Almost-sorted large datasets where both O(1) memory and O(n log n) worst-case are strict requirements.',
  },
  'tournament-sort': {
    analogy: 'A single-elimination sports bracket: after the champion wins, only the matches along their branch replay.',
    best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', stable: true,
    whenToUse: 'Top-k selection and multi-way merging where replaying only one path saves comparisons.',
  },
};
