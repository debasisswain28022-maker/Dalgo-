/**
 * Semantic CSS class & label helpers for taxonomy badges.
 * Eliminates fragile string interpolation (e.g. `badge-${category.toLowerCase()}` with spaces).
 */

import { DOMAIN_MAP, SUBCATEGORY_MAP, DIFFICULTY_MAP } from '../data/taxonomy.js';

export function getDomainBadgeClass(domainId) {
  switch (domainId) {
    case 'sorting': return 'tax-badge tax-domain-sorting';
    case 'greedy': return 'tax-badge tax-domain-greedy';
    case 'dp': return 'tax-badge tax-domain-dp';
    case 'searching': return 'tax-badge tax-domain-searching';
    case 'graph': return 'tax-badge tax-domain-graph';
    case 'tree': return 'tax-badge tax-domain-tree';
    case 'backtracking': return 'tax-badge tax-domain-backtracking';
    default: return 'tax-badge tax-domain-sorting';
  }
}

export function getDomainLabel(domainId) {
  return DOMAIN_MAP[domainId]?.shortLabel || DOMAIN_MAP[domainId]?.label || domainId;
}

export function getSubcategoryBadgeClass(subcatId) {
  switch (subcatId) {
    case 'simple-exchange': return 'tax-badge tax-sub-simple';
    case 'divide-and-conquer': return 'tax-badge tax-sub-dc';
    case 'tree-heap': return 'tax-badge tax-sub-heap';
    case 'hybrid-adaptive': return 'tax-badge tax-sub-hybrid';
    case 'distribution': return 'tax-badge tax-sub-dist';
    case 'gap-specialized': return 'tax-badge tax-sub-gap';
    case 'greedy-optimization': return 'tax-badge tax-domain-greedy';
    case 'dp-sequence': return 'tax-badge tax-domain-dp';
    default: return 'tax-badge tax-sub-simple';
  }
}

export function getSubcategoryLabel(subcatId, short = false) {
  const entry = SUBCATEGORY_MAP[subcatId];
  if (!entry) return subcatId;
  return short ? (entry.shortLabel || entry.label) : entry.label;
}

export function getDifficultyBadgeClass(difficultyId) {
  switch (difficultyId) {
    case 'easy': return 'tax-badge tax-diff-easy';
    case 'medium': return 'tax-badge tax-diff-medium';
    case 'hard': return 'tax-badge tax-diff-hard';
    default: return 'tax-badge tax-diff-medium';
  }
}

export function getDifficultyLabel(difficultyId) {
  return DIFFICULTY_MAP[difficultyId]?.label || difficultyId;
}

/**
 * Persisted favorites & recent history helpers (localStorage safe).
 */
const FAVORITES_KEY = 'dalgo_favorites_v1';
const RECENT_KEY = 'dalgo_recent_v1';

export function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveFavorites(ids) {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

export function toggleFavoriteId(id) {
  const current = loadFavorites();
  const next = current.includes(id)
    ? current.filter((x) => x !== id)
    : [id, ...current].slice(0, 12);
  saveFavorites(next);
  return next;
}

export function loadRecent() {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function recordRecentId(id) {
  if (!id) return [];
  const current = loadRecent();
  const next = [id, ...current.filter((x) => x !== id)].slice(0, 8);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}
