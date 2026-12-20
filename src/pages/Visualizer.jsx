import React, { useState, useEffect, useCallback, useRef } from 'react';
import VisualizerControls from '../components/VisualizerControls';
import ArrayBars from '../components/ArrayBars';
import MergeSortVisualizer from '../components/MergeSortVisualizer';
import QuickSortVisualizer from '../components/QuickSortVisualizer';
import HeapSortVisualizer from '../components/HeapSortVisualizer';
import StepActionPanel from '../components/StepActionPanel';
import PseudocodeHighlight from '../components/PseudocodeHighlight';
import CaptionBar from '../components/CaptionBar';
import AlgoInfoCard from '../components/AlgoInfoCard';
import VariableWatcher from '../components/VariableWatcher';
import QuickInputBar from '../components/QuickInputBar';
import AlgoHelperPanel from '../components/AlgoHelperPanel';
import TutorialOverlay, { TUTORIAL_SAMPLE_ARRAY } from '../components/TutorialOverlay';
import { PredictQuizBanner, PredictBarClickOverlay } from '../components/PredictQuizOverlay';
import VisualizerErrorBoundary from '../components/VisualizerErrorBoundary';
import DomainSwitcher from '../components/DomainSwitcher';
import { runSortingAlgorithm } from '../algorithms';
import { enrichSteps } from '../utils/stepEnricher';
import { getAlgorithmById, isGreedyDpAlgorithm } from '../data/registry';
import {
  getSubcategoryBadgeClass,
  getSubcategoryLabel,
  getDifficultyBadgeClass,
  getDifficultyLabel,
  recordRecentId,
} from '../utils/taxonomyStyles';
import GreedyDPPage from '../greedy-dp/GreedyDPPage';
import '../greedy-dp/styles/greedy-dp.css';
import { playTone } from '../utils/audio';
import { exportToPng, exportToSvg } from '../utils/diagramExport';
import { exportAllSortingStepsPng, exportAllSortingStepsSvg } from '../utils/allStepsExport';
import {
  Clock, HardDrive, BarChart2, CheckCircle2, ShieldCheck, ShieldAlert,
  Layers, Play, Pause, SkipForward, SkipBack, RotateCcw, Sparkles, ChevronRight,
  GraduationCap, HelpCircle
} from 'lucide-react';

// Algorithms that have their own dedicated visualizers (with built-in panels)
const DEDICATED_VIS_ALGOS = new Set(['heap-sort', 'quick-sort', 'merge-sort']);

// ── localStorage helpers ──────────────────────────────────────────────────────
const LS_KEY = 'dalgo_vis_prefs';

function loadPrefs() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function savePrefs(prefs) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(prefs));
  } catch {
    // Storage unavailable — silently ignore
  }
}

// ── Helper to clamp array size per algo ──────────────────────────────────────
function clampSizeForAlgo(size, id) {
  if (id === 'heap-sort') return Math.min(size, 15);
  if (id === 'quick-sort' || id === 'merge-sort') return Math.min(size, 20);
  return size;
}

