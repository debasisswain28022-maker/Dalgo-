/**
 * Unified Algorithm Registry — Single Source of Truth
 *
 * Normalizes all current algorithms (28 Sorting + 3 Greedy + 1 DP = 32 unique)
 * onto the canonical multi-axis taxonomy defined in taxonomy.js.
 *
 * Merge Sort, Quick Sort, and Heap Sort exist once with multi-subcategory tagging
 * so cross-cutting views (e.g. Divide & Conquer) include them with ZERO duplication.
 */

import { ALGORITHMS } from './algorithms.js';
import { MORE_SORTING_ALGORITHMS } from './moreAlgorithms.js';
import { GREEDY_DP_ALGORITHMS } from '../greedy-dp/data/algorithmsData.js';
import {
  DOMAINS,
  ACTIVE_DOMAINS,
  SUBCATEGORIES,
  SUBCATEGORY_MAP,
  DIFFICULTY_MAP,
} from './taxonomy.js';

/**
 * Explicit canonical classification overrides for every sorting algorithm.
 * Guarantees deterministic primary grouping, multi-tag filtering, difficulty,
 * and trait metadata regardless of which legacy file an algorithm came from.
 */
const SORTING_CLASSIFICATION = {
  // Simple & Exchange (9)
  'bubble-sort': {
    primarySubcategory: 'simple-exchange',
    subcategories: ['simple-exchange'],
    difficulty: 'easy',
    tier: 'standard',
    featured: true,
    adaptive: true,
    comparisonBased: true,
    visualizerType: 'bars',
  },
  'selection-sort': {
    primarySubcategory: 'simple-exchange',
    subcategories: ['simple-exchange'],
    difficulty: 'easy',
    tier: 'standard',
    featured: true,
    adaptive: false,
    comparisonBased: true,
    visualizerType: 'bars',
  },
  'insertion-sort': {
    primarySubcategory: 'simple-exchange',
    subcategories: ['simple-exchange'],
    difficulty: 'easy',
    tier: 'standard',
    featured: true,
    adaptive: true,
    comparisonBased: true,
    visualizerType: 'bars',
  },
  'exchange-sort': {
    primarySubcategory: 'simple-exchange',
    subcategories: ['simple-exchange'],
    difficulty: 'easy',
    tier: 'extended',
    featured: false,
    adaptive: false,
    comparisonBased: true,
    visualizerType: 'bars',
  },
  'gnome-sort': {
    primarySubcategory: 'simple-exchange',
    subcategories: ['simple-exchange'],
    difficulty: 'easy',
    tier: 'extended',
    featured: false,
    adaptive: true,
    comparisonBased: true,
    visualizerType: 'bars',
  },
  'cocktail-shaker-sort': {
    primarySubcategory: 'simple-exchange',
    subcategories: ['simple-exchange'],
    difficulty: 'medium',
    tier: 'extended',
    featured: false,
    adaptive: true,
    comparisonBased: true,
    visualizerType: 'bars',
  },
  'comb-sort': {
    primarySubcategory: 'simple-exchange',
    subcategories: ['simple-exchange', 'gap-specialized'],
    difficulty: 'medium',
    tier: 'extended',
    featured: false,
    adaptive: false,
    comparisonBased: true,
    visualizerType: 'bars',
  },
  'odd-even-sort': {
    primarySubcategory: 'simple-exchange',
    subcategories: ['simple-exchange'],
    difficulty: 'medium',
    tier: 'extended',
    featured: false,
    adaptive: true,
    comparisonBased: true,
    visualizerType: 'bars',
  },
  'binary-insertion-sort': {
    primarySubcategory: 'simple-exchange',
    subcategories: ['simple-exchange'],
    difficulty: 'medium',
    tier: 'extended',
    featured: false,
    adaptive: true,
    comparisonBased: true,
    visualizerType: 'bars',
  },

  // Divide & Conquer (6 primary; 12 total via multi-tag)
  'merge-sort': {
    primarySubcategory: 'divide-and-conquer',
    subcategories: ['divide-and-conquer'],
    difficulty: 'medium',
    tier: 'standard',
    featured: true,
    adaptive: false,
    comparisonBased: true,
    visualizerType: 'merge-tree',
  },
  'quick-sort': {
    primarySubcategory: 'divide-and-conquer',
    subcategories: ['divide-and-conquer'],
    difficulty: 'medium',
    tier: 'standard',
    featured: true,
    adaptive: false,
    comparisonBased: true,
    visualizerType: 'quick-partition',
  },
  'dual-pivot-quick-sort': {
    primarySubcategory: 'divide-and-conquer',
    subcategories: ['divide-and-conquer'],
    difficulty: 'hard',
    tier: 'extended',
    featured: true,
    adaptive: false,
    comparisonBased: true,
    visualizerType: 'bars',
  },
  'three-way-quick-sort': {
    primarySubcategory: 'divide-and-conquer',
    subcategories: ['divide-and-conquer'],
    difficulty: 'hard',
    tier: 'extended',
    featured: false,
    adaptive: true,
    comparisonBased: true,
    visualizerType: 'bars',
  },
  'in-place-merge-sort': {
    primarySubcategory: 'divide-and-conquer',
    subcategories: ['divide-and-conquer'],
    difficulty: 'hard',
    tier: 'extended',
    featured: false,
    adaptive: false,
    comparisonBased: true,
    visualizerType: 'bars',
  },
  'block-merge-sort': {
    primarySubcategory: 'divide-and-conquer',
    subcategories: ['divide-and-conquer'],
    difficulty: 'hard',
    tier: 'extended',
    featured: false,
    adaptive: true,
    comparisonBased: true,
    visualizerType: 'bars',
  },

  // Tree & Heap (3 primary; all also tagged divide-and-conquer for the 12-item D&C lens)
  'heap-sort': {
    primarySubcategory: 'tree-heap',
    subcategories: ['tree-heap', 'divide-and-conquer'],
    difficulty: 'medium',
    tier: 'standard',
    featured: true,
    adaptive: false,
    comparisonBased: true,
    visualizerType: 'heap-tree',
  },
  'smooth-sort': {
    primarySubcategory: 'tree-heap',
    subcategories: ['tree-heap', 'divide-and-conquer'],
    difficulty: 'hard',
    tier: 'extended',
    featured: false,
    adaptive: true,
    comparisonBased: true,
    visualizerType: 'bars',
  },
  'tournament-sort': {
    primarySubcategory: 'tree-heap',
    subcategories: ['tree-heap', 'divide-and-conquer'],
    difficulty: 'hard',
    tier: 'extended',
    featured: false,
    adaptive: false,
    comparisonBased: true,
    visualizerType: 'bars',
  },

  // Hybrid & Adaptive (4)
  'tim-sort': {
    primarySubcategory: 'hybrid-adaptive',
    subcategories: ['hybrid-adaptive', 'divide-and-conquer'],
    difficulty: 'hard',
    tier: 'extended',
    featured: true,
    adaptive: true,
    comparisonBased: true,
    visualizerType: 'bars',
  },
  'intro-sort': {
    primarySubcategory: 'hybrid-adaptive',
    subcategories: ['hybrid-adaptive', 'divide-and-conquer'],
    difficulty: 'hard',
    tier: 'extended',
    featured: true,
    adaptive: false,
    comparisonBased: true,
    visualizerType: 'bars',
  },
  'patience-sort': {
    primarySubcategory: 'hybrid-adaptive',
    subcategories: ['hybrid-adaptive', 'divide-and-conquer'],
    difficulty: 'hard',
    tier: 'extended',
    featured: false,
    adaptive: true,
    comparisonBased: true,
    visualizerType: 'bars',
  },
  'strand-sort': {
    primarySubcategory: 'hybrid-adaptive',
    subcategories: ['hybrid-adaptive'],
    difficulty: 'medium',
    tier: 'extended',
    featured: false,
    adaptive: true,
    comparisonBased: true,
    visualizerType: 'bars',
  },

  // Distribution & Non-Comparison (3)
  'counting-sort': {
    primarySubcategory: 'distribution',
    subcategories: ['distribution'],
    difficulty: 'medium',
    tier: 'standard',
    featured: true,
    adaptive: false,
    comparisonBased: false,
    visualizerType: 'bars',
  },
  'radix-sort': {
    primarySubcategory: 'distribution',
    subcategories: ['distribution'],
    difficulty: 'medium',
    tier: 'standard',
    featured: true,
    adaptive: false,
    comparisonBased: false,
    visualizerType: 'bars',
  },
  'bucket-sort': {
    primarySubcategory: 'distribution',
    subcategories: ['distribution'],
    difficulty: 'medium',
    tier: 'standard',
    featured: false,
    adaptive: false,
    comparisonBased: false,
    visualizerType: 'bars',
  },

  // Gap & Specialized (3)
  'shell-sort': {
    primarySubcategory: 'gap-specialized',
    subcategories: ['gap-specialized'],
    difficulty: 'medium',
    tier: 'standard',
    featured: false,
    adaptive: true,
    comparisonBased: true,
    visualizerType: 'bars',
  },
  'cycle-sort': {
    primarySubcategory: 'gap-specialized',
    subcategories: ['gap-specialized'],
    difficulty: 'medium',
    tier: 'extended',
    featured: false,
    adaptive: false,
    comparisonBased: true,
    visualizerType: 'bars',
  },
  'library-sort': {
    primarySubcategory: 'gap-specialized',
    subcategories: ['gap-specialized'],
    difficulty: 'hard',
    tier: 'extended',
    featured: false,
    adaptive: true,
    comparisonBased: true,
    visualizerType: 'bars',
  },
};

