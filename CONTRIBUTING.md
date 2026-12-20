# Adding New Algorithms & Domains to Dalgo

Dalgo uses a **unified multi-axis taxonomy** so new algorithms and domains automatically show up in:
- The Navbar mega-dropdown and global `Ctrl+K` Command Palette
- The Universal Algorithm Picker modal (`+ More` & Compare)
- The Algorithms Catalog (Grid, Table, Difficulty & Trait filters)
- The Complexity Matrix, Home page Explorer, and Hash URL deep-links

## 1. Adding a New Algorithm to an Existing Domain

1. **Implement the step generator** in `src/algorithms/<algoName>.js` (for Sorting) or `src/<domain>/...` and wire it in `src/algorithms/index.js`.
2. **Add its metadata** (name, tagline, complexity, pseudocode, code, advantages/disadvantages) to the domain data file (e.g. `src/data/moreAlgorithms.js` or `src/greedy-dp/data/algorithmsData.js`).
3. **Classify it once** in `src/data/registry.js` (`SORTING_CLASSIFICATION` or `GREEDY_DP_CLASSIFICATION`):
   ```js
   'my-new-sort': {
     primarySubcategory: 'hybrid-adaptive',
     subcategories: ['hybrid-adaptive', 'divide-and-conquer'],
     difficulty: 'medium', // 'easy' | 'medium' | 'hard'
     tier: 'extended',     // 'standard' | 'extended'
     featured: false,
     adaptive: true,
     comparisonBased: true,
     visualizerType: 'bars',
   }
   ```
4. **Verify invariants:**
   ```bash
   node test/registry.test.mjs
   node test/algorithms.test.mjs
   ```

## 2. Activating a Future Domain (e.g. Searching, Graphs, Trees, Backtracking)

1. In `src/data/taxonomy.js`, flip the domain's `status` from `'coming-soon'` to `'active'`.
2. Add its subcategories to `SUBCATEGORIES` in `src/data/taxonomy.js`.
3. Register its normalized entries in `src/data/registry.js` and add badge tokens in `src/utils/taxonomyStyles.js` if new subcategory IDs are introduced.
4. Connect the domain's visualizer page route in `src/App.jsx` — every navigation menu, filter bar, count pill, and search result updates automatically.
