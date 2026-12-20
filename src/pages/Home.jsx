import React, { useState, useEffect } from 'react';
import { Play, BookOpen, Eye, Cpu, MousePointer, HelpCircle, ArrowRight, Sparkles, Zap, Package, Binary, Calendar, Grid } from 'lucide-react';
import { ALGORITHMS } from '../data/algorithms';
import { LEARNING_PATH, FUTURE_DOMAINS } from '../data/taxonomy';
import { getGroupedBySubcategory, getDomainCounts, GREEDY_DP_REGISTRY } from '../data/registry';
import { getDomainBadgeClass, getDomainLabel, getSubcategoryBadgeClass } from '../utils/taxonomyStyles';
import ArrayBars from '../components/ArrayBars';
import { runSortingAlgorithm } from '../algorithms';

export default function Home({ onNavigate, onSelectAlgorithm, onSelectGreedyAlgorithm, onNavigateCatalog }) {
  // Live Mini-Preview State
  const [previewAlgo, setPreviewAlgo] = useState('bubble-sort');
  const [previewArray, setPreviewArray] = useState([45, 12, 85, 32, 67, 19, 90, 54, 28, 71]);
  const [previewStepIdx, setPreviewStepIdx] = useState(0);
  const [previewSteps, setPreviewSteps] = useState([]);
  const [isLooping, setIsLooping] = useState(true);

  useEffect(() => {
    const res = runSortingAlgorithm(previewAlgo, previewArray);
    setPreviewSteps(res.steps);
    setPreviewStepIdx(0);
  }, [previewAlgo]);

  useEffect(() => {
    if (!isLooping || previewSteps.length === 0) return;

    const timer = setInterval(() => {
      setPreviewStepIdx((prev) => {
        if (prev >= previewSteps.length - 1) {
          return 0; // Loop back to start
        }
        return prev + 1;
      });
    }, 350);

    return () => clearInterval(timer);
  }, [isLooping, previewSteps]);

  const currentFrame = previewSteps[previewStepIdx] || null;

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-badge">
          <Sparkles className="w-4 h-4 text-amber-400 mr-1.5 animate-pulse" />
          <span>Interactive Algorithm Learning Platform</span>
        </div>

        <h1 className="hero-title">
          D<span className="gradient-text">Algo</span>
        </h1>

        <p className="hero-subtitle">
          Visualize • Understand • Master Algorithms
        </p>

        <p className="hero-description">
          DAlgo is an interactive platform to visualize, understand, and learn algorithms. Watch every single comparison, swap, and recursion step happen in real time.
        </p>

        <div className="hero-cta-group">
          <button 
            onClick={() => onNavigate('visualizer')} 
            className="btn btn-lg btn-primary shadow-glow"
          >
            <Play className="w-5 h-5 mr-2" /> Start Visualizer
          </button>
          <button 
            onClick={() => onNavigate('greedy-dp')} 
            className="btn btn-lg btn-secondary shadow-glow border-amber-500/40 text-amber-300 hover:bg-amber-500/10"
          >
            <Sparkles className="w-5 h-5 mr-2 text-amber-400" /> Greedy & DP
          </button>
          <button 
            onClick={() => onNavigate('algorithms')} 
            className="btn btn-lg btn-outline"
          >
            <BookOpen className="w-5 h-5 mr-2" /> Explore Algorithms
          </button>
        </div>

        {/* Live Interactive Preview Box */}
        <div className="hero-preview-wrapper">
          <div className="preview-header">
            <div className="preview-title font-semibold text-slate-200">
              <Zap className="w-4 h-4 text-amber-400 inline mr-1.5" />
              Live Animation Preview
            </div>
            <div className="preview-selector-pills">
              {['bubble-sort', 'quick-sort', 'merge-sort'].map((id) => (
                <button
                  key={id}
                  className={`pill-btn ${previewAlgo === id ? 'active' : ''}`}
                  onClick={() => setPreviewAlgo(id)}
                >
                  {ALGORITHMS.find(a => a.id === id)?.name}
                </button>
              ))}
            </div>
          </div>

          <div className="preview-bars-box">
            <ArrayBars 
              array={currentFrame ? currentFrame.array : previewArray} 
              currentStep={currentFrame}
              showValues={true}
            />
          </div>

          <div className="preview-footer">
            <div className="preview-explanation">
              <strong>Step {previewStepIdx + 1}/{previewSteps.length}:</strong> {currentFrame?.description || 'Sorting in progress...'}
            </div>
          </div>
        </div>
      </section>

      {/* Why Visualize Section */}
      <section className="features-section">
        <div className="section-header">
          <h2 className="section-title">Why Visualize Algorithms?</h2>
          <p className="section-subtitle">
            Reading pseudocode alone can be abstract. Visualizing operations builds intuitive mental models.
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon-box bg-blue-500/10 text-blue-400">
              <Eye className="w-6 h-6" />
            </div>
            <h3 className="feature-title">See Every Step</h3>
            <p className="feature-desc">
              Watch pointers shift, pivots separate array partitions, and elements swap in color-coded real time.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-box bg-purple-500/10 text-purple-400">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="feature-title">Understand Complexity</h3>
            <p className="feature-desc">
              Compare O(n²) quadratic algorithms against O(n log n) divide-and-conquer methods visually.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-box bg-emerald-500/10 text-emerald-400">
              <MousePointer className="w-6 h-6" />
            </div>
            <h3 className="feature-title">Learn Interactively</h3>
            <p className="feature-desc">
              Control playback speeds, pause at crucial steps, step backwards/forwards, or test your own custom arrays.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-box bg-amber-500/10 text-amber-400">
              <HelpCircle className="w-6 h-6" />
            </div>
            <h3 className="feature-title">Practice with Quizzes</h3>
            <p className="feature-desc">
              Reinforce your knowledge with interactive multiple-choice quizzes and detailed explanations.
            </p>
          </div>
        </div>
      </section>

      {/* Learning Path Strip */}
      <section className="catalog-preview-section">
        <div className="section-header">
          <h2 className="section-title">Structured Learning Path</h2>
          <p className="section-subtitle">
            Follow a curated progression from foundational swaps to production hybrids and optimization paradigms.
          </p>
        </div>

        <div className="learning-path-strip">
          {LEARNING_PATH.map((item) => (
            <button
              key={item.step}
              type="button"
              className="learning-path-card"
              onClick={() => {
                if (onNavigateCatalog) {
                  onNavigateCatalog({
                    domain: item.domain,
                    subcategory: item.subcategory || 'all',
                  });
                } else {
                  onNavigate('algorithms');
                }
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <span className="learning-path-step">Step {item.step}</span>
              <span className="learning-path-title">{item.title}</span>
              <span className="learning-path-desc">{item.description}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Algorithms Showcase Grid — Auto-generated from Taxonomy */}
      <section className="catalog-preview-section">
        <div className="section-header">
          <h2 className="section-title">Explore All Sorting Families</h2>
          <p className="section-subtitle">
            {getDomainCounts().sorting} unique sorting algorithms organized into clean, non-overlapping families
          </p>
        </div>

        <div className="taxonomy-explorer-grid">
          {getGroupedBySubcategory('sorting').map((group) => (
            <div key={group.id} className="category-column">
              <div className="category-col-header">
                <span className={getSubcategoryBadgeClass(group.id)}>
                  {group.shortLabel}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (onNavigateCatalog) {
                      onNavigateCatalog({ domain: 'sorting', subcategory: group.id });
                    } else {
                      onNavigate('algorithms');
                    }
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'var(--primary)', fontSize: '0.78rem', fontWeight: 700,
                  }}
                >
                  {group.algorithms.length} Algorithms →
                </button>
              </div>
              <ul className="category-item-list">
                {group.algorithms.slice(0, 5).map((algo) => (
                  <li
                    key={algo.id}
                    className="category-item-row"
                    onClick={() => {
                      onSelectAlgorithm(algo.id);
                      onNavigate('algorithm-details');
                    }}
                  >
                    <div className="algo-item-info">
                      <span className="algo-item-name">{algo.name}</span>
                      <span className="algo-item-complexity">{algo.complexity?.average || 'O(n log n)'}</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-primary transition-colors" />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Greedy & Dynamic Programming Section */}
      <section className="catalog-preview-section">
        <div className="section-header">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Optimization &amp; Subproblems</span>
          </div>
          <h2 className="section-title">Greedy Algorithms &amp; Dynamic Programming</h2>
          <p className="section-subtitle">
            Master interval scheduling, optimal prefix codes, ratio packing, and string alignment with step-by-step interactive animations
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {GREEDY_DP_REGISTRY.map((algo) => {
            const Icon = algo.id === 'fractional-knapsack' ? Package :
                         algo.id === 'huffman-coding' ? Binary :
                         algo.id === 'activity-selection' ? Calendar : Grid;
            return (
              <div
                key={algo.id}
                className="category-column cursor-pointer hover:border-indigo-500/60 transition-all group"
                onClick={() => {
                  if (onSelectGreedyAlgorithm) onSelectGreedyAlgorithm(algo.id);
                  onNavigate('greedy-dp');
                }}
              >
                <div className="category-col-header">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded bg-indigo-500/20 text-indigo-300 flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-slate-200">{algo.name}</span>
                  </div>
                  <span className={getDomainBadgeClass(algo.domain)}>{getDomainLabel(algo.domain)}</span>
                </div>

                <p className="text-xs text-slate-400 my-2 leading-relaxed line-clamp-2">
                  {algo.shortDescription}
                </p>

                <div className="flex items-center justify-between text-xs font-mono text-slate-400 pt-2 border-t border-slate-800">
                  <span>Avg: {algo.complexity.average}</span>
                  <span className="text-indigo-400 group-hover:translate-x-1 transition-transform flex items-center">
                    Launch <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Future Domains Roadmap Strip */}
        <div className="roadmap-domains-row" style={{ marginTop: 32 }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
            Next Domains:
          </span>
          {FUTURE_DOMAINS.map((fd) => (
            <span key={fd.id} className="roadmap-domain-pill" title={fd.description}>
              {fd.label}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
