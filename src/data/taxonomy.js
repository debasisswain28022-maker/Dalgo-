/**
 * Canonical Taxonomy Definitions for Dalgo
 *
 * Single source of truth for algorithm Domains, Subcategories (Families),
 * Difficulty levels, Traits, and Learning Paths.
 *
 * Adding a future domain (e.g. Searching, Graphs, Trees, Backtracking, Strings)
 * only requires adding an entry here and registering its algorithms in registry.js.
 */

export const DOMAINS = [
  {
    id: 'sorting',
    label: 'Sorting',
    shortLabel: 'Sorting',
    description: 'Comparison, divide-and-conquer, heap, hybrid, and distribution sorting algorithms.',
    icon: 'Layers',
    accent: 'indigo',
    defaultRoute: 'visualizer',
    learnRoute: 'algorithm-details',
    status: 'active',
  },
  {
    id: 'greedy',
    label: 'Greedy Algorithms',
    shortLabel: 'Greedy',
    description: 'Optimization algorithms making locally optimal choices at each step.',
    icon: 'Zap',
    accent: 'amber',
    defaultRoute: 'greedy-dp',
    learnRoute: 'greedy-dp',
    status: 'active',
  },
  {
    id: 'dp',
    label: 'Dynamic Programming',
    shortLabel: 'DP',
    description: 'Optimal substructure and overlapping subproblem table-based algorithms.',
    icon: 'Grid',
    accent: 'violet',
    defaultRoute: 'greedy-dp',
    learnRoute: 'greedy-dp',
    status: 'active',
  },
  // ── Future Domains (status: 'coming-soon' keeps UI clean until implemented) ──
  {
    id: 'searching',
    label: 'Searching',
    shortLabel: 'Searching',
    description: 'Linear, binary, jump, interpolation, and exponential search techniques.',
    icon: 'Search',
    accent: 'cyan',
    defaultRoute: 'algorithms',
    learnRoute: 'algorithms',
    status: 'coming-soon',
  },
  {
    id: 'graph',
    label: 'Graph Algorithms',
    shortLabel: 'Graphs',
    description: 'BFS, DFS, shortest paths (Dijkstra, Bellman-Ford), MST, and topological sort.',
    icon: 'Network',
    accent: 'emerald',
    defaultRoute: 'algorithms',
    learnRoute: 'algorithms',
    status: 'coming-soon',
  },
  {
    id: 'tree',
    label: 'Trees & Data Structures',
    shortLabel: 'Trees',
    description: 'BST traversals, AVL rotations, Tries, Segment Trees, and Fenwick Trees.',
    icon: 'GitFork',
    accent: 'teal',
    defaultRoute: 'algorithms',
    learnRoute: 'algorithms',
    status: 'coming-soon',
  },
  {
    id: 'backtracking',
    label: 'Backtracking',
    shortLabel: 'Backtracking',
    description: 'N-Queens, Sudoku solver, maze traversal, and combinatorial state-space search.',
    icon: 'Compass',
    accent: 'rose',
    defaultRoute: 'algorithms',
    learnRoute: 'algorithms',
    status: 'coming-soon',
  },
];

export const ACTIVE_DOMAINS = DOMAINS.filter((d) => d.status === 'active');
export const FUTURE_DOMAINS = DOMAINS.filter((d) => d.status === 'coming-soon');

export const DOMAIN_MAP = Object.fromEntries(DOMAINS.map((d) => [d.id, d]));