const GREEDY_DP_CLASSIFICATION = {
  'fractional-knapsack': {
    domain: 'greedy',
    primarySubcategory: 'greedy-optimization',
    subcategories: ['greedy-optimization'],
    difficulty: 'easy',
    featured: true,
  },
  'huffman-coding': {
    domain: 'greedy',
    primarySubcategory: 'greedy-optimization',
    subcategories: ['greedy-optimization'],
    difficulty: 'medium',
    featured: true,
  },
  'activity-selection': {
    domain: 'greedy',
    primarySubcategory: 'greedy-optimization',
    subcategories: ['greedy-optimization'],
    difficulty: 'easy',
    featured: true,
  },
  'longest-common-subsequence': {
    domain: 'dp',
    primarySubcategory: 'dp-sequence',
    subcategories: ['dp-sequence'],
    difficulty: 'medium',
    featured: true,
  },
};

function buildSortingRegistry() {
  const deduped = new Map();
  // Prefer richer metadata from ALGORITHMS first, fill gaps from MORE_SORTING_ALGORITHMS
  for (const algo of ALGORITHMS) {
    deduped.set(algo.id, algo);
  }
  for (const algo of MORE_SORTING_ALGORITHMS) {
    if (!deduped.has(algo.id)) {
      deduped.set(algo.id, algo);
    }
  }

  return Array.from(deduped.values()).map((algo) => {
    const cls = SORTING_CLASSIFICATION[algo.id] || {
      primarySubcategory: 'simple-exchange',
      subcategories: ['simple-exchange'],
      difficulty: 'medium',
      tier: 'extended',
      featured: false,
      adaptive: false,
      comparisonBased: true,
      visualizerType: 'bars',
    };

    const traitTags = [];
    if (algo.stable) traitTags.push('stable');
    if (algo.inPlace) traitTags.push('in-place');
    if (cls.adaptive) traitTags.push('adaptive');
    if (!cls.comparisonBased) traitTags.push('non-comparison');

    return {
      ...algo,
      domain: 'sorting',
      primarySubcategory: cls.primarySubcategory,
      subcategories: cls.subcategories,
      difficulty: cls.difficulty,
      difficultyLabel: DIFFICULTY_MAP[cls.difficulty]?.label || 'Medium',
      tier: cls.tier,
      featured: cls.featured,
      traits: {
        stable: Boolean(algo.stable),
        inPlace: Boolean(algo.inPlace),
        adaptive: cls.adaptive,
        comparisonBased: cls.comparisonBased,
      },
      tags: traitTags,
      visualizerType: cls.visualizerType,
      route: {
        visualize: 'visualizer',
        learn: 'algorithm-details',
      },
      status: 'active',
    };
  });
}

