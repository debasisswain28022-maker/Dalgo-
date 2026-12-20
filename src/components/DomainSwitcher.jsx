import React from 'react';
import { Layers, Zap, Grid, Sparkles } from 'lucide-react';
import { ACTIVE_DOMAINS } from '../data/taxonomy';
import { getDomainCounts } from '../data/registry';

function getDomainIcon(iconName) {
  switch (iconName) {
    case 'Layers': return Layers;
    case 'Zap': return Zap;
    case 'Grid': return Grid;
    default: return Sparkles;
  }
}

/**
 * Shared Domain Switcher bar powered by taxonomy.js.
 * Supports either:
 *   - Full mode: All | Sorting | Greedy | DP (for Catalog)
 *   - Group mode: Sorting | Greedy & DP (for Workbench switching between visualizer engines)
 */
export default function DomainSwitcher({
  activeDomain,
  onSelectDomain,
  mode = 'full',
  includeAll = true,
}) {
  const counts = getDomainCounts();

  if (mode === 'workbench') {
    const greedyDpCount = (counts.greedy || 0) + (counts.dp || 0);
    const isSorting = activeDomain === 'sorting';
    return (
      <div className="domain-switcher-wrap">
        <div className="domain-switcher-bar" role="tablist" aria-label="Algorithm domain switcher">
          <button
            type="button"
            role="tab"
            aria-selected={isSorting}
            onClick={() => onSelectDomain('sorting')}
            className={`domain-switcher-btn ${isSorting ? 'active' : ''}`}
          >
            <Layers className="w-4 h-4" />
            <span>Sorting</span>
            <span className="domain-count-pill">{counts.sorting}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isSorting}
            onClick={() => onSelectDomain('greedy-dp')}
            className={`domain-switcher-btn ${!isSorting ? 'active' : ''}`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Greedy &amp; DP</span>
            <span className="domain-count-pill">{greedyDpCount}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="domain-switcher-wrap">
      <div className="domain-switcher-bar" role="tablist" aria-label="Algorithm domains">
        {includeAll && (
          <button
            type="button"
            role="tab"
            aria-selected={activeDomain === 'all'}
            onClick={() => onSelectDomain('all')}
            className={`domain-switcher-btn ${activeDomain === 'all' ? 'active' : ''}`}
          >
            <Sparkles className="w-4 h-4" />
            <span>All Domains</span>
            <span className="domain-count-pill">{counts.all}</span>
          </button>
        )}
        {ACTIVE_DOMAINS.map((domain) => {
          const Icon = getDomainIcon(domain.icon);
          const isActive = activeDomain === domain.id;
          return (
            <button
              key={domain.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectDomain(domain.id)}
              className={`domain-switcher-btn ${isActive ? 'active' : ''}`}
            >
              <Icon className="w-4 h-4" />
              <span>{domain.shortLabel}</span>
              <span className="domain-count-pill">{counts[domain.id] || 0}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
