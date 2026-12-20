import React, { useState, useEffect, useMemo } from 'react';
import {
  X, Search, Star, Clock, HardDrive, ShieldCheck, ShieldAlert,
  ArrowLeft, Sparkles, Check, History
} from 'lucide-react';
import { ACTIVE_DOMAINS, DIFFICULTIES, TRAITS, FUTURE_DOMAINS } from '../data/taxonomy';
import {
  filterAlgorithms,
  getDomainCounts,
  getSubcategoriesForDomain,
  getSubcategoryCounts,
  getAlgorithmById,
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
  loadRecent,
} from '../utils/taxonomyStyles';

/**
 * Universal Categorized Algorithm Picker Modal.
 * Reused across Visualizer (+ More / Browse All), Compare (Add Algorithm), and future domains.
 */
export default function AlgorithmPicker({
  isOpen,
  onClose,
  onSelectAlgo,
  selectedAlgo = null,
  selectedAlgos = null, // Optional array for multi-select mode (Compare)
  maxSelect = 4,
  restrictDomain = null, // e.g. 'sorting' when launched inside Sorting workbench
  initialDomain = 'all',
  initialSubcategory = 'all',
  title = 'Browse All Algorithms',
  subtitle = 'Filter by domain, family, difficulty, or traits — or jump straight to your favorites.',
  onBackToStandard = null,
}) {
  const isMulti = Array.isArray(selectedAlgos);
  const [activeDomain, setActiveDomain] = useState(restrictDomain || initialDomain);
  const [activeSubcat, setActiveSubcat] = useState(initialSubcategory);
  const [activeDifficulty, setActiveDifficulty] = useState('all');
  const [activeTraits, setActiveTraits] = useState([]);
  const [quickCollection, setQuickCollection] = useState(null); // null | 'favorites' | 'recent'
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState(() => loadFavorites());
  const [recent, setRecent] = useState(() => loadRecent());

  useEffect(() => {
    if (!isOpen) return;
    setFavorites(loadFavorites());
    setRecent(loadRecent());
    setSearchQuery('');
    if (restrictDomain) setActiveDomain(restrictDomain);
  }, [isOpen, restrictDomain]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const domainCounts = useMemo(() => getDomainCounts(), []);
  const subcatCounts = useMemo(() => getSubcategoryCounts({ primaryOnly: false }), []);
  const visibleSubcategories = useMemo(
    () => getSubcategoriesForDomain(restrictDomain || (activeDomain === 'all' ? 'sorting' : activeDomain)),
    [restrictDomain, activeDomain]
  );

  const filteredAlgorithms = useMemo(() => {
    if (quickCollection === 'favorites') {
      const list = favorites.map((id) => getAlgorithmById(id)).filter(Boolean);
      return list.filter((a) => (!restrictDomain || a.domain === restrictDomain) &&
        (!searchQuery.trim() || a.name.toLowerCase().includes(searchQuery.trim().toLowerCase())));
    }
    if (quickCollection === 'recent') {
      const list = recent.map((id) => getAlgorithmById(id)).filter(Boolean);
      return list.filter((a) => (!restrictDomain || a.domain === restrictDomain) &&
        (!searchQuery.trim() || a.name.toLowerCase().includes(searchQuery.trim().toLowerCase())));
    }
    return filterAlgorithms({
      domain: restrictDomain || activeDomain,
      subcategory: activeSubcat,
      difficulty: activeDifficulty,
      traits: activeTraits,
      query: searchQuery,
    });
  }, [
    quickCollection,
    favorites,
    recent,
    restrictDomain,
    activeDomain,
    activeSubcat,
    activeDifficulty,
    activeTraits,
    searchQuery,
  ]);

  if (!isOpen) return null;

  const handleToggleTrait = (traitId) => {
    setActiveTraits((prev) =>
      prev.includes(traitId) ? prev.filter((t) => t !== traitId) : [...prev, traitId]
    );
  };

  const handleToggleFavorite = (e, id) => {
    e.stopPropagation();
    const updated = toggleFavoriteId(id);
    setFavorites(updated);
  };

  const handleChoose = (algo) => {
    onSelectAlgo(algo.id, algo);
    if (!isMulti) onClose();
  };

  const clearFilters = () => {
    setQuickCollection(null);
    setActiveDomain(restrictDomain || 'all');
    setActiveSubcat('all');
    setActiveDifficulty('all');
    setActiveTraits([]);
    setSearchQuery('');
  };

  const activeCount = restrictDomain ? (domainCounts[restrictDomain] || 0) : domainCounts.all;

  return (
    <div
      className="picker-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="algo-picker-title"
      onClick={onClose}
    >
      <div className="picker-dialog" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="picker-header">
          <div className="picker-title-wrap">
            <div className="picker-icon-box">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 id="algo-picker-title" className="picker-title">
                {title}
                <span className="tax-badge tax-domain-sorting">{activeCount} Algorithms</span>
              </h2>
              <p className="picker-subtitle">{subtitle}</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {onBackToStandard && (
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => {
                  onBackToStandard();
                  onClose();
                }}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Standard</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="ctrl-panel-close"
              aria-label="Close algorithm picker"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body: Sidebar + Main Grid */}
        <div className="picker-body">
          {/* Sidebar */}
          <aside className="picker-sidebar">
            {/* Quick Collections */}
            <div className="picker-side-group">
              <div className="picker-side-heading">Collections</div>
              <button
                type="button"
                className={`picker-side-btn ${quickCollection === 'favorites' ? 'active' : ''}`}
                onClick={() => setQuickCollection((c) => (c === 'favorites' ? null : 'favorites'))}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Star className="w-3.5 h-3.5" /> Favorites
                </span>
                <span className="domain-count-pill">{favorites.length}</span>
              </button>
              <button
                type="button"
                className={`picker-side-btn ${quickCollection === 'recent' ? 'active' : ''}`}
                onClick={() => setQuickCollection((c) => (c === 'recent' ? null : 'recent'))}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <History className="w-3.5 h-3.5" /> Recent
                </span>
                <span className="domain-count-pill">{recent.length}</span>
              </button>
            </div>

            {/* Domains */}
            {!restrictDomain && (
              <div className="picker-side-group">
                <div className="picker-side-heading">Domains</div>
                <button
                  type="button"
                  className={`picker-side-btn ${!quickCollection && activeDomain === 'all' && activeSubcat === 'all' ? 'active' : ''}`}
                  onClick={() => {
                    setQuickCollection(null);
                    setActiveDomain('all');
                    setActiveSubcat('all');
                  }}
                >
                  <span>All Domains</span>
                  <span className="domain-count-pill">{domainCounts.all}</span>
                </button>
                {ACTIVE_DOMAINS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    className={`picker-side-btn ${!quickCollection && activeDomain === d.id && activeSubcat === 'all' ? 'active' : ''}`}
                    onClick={() => {
                      setQuickCollection(null);
                      setActiveDomain(d.id);
                      setActiveSubcat('all');
                    }}
                  >
                    <span>{d.shortLabel}</span>
                    <span className="domain-count-pill">{domainCounts[d.id] || 0}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Subcategories */}
            <div className="picker-side-group">
              <div className="picker-side-heading">
                {restrictDomain ? 'Families' : 'Sorting & Active Families'}
              </div>
              {restrictDomain && (
                <button
                  type="button"
                  className={`picker-side-btn ${!quickCollection && activeSubcat === 'all' ? 'active' : ''}`}
                  onClick={() => {
                    setQuickCollection(null);
                    setActiveSubcat('all');
                  }}
                >
                  <span>All Sorting</span>
                  <span className="domain-count-pill">{domainCounts.sorting}</span>
                </button>
              )}
              {visibleSubcategories.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  className={`picker-side-btn sub ${!quickCollection && activeSubcat === sub.id ? 'active' : ''}`}
                  onClick={() => {
                    setQuickCollection(null);
                    if (!restrictDomain) setActiveDomain(sub.domain);
                    setActiveSubcat(sub.id);
                  }}
                >
                  <span>{sub.shortLabel}</span>
                  <span className="domain-count-pill">{subcatCounts[sub.id] || 0}</span>
                </button>
              ))}
            </div>

            {/* Future Roadmap Preview */}
            {!restrictDomain && (
              <div className="picker-side-group" style={{ marginTop: 'auto' }}>
                <div className="picker-side-heading">Coming Soon</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, padding: '0 6px' }}>
                  {FUTURE_DOMAINS.map((fd) => (
                    <span key={fd.id} className="mega-roadmap-chip">
                      {fd.shortLabel}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* Main Area */}
          <div className="picker-main">
            <div className="picker-toolbar">
              <div className="picker-toolbar-top">
                <div className="picker-search-wrap">
                  <Search className="picker-search-icon" />
                  <input
                    type="text"
                    autoFocus
                    className="picker-search-input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by name, technique, family, or difficulty..."
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      style={{
                        position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                        background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer',
                      }}
                      aria-label="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Difficulty filter chips */}
                <div className="picker-chip-row">
                  <button
                    type="button"
                    className={`picker-chip ${activeDifficulty === 'all' ? 'active' : ''}`}
                    onClick={() => setActiveDifficulty('all')}
                  >
                    Any Level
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
              </div>

              {/* Trait Filter Chips */}
              {(!restrictDomain || restrictDomain === 'sorting') && (
                <div className="picker-chip-row">
                  {TRAITS.map((trait) => (
                    <button
                      key={trait.id}
                      type="button"
                      title={trait.description}
                      className={`picker-chip ${activeTraits.includes(trait.id) ? 'active' : ''}`}
                      onClick={() => handleToggleTrait(trait.id)}
                    >
                      {trait.label}
                    </button>
                  ))}
                  {(activeSubcat !== 'all' || activeDifficulty !== 'all' || activeTraits.length > 0 || searchQuery || quickCollection) && (
                    <button
                      type="button"
                      className="picker-chip"
                      onClick={clearFilters}
                      style={{ color: 'var(--primary)' }}
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Cards Grid */}
            <div className="picker-grid-scroll">
              {filteredAlgorithms.length === 0 ? (
                <div className="no-results-box">
                  <h3>No algorithms match your filters</h3>
                  <p>
                    {quickCollection === 'favorites'
                      ? 'Click the star icon on any algorithm card to pin it here.'
                      : 'Try clearing a filter or broadening your search query.'}
                  </p>
                  <button type="button" className="btn btn-sm btn-outline" onClick={clearFilters} style={{ marginTop: 10 }}>
                    Clear All Filters
                  </button>
                </div>
              ) : (
                <div className="picker-grid">
                  {filteredAlgorithms.map((algo) => {
                    const isSelected = isMulti
                      ? selectedAlgos.includes(algo.id)
                      : selectedAlgo === algo.id;
                    const isFav = favorites.includes(algo.id);
                    const disabledByMax = isMulti && !isSelected && selectedAlgos.length >= maxSelect;

                    return (
                      <div
                        key={algo.id}
                        role="button"
                        tabIndex={0}
                        className={`picker-card ${isSelected ? 'selected' : ''}`}
                        style={disabledByMax ? { opacity: 0.5 } : undefined}
                        onClick={() => !disabledByMax && handleChoose(algo)}
                        onKeyDown={(e) => {
                          if ((e.key === 'Enter' || e.key === ' ') && !disabledByMax) {
                            e.preventDefault();
                            handleChoose(algo);
                          }
                        }}
                      >
                        <div>
                          <div className="picker-card-top">
                            <span className="picker-card-name">{algo.name}</span>
                            <button
                              type="button"
                              className={`picker-fav-btn ${isFav ? 'is-fav' : ''}`}
                              onClick={(e) => handleToggleFavorite(e, algo.id)}
                              title={isFav ? 'Remove from favorites' : 'Pin to favorites'}
                              aria-label={isFav ? `Unstar ${algo.name}` : `Star ${algo.name}`}
                            >
                              <Star className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
                            </button>
                          </div>

                          <div className="picker-card-badges" style={{ margin: '6px 0 8px' }}>
                            {!restrictDomain && (
                              <span className={getDomainBadgeClass(algo.domain)}>
                                {getDomainLabel(algo.domain)}
                              </span>
                            )}
                            <span className={getSubcategoryBadgeClass(algo.primarySubcategory)}>
                              {getSubcategoryLabel(algo.primarySubcategory, true)}
                            </span>
                            <span className={getDifficultyBadgeClass(algo.difficulty)}>
                              <span className="tax-badge-dot" />
                              {getDifficultyLabel(algo.difficulty)}
                            </span>
                          </div>

                          <p className="picker-card-desc">
                            {algo.shortDescription || algo.tagline}
                          </p>
                        </div>

                        <div className="picker-card-footer">
                          <div className="picker-card-stats">
                            <span title="Average Time" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                              <Clock className="w-3 h-3" /> {algo.complexity.average}
                            </span>
                            <span title="Space" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                              <HardDrive className="w-3 h-3" /> {algo.complexity.space}
                            </span>
                          </div>

                          {isSelected ? (
                            <span style={{ color: 'var(--primary)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                              <Check className="w-3.5 h-3.5" /> {isMulti ? 'Added' : 'Active'}
                            </span>
                          ) : algo.traits.stable === true ? (
                            <span title="Stable" style={{ color: '#10b981', display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                              <ShieldCheck className="w-3.5 h-3.5" /> Stable
                            </span>
                          ) : algo.traits.stable === false ? (
                            <span title="Unstable" style={{ color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                              <ShieldAlert className="w-3.5 h-3.5" /> Unstable
                            </span>
                          ) : (
                            <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Open →</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="picker-footer">
          <span>
            Showing <strong>{filteredAlgorithms.length}</strong> of {activeCount} algorithms
            {isMulti ? ` • Selected ${selectedAlgos.length} / ${maxSelect}` : ''}
          </span>
          <button type="button" className="btn btn-sm btn-secondary" onClick={onClose}>
            {isMulti ? 'Done' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
}
