import React from 'react';
import { Play, BookOpen, Clock, HardDrive, ShieldCheck, ShieldAlert, Star } from 'lucide-react';
import {
  getDomainBadgeClass,
  getDomainLabel,
  getSubcategoryBadgeClass,
  getSubcategoryLabel,
  getDifficultyBadgeClass,
  getDifficultyLabel,
} from '../utils/taxonomyStyles';

/**
 * Unified Algorithm Card rendering EVERY domain uniformly (Sorting, Greedy, DP, and future domains).
 */
export default function AlgorithmCard({
  algorithm,
  onLearn,
  onVisualize,
  isFavorite = false,
  onToggleFavorite = null,
  showDomainBadge = false,
}) {
  return (
    <div className="algorithm-card">
      <div className="card-top-row" style={{ alignItems: 'flex-start', gap: 8 }}>
        <h3 className="card-title">{algorithm.name}</h3>
        {onToggleFavorite && (
          <button
            type="button"
            className={`picker-fav-btn ${isFavorite ? 'is-fav' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(algorithm.id);
            }}
            title={isFavorite ? 'Remove from favorites' : 'Pin to favorites'}
            aria-label={isFavorite ? `Unstar ${algorithm.name}` : `Star ${algorithm.name}`}
          >
            <Star className="w-4 h-4" fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      <div className="card-badges-row">
        {showDomainBadge && (
          <span className={getDomainBadgeClass(algorithm.domain)}>
            {getDomainLabel(algorithm.domain)}
          </span>
        )}
        <span className={getSubcategoryBadgeClass(algorithm.primarySubcategory)}>
          {getSubcategoryLabel(algorithm.primarySubcategory, true)}
        </span>
        <span className={getDifficultyBadgeClass(algorithm.difficulty)}>
          <span className="tax-badge-dot" />
          {getDifficultyLabel(algorithm.difficulty)}
        </span>
      </div>

      <p className="card-description">{algorithm.shortDescription || algorithm.tagline}</p>

      {/* Complexity Badges */}
      <div className="card-complexity-grid">
        <div className="complexity-item" title="Average Time Complexity">
          <Clock className="complexity-icon" />
          <div className="complexity-info">
            <span className="complexity-label">Avg Time</span>
            <span className="complexity-val">{algorithm.complexity.average}</span>
          </div>
        </div>

        <div className="complexity-item" title="Space Complexity">
          <HardDrive className="complexity-icon" />
          <div className="complexity-info">
            <span className="complexity-label">Space</span>
            <span className="complexity-val">{algorithm.complexity.space}</span>
          </div>
        </div>
      </div>

      <div className="card-meta-row">
        {algorithm.traits?.stable === true && (
          <span className="meta-tag tag-stable" title="Preserves order of equal items">
            <ShieldCheck className="w-3.5 h-3.5 inline mr-1" /> Stable
          </span>
        )}
        {algorithm.traits?.stable === false && (
          <span className="meta-tag tag-unstable" title="May alter order of equal items">
            <ShieldAlert className="w-3.5 h-3.5 inline mr-1" /> Unstable
          </span>
        )}
        {algorithm.traits?.inPlace && (
          <span className="meta-tag tag-inplace">In-Place</span>
        )}
        {algorithm.traits?.adaptive && (
          <span className="meta-tag tag-stable">Adaptive</span>
        )}
        {algorithm.domain === 'sorting' && algorithm.traits?.comparisonBased === false && (
          <span className="meta-tag tag-inplace">Non-Comparison</span>
        )}
        {algorithm.domain !== 'sorting' && (
          <span className="meta-tag tag-inplace">Interactive Steps</span>
        )}
      </div>

      {/* Card Actions */}
      <div className="card-actions">
        <button
          onClick={() => onLearn(algorithm)}
          className="btn btn-sm btn-outline"
        >
          <BookOpen className="w-4 h-4" />
          <span>Learn</span>
        </button>
        <button
          onClick={() => onVisualize(algorithm)}
          className="btn btn-sm btn-primary"
        >
          <Play className="w-4 h-4" />
          <span>Visualize</span>
        </button>
      </div>
    </div>
  );
}