export default function Visualizer({ selectedAlgoId, onSelectAlgoId, onNavigate, onNavigateCatalog }) {
  const isGreedyDp = isGreedyDpAlgorithm(selectedAlgoId);
  const [activeCategory, setActiveCategory] = useState(() => isGreedyDp ? 'greedy-dp' : 'sorting');
  const [lastStandardAlgo, setLastStandardAlgo] = useState('bubble-sort');

  useEffect(() => {
    if (selectedAlgoId) {
      recordRecentId(selectedAlgoId);
      if (isGreedyDpAlgorithm(selectedAlgoId)) {
        setActiveCategory('greedy-dp');
      } else {
        setActiveCategory('sorting');
        const entry = getAlgorithmById(selectedAlgoId);
        if (entry?.tier === 'standard') {
          setLastStandardAlgo(selectedAlgoId);
        }
      }
    }
  }, [selectedAlgoId]);

  const algoId = (!isGreedyDp && selectedAlgoId) ? selectedAlgoId : 'bubble-sort';
  const currentAlgoData = getAlgorithmById(algoId) || getAlgorithmById('bubble-sort');

  // ── Load persisted preferences on mount ────────────────────────────────────
  const savedPrefs = loadPrefs();

  const [arraySize, setArraySize] = useState(() => {
    const saved = savedPrefs.arraySize ?? 20;
    return clampSizeForAlgo(saved, algoId);
  });

  const [speed, setSpeed] = useState(savedPrefs.speed ?? 300);
  const [presetType, setPresetType] = useState(savedPrefs.presetType ?? 'random');
  const [customInput, setCustomInput] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(savedPrefs.soundEnabled ?? false);
  const [pivotStrategy, setPivotStrategy] = useState(savedPrefs.pivotStrategy ?? 'last');
  const [vizTheme, setVizTheme] = useState(savedPrefs.vizTheme ?? 'dark');
  const [sortOrder, setSortOrder] = useState(savedPrefs.sortOrder ?? 'asc');

  const [array, setArray] = useState([]);
  const [steps, setSteps] = useState([]);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [execTimeMs, setExecTimeMs] = useState(0);
  const vizCanvasRef = useRef(null);

  // ── Guided Tutorial & Predict-the-Next-Step Quiz Mode state ────────────────
  const [tutorialActive, setTutorialActive] = useState(false);
  const [tutorialPausedAtNote, setTutorialPausedAtNote] = useState(false);
  const lastTutorialNoteStepRef = useRef(-1);

  const [predictActive, setPredictActive] = useState(false);
  const [predictSelected, setPredictSelected] = useState([]);
  const [predictFeedback, setPredictFeedback] = useState(null);
  const [predictScore, setPredictScore] = useState({ correct: 0, total: 0 });

  // ── Persist preferences whenever they change ───────────────────────────────
  useEffect(() => {
    savePrefs({ arraySize, speed, presetType, soundEnabled, pivotStrategy, vizTheme, sortOrder });
  }, [arraySize, speed, presetType, soundEnabled, pivotStrategy, vizTheme, sortOrder]);

  // ── Array generation ───────────────────────────────────────────────────────
  const generateNewArray = useCallback((size = arraySize, preset = presetType) => {
    let newArr = [];
    if (preset === 'random') {
      newArr = Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10);
    } else if (preset === 'nearly-sorted') {
      newArr = Array.from({ length: size }, (_, i) => Math.floor(10 + (i / size) * 80));
      for (let k = 0; k < Math.floor(size / 6); k++) {
        const idx = Math.floor(Math.random() * (size - 1));
        [newArr[idx], newArr[idx + 1]] = [newArr[idx + 1], newArr[idx]];
      }
    } else if (preset === 'reversed') {
      newArr = Array.from({ length: size }, (_, i) => Math.floor(90 - (i / size) * 80));
    } else if (preset === 'few-unique') {
      const values = [20, 45, 70, 95];
      newArr = Array.from({ length: size }, () => values[Math.floor(Math.random() * values.length)]);
    }
    setArray(newArr);
    setIsPlaying(false);
  }, [arraySize, presetType]);

  useEffect(() => {
    generateNewArray(arraySize, presetType);
  }, [arraySize, presetType]);

  // ── Clamp array size when switching algorithms ─────────────────────────────
  useEffect(() => {
    const clamped = clampSizeForAlgo(arraySize, algoId);
    if (clamped !== arraySize) setArraySize(clamped);
  }, [algoId]);

  // ── Generate & enrich sorting steps when array, algo or sortOrder changes ──
  useEffect(() => {
    if (array.length > 0) {
      const t0 = performance.now();
      const { steps: generatedSteps } = runSortingAlgorithm(algoId, array, { pivotStrategy, order: sortOrder });
      const enriched = enrichSteps(algoId, generatedSteps);
      const elapsed = (performance.now() - t0).toFixed(2);
      setExecTimeMs(elapsed);
      setSteps(enriched);
      setCurrentStepIdx(0);
      setIsPlaying(false);
      setTutorialPausedAtNote(false);
      lastTutorialNoteStepRef.current = -1;
      setPredictSelected([]);
      setPredictFeedback(null);
    }
  }, [algoId, array, pivotStrategy, sortOrder]);

  // ── Sound effect ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (soundEnabled && isPlaying && steps[currentStepIdx]) {
      const step = steps[currentStepIdx];
      let idx = null;
      if (step.indices && step.indices.length > 0) {
        idx = step.indices[0];
      } else if (step.leftCompareIdx !== null && step.leftCompareIdx !== undefined) {
        idx = step.leftCompareIdx;
      }
      if (idx !== null) {
        const arr = step.array || step.arraySnapshot || [];
        const val = arr[idx] || 50;
        playTone(val, 10, 100, Math.min(speed, 60));
      }
    }
  }, [currentStepIdx, isPlaying, soundEnabled, speed, steps]);

  // ── Keyboard shortcuts ─────────────────────────────────────────────────────
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        document.activeElement && (
          document.activeElement.tagName === 'INPUT' ||
          document.activeElement.tagName === 'TEXTAREA' ||
          document.activeElement.tagName === 'SELECT' ||
          document.activeElement.isContentEditable
        )
      ) return;

      const key = e.key;
      const code = e.code;

      if (key === ' ' || key === 'Spacebar' || code === 'Space') {
        e.preventDefault();
        setIsPlaying(prev => {
          if (!prev && currentStepIdx >= steps.length - 1) {
            setCurrentStepIdx(0);
            return true;
          }
          return !prev;
        });
      } else if (key === 'ArrowRight' || code === 'ArrowRight') {
        e.preventDefault();
        setIsPlaying(false);
        setCurrentStepIdx(prev => {
          if (prev >= steps.length - 1) return 0;
          return Math.min(steps.length - 1, prev + 1);
        });
      } else if (key === 'ArrowLeft' || code === 'ArrowLeft') {
        e.preventDefault();
        setIsPlaying(false);
        setCurrentStepIdx(prev => Math.max(0, prev - 1));
      } else if (key === 'r' || key === 'R' || code === 'KeyR') {
        e.preventDefault();
        setIsPlaying(false);
        setCurrentStepIdx(0);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [steps.length, currentStepIdx]);

  // ── Playback timer (auto-pauses on tutorialNote / predict comparison) ───────
  useEffect(() => {
    if (!isPlaying || steps.length === 0) return;
    if (currentStepIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }

    // Guided Tutorial: auto-pause when landing on a key moment with a tutorialNote
    const stepNow = steps[currentStepIdx];
    if (tutorialActive && stepNow?.tutorialNote && lastTutorialNoteStepRef.current !== currentStepIdx) {
      lastTutorialNoteStepRef.current = currentStepIdx;
      setTutorialPausedAtNote(true);
      setIsPlaying(false);
      return;
    }

    // Predict Quiz: auto-pause whenever the very next step compares two bars
    const nextStep = steps[currentStepIdx + 1];
    if (predictActive && nextStep?.highlights?.comparing?.length === 2 && !predictFeedback) {
      setIsPlaying(false);
      return;
    }

    const timer = setTimeout(() => {
      setCurrentStepIdx(prev => prev + 1);
    }, speed);
    return () => clearTimeout(timer);
  }, [isPlaying, currentStepIdx, steps, speed, tutorialActive, predictActive, predictFeedback]);

  const currentFrame = steps[currentStepIdx] || null;
  const isCompleted = currentStepIdx >= steps.length - 1 && steps.length > 0;
  const isDedicatedVis = DEDICATED_VIS_ALGOS.has(algoId);
  const expectedComparePair = steps[currentStepIdx + 1]?.highlights?.comparing?.length === 2
    ? steps[currentStepIdx + 1].highlights.comparing
    : null;

  // Toggle Guided Tutorial mode (loads fixed 5-element array)
  const handleToggleTutorial = () => {
    if (tutorialActive) {
      setTutorialActive(false);
      setTutorialPausedAtNote(false);
      return;
    }
    setPredictActive(false);
    setTutorialActive(true);
    setTutorialPausedAtNote(false);
    lastTutorialNoteStepRef.current = -1;
    setIsPlaying(false);
    setArray([...TUTORIAL_SAMPLE_ARRAY]);
    setArraySize(TUTORIAL_SAMPLE_ARRAY.length);
    setPresetType('custom');
  };

  const handleTutorialContinue = () => {
    setTutorialPausedAtNote(false);
    if (currentStepIdx < steps.length - 1) {
      setCurrentStepIdx((p) => p + 1);
      setIsPlaying(true);
    }
  };

  // Toggle Predict-the-Next-Step Quiz mode
  const handleTogglePredict = () => {
    if (predictActive) {
      setPredictActive(false);
      setPredictSelected([]);
      setPredictFeedback(null);
      return;
    }
    setTutorialActive(false);
    setTutorialPausedAtNote(false);
    setPredictActive(true);
    setPredictSelected([]);
    setPredictFeedback(null);
    setPredictScore({ correct: 0, total: 0 });
    setIsPlaying(false);
    // Use compact array so bar indices are easy to click
    if (array.length > 10) {
      setArray([...TUTORIAL_SAMPLE_ARRAY]);
      setArraySize(TUTORIAL_SAMPLE_ARRAY.length);
      setPresetType('custom');
    } else {
      // Jump to the step right before the first comparison if available
      const nextCmpIdx = steps.findIndex((s, i) => i > currentStepIdx && s?.highlights?.comparing?.length === 2);
      if (nextCmpIdx > 0) setCurrentStepIdx(nextCmpIdx - 1);
    }
  };

  const handlePredictPick = (idx) => {
    if (!expectedComparePair || predictFeedback) return;
    if (predictSelected.includes(idx)) {
      setPredictSelected((prev) => prev.filter((x) => x !== idx));
      return;
    }
    const nextSel = [...predictSelected, idx];
    setPredictSelected(nextSel);

    if (nextSel.length === 2) {
      const aSorted = [...nextSel].sort((x, y) => x - y);
      const bSorted = [...expectedComparePair].sort((x, y) => x - y);
      const isCorrect = aSorted[0] === bSorted[0] && aSorted[1] === bSorted[1];
      setPredictScore((s) => ({
        correct: s.correct + (isCorrect ? 1 : 0),
        total: s.total + 1,
      }));
      setPredictFeedback({
        correct: isCorrect,
        message: isCorrect
          ? `Correct! Next comparison is indices ${bSorted[0]} & ${bSorted[1]}.`
          : `Not quite — next comparison is indices ${bSorted[0]} & ${bSorted[1]}.`,
      });
    }
  };

  const handlePredictSkipToNext = () => {
    setPredictSelected([]);
    setPredictFeedback(null);
    const startFrom = currentStepIdx + 1;
    const nextCmpIdx = steps.findIndex((s, i) => i > startFrom && s?.highlights?.comparing?.length === 2);
    if (nextCmpIdx > 0) {
      setCurrentStepIdx(nextCmpIdx - 1);
    } else if (currentStepIdx < steps.length - 1) {
      setCurrentStepIdx(steps.length - 1);
    }
  };

  const handleApplyCustomArray = (parsedArray) => {
    setArray(parsedArray);
    setArraySize(parsedArray.length);
    setPresetType('custom');
  };

  const handleToggleVizTheme = () => {
    setVizTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleSpeedChange = (newSpeed) => {
    const minDelay = arraySize > 40 ? 50 : 10;
    setSpeed(Math.max(minDelay, newSpeed));
  };

  const handleExport = async (format) => {
    try {
      if (format === 'all_png') {
        setToastMessage(`Generating storyboard of all ${steps.length} steps (PNG)...`);
        const filename = await exportAllSortingStepsPng({
          algoName: currentAlgoData.name,
          algoData: currentAlgoData,
          initialArray: array,
          steps: steps
        });
        setToastMessage(`Exported all ${steps.length} steps to ${filename}!`);
      } else if (format === 'all_svg') {
        setToastMessage(`Generating storyboard of all ${steps.length} steps (SVG)...`);
        const filename = await exportAllSortingStepsSvg({
          algoName: currentAlgoData.name,
          algoData: currentAlgoData,
          initialArray: array,
          steps: steps
        });
        setToastMessage(`Exported all ${steps.length} steps to ${filename}!`);
      } else if (format === 'single_svg' || format === 'svg') {
        if (!vizCanvasRef.current) return;
        const filename = `${algoId}_step_${currentStepIdx + 1}`;
        await exportToSvg(vizCanvasRef.current, filename, `${currentAlgoData.name} Step ${currentStepIdx + 1}`);
        setToastMessage(`Exported ${filename}.svg successfully!`);
      } else {
        if (!vizCanvasRef.current) return;
        const filename = `${algoId}_step_${currentStepIdx + 1}`;
        await exportToPng(vizCanvasRef.current, filename, `${currentAlgoData.name} Step ${currentStepIdx + 1}`);
        setToastMessage(`Exported ${filename}.png successfully!`);
      }
      setTimeout(() => setToastMessage(''), 4000);
    } catch (e) {
      console.error('Export error:', e);
      setToastMessage('Export failed. Please try again.');
      setTimeout(() => setToastMessage(''), 4000);
    }
  };

  const handleSwitchWorkbenchDomain = (domainKey) => {
    setActiveCategory(domainKey);
    if (domainKey === 'sorting' && onSelectAlgoId && isGreedyDpAlgorithm(selectedAlgoId)) {
      onSelectAlgoId(lastStandardAlgo || 'bubble-sort');
    } else if (domainKey === 'greedy-dp' && onSelectAlgoId && !isGreedyDpAlgorithm(selectedAlgoId)) {
      onSelectAlgoId('fractional-knapsack');
    }
  };

  if (activeCategory === 'greedy-dp') {
    return (
      <div className="vis-page-root">
        <DomainSwitcher
          mode="workbench"
          activeDomain={activeCategory}
          onSelectDomain={handleSwitchWorkbenchDomain}
        />

        <GreedyDPPage
          selectedAlgoId={isGreedyDp ? selectedAlgoId : 'fractional-knapsack'}
          onSelectAlgoId={onSelectAlgoId}
          onNavigate={onNavigate}
        />
      </div>
    );
  }

  return (
    <div className={`vis-page-root vis-theme-${vizTheme}`}>
      <DomainSwitcher
        mode="workbench"
        activeDomain={activeCategory}
        onSelectDomain={handleSwitchWorkbenchDomain}
      />

      {/* ── TOP CONTROLS ── */}
      <VisualizerControls
        selectedAlgo={algoId}
        onSelectAlgo={onSelectAlgoId}
        isPlaying={isPlaying}
        onTogglePlay={() => {
          if (currentStepIdx >= steps.length - 1) {
            setCurrentStepIdx(0);
            setIsPlaying(true);
          } else {
            setIsPlaying(!isPlaying);
          }
        }}
        onStepForward={() => {
          setIsPlaying(false);
          if (currentStepIdx >= steps.length - 1) {
            setCurrentStepIdx(0);
          } else {
            setCurrentStepIdx(p => p + 1);
          }
        }}
        onStepBackward={() => {
          setIsPlaying(false);
          setCurrentStepIdx(p => Math.max(0, p - 1));
        }}
        onReset={() => { setCurrentStepIdx(0); setIsPlaying(false); }}
        onGenerateArray={() => generateNewArray()}
        speed={speed}
        onSpeedChange={handleSpeedChange}
        arraySize={arraySize}
        onArraySizeChange={setArraySize}
        customInput={customInput}
        onCustomInputChange={setCustomInput}
        onApplyCustomArray={handleApplyCustomArray}
        presetType={presetType}
        onPresetChange={setPresetType}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
        isCompleted={isCompleted}
        algoId={algoId}
        vizTheme={vizTheme}
        onToggleVizTheme={handleToggleVizTheme}
        onExport={handleExport}
        sortOrder={sortOrder}
        onOrderChange={setSortOrder}
        lastStandardAlgo={lastStandardAlgo}
      />

      {/* ── ALGORITHM HEADER STRIP ── */}
      <div className="vis-algo-header-strip">
        <div className="vis-algo-title-block">
          <div className="dalgo-breadcrumb" style={{ marginBottom: 6 }}>
            <button
              type="button"
              onClick={() => (onNavigateCatalog ? onNavigateCatalog({ domain: 'sorting', subcategory: 'all' }) : onNavigate?.('algorithms'))}
            >
              Sorting
            </button>
            <ChevronRight className="w-3.5 h-3.5" />
            <button
              type="button"
              onClick={() =>
                onNavigateCatalog
                  ? onNavigateCatalog({ domain: 'sorting', subcategory: currentAlgoData.primarySubcategory })
                  : onNavigate?.('algorithms')
              }
            >
              {getSubcategoryLabel(currentAlgoData.primarySubcategory)}
            </button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="dalgo-breadcrumb-current">{currentAlgoData.name}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <h1 className="vis-algo-name">{currentAlgoData.name}</h1>
            <span className={getSubcategoryBadgeClass(currentAlgoData.primarySubcategory)}>
              {getSubcategoryLabel(currentAlgoData.primarySubcategory, true)}
            </span>
            <span className={getDifficultyBadgeClass(currentAlgoData.difficulty)}>
              <span className="tax-badge-dot" />
              {getDifficultyLabel(currentAlgoData.difficulty)}
            </span>
          </div>
          <p className="vis-algo-desc">{currentAlgoData.shortDescription}</p>
        </div>
        <div className="vis-complexity-row">
          <div className="vis-comp-chip chip-best">
            <Clock className="w-3.5 h-3.5" />
            <span>Best <strong>{currentAlgoData.complexity.best}</strong></span>
          </div>
          <div className="vis-comp-chip chip-avg">
            <Clock className="w-3.5 h-3.5" />
            <span>Avg <strong>{currentAlgoData.complexity.average}</strong></span>
          </div>
          <div className="vis-comp-chip chip-space">
            <HardDrive className="w-3.5 h-3.5" />
            <span>Space <strong>{currentAlgoData.complexity.space}</strong></span>
          </div>
          <div className="vis-comp-chip">
            {currentAlgoData.stable
              ? <span className="chip-stable"><ShieldCheck className="w-3.5 h-3.5" /> Stable</span>
              : <span className="chip-unstable"><ShieldAlert className="w-3.5 h-3.5" /> Unstable</span>
            }
          </div>
        </div>
      </div>

      {/* ── ADDITIVE LEARNING CONTROLS (Presets, Info Card, Tutorial & Predict Modes) ── */}
      <QuickInputBar
        presetType={presetType}
        onPresetSelect={(type) => {
          setPresetType(type);
          generateNewArray(Math.min(arraySize, 30), type);
        }}
        onApplyCustomArray={handleApplyCustomArray}
        maxItems={30}
      />

      <div className="edu-modes-strip">
        <span className="edu-modes-label">Learning Modes</span>
        <button
          type="button"
          className={`btn btn-sm ${tutorialActive ? 'btn-primary' : 'btn-secondary'}`}
          onClick={handleToggleTutorial}
        >
          <GraduationCap className="w-4 h-4" />
          <span>{tutorialActive ? 'Tutorial: ON' : 'Guided Tutorial'}</span>
        </button>
        {!isDedicatedVis && (
          <button
            type="button"
            className={`btn btn-sm ${predictActive ? 'btn-primary' : 'btn-secondary'}`}
            onClick={handleTogglePredict}
          >
            <HelpCircle className="w-4 h-4" />
            <span>{predictActive ? 'Predict Quiz: ON' : 'Predict Next Step'}</span>
          </button>
        )}
      </div>

      <AlgoInfoCard algoId={algoId} algoName={currentAlgoData.name} />

      <TutorialOverlay
        isActive={tutorialActive}
        isPausedAtNote={tutorialPausedAtNote}
        note={currentFrame?.tutorialNote}
        onContinue={handleTutorialContinue}
        onExit={handleToggleTutorial}
      />

      {!isDedicatedVis && (
        <PredictQuizBanner
          isActive={predictActive}
          selectedIndices={predictSelected}
          expectedPair={expectedComparePair}
          feedback={predictFeedback}
          score={predictScore}
          onResetSelection={() => setPredictSelected([])}
          onSkip={handlePredictSkipToNext}
          onExit={handleTogglePredict}
        />
      )}

      {/* ── MAIN SINGLE-SCREEN GRID ── */}
      <div className={`vis-main-grid ${isDedicatedVis ? 'vis-grid-full' : 'vis-grid-split'}`}>

        {/* LEFT / MAIN: Visualization Area */}
        <div className="vis-viz-column">

          {/* The actual visualization — wrapped in ErrorBoundary */}
          <VisualizerErrorBoundary
            algoId={algoId}
            onReset={() => { setCurrentStepIdx(0); setIsPlaying(false); generateNewArray(); }}
          >
            <div className="vis-canvas-card" ref={vizCanvasRef} style={{ position: 'relative' }}>
              {algoId === 'heap-sort' ? (
                <HeapSortVisualizer
                  currentStep={currentFrame}
                  originalArray={array}
                />
              ) : algoId === 'quick-sort' ? (
                <QuickSortVisualizer
                  currentStep={currentFrame}
                  pivotStrategy={pivotStrategy}
                  onPivotStrategyChange={setPivotStrategy}
                  originalArray={array}
                />
              ) : algoId === 'merge-sort' ? (
                <MergeSortVisualizer
                  array={currentFrame ? currentFrame.arraySnapshot : array}
                  currentStep={currentFrame}
                />
              ) : (
                <>
                  <ArrayBars
                    array={currentFrame ? currentFrame.array : array}
                    currentStep={currentFrame}
                    showValues={true}
                  />
                  {predictActive && (
                    <PredictBarClickOverlay
                      count={(currentFrame ? currentFrame.array : array).length}
                      selectedIndices={predictSelected}
                      expectedPair={expectedComparePair}
                      feedback={predictFeedback}
                      onPickIndex={handlePredictPick}
                    />
                  )}
                </>
              )}
            </div>
          </VisualizerErrorBoundary>

          {/* Plain-English Caption Bar directly under the bars */}
          <CaptionBar
            currentStep={currentFrame}
            currentStepIdx={currentStepIdx}
            totalSteps={steps.length}
          />

          {/* Algorithm-specific Helper Panel using steps[].extra */}
          <AlgoHelperPanel algoId={algoId} currentStep={currentFrame} />

          {/* Auxiliary data views — counting/bucket/etc — for non-dedicated algos */}
          {!isDedicatedVis && (
            <>
              {currentFrame?.countArray && currentFrame.countArray.length > 0 && (
                <div className="vis-aux-card">
                  <span className="vis-aux-title">Frequency Count Array</span>
                  <div className="vis-count-row">
                    {currentFrame.countArray.slice(0, 15).map((c, idx) => (
                      <div key={idx} className="vis-count-cell">
                        <span className="vis-count-idx">{idx + (currentFrame.minOffset || 0)}</span>
                        <span className="vis-count-val">{c}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentFrame?.buckets && currentFrame.buckets.length > 0 && (
                <div className="vis-aux-card">
                  <span className="vis-aux-title">Buckets</span>
                  <div className="vis-buckets-grid">
                    {currentFrame.buckets.map((b, bIdx) => (
                      <div key={bIdx} className="vis-bucket-chip">
                        <span className="vis-bucket-num">#{bIdx + 1}</span>
                        <span className="vis-bucket-vals">[{b.join(', ')}]</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentFrame?.libraryGaps && currentFrame.libraryGaps.length > 0 && (
                <div className="vis-aux-card">
                  <div className="flex items-center justify-between mb-2">
                    <span className="vis-aux-title">Library Bookshelf (Gapped Array)</span>
                    <span className="text-[11px] text-indigo-400 font-mono">Gaps: '—'</span>
                  </div>
                  <div className="vis-buckets-grid" style={{ gap: '4px' }}>
                    {currentFrame.libraryGaps.slice(0, 32).map((b, bIdx) => (
                      <div
                        key={bIdx}
                        className={`vis-bucket-chip ${b === '—' ? 'opacity-40 border-dashed' : 'border-indigo-500/50 bg-indigo-950/30 text-indigo-200'}`}
                      >
                        <span className="vis-bucket-num">#{bIdx}</span>
                        <span className="vis-bucket-vals font-bold">{b}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* RIGHT: Interactive Step Panel (only for non-dedicated algos) */}
        {!isDedicatedVis && (
          <div className="vis-side-column">

            {/* Step Action Panel */}
            <StepActionPanel
              currentStep={currentFrame}
              currentStepIdx={currentStepIdx}
              totalSteps={steps.length}
              algoName={currentAlgoData.name}
            />

            {/* Pseudocode with neutral live line highlighting */}
            <PseudocodeHighlight
              algoId={algoId}
              currentStep={currentFrame}
              activeLine={currentFrame?.line}
            />

            {/* Variable Watcher Table (vars + comparison/swap counters) */}
            <VariableWatcher currentStep={currentFrame} />

            {/* Stats card */}
            <div className="vis-stats-card">
              <div className="vis-stat-row">
                <Clock className="w-4 h-4 text-sky-400" />
                <span className="vis-stat-label">Execution Time</span>
                <strong className="vis-stat-val text-sky-400">{execTimeMs} ms</strong>
              </div>
              <div className="vis-stat-row">
                <BarChart2 className="w-4 h-4 text-amber-400" />
                <span className="vis-stat-label">Comparisons</span>
                <strong className="vis-stat-val text-amber-400">{currentFrame?.comparisonsCount || 0}</strong>
              </div>
              <div className="vis-stat-row">
                <Layers className="w-4 h-4 text-rose-400" />
                <span className="vis-stat-label">Swaps / Writes</span>
                <strong className="vis-stat-val text-rose-400">{currentFrame?.swapsCount || 0}</strong>
              </div>
              <div className="vis-stat-row">
                <span className="vis-stat-label">Step Progress</span>
                <strong className="vis-stat-val">{currentStepIdx + 1} / {steps.length}</strong>
              </div>
              {currentFrame?.pass > 0 && (
                <div className="vis-stat-row">
                  <span className="vis-stat-label">Current Pass</span>
                  <strong className="vis-stat-val text-cyan-400">{currentFrame.pass}</strong>
                </div>
              )}
              {isCompleted && (
                <div className="vis-completed-banner">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>Array Sorted!</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── FLOATING PLAYBACK DOCK ── */}
      <div className="vis-playback-dock">
        <div className="dock-step-info">
          Step <strong className="text-amber-400">{currentStepIdx + 1}</strong> / {steps.length || 1}
        </div>

        <div className="dock-btns">
          <button
            onClick={() => setCurrentStepIdx(p => Math.max(0, p - 1))}
            disabled={isPlaying || currentStepIdx === 0}
            className="dock-btn btn-secondary"
            title="Previous Step (←)"
          >
            <SkipBack className="w-4 h-4 mr-1" /> Prev
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`dock-btn ${isPlaying ? 'btn-warning' : 'btn-primary'}`}
            disabled={isCompleted && !isPlaying}
            title={isPlaying ? 'Pause (Space)' : 'Start (Space)'}
          >
            {isPlaying ? <Pause className="w-4 h-4 mr-1" /> : <Play className="w-4 h-4 mr-1" />}
            {isPlaying ? 'Pause' : 'Start'}
          </button>

          <button
            onClick={() => setCurrentStepIdx(p => Math.min(steps.length - 1, p + 1))}
            disabled={isPlaying || isCompleted}
            className="dock-btn btn-accent"
            title="Next Step (→)"
          >
            Next <SkipForward className="w-4 h-4 ml-1" />
          </button>

          <button
            onClick={() => { setCurrentStepIdx(0); setIsPlaying(false); }}
            className="dock-btn btn-icon"
            title="Reset (R)"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <label className="dock-speed-inline" title="Playback speed">
            <span>Speed</span>
            <input
              type="range"
              min="10"
              max="800"
              step="10"
              value={810 - speed}
              onChange={(e) => handleSpeedChange(810 - Number(e.target.value))}
              className="range-slider"
            />
          </label>
        </div>

        <div className="dock-keys hidden lg:flex">
          <span>
            <kbd className="dock-kbd">←</kbd>
            <kbd className="dock-kbd">→</kbd>
            <kbd className="dock-kbd">Space</kbd>
            <kbd className="dock-kbd">R</kbd>
          </span>
        </div>
      </div>

      {/* Export Toast Notification */}
      {toastMessage && (
        <div className="gdp-export-toast">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