function buildGreedyDpRegistry() {
  return GREEDY_DP_ALGORITHMS.map((algo) => {
    const isDp = algo.category === 'Dynamic Programming';
    const cls = GREEDY_DP_CLASSIFICATION[algo.id] || {
      domain: isDp ? 'dp' : 'greedy',
      primarySubcategory: isDp ? 'dp-sequence' : 'greedy-optimization',
      subcategories: [isDp ? 'dp-sequence' : 'greedy-optimization'],
      difficulty: 'medium',
      featured: true,
    };

    return {
      ...algo,
      domain: cls.domain,
      primarySubcategory: cls.primarySubcategory,
      subcategories: cls.subcategories,
      difficulty: cls.difficulty,
      difficultyLabel: DIFFICULTY_MAP[cls.difficulty]?.label || 'Medium',
      tier: 'standard',
      featured: cls.featured,
      complexity: {
        best: algo.complexity.timeBest,
        average: algo.complexity.timeAverage,
        worst: algo.complexity.timeWorst,
        space: algo.complexity.space,
      },
      traits: {
        stable: null,
        inPlace: null,
        adaptive: null,
        comparisonBased: false,
      },
      tags: [],
      visualizerType: 'custom',
      route: {
        visualize: 'greedy-dp',
        learn: 'greedy-dp',
      },
      status: 'active',
    };
  });
}

