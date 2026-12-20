import React, { useState, useMemo } from 'react';
import Quiz from '../components/Quiz';
import { QUIZ_QUESTIONS } from '../data/quizQuestions';
import { Award, Sparkles, Layers } from 'lucide-react';

export default function QuizPage({ onNavigate }) {
  const [selectedCategory, setSelectedCategory] = useState('all'); // 'all' | 'sorting' | 'greedy-dp'

  const counts = useMemo(() => {
    const all = QUIZ_QUESTIONS.length;
    const sorting = QUIZ_QUESTIONS.filter((q) => q.category === 'sorting').length;
    const greedyDp = QUIZ_QUESTIONS.filter((q) => q.category === 'greedy-dp').length;
    return { all, sorting, greedyDp };
  }, []);

  return (
    <div className="quiz-page-container">
      <div className="page-header">
        <h1 className="page-title">Algorithms Knowledge Quiz</h1>
        <p className="page-subtitle">
          Test your mastery of sorting mechanics, greedy choice strategies, prefix codes, and dynamic programming recurrences.
        </p>

        {/* Dynamic Category Filter Selector */}
        <div className="domain-switcher-wrap" style={{ borderBottom: 'none', background: 'transparent', paddingBottom: 0 }}>
          <div className="domain-switcher-bar" role="tablist" aria-label="Quiz categories">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`domain-switcher-btn ${selectedCategory === 'all' ? 'active' : ''}`}
            >
              <Award className="w-4 h-4" />
              <span>All Questions</span>
              <span className="domain-count-pill">{counts.all}</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('sorting')}
              className={`domain-switcher-btn ${selectedCategory === 'sorting' ? 'active' : ''}`}
            >
              <Layers className="w-4 h-4" />
              <span>Sorting</span>
              <span className="domain-count-pill">{counts.sorting}</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('greedy-dp')}
              className={`domain-switcher-btn ${selectedCategory === 'greedy-dp' ? 'active' : ''}`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Greedy &amp; DP</span>
              <span className="domain-count-pill">{counts.greedyDp}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="quiz-wrapper-card">
        <Quiz filterCategory={selectedCategory} />
      </div>
    </div>
  );
}
