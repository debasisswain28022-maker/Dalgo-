import assert from 'node:assert/strict';
import {
  DOMAINS,
  DOMAIN_MAP,
  SUBCATEGORIES,
  SUBCATEGORY_MAP,
  DIFFICULTY_MAP,
  COMPARISON_PRESETS,
} from '../src/data/taxonomy.js';
import {
  ALGORITHM_REGISTRY,
  SORTING_REGISTRY,
  GREEDY_DP_REGISTRY,
  getAlgorithmById,
  getAlgorithmsBySubcategory,
  getDomainCounts,
  getSubcategoryCounts,
  filterAlgorithms,
  getNeighborsInSubcategory,
} from '../src/data/registry.js';

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`  PASS  ${name}`);
}

console.log('Running Registry & Taxonomy Tests...\n');

test('Exact deduplicated algorithm counts (28 sorting + 3 greedy + 1 dp = 32)', () => {
  assert.equal(SORTING_REGISTRY.length, 28);
  assert.equal(GREEDY_DP_REGISTRY.length, 4);
  assert.equal(ALGORITHM_REGISTRY.length, 32);

  const counts = getDomainCounts();
  assert.equal(counts.all, 32);
  assert.equal(counts.sorting, 28);
  assert.equal(counts.greedy, 3);
  assert.equal(counts.dp, 1);
});

test('Zero duplicate IDs across entire registry', () => {
  const ids = ALGORITHM_REGISTRY.map((a) => a.id);
  const uniqueIds = new Set(ids);
  assert.equal(uniqueIds.size, ids.length, 'Found duplicate algorithm IDs');
});

test('Every algorithm references valid domain, subcategories, and difficulty', () => {
  for (const algo of ALGORITHM_REGISTRY) {
    assert.ok(DOMAIN_MAP[algo.domain], `Invalid domain "${algo.domain}" on ${algo.id}`);
    assert.ok(
      SUBCATEGORY_MAP[algo.primarySubcategory],
      `Invalid primarySubcategory "${algo.primarySubcategory}" on ${algo.id}`
    );
    assert.ok(
      algo.subcategories.includes(algo.primarySubcategory),
      `primarySubcategory missing from subcategories on ${algo.id}`
    );
    for (const sid of algo.subcategories) {
      assert.ok(SUBCATEGORY_MAP[sid], `Invalid subcategory "${sid}" on ${algo.id}`);
      assert.equal(
        SUBCATEGORY_MAP[sid].domain,
        algo.domain,
        `Subcategory "${sid}" domain mismatch on ${algo.id}`
      );
    }
    assert.ok(
      DIFFICULTY_MAP[algo.difficulty],
      `Invalid difficulty "${algo.difficulty}" on ${algo.id}`
    );
    assert.ok(algo.complexity?.average, `Missing average complexity on ${algo.id}`);
    assert.ok(algo.complexity?.space, `Missing space complexity on ${algo.id}`);
    assert.ok(algo.route?.visualize, `Missing visualize route on ${algo.id}`);
    assert.ok(algo.route?.learn, `Missing learn route on ${algo.id}`);
  }
});

test('Divide & Conquer multi-tag filter returns all 12 D&C algorithms with zero duplication', () => {
  const dcAll = getAlgorithmsBySubcategory('divide-and-conquer');
  assert.equal(dcAll.length, 12);
  assert.ok(dcAll.some((a) => a.id === 'merge-sort'));
  assert.ok(dcAll.some((a) => a.id === 'quick-sort'));
  assert.ok(dcAll.some((a) => a.id === 'heap-sort'));
  assert.ok(dcAll.some((a) => a.id === 'tim-sort'));
  assert.ok(dcAll.some((a) => a.id === 'intro-sort'));
  assert.ok(dcAll.some((a) => a.id === 'smooth-sort'));
  assert.ok(dcAll.some((a) => a.id === 'tournament-sort'));
});

test('Primary subcategory counts sum exactly to 28 sorting algorithms', () => {
  const primaryCounts = getSubcategoryCounts({ primaryOnly: true });
  const sortingTotal = SUBCATEGORIES
    .filter((s) => s.domain === 'sorting')
    .reduce((sum, s) => sum + (primaryCounts[s.id] || 0), 0);
  assert.equal(sortingTotal, 28);
});

test('Every comparison preset references valid existing algorithms', () => {
  for (const preset of COMPARISON_PRESETS) {
    assert.ok(preset.algoIds.length >= 2 && preset.algoIds.length <= 4);
    for (const id of preset.algoIds) {
      assert.ok(getAlgorithmById(id), `Preset "${preset.id}" references missing algo "${id}"`);
    }
  }
});

test('filterAlgorithms handles domain, difficulty, traits, search, and sorting', () => {
  const hardStable = filterAlgorithms({
    domain: 'sorting',
    difficulty: 'hard',
    traits: ['stable'],
  });
  assert.ok(hardStable.length > 0);
  assert.ok(hardStable.every((a) => a.difficulty === 'hard' && a.traits.stable));

  const queryHit = filterAlgorithms({ query: 'dutch national' });
  assert.ok(queryHit.some((a) => a.id === 'three-way-quick-sort'));

  const sortedByName = filterAlgorithms({ domain: 'sorting', sortBy: 'name' });
  assert.equal(sortedByName[0].id, 'binary-insertion-sort');
});

test('getNeighborsInSubcategory returns prev/next siblings cleanly', () => {
  const { prev, next } = getNeighborsInSubcategory('quick-sort');
  assert.equal(prev?.id, 'merge-sort');
  assert.equal(next?.id, 'dual-pivot-quick-sort');
});

test('DOMAINS contains both active and future coming-soon domains cleanly', () => {
  assert.ok(DOMAINS.filter((d) => d.status === 'active').length === 3);
  assert.ok(DOMAINS.filter((d) => d.status === 'coming-soon').length >= 3);
});

console.log(`\nAll ${passed} registry & taxonomy checks passed!`);
