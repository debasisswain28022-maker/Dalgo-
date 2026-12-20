import React, { useState, useMemo } from 'react';
import { ShieldCheck, ShieldAlert, Check, X, Play, ArrowUpDown, Search } from 'lucide-react';
import { DIFFICULTIES } from '../data/taxonomy';
import {
  filterAlgorithms,
  getSubcategoriesForDomain,
  getSubcategoryCounts,
  getComplexityRank,
} from '../data/registry';
import {
  getSubcategoryBadgeClass,
  getSubcategoryLabel,
  getDifficultyBadgeClass,
  getDifficultyLabel,
} from '../utils/taxonomyStyles';

export default function ComplexityTable({ onSelectAlgorithm, onVisualizeAlgorithm }) {
  const [filterSubcat, setFilterSubcat] = useState('all');
  const [filterDifficulty, setFilterDifficulty] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'default', dir: 'asc' });

  const sortingSubcats = useMemo(() => getSubcategoriesForDomain('sorting'), []);
  const subcatCounts = useMemo(() => getSubcategoryCounts({ primaryOnly: false }), []);

  const filteredAlgos = useMemo(() => {
    const base = filterAlgorithms({
      domain: 'sorting',
      subcategory: filterSubcat,
      difficulty: filterDifficulty,
      query: searchQuery,
    });

    if (sortConfig.key === 'default') return base;

    const factor = sortConfig.dir === 'asc' ? 1 : -1;
    return [...base].sort((a, b) => {
      if (sortConfig.key === 'name') return a.name.localeCompare(b.name) * factor;
      if (sortConfig.key === 'best') return (getComplexityRank(a.complexity.best) - getComplexityRank(b.complexity.best)) * factor;
      if (sortConfig.key === 'average') return (getComplexityRank(a.complexity.average) - getComplexityRank(b.complexity.average)) * factor;
      if (sortConfig.key === 'worst') return (getComplexityRank(a.complexity.worst) - getComplexityRank(b.complexity.worst)) * factor;
      if (sortConfig.key === 'space') return (getComplexityRank(a.complexity.space) - getComplexityRank(b.complexity.space)) * factor;
      return 0;
    });
  }, [filterSubcat, filterDifficulty, searchQuery, sortConfig]);

  const toggleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      dir: prev.key === key && prev.dir === 'asc' ? 'desc' : 'asc',
    }));
  };

  return (
    <div className="complexity-table-wrapper">
      <div className="table-filter-bar">
        <h3 className="table-title">Algorithm Complexity Matrix ({filteredAlgos.length})</h3>
        <div className="category-filter-pills">
          <button
            type="button"
            className={`filter-btn ${filterSubcat === 'all' ? 'active' : ''}`}
            onClick={() => setFilterSubcat('all')}
          >
            All Sorting
          </button>
          {sortingSubcats.map((sub) => (
            <button
              key={sub.id}
              type="button"
              className={`filter-btn ${filterSubcat === sub.id ? 'active' : ''}`}
              onClick={() => setFilterSubcat(sub.id)}
            >
              {sub.shortLabel} ({subcatCounts[sub.id] || 0})
            </button>
          ))}
        </div>
      </div>

      <div className="table-controls-row">
        <div className="picker-search-wrap" style={{ maxWidth: 280 }}>
          <Search className="picker-search-icon" />
          <input
            type="text"
            className="picker-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter matrix..."
          />
        </div>

        <div className="picker-chip-row">
          <button
            type="button"
            className={`picker-chip ${filterDifficulty === 'all' ? 'active' : ''}`}
            onClick={() => setFilterDifficulty('all')}
          >
            All Levels
          </button>
          {DIFFICULTIES.map((diff) => (
            <button
              key={diff.id}
              type="button"
              className={`picker-chip ${filterDifficulty === diff.id ? 'active' : ''}`}
              onClick={() => setFilterDifficulty(diff.id)}
            >
              {diff.label}
            </button>
          ))}
        </div>
      </div>

      <div className="table-scroll-container">
        <table className="complexity-table">
          <thead>
            <tr>
              <th>
                <button type="button" className="sort-th-btn" onClick={() => toggleSort('name')}>
                  Algorithm <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th>Family</th>
              <th>Level</th>
              <th>
                <button type="button" className="sort-th-btn" onClick={() => toggleSort('best')}>
                  Best <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th>
                <button type="button" className="sort-th-btn" onClick={() => toggleSort('average')}>
                  Average <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th>
                <button type="button" className="sort-th-btn" onClick={() => toggleSort('worst')}>
                  Worst <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th>
                <button type="button" className="sort-th-btn" onClick={() => toggleSort('space')}>
                  Space <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th>Stable</th>
              <th>In-Place</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredAlgos.map((algo) => (
              <tr key={algo.id} className="table-row">
                <td className="font-semibold text-primary">
                  <button
                    onClick={() => onSelectAlgorithm(algo.id)}
                    className="algo-name-link"
                  >
                    {algo.name}
                  </button>
                </td>
                <td>
                  <span className={getSubcategoryBadgeClass(algo.primarySubcategory)}>
                    {getSubcategoryLabel(algo.primarySubcategory, true)}
                  </span>
                </td>
                <td>
                  <span className={getDifficultyBadgeClass(algo.difficulty)}>
                    <span className="tax-badge-dot" />
                    {getDifficultyLabel(algo.difficulty)}
                  </span>
                </td>
                <td className="font-mono text-emerald-400">{algo.complexity.best}</td>
                <td className="font-mono text-amber-400 font-bold">{algo.complexity.average}</td>
                <td className="font-mono text-rose-400">{algo.complexity.worst}</td>
                <td className="font-mono text-cyan-400">{algo.complexity.space}</td>
                <td>
                  {algo.traits.stable ? (
                    <span className="badge-status success"><ShieldCheck className="w-3.5 h-3.5 inline mr-1" /> Yes</span>
                  ) : (
                    <span className="badge-status danger"><ShieldAlert className="w-3.5 h-3.5 inline mr-1" /> No</span>
                  )}
                </td>
                <td>
                  {algo.traits.inPlace ? (
                    <span className="badge-status success"><Check className="w-3.5 h-3.5 inline mr-1" /> Yes</span>
                  ) : (
                    <span className="badge-status neutral"><X className="w-3.5 h-3.5 inline mr-1" /> No</span>
                  )}
                </td>
                <td>
                  <button
                    onClick={() => onVisualizeAlgorithm(algo.id)}
                    className="btn btn-xs btn-primary inline-flex items-center gap-1"
                  >
                    <Play className="w-3 h-3" />
                    <span>Visualize</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
