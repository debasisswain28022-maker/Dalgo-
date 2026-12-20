import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { getAlgorithmById, isGreedyDpAlgorithm } from './data/registry';
import './index.css';

// Code-split pages for optimized bundle loading
const Home = lazy(() => import('./pages/Home'));
const Algorithms = lazy(() => import('./pages/Algorithms'));
const Visualizer = lazy(() => import('./pages/Visualizer'));
const Compare = lazy(() => import('./pages/Compare'));
const QuizPage = lazy(() => import('./pages/QuizPage'));
const AlgorithmDetails = lazy(() => import('./pages/AlgorithmDetails'));
const GreedyDPPage = lazy(() => import('./greedy-dp/GreedyDPPage'));

function PageLoader() {
  return (
    <div style={{
      minHeight: '60vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '0.85rem',
      color: 'var(--text-secondary)',
      padding: '4rem 1rem'
    }}>
      <div style={{
        width: '38px',
        height: '38px',
        border: '3px solid rgba(99, 102, 241, 0.2)',
        borderTopColor: '#6366f1',
        borderRadius: '50%',
        animation: 'spin 0.75s linear infinite'
      }} />
      <span style={{ fontSize: '0.875rem', fontWeight: 600, letterSpacing: '0.04em' }}>
        Loading module...
      </span>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

/**
 * Lightweight hash router compatible with GitHub Pages static hosting.
 * Supported routes:
 *   #/home
 *   #/algorithms?domain=sorting&subcat=divide-and-conquer&difficulty=hard
 *   #/visualize/<algo-id>
 *   #/learn/<algo-id>
 *   #/greedy-dp/<algo-id>
 *   #/compare?algos=merge-sort,quick-sort,heap-sort
 *   #/quiz
 */
function parseHash() {
  const raw = window.location.hash.replace(/^#\/?/, '');
  if (!raw) return { tab: 'home' };

  const [pathPart, queryPart = ''] = raw.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const params = new URLSearchParams(queryPart);
  const head = segments[0] || 'home';

  if (head === 'algorithms') {
    return {
      tab: 'algorithms',
      catalogFilter: {
        domain: params.get('domain') || 'all',
        subcategory: params.get('subcat') || 'all',
        difficulty: params.get('difficulty') || 'all',
      },
    };
  }
  if (head === 'visualize' || head === 'visualizer') {
    const id = segments[1];
    if (id && getAlgorithmById(id)) {
      return isGreedyDpAlgorithm(id)
        ? { tab: 'greedy-dp', greedyId: id, algoId: id }
        : { tab: 'visualizer', algoId: id };
    }
    return { tab: 'visualizer' };
  }
  if (head === 'learn' || head === 'algorithm-details') {
    const id = segments[1];
    if (id && getAlgorithmById(id)) {
      return isGreedyDpAlgorithm(id)
        ? { tab: 'greedy-dp', greedyId: id }
        : { tab: 'algorithm-details', algoId: id };
    }
    return { tab: 'algorithm-details' };
  }
  if (head === 'greedy-dp') {
    const id = segments[1];
    return { tab: 'greedy-dp', greedyId: id && isGreedyDpAlgorithm(id) ? id : undefined };
  }
  if (head === 'compare') {
    const algos = params.get('algos');
    return {
      tab: 'compare',
      compareIds: algos ? algos.split(',').filter((id) => getAlgorithmById(id)) : null,
    };
  }
  if (head === 'quiz') return { tab: 'quiz' };
  return { tab: 'home' };
}

function buildHash({ tab, algoId, greedyId, catalogFilter, compareIds }) {
  if (tab === 'home') return '#/home';
  if (tab === 'algorithms') {
    const params = new URLSearchParams();
    if (catalogFilter?.domain && catalogFilter.domain !== 'all') params.set('domain', catalogFilter.domain);
    if (catalogFilter?.subcategory && catalogFilter.subcategory !== 'all') params.set('subcat', catalogFilter.subcategory);
    if (catalogFilter?.difficulty && catalogFilter.difficulty !== 'all') params.set('difficulty', catalogFilter.difficulty);
    const qs = params.toString();
    return qs ? `#/algorithms?${qs}` : '#/algorithms';
  }
  if (tab === 'visualizer') return `#/visualize/${algoId}`;
  if (tab === 'algorithm-details') return `#/learn/${algoId}`;
  if (tab === 'greedy-dp') return `#/greedy-dp/${greedyId}`;
  if (tab === 'compare') {
    const qs = Array.isArray(compareIds) && compareIds.length >= 2
      ? `?algos=${compareIds.join(',')}`
      : '';
    return `#/compare${qs}`;
  }
  if (tab === 'quiz') return '#/quiz';
  return '#/home';
}

export default function App() {
  const initial = parseHash();
  const [activeTab, setActiveTab] = useState(initial.tab || 'home');
  const [selectedAlgoId, setSelectedAlgoId] = useState(initial.algoId || 'bubble-sort');
  const [selectedGreedyAlgoId, setSelectedGreedyAlgoId] = useState(initial.greedyId || 'fractional-knapsack');
  const [catalogFilter, setCatalogFilter] = useState(
    initial.catalogFilter || { domain: 'all', subcategory: 'all', difficulty: 'all' }
  );
  const [compareIds, setCompareIds] = useState(initial.compareIds || null);

  // Sync URL hash whenever navigation state changes
  useEffect(() => {
    const targetHash = buildHash({
      tab: activeTab,
      algoId: selectedAlgoId,
      greedyId: selectedGreedyAlgoId,
      catalogFilter,
      compareIds,
    });
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, [activeTab, selectedAlgoId, selectedGreedyAlgoId, catalogFilter, compareIds]);

  // Listen to browser back/forward or manual hash edits
  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseHash();
      setActiveTab(parsed.tab || 'home');
      if (parsed.algoId) setSelectedAlgoId(parsed.algoId);
      if (parsed.greedyId) setSelectedGreedyAlgoId(parsed.greedyId);
      if (parsed.catalogFilter) setCatalogFilter(parsed.catalogFilter);
      if (parsed.compareIds) setCompareIds(parsed.compareIds);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleSelectAlgorithm = useCallback((algoId) => {
    setSelectedAlgoId(algoId);
  }, []);

  const handleSelectGreedyAlgorithm = useCallback((algoId) => {
    setSelectedGreedyAlgoId(algoId);
  }, []);

  const handleNavigateCatalog = useCallback((filter) => {
    setCatalogFilter({
      domain: filter?.domain || 'all',
      subcategory: filter?.subcategory || 'all',
      difficulty: filter?.difficulty || 'all',
    });
    setActiveTab('algorithms');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="app-layout">
      {/* Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onSelectAlgorithm={handleSelectAlgorithm}
        onSelectGreedyAlgorithm={handleSelectGreedyAlgorithm}
        onNavigateCatalog={handleNavigateCatalog}
      />

      {/* Main View Router */}
      <main className="main-content">
        <Suspense fallback={<PageLoader />}>
          {activeTab === 'home' && (
            <Home
              onNavigate={setActiveTab}
              onSelectAlgorithm={handleSelectAlgorithm}
              onSelectGreedyAlgorithm={handleSelectGreedyAlgorithm}
              onNavigateCatalog={handleNavigateCatalog}
            />
          )}

          {activeTab === 'algorithms' && (
            <Algorithms
              onNavigate={setActiveTab}
              onSelectAlgorithm={handleSelectAlgorithm}
              onSelectGreedyAlgorithm={handleSelectGreedyAlgorithm}
              initialFilter={catalogFilter}
              onFilterChange={setCatalogFilter}
            />
          )}

          {activeTab === 'greedy-dp' && (
            <GreedyDPPage
              selectedAlgoId={selectedGreedyAlgoId}
              onSelectAlgoId={setSelectedGreedyAlgoId}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'visualizer' && (
            <Visualizer
              selectedAlgoId={selectedAlgoId}
              onSelectAlgoId={setSelectedAlgoId}
              onNavigate={setActiveTab}
              onNavigateCatalog={handleNavigateCatalog}
            />
          )}

          {activeTab === 'compare' && (
            <Compare
              onSelectAlgorithm={handleSelectAlgorithm}
              onNavigate={setActiveTab}
              initialCompareIds={compareIds}
              onCompareIdsChange={setCompareIds}
            />
          )}

          {activeTab === 'quiz' && (
            <QuizPage
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'algorithm-details' && (
            <AlgorithmDetails
              algorithmId={selectedAlgoId}
              onNavigate={setActiveTab}
              onSelectAlgorithm={handleSelectAlgorithm}
              onNavigateCatalog={handleNavigateCatalog}
            />
          )}
        </Suspense>
      </main>

      {/* Footer */}
      <Footer setActiveTab={setActiveTab} />
    </div>
  );
}
