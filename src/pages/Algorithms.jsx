import React, { useState, useMemo, useEffect } from 'react';
import {
  Search, LayoutGrid, List, Play, BookOpen, RotateCcw, Star
} from 'lucide-react';
import { DIFFICULTIES, TRAITS, FUTURE_DOMAINS } from '../data/taxonomy';
import {
  filterAlgorithms,
  getDomainCounts,
  getSubcategoriesForDomain,
  getSubcategoryCounts,
} from '../data/registry';
import {
  getDomainBadgeClass,
  getDomainLabel,
  getSubcategoryBadgeClass,
  getSubcategoryLabel,
  getDifficultyBadgeClass,
  getDifficultyLabel,
  loadFavorites,
  toggleFavoriteId,
  recordRecentId,
} from '../utils/taxonomyStyles';
import DomainSwitcher from '../components/DomainSwitcher';
import AlgorithmCard from '../components/AlgorithmCard';

export default function Algorithms({
  onNavigate,
  onSelectAlgorithm,
  onSelectGreedyAlgorithm,
  initialFilter = null,
  onFilterChange = null,
}) {
  const [activeDomain, setActiveDomain] = useState(initialFilter?.domain || 'all');
  const [activeSubcat, setActiveSubcat] = useState(initialFilter?.subcategory || 'all');
  const [activeDifficulty, setActiveDifficulty] = useState(initialFilter?.difficulty || 'all');
  const [activeTraits, setActiveTraits] = useState([]);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'
  const [favorites, setFavorites] = useState(() => loadFavorites());

  // Sync external navigation jumps (from Mega-menu, Home, Breadcrumbs, or Hash URL)
  useEffect(() => {
    if (!initialFilter) return;
    if (initialFilter.domain) setActiveDomain(initialFilter.domain);
    if (initialFilter.subcategory) setActiveSubcat(initialFilter.subcategory);
    if (initialFilter.difficulty) setActiveDifficulty(initialFilter.difficulty);
  }, [initialFilter?.domain, initialFilter?.subcategory, initialFilter?.difficulty]);

  useEffect(() => {
    if (onFilterChange) {
      onFilterChange({
        domain: activeDomain,
        subcategory: activeSubcat,
        difficulty: activeDifficulty,
      });
    }
  }, [activeDomain, activeSubcat, activeDifficulty]);

  const domainCounts = useMemo(() => getDomainCounts(), []);
  const subcatCounts = useMemo(() => getSubcategoryCounts({ primaryOnly: false }), []);
  const visibleSubcats = useMemo(
    () => (activeDomain === 'all' ? getSubcategoriesForDomain('sorting') : getSubcategoriesForDomain(activeDomain)),
    [activeDomain]
  );

  const filteredAlgorithms = useMemo(() => {
    let list = filterAlgorithms({
      domain: activeDomain,
      subcategory: activeSubcat,
      difficulty: activeDifficulty,
      traits: activeTraits,
      query: searchQuery,
      sortBy,
    });
    if (onlyFavorites) {
      list = list.filter((a) => favorites.includes(a.id));
    }
    return list;
  }, [activeDomain, activeSubcat, activeDifficulty, activeTraits, searchQuery, sortBy, onlyFavorites, favorites]);

  const handleDomainSelect = (domainId) => {
    setActiveDomain(domainId);
    setActiveSubcat('all');
  };

  const handleToggleTrait = (traitId) => {
    setActiveTraits((prev) =>
      prev.includes(traitId) ? prev.filter((t) => t !== traitId) : [...prev, traitId]
    );
  };

  const handleToggleFav = (id) => {
    setFavorites(toggleFavoriteId(id));
  };

  const handleClearFilters = () => {
    setActiveDomain('all');
    setActiveSubcat('all');
    setActiveDifficulty('all');
    setActiveTraits([]);
    setOnlyFavorites(false);
    setSearchQuery('');
    setSortBy('default');
  };

  const handleLearn = (algo) => {
    recordRecentId(algo.id);
    if (algo.domain === 'greedy' || algo.domain === 'dp') {
      if (onSelectGreedyAlgorithm) onSelectGreedyAlgorithm(algo.id);
      onNavigate('greedy-dp');
    } else {
      onSelectAlgorithm(algo.id);
      onNavigate('algorithm-details');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleVisualize = (algo) => {
    recordRecentId(algo.id);
    if (algo.domain === 'greedy' || algo.domain === 'dp') {
      if (onSelectGreedyAlgorithm) onSelectGreedyAlgorithm(algo.id);
      onNavigate('greedy-dp');
    } else {
      onSelectAlgorithm(algo.id);
      onNavigate('visualizer');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasActiveFilters =
    activeDomain !== 'all' ||
    activeSubcat !== 'all' ||
    activeDifficulty !== 'all' ||
    activeTraits.length > 0 ||
    onlyFavorites ||
    Boolean(searchQuery.trim());

  return (
    <div className="algorithms-page-container">
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">Algorithms Catalog</h1>
        <p className="page-subtitle">
          Explore all {domainCounts.all} algorithms organized cleanly by domain, family, difficulty, and complexity traits.
        </p>

        {/* Auto-Generated Domain Switcher */}
        <div style={{ marginTop: 18 }}>
          <DomainSwitcher
            activeDomain={activeDomain}
            onSelectDomain={handleDomainSelect}
            mode="full"
            includeAll={true}
          />
        </div>
      </div>

      {/* Primary Search + Subcategory Pills */}
      <div className="catalog-toolbar">
        <div className="search-bar-wrapper">
          <Search className="search-bar-icon" />
          <input
            type="text"
            placeholder="Search name, family, technique, or trait..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-bar-input"
          />
        </div>

        <div className="category-pills-bar">
          <button
            type="button"
            className={`cat-pill ${activeSubcat === 'all' ? 'active' : ''}`}
            onClick={() => setActiveSubcat('all')}
          >
            All Families
          </button>
          {visibleSubcats.map((sub) => (
            <button
              key={sub.id}
              type="button"
              className={`cat-pill ${activeSubcat === sub.id ? 'active' : ''}`}
              onClick={() => {
                if (activeDomain === 'all') setActiveDomain(sub.domain);
                setActiveSubcat(sub.id);
              }}
              title={sub.description}
            >
              {sub.shortLabel} ({subcatCounts[sub.id] || 0})
            </button>
          ))}
        </div>
      </div>

      {/* Secondary Toolbar: Difficulty, Traits, Sort, View Toggle */}
      <div className="catalog-sub-toolbar">
        <div className="catalog-filter-group">
          <span className="catalog-filter-label">Level</span>
          <button
            type="button"
            className={`picker-chip ${activeDifficulty === 'all' ? 'active' : ''}`}
            onClick={() => setActiveDifficulty('all')}
          >
            All
          </button>
          {DIFFICULTIES.map((diff) => (
            <button
              key={diff.id}
              type="button"
              className={`picker-chip ${activeDifficulty === diff.id ? 'active' : ''}`}
              onClick={() => setActiveDifficulty(diff.id)}
            >
              {diff.label}
            </button>
          ))}
        </div>

        {(activeDomain === 'all' || activeDomain === 'sorting') && (
          <div className="catalog-filter-group">
            <span className="catalog-filter-label">Traits</span>
            {TRAITS.map((trait) => (
              <button
                key={trait.id}
                type="button"
                className={`picker-chip ${activeTraits.includes(trait.id) ? 'active' : ''}`}
                onClick={() => handleToggleTrait(trait.id)}
                title={trait.description}
              >
                {trait.label}
              </button>
            ))}
            <button
              type="button"
              className={`picker-chip ${onlyFavorites ? 'active' : ''}`}
              onClick={() => setOnlyFavorites((v) => !v)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
            >
              <Star className="w-3 h-3" fill={onlyFavorites ? 'currentColor' : 'none'} />
              Starred ({favorites.length})
            </button>
          </div>
        )}

        <div className="catalog-filter-group" style={{ marginLeft: 'auto' }}>
          <select
            className="catalog-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort algorithms"
          >
            <option value="default">Sort: Recommended</option>
            <option value="name">Sort: Name (A–Z)</option>
            <option value="difficulty">Sort: Difficulty</option>
            <option value="complexity">Sort: Avg Time</option>
            <option value="space">Sort: Space</option>
          </select>

          <div className="catalog-view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={`catalog-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Card Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Grid
            </button>
            <button
              type="button"
              className={`catalog-view-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
              title="Compact Table View"
            >
              <List className="w-3.5 h-3.5" /> Table
            </button>
          </div>
        </div>
      </div>

      {/* Results Count Row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
        <span>
          Showing <strong>{filteredAlgorithms.length}</strong> of {domainCounts.all} algorithms
        </span>
        {hasActiveFilters && (
          <button type="button" className="btn btn-xs btn-outline" onClick={handleClearFilters}>
            <RotateCcw className="w-3 h-3" /> Reset Filters
          </button>
        )}
      </div>

      {/* Cards Grid or Compact Table */}
      {filteredAlgorithms.length === 0 ? (
        <div className="no-results-box">
          <h3>No algorithms found</h3>
          <p>Try adjusting your search query, family, difficulty, or trait filters.</p>
          <button type="button" className="btn btn-sm btn-primary" onClick={handleClearFilters} style={{ marginTop: 12 }}>
            Reset All Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="algorithms-grid">
          {filteredAlgorithms.map((algo) => (
            <AlgorithmCard
              key={algo.id}
              algorithm={algo}
              onLearn={handleLearn}
              onVisualize={handleVisualize}
              isFavorite={favorites.includes(algo.id)}
              onToggleFavorite={handleToggleFav}
              showDomainBadge={activeDomain === 'all'}
            />
          ))}
        </div>
      ) : (
        <div className="table-scroll-container">
          <table className="complexity-table">
            <thead>
              <tr>
                <th>Algorithm</th>
                <th>Domain</th>
                <th>Family</th>
                <th>Level</th>
                <th>Avg Time</th>
                <th>Space</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAlgorithms.map((algo) => (
                <tr key={algo.id} className="table-row">
                  <td className="font-semibold text-primary">
                    <button onClick={() => handleLearn(algo)} className="algo-name-link">
                      {algo.name}
                    </button>
                  </td>
                  <td>
                    <span className={getDomainBadgeClass(algo.domain)}>
                      {getDomainLabel(algo.domain)}
                    </span>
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
                  <td className="font-mono text-amber-400 font-bold">{algo.complexity.average}</td>
                  <td className="font-mono text-cyan-400">{algo.complexity.space}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => handleLearn(algo)} className="btn btn-xs btn-outline">
                        <BookOpen className="w-3 h-3" /> Learn
                      </button>
                      <button onClick={() => handleVisualize(algo)} className="btn btn-xs btn-primary">
                        <Play className="w-3 h-3" /> Visualize
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Subtle Future Domains Roadmap Footer */}
      <div style={{ marginTop: 40, textAlign: 'center' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
          Planned Next Domains
        </div>
        <div className="roadmap-domains-row" style={{ marginTop: 10 }}>
          {FUTURE_DOMAINS.map((fd) => (
            <span key={fd.id} className="roadmap-domain-pill" title={fd.description}>
              {fd.label} · Coming Soon
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