export const SORTING_REGISTRY = buildSortingRegistry();
export const GREEDY_DP_REGISTRY = buildGreedyDpRegistry();
export const ALGORITHM_REGISTRY = [...SORTING_REGISTRY, ...GREEDY_DP_REGISTRY];

const REGISTRY_BY_ID = new Map(ALGORITHM_REGISTRY.map((a) => [a.id, a]));

export function getAlgorithmById(id) {
  return REGISTRY_BY_ID.get(id) || null;
}

export function getAlgorithmsByDomain(domainId) {
  if (!domainId || domainId === 'all') return ALGORITHM_REGISTRY;
  return ALGORITHM_REGISTRY.filter((a) => a.domain === domainId);
}

export function getAlgorithmsBySubcategory(subcatId, { primaryOnly = false } = {}) {
  if (!subcatId || subcatId === 'all') return ALGORITHM_REGISTRY;
  return ALGORITHM_REGISTRY.filter((a) =>
    primaryOnly ? a.primarySubcategory === subcatId : a.subcategories.includes(subcatId)
  );
}

export function getSubcategoriesForDomain(domainId) {
  if (!domainId || domainId === 'all') return SUBCATEGORIES;
  return SUBCATEGORIES.filter((s) => s.domain === domainId).sort((a, b) => a.order - b.order);
}

export function getGroupedBySubcategory(domainId = 'sorting') {
  const subcats = getSubcategoriesForDomain(domainId);
  return subcats
    .map((subcat) => ({
      ...subcat,
      algorithms: ALGORITHM_REGISTRY.filter(
        (a) => a.domain === domainId && a.primarySubcategory === subcat.id
      ),
    }))
    .filter((g) => g.algorithms.length > 0);
}