export const SUBCATEGORIES = [
  // ── Sorting Subcategories ──
  {
    id: 'simple-exchange',
    domain: 'sorting',
    label: 'Simple & Exchange',
    shortLabel: 'Simple',
    description: 'Foundational comparison, bubble, selection, and insertion-based algorithms.',
    order: 1,
  },
  {
    id: 'divide-and-conquer',
    domain: 'sorting',
    label: 'Divide & Conquer',
    shortLabel: 'D & C',
    description: 'Recursive splitting, partitioning, and merging strategies.',
    order: 2,
  },
  {
    id: 'tree-heap',
    domain: 'sorting',
    label: 'Tree & Heap',
    shortLabel: 'Heap / Tree',
    description: 'Algorithms powered by binary heaps, Leonardo forests, and tournament trees.',
    order: 3,
  },
  {
    id: 'hybrid-adaptive',
    domain: 'sorting',
    label: 'Hybrid & Adaptive',
    shortLabel: 'Hybrid',
    description: 'Multi-strategy production sorts and algorithms that exploit existing order.',
    order: 4,
  },
  {
    id: 'distribution',
    domain: 'sorting',
    label: 'Distribution & Non-Comparison',
    shortLabel: 'Distribution',
    description: 'Linear-time counting, radix digit passes, and bucket scatter-gather sorts.',
    order: 5,
  },
  {
    id: 'gap-specialized',
    domain: 'sorting',
    label: 'Gap & Specialized',
    shortLabel: 'Specialized',
    description: 'Diminishing-gap insertion, minimal-write cycles, and gapped library sorting.',
    order: 6,
  },

  // ── Greedy Subcategories ──
  {
    id: 'greedy-optimization',
    domain: 'greedy',
    label: 'Optimization & Scheduling',
    shortLabel: 'Greedy Opt',
    description: 'Ratio packing, interval scheduling, and optimal prefix-free coding.',
    order: 1,
  },

  // ── DP Subcategories ──
  {
    id: 'dp-sequence',
    domain: 'dp',
    label: 'Sequence Alignment',
    shortLabel: 'Sequence DP',
    description: '2D table recurrence problems comparing strings and ordered sequences.',
    order: 1,
  },
];

export const SUBCATEGORY_MAP = Object.fromEntries(SUBCATEGORIES.map((s) => [s.id, s]));

export const DIFFICULTIES = [
  { id: 'easy', label: 'Easy', order: 1 },
  { id: 'medium', label: 'Medium', order: 2 },
  { id: 'hard', label: 'Hard', order: 3 },
];

export const DIFFICULTY_MAP = Object.fromEntries(DIFFICULTIES.map((d) => [d.id, d]));

export const TRAITS = [
  { id: 'stable', label: 'Stable', description: 'Preserves relative order of equal keys' },
  { id: 'in-place', label: 'In-Place', description: 'Uses constant or logarithmic auxiliary memory' },
  { id: 'adaptive', label: 'Adaptive', description: 'Faster on nearly or partially sorted inputs' },
  { id: 'non-comparison', label: 'Non-Comparison', description: 'Does not rely solely on element comparisons' },
];

export const COMPARISON_PRESETS = [
  {
    id: 'quadratic-classics',
    label: 'O(n²) Classics',
    description: 'Bubble vs Selection vs Insertion vs Gnome',
    algoIds: ['bubble-sort', 'selection-sort', 'insertion-sort', 'gnome-sort'],
  },
  {
    id: 'nlogn-champions',
    label: 'O(n log n) Champions',
    description: 'Merge vs Quick vs Heap',
    algoIds: ['merge-sort', 'quick-sort', 'heap-sort'],
  },
  {
    id: 'production-hybrids',
    label: 'Production Hybrids',
    description: 'Tim vs Intro vs Dual-Pivot Quick',
    algoIds: ['tim-sort', 'intro-sort', 'dual-pivot-quick-sort'],
  },
  {
    id: 'linear-distribution',
    label: 'Non-Comparison Linear',
    description: 'Counting vs Radix vs Bucket',
    algoIds: ['counting-sort', 'radix-sort', 'bucket-sort'],
  },
];

export const LEARNING_PATH = [
  {
    step: 1,
    title: 'Simple Foundations',
    domain: 'sorting',
    subcategory: 'simple-exchange',
    description: 'Build intuition for swaps, shifts, and loop invariants.',
  },
  {
    step: 2,
    title: 'Divide & Conquer',
    domain: 'sorting',
    subcategory: 'divide-and-conquer',
    description: 'Master recursion, partitions, and O(n log n) merging.',
  },
  {
    step: 3,
    title: 'Trees & Heaps',
    domain: 'sorting',
    subcategory: 'tree-heap',
    description: 'Leverage implicit heaps, Leonardo forests, and knockout trees.',
  },
  {
    step: 4,
    title: 'Production Hybrids',
    domain: 'sorting',
    subcategory: 'hybrid-adaptive',
    description: 'See how Python, Java, and C++ sort real-world data.',
  },
  {
    step: 5,
    title: 'Greedy & DP',
    domain: 'greedy',
    subcategory: null,
    description: 'Solve optimization problems with local choices and DP tables.',
  },
];
