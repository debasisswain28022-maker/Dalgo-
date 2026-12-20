import React, { useState, useEffect } from 'react';
import { COMPARISON_PRESETS } from '../data/taxonomy';
import { getAlgorithmById } from '../data/registry';
import {
  getSubcategoryBadgeClass,
  getSubcategoryLabel,
  getDifficultyBadgeClass,
  getDifficultyLabel,
} from '../utils/taxonomyStyles';
import AlgorithmPicker from '../components/AlgorithmPicker';
import ComplexityTable from '../components/ComplexityTable';
import ArrayBars from '../components/ArrayBars';
import { runSortingAlgorithm } from '../algorithms';
import { Play, Pause, RotateCcw, Shuffle, GitCompare, Plus, X, Zap, CheckCircle2, ShieldCheck, ShieldAlert } from 'lucide-react';

export default function Compare({ onSelectAlgorithm, onNavigate, initialCompareIds = null, onCompareIdsChange = null }) {
  // Selected algorithm IDs for side-by-side benchmarking (default: Merge Sort vs Quick Sort vs Heap Sort)
  const [selectedAlgoIds, setSelectedAlgoIds] = useState(() => {
    if (Array.isArray(initialCompareIds) && initialCompareIds.length >= 2) {
      const valid = initialCompareIds.filter((id) => getAlgorithmById(id)?.domain === 'sorting').slice(0, 4);
      if (valid.length >= 2) return valid;
    }
    return ['merge-sort', 'quick-sort', 'heap-sort'];
  });
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    if (onCompareIdsChange) onCompareIdsChange(selectedAlgoIds);
  }, [selectedAlgoIds]);
  
  // Shared benchmark array
  const [benchmarkSize, setBenchmarkSize] = useState(25);
  const [sharedArray, setSharedArray] = useState([]);
  
  // Benchmark runners state: { algoId: { steps: [], currentIdx: 0, isDone: false } }
  const [runnerState, setRunnerState] = useState({});
  const [isComparing, setIsComparing] = useState(false);
  const [speed, setSpeed] = useState(150);

  // Generate new shared array
  const generateNewSharedArray = (size = benchmarkSize) => {
    const newArr = Array.from({ length: size }, () => Math.floor(Math.random() * 85) + 10);
    setSharedArray(newArr);
    setIsComparing(false);
  };

  useEffect(() => {
    generateNewSharedArray(benchmarkSize);
  }, [benchmarkSize]);

  // Compute steps for all selected algorithms whenever array or selection changes
  useEffect(() => {
    if (sharedArray.length === 0) return;

    const newState = {};
    selectedAlgoIds.forEach(id => {
      const { steps } = runSortingAlgorithm(id, sharedArray);
      newState[id] = {
        steps,
        currentIdx: 0,
        isDone: false
      };
    });

    setRunnerState(newState);
    setIsComparing(false);
  }, [selectedAlgoIds, sharedArray]);

  // Simultaneous animation loop
  useEffect(() => {
    if (!isComparing) return;

    let allDone = true;

    const timer = setTimeout(() => {
      setRunnerState(prev => {
        const nextState = { ...prev };

        Object.keys(nextState).forEach(id => {
          const runner = nextState[id];
          if (runner.currentIdx < runner.steps.length - 1) {
            runner.currentIdx++;
            allDone = false;
          } else {
            runner.isDone = true;
          }
        });

        if (allDone) {
          setIsComparing(false);
        }

        return { ...nextState };
      });
    }, speed);

    return () => clearTimeout(timer);
  }, [isComparing, runnerState, speed]);

  const toggleAlgoSelection = (id) => {
    if (selectedAlgoIds.includes(id)) {
      if (selectedAlgoIds.length > 2) {
        setSelectedAlgoIds(selectedAlgoIds.filter(item => item !== id));
      }
    } else {
      if (selectedAlgoIds.length < 4) {
        setSelectedAlgoIds([...selectedAlgoIds, id]);
      }
    }
  };

  const handleReset = () => {
    setIsComparing(false);
    setRunnerState(prev => {
      const reset = { ...prev };
      Object.keys(reset).forEach(id => {
        reset[id] = { ...reset[id], currentIdx: 0, isDone: false };
      });
      return reset;
    });
  };

  return (
    <div className="compare-page-container">
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">Algorithm Comparison Matrix</h1>
        <p className="page-subtitle">
          Compare theoretical complexity stats and run side-by-side simultaneous sorting benchmarks on identical array data.
        </p>
      </div>

      {/* 1. Multi-Runner Benchmark Section */}
      <section className="compare-section">
        <div className="section-header">
          <h2 className="section-title">
            <GitCompare className="w-5 h-5 text-indigo-400 inline mr-2" />
            Side-by-Side Simultaneous Execution Benchmark
          </h2>
          <p className="section-subtitle">Select up to 4 algorithms to execute concurrently on the exact same array.</p>
        </div>

        {/* Preset Comparison Packs */}
        <div className="compare-presets-row">
          <span className="catalog-filter-label">Presets</span>
          {COMPARISON_PRESETS.map((preset) => {
            const isActive =
              preset.algoIds.length === selectedAlgoIds.length &&
              preset.algoIds.every((id) => selectedAlgoIds.includes(id));
            return (
              <button
                key={preset.id}
                type="button"
                className={`compare-preset-btn ${isActive ? 'active' : ''}`}
                onClick={() => setSelectedAlgoIds(preset.algoIds)}
                title={preset.description}
              >
                <Zap className="w-3 h-3" />
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Slots + Add via Unified Picker */}
        <div className="compare-algo-selector">
          <span className="selector-label">Selected ({selectedAlgoIds.length}/4):</span>
          <div className="compare-slots-row">
            {selectedAlgoIds.map((id) => {
              const a = getAlgorithmById(id);
              if (!a) return null;
              return (
                <div key={id} className="compare-slot-chip">
                  <span>{a.name}</span>
                  <span className={getSubcategoryBadgeClass(a.primarySubcategory)}>
                    {getSubcategoryLabel(a.primarySubcategory, true)}
                  </span>
                  {selectedAlgoIds.length > 2 && (
                    <button
                      type="button"
                      className="compare-slot-remove"
                      onClick={() => toggleAlgoSelection(id)}
                      aria-label={`Remove ${a.name}`}
                      title="Remove from benchmark"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => setPickerOpen(true)}
            >
              <Plus className="w-4 h-4" />
              <span>Add / Manage</span>
            </button>
          </div>
        </div>

        {/* Benchmark Toolbar */}
        <div className="benchmark-toolbar">
          <button onClick={() => generateNewSharedArray()} className="btn btn-secondary">
            <Shuffle className="w-4 h-4 mr-1.5" /> Generate Shared Array
          </button>

          <button 
            onClick={() => setIsComparing(!isComparing)}
            className={`btn ${isComparing ? 'btn-warning' : 'btn-primary'}`}
          >
            {isComparing ? <Pause className="w-4 h-4 mr-1.5" /> : <Play className="w-4 h-4 mr-1.5" />}
            {isComparing ? 'Pause All' : 'Run Benchmark'}
          </button>

          <button onClick={handleReset} className="btn btn-icon">
            <RotateCcw className="w-4 h-4" />
          </button>

          <div className="benchmark-size-slider">
            <span className="text-xs font-semibold text-slate-300">Size: {benchmarkSize}</span>
            <input 
              type="range"
              min="10"
              max="50"
              value={benchmarkSize}
              onChange={(e) => setBenchmarkSize(Number(e.target.value))}
              className="range-slider"
            />
          </div>
        </div>

        {/* Simultaneous Bars Grid */}
        <div className="benchmark-grid">
          {selectedAlgoIds.map(id => {
            const algo = getAlgorithmById(id);
            if (!algo) return null;
            const runner = runnerState[id];
            const currentFrame = runner?.steps[runner.currentIdx] || null;

            // Normalize array: Merge Sort uses arraySnapshot, others use array
            const displayArray = currentFrame
              ? (currentFrame.array ?? currentFrame.arraySnapshot ?? sharedArray)
              : sharedArray;

            // Normalize currentStep for ArrayBars: Merge Sort steps lack `indices`/`sortedIndices`
            // Map activeRange into indices so bars get highlighted during merge phases
            let normalizedStep = currentFrame;
            if (currentFrame && !currentFrame.indices && currentFrame.arraySnapshot) {
              // Merge Sort: build indices from activeRange for highlight
              const activeIndices = [];
              if (currentFrame.activeRange) {
                for (let k = currentFrame.activeRange[0]; k <= currentFrame.activeRange[1]; k++) {
                  activeIndices.push(k);
                }
              }
              normalizedStep = {
                ...currentFrame,
                array: currentFrame.arraySnapshot,
                indices: activeIndices,
                sortedIndices: currentFrame.phase === 'COMPLETED'
                  ? displayArray.map((_, i) => i)
                  : [],
                type: currentFrame.type === 'compare' ? 'compare'
                    : currentFrame.type === 'take_left' || currentFrame.type === 'take_right' ? 'overwrite'
                    : currentFrame.type === 'merge_complete' ? 'sorted_element'
                    : currentFrame.type
              };
            }

            // Calculate live comparisons & swaps
            let comps = 0;
            let swaps = 0;
            if (runner && runner.steps) {
              for (let i = 0; i <= runner.currentIdx && i < runner.steps.length; i++) {
                if (runner.steps[i].type === 'compare') comps++;
                if (['swap', 'heap_swap', 'shift', 'overwrite', 'take_left', 'take_right', 'append_remaining'].includes(runner.steps[i].type)) swaps++;
              }
            }

            return (
              <div key={id} className="benchmark-card">
                <div className="benchmark-card-header">
                  <h3 className="card-algo-title">{algo.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                    <span className={getSubcategoryBadgeClass(algo.primarySubcategory)}>
                      {getSubcategoryLabel(algo.primarySubcategory, true)}
                    </span>
                    <span className={getDifficultyBadgeClass(algo.difficulty)}>
                      {getDifficultyLabel(algo.difficulty)}
                    </span>
                  </div>
                </div>

                <div className="benchmark-bars-area">
                  <ArrayBars 
                    array={displayArray}
                    currentStep={normalizedStep}
                    showValues={benchmarkSize <= 30}
                  />
                </div>

                {/* Runner Stats */}
                <div className="runner-stats-row">
                  <div className="runner-stat">
                    <span className="stat-name">Comparisons</span>
                    <span className="stat-val text-amber-400">{comps}</span>
                  </div>
                  <div className="runner-stat">
                    <span className="stat-name">Swaps / Writes</span>
                    <span className="stat-val text-rose-400">{swaps}</span>
                  </div>
                  <div className="runner-stat">
                    <span className="stat-name">Total Steps</span>
                    <span className="stat-val text-cyan-400">{runner?.steps?.length || 0}</span>
                  </div>
                </div>

                {runner?.isDone && (
                  <div className="runner-completed-badge font-bold text-emerald-400">
                    <CheckCircle2 className="w-4 h-4 inline mr-1" /> Finished in {runner.steps.length} steps!
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Side-by-Side Metadata Feature Matrix */}
      <section className="compare-section">
        <div className="section-header">
          <h2 className="section-title">Technique & Use-Case Comparison</h2>
        </div>

        <div className="feature-matrix-grid">
          {selectedAlgoIds.map(id => {
            const algo = getAlgorithmById(id);
            if (!algo) return null;
            return (
              <div key={id} className="matrix-card">
                <h3 className="matrix-title">{algo.name}</h3>
                
                <div className="matrix-row">
                  <span className="matrix-label">Avg Complexity</span>
                  <span className="matrix-val font-mono text-amber-400 font-bold">{algo.complexity.average}</span>
                </div>

                <div className="matrix-row">
                  <span className="matrix-label">Space Complexity</span>
                  <span className="matrix-val font-mono text-cyan-400">{algo.complexity.space}</span>
                </div>

                <div className="matrix-row">
                  <span className="matrix-label">Stability</span>
                  <span className="matrix-val">
                    {algo.stable ? (
                      <span className="text-emerald-400 font-medium"><ShieldCheck className="w-3.5 h-3.5 inline mr-1" /> Stable</span>
                    ) : (
                      <span className="text-rose-400 font-medium"><ShieldAlert className="w-3.5 h-3.5 inline mr-1" /> Unstable</span>
                    )}
                  </span>
                </div>

                <div className="matrix-row">
                  <span className="matrix-label">In-Place</span>
                  <span className="matrix-val font-medium">{algo.inPlace ? 'Yes' : 'No'}</span>
                </div>

                <div className="matrix-row">
                  <span className="matrix-label">Technique</span>
                  <span className="matrix-val text-slate-300">{algo.technique}</span>
                </div>

                <div className="matrix-row usecase-row">
                  <span className="matrix-label">Best Use Case</span>
                  <p className="matrix-usecase-text">{algo.bestUseCase}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Global Complexity Table */}
      <section className="compare-section">
        <ComplexityTable 
          onSelectAlgorithm={(id) => {
            onSelectAlgorithm(id);
            onNavigate('algorithm-details');
          }}
          onVisualizeAlgorithm={(id) => {
            onSelectAlgorithm(id);
            onNavigate('visualizer');
          }}
        />
      </section>

      {/* Reusable Multi-Select Picker for Compare Slots */}
      <AlgorithmPicker
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelectAlgo={(id) => toggleAlgoSelection(id)}
        selectedAlgos={selectedAlgoIds}
        maxSelect={4}
        restrictDomain="sorting"
        title="Select Algorithms to Compare"
        subtitle="Pick 2 to 4 sorting algorithms to benchmark side-by-side on the exact same input array."
      />
    </div>
  );
}