export function getDomainCounts() {
  const counts = { all: ALGORITHM_REGISTRY.length };
  for (const d of DOMAINS) {
    counts[d.id] = 0;
  }
  for (const a of ALGORITHM_REGISTRY) {
    counts[a.domain] = (counts[a.domain] || 0) + 1;
  }
  return counts;
}

export function getSubcategoryCounts({ primaryOnly = false } = {}) {
  const counts = {};
  for (const s of SUBCATEGORIES) {
    counts[s.id] = 0;
  }
  for (const a of ALGORITHM_REGISTRY) {
    if (primaryOnly) {
      counts[a.primarySubcategory] = (counts[a.primarySubcategory] || 0) + 1;
    } else {
      for (const sid of a.subcategories) {
        counts[sid] = (counts[sid] || 0) + 1;
      }
    }
  }
  return counts;
}

/**
 * Rough complexity rank helper for sorting catalogs/tables
 */
const COMPLEXITY_RANK = {
  'O(1)': 1,
  'O(log n)': 2,
  'O(n)': 3,
  'O(n + k)': 4,
  'O(d · (n + b))': 5,
  'O(n log n)': 6,
  'O(n log² n)': 7,
  'O(n^(4/3))': 8,
  'O(n²)': 9,
  'O(m · n)': 10,
};

export function getComplexityRank(expr) {
  return COMPLEXITY_RANK[expr] ?? 50;
}

export function filterAlgorithms({
  domain = 'all',
  subcategory = 'all',
  difficulty = 'all',
  traits = [],
  query = '',
  sortBy = 'default',
  primaryOnly = false,
} = {}) {
  const q = query.trim().toLowerCase();

  let results = ALGORITHM_REGISTRY.filter((algo) => {
    if (domain !== 'all' && algo.domain !== domain) return false;
    if (subcategory !== 'all') {
      const match = primaryOnly
        ? algo.primarySubcategory === subcategory
        : algo.subcategories.includes(subcategory);
      if (!match) return false;
    }
    if (difficulty !== 'all' && algo.difficulty !== difficulty) return false;
    if (traits.length > 0 && !traits.every((t) => algo.tags.includes(t))) return false;
    if (q) {
      const subLabel = SUBCATEGORY_MAP[algo.primarySubcategory]?.label || '';
      const haystack = [
        algo.name,
        algo.domain,
        subLabel,
        algo.difficultyLabel,
        algo.shortDescription || '',
        algo.tagline || '',
        algo.technique || '',
        ...algo.subcategories,
        ...algo.tags,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  if (sortBy === 'name') {
    results = [...results].sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortBy === 'difficulty') {
    results = [...results].sort(
      (a, b) => (DIFFICULTY_MAP[a.difficulty]?.order ?? 9) - (DIFFICULTY_MAP[b.difficulty]?.order ?? 9)
    );
  } else if (sortBy === 'complexity') {
    results = [...results].sort(
      (a, b) => getComplexityRank(a.complexity?.average) - getComplexityRank(b.complexity?.average)
    );
  } else if (sortBy === 'space') {
    results = [...results].sort(
      (a, b) => getComplexityRank(a.complexity?.space) - getComplexityRank(b.complexity?.space)
    );
  }

  return results;
}

export function getNeighborsInSubcategory(algoId) {
  const algo = getAlgorithmById(algoId);
  if (!algo) return { prev: null, next: null };
  const siblings = ALGORITHM_REGISTRY.filter(
    (a) => a.domain === algo.domain && a.primarySubcategory === algo.primarySubcategory
  );
  const idx = siblings.findIndex((a) => a.id === algoId);
  return {
    prev: idx > 0 ? siblings[idx - 1] : null,
    next: idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : null,
  };
}

export function isGreedyDpAlgorithm(id) {
  const algo = getAlgorithmById(id);
  return algo ? algo.domain === 'greedy' || algo.domain === 'dp' : false;
}

export { ACTIVE_DOMAINS };
