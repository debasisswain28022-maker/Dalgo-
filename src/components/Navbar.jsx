import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  BarChart3, BookOpen, Layers, GitCompare, HelpCircle, Menu, X, Search,
  ChevronDown, Play, Sparkles, ArrowRight
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { ACTIVE_DOMAINS, FUTURE_DOMAINS } from '../data/taxonomy';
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
  recordRecentId,
} from '../utils/taxonomyStyles';

export default function Navbar({
  activeTab,
  setActiveTab,
  onSelectAlgorithm,
  onSelectGreedyAlgorithm,
  onNavigateCatalog,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedResultIdx, setSelectedResultIdx] = useState(0);
  const megaRef = useRef(null);

  const domainCounts = useMemo(() => getDomainCounts(), []);
  const subcatCounts = useMemo(() => getSubcategoryCounts({ primaryOnly: false }), []);

  const searchResults = useMemo(
    () => filterAlgorithms({ query: searchQuery }),
    [searchQuery]
  );

  const groupedResults = useMemo(() => {
    const groups = [];
    for (const domain of ACTIVE_DOMAINS) {
      const items = searchResults.filter((a) => a.domain === domain.id);
      if (items.length > 0) {
        groups.push({ domain, items });
      }
    }
    return groups;
  }, [searchResults]);

  const flatResults = useMemo(
    () => groupedResults.flatMap((g) => g.items),
    [groupedResults]
  );

  // Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    const handleKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((open) => !open);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setMegaOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  // Close mega-menu on outside click
  useEffect(() => {
    if (!megaOpen) return;
    const handleClickOutside = (e) => {
      if (megaRef.current && !megaRef.current.contains(e.target)) {
        setMegaOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [megaOpen]);

  // Reset selected index when query changes
  useEffect(() => {
    setSelectedResultIdx(0);
  }, [searchQuery, cmdOpen]);

  const handleNavClick = (tabId) => {
    setActiveTab(tabId);
    setMegaOpen(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCatalogJump = (domainId, subcatId = 'all') => {
    if (onNavigateCatalog) {
      onNavigateCatalog({ domain: domainId, subcategory: subcatId });
    } else {
      setActiveTab('algorithms');
    }
    setMegaOpen(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLaunchAlgo = (algo, mode = 'visualize') => {
    recordRecentId(algo.id);
    if (algo.domain === 'greedy' || algo.domain === 'dp') {
      if (onSelectGreedyAlgorithm) onSelectGreedyAlgorithm(algo.id);
      if (mode === 'visualize') {
        onSelectAlgorithm(algo.id);
        setActiveTab('greedy-dp');
      } else {
        setActiveTab('greedy-dp');
      }
    } else {
      onSelectAlgorithm(algo.id);
      setActiveTab(mode === 'learn' ? 'algorithm-details' : 'visualizer');
    }
    setCmdOpen(false);
    setSearchQuery('');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCmdKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedResultIdx((i) => Math.min(flatResults.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedResultIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && flatResults[selectedResultIdx]) {
      e.preventDefault();
      handleLaunchAlgo(flatResults[selectedResultIdx], 'visualize');
    }
  };

  let runningIndex = -1;

  return (
    <>
      <header className="navbar-container">
        <div className="navbar-content">
          {/* Brand Logo */}
          <div className="navbar-brand" onClick={() => handleNavClick('home')}>
            <div className="logo-icon-wrapper">
              <BarChart3 className="logo-icon" />
            </div>
            <div className="brand-text-container">
              <span className="brand-title">D<span className="gradient-text">Algo</span></span>
              <span className="brand-subtitle">Algorithm Visualizer</span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="desktop-nav">
            <button
              className={`nav-link ${activeTab === 'home' ? 'active' : ''}`}
              onClick={() => handleNavClick('home')}
            >
              Home
            </button>

            {/* Grouped Algorithms Mega-Dropdown */}
            <div className="nav-dropdown-anchor" ref={megaRef}>
              <button
                type="button"
                className={`nav-link ${
                  ['algorithms', 'algorithm-details', 'greedy-dp'].includes(activeTab) ? 'active' : ''
                }`}
                onClick={() => setMegaOpen((prev) => !prev)}
                aria-expanded={megaOpen}
                aria-haspopup="true"
              >
                <BookOpen className="nav-icon" />
                <span>Algorithms</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {megaOpen && (
                <div className="nav-mega-menu" role="menu">
                  <div className="mega-grid">
                    {ACTIVE_DOMAINS.map((domain) => {
                      const subcats = getSubcategoriesForDomain(domain.id);
                      return (
                        <div key={domain.id}>
                          <div className="mega-section-title">
                            <span>{domain.label}</span>
                            <span>{domainCounts[domain.id] || 0}</span>
                          </div>
                          <div className="mega-link-list">
                            <button
                              type="button"
                              className="mega-link-btn"
                              onClick={() => handleCatalogJump(domain.id, 'all')}
                            >
                              <span>All {domain.shortLabel}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                            {subcats.map((sub) => (
                              <button
                                key={sub.id}
                                type="button"
                                className="mega-link-btn"
                                onClick={() => handleCatalogJump(domain.id, sub.id)}
                              >
                                <span>{sub.shortLabel}</span>
                                <span className="mega-link-count">{subcatCounts[sub.id] || 0}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mega-footer">
                    <div className="mega-roadmap-chips">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Coming soon:</span>
                      {FUTURE_DOMAINS.map((fd) => (
                        <span key={fd.id} className="mega-roadmap-chip">{fd.shortLabel}</span>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="btn btn-xs btn-primary"
                      onClick={() => handleCatalogJump('all', 'all')}
                    >
                      View Full Catalog ({domainCounts.all})
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              className={`nav-link ${activeTab === 'visualizer' ? 'active' : ''}`}
              onClick={() => handleNavClick('visualizer')}
            >
              <Layers className="nav-icon" />
              Visualizer
            </button>
            <button
              className={`nav-link ${activeTab === 'compare' ? 'active' : ''}`}
              onClick={() => handleNavClick('compare')}
            >
              <GitCompare className="nav-icon" />
              Compare
            </button>
            <button
              className={`nav-link ${activeTab === 'quiz' ? 'active' : ''}`}
              onClick={() => handleNavClick('quiz')}
            >
              <HelpCircle className="nav-icon" />
              Quiz
            </button>
          </nav>

          {/* Right Action Items */}
          <div className="navbar-actions">
            <button
              type="button"
              className="search-btn"
              onClick={() => setCmdOpen(true)}
              title="Search all algorithms (Ctrl+K)"
            >
              <Search className="w-4 h-4" />
              <span className="search-placeholder">Search {domainCounts.all} algorithms...</span>
              <span className="search-kbd">Ctrl+K</span>
            </button>

            <ThemeToggle />

            <button
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="mobile-nav-drawer">
            <button
              className={`mobile-nav-link ${activeTab === 'home' ? 'active' : ''}`}
              onClick={() => handleNavClick('home')}
            >
              Home
            </button>
            <button
              className={`mobile-nav-link ${activeTab === 'algorithms' ? 'active' : ''}`}
              onClick={() => handleCatalogJump('all', 'all')}
            >
              All Algorithms ({domainCounts.all})
            </button>
            {ACTIVE_DOMAINS.map((domain) => (
              <button
                key={domain.id}
                className="mobile-nav-link"
                style={{ paddingLeft: 28, fontSize: '0.88rem', opacity: 0.9 }}
                onClick={() => handleCatalogJump(domain.id, 'all')}
              >
                {domain.label} ({domainCounts[domain.id] || 0})
              </button>
            ))}
            <button
              className={`mobile-nav-link ${activeTab === 'visualizer' ? 'active' : ''}`}
              onClick={() => handleNavClick('visualizer')}
            >
              Interactive Visualizer
            </button>
            <button
              className={`mobile-nav-link ${activeTab === 'compare' ? 'active' : ''}`}
              onClick={() => handleNavClick('compare')}
            >
              Algorithm Compare Matrix
            </button>
            <button
              className={`mobile-nav-link ${activeTab === 'quiz' ? 'active' : ''}`}
              onClick={() => handleNavClick('quiz')}
            >
              Knowledge Quiz
            </button>
          </div>
        )}
      </header>

      {/* Global Command Palette Modal */}
      {cmdOpen && (
        <div
          className="cmd-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Global algorithm search"
          onClick={() => setCmdOpen(false)}
        >
          <div className="cmd-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="cmd-input-row">
              <Search className="w-5 h-5" style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              <input
                type="text"
                autoFocus
                className="cmd-input"
                placeholder="Search algorithms, families, difficulty, or traits (e.g. stable, tim, knapsack)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleCmdKeyDown}
              />
              <button
                type="button"
                className="ctrl-panel-close"
                onClick={() => setCmdOpen(false)}
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="cmd-results">
              {groupedResults.length === 0 ? (
                <div className="search-no-results" style={{ padding: '24px 0', textAlign: 'center' }}>
                  No algorithms match &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                groupedResults.map(({ domain, items }) => (
                  <div key={domain.id}>
                    <div className="cmd-group-label">
                      {domain.label} ({items.length})
                    </div>
                    {items.map((algo) => {
                      runningIndex += 1;
                      const isRowSelected = runningIndex === selectedResultIdx;
                      return (
                        <div
                          key={algo.id}
                          className={`cmd-item ${isRowSelected ? 'selected' : ''}`}
                          onMouseEnter={() => {
                            const idx = flatResults.findIndex((x) => x.id === algo.id);
                            if (idx >= 0) setSelectedResultIdx(idx);
                          }}
                          onClick={() => handleLaunchAlgo(algo, 'visualize')}
                        >
                          <div className="cmd-item-main">
                            <div className="cmd-item-title-row">
                              <span className="cmd-item-name">{algo.name}</span>
                              <span className={getDomainBadgeClass(algo.domain)}>
                                {getDomainLabel(algo.domain)}
                              </span>
                              <span className={getSubcategoryBadgeClass(algo.primarySubcategory)}>
                                {getSubcategoryLabel(algo.primarySubcategory, true)}
                              </span>
                              <span className={getDifficultyBadgeClass(algo.difficulty)}>
                                {getDifficultyLabel(algo.difficulty)}
                              </span>
                            </div>
                            <span className="cmd-item-sub">
                              Avg: {algo.complexity.average} · Space: {algo.complexity.space}
                            </span>
                          </div>

                          <div className="cmd-item-actions" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              className="cmd-action-btn"
                              onClick={() => handleLaunchAlgo(algo, 'learn')}
                              title="Read theory & code"
                            >
                              <BookOpen className="w-3 h-3" /> Learn
                            </button>
                            <button
                              type="button"
                              className="cmd-action-btn primary"
                              onClick={() => handleLaunchAlgo(algo, 'visualize')}
                              title="Open live visualizer"
                            >
                              <Play className="w-3 h-3" /> Visualize
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            <div className="cmd-footer">
              <span>↑↓ Navigate • Enter to Visualize • Esc to Close</span>
              <span>{flatResults.length} / {domainCounts.all} algorithms</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
