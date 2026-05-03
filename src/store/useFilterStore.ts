/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Filter Store
 * =============================================================================
 * 
 * FILE PATH:    src/store/useFilterStore.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Zustand store for managing dashboard filter state. Tracks all user
 * filter selections and provides reset/preset functionality. Separated
 * from dashboard store for performance (prevents unnecessary re-renders).
 * 
 * DEPENDENCIES:
 * - zustand
 * - src/lib/data-processing/types.ts
 * 
 * =============================================================================
 */

'use client';

import { create } from 'zustand';
import { 
  DashboardFilters, 
  AccidentCategory, 
  ReformCategory, 
  Region 
} from '../lib/data-processing/types';

// ============================================================================
// FILTER PRESETS
// ============================================================================

export const FILTER_PRESETS = {
  all: {
    name: 'All Accidents',
    description: 'View the complete 50-year dataset',
    filters: {} as Partial<DashboardFilters>,
  },
  cfit: {
    name: 'CFIT Analysis',
    description: 'Controlled Flight Into Terrain accidents and EGPWS impact',
    filters: {
      selectedCategories: ['CFIT' as AccidentCategory],
    },
  },
  midair: {
    name: 'Mid-Air Collisions',
    description: 'Mid-air collisions and TCAS effectiveness',
    filters: {
      selectedCategories: ['midair' as AccidentCategory],
    },
  },
  terrorism: {
    name: 'Security Events',
    description: 'Terrorism and shootdown incidents',
    filters: {
      selectedCategories: ['terrorism' as AccidentCategory, 'shootdown' as AccidentCategory],
    },
  },
  modern: {
    name: 'Modern Era (2000+)',
    description: 'Accidents from 2000 onwards',
    filters: {
      decadeRange: [2000, 2025] as [number, number],
    },
  },
  highFatality: {
    name: 'High Fatality (>200)',
    description: 'Accidents with more than 200 fatalities',
    filters: {
      fatalityRange: [200, 600] as [number, number],
    },
  },
};

// ============================================================================
// STORE STATE TYPE
// ============================================================================

interface FilterState {
  // ─── Filter Values ──────────────────────────────────
  filters: DashboardFilters;
  
  // ─── UI State ───────────────────────────────────────
  isFilterPanelOpen: boolean;
  activePreset: string | null;
  hasActiveFilters: boolean;
  activeFilterCount: number;
  
  // ─── Actions ────────────────────────────────────────
  setDecadeRange: (range: [number, number]) => void;
  toggleDecade: (decade: number) => void;
  setSelectedDecades: (decades: number[]) => void;
  setRegions: (regions: Region[]) => void;
  toggleRegion: (region: Region) => void;
  setCategories: (categories: AccidentCategory[]) => void;
  toggleCategory: (category: AccidentCategory) => void;
  setReformCategories: (categories: ReformCategory[]) => void;
  setFatalityRange: (range: [number, number]) => void;
  setOperators: (operators: string[]) => void;
  setSortBy: (sortBy: DashboardFilters['sortBy']) => void;
  setSortOrder: (order: DashboardFilters['sortOrder']) => void;
  
  // ─── Panel Actions ──────────────────────────────────
  toggleFilterPanel: () => void;
  applyPreset: (presetKey: string) => void;
  resetFilters: () => void;
  
  // ─── Query Helper ───────────────────────────────────
  getActiveFilters: () => Partial<DashboardFilters>;
}

// ============================================================================
// DEFAULT FILTERS
// ============================================================================

const DEFAULT_FILTERS: DashboardFilters = {
  decadeRange: [1970, 2020],
  selectedDecades: [],
  selectedRegions: [],
  selectedCategories: [],
  selectedOperators: [],
  fatalityRange: [0, 600],
  selectedReformCategories: [],
  sortBy: 'date',
  sortOrder: 'desc',
};

// ============================================================================
// STORE IMPLEMENTATION
// ============================================================================

export const useFilterStore = create<FilterState>((set, get) => ({
  
  // ─── Initial State ──────────────────────────────────
  
  filters: { ...DEFAULT_FILTERS },
  isFilterPanelOpen: false,
  activePreset: null,
  hasActiveFilters: false,
  activeFilterCount: 0,
  
  // ─── Decade Actions ──────────────────────────────────
  
  setDecadeRange: (range) => {
    set(state => ({
      filters: { ...state.filters, decadeRange: range },
    }));
    get()._updateFilterStatus();
  },
  
  toggleDecade: (decade) => {
    set(state => {
      const decades = state.filters.selectedDecades.includes(decade)
        ? state.filters.selectedDecades.filter(d => d !== decade)
        : [...state.filters.selectedDecades, decade];
      return { filters: { ...state.filters, selectedDecades: decades } };
    });
    get()._updateFilterStatus();
  },
  
  setSelectedDecades: (decades) => {
    set(state => ({
      filters: { ...state.filters, selectedDecades: decades },
    }));
    get()._updateFilterStatus();
  },
  
  // ─── Region Actions ──────────────────────────────────
  
  setRegions: (regions) => {
    set(state => ({
      filters: { ...state.filters, selectedRegions: regions },
    }));
    get()._updateFilterStatus();
  },
  
  toggleRegion: (region) => {
    set(state => {
      const regions = state.filters.selectedRegions.includes(region)
        ? state.filters.selectedRegions.filter(r => r !== region)
        : [...state.filters.selectedRegions, region];
      return { filters: { ...state.filters, selectedRegions: regions } };
    });
    get()._updateFilterStatus();
  },
  
  // ─── Category Actions ────────────────────────────────
  
  setCategories: (categories) => {
    set(state => ({
      filters: { ...state.filters, selectedCategories: categories },
    }));
    get()._updateFilterStatus();
  },
  
  toggleCategory: (category) => {
    set(state => {
      const categories = state.filters.selectedCategories.includes(category)
        ? state.filters.selectedCategories.filter(c => c !== category)
        : [...state.filters.selectedCategories, category];
      return { filters: { ...state.filters, selectedCategories: categories } };
    });
    get()._updateFilterStatus();
  },
  
  // ─── Reform Actions ──────────────────────────────────
  
  setReformCategories: (categories) => {
    set(state => ({
      filters: { ...state.filters, selectedReformCategories: categories },
    }));
    get()._updateFilterStatus();
  },
  
  // ─── Fatality Actions ────────────────────────────────
  
  setFatalityRange: (range) => {
    set(state => ({
      filters: { ...state.filters, fatalityRange: range },
    }));
    get()._updateFilterStatus();
  },
  
  // ─── Operator Actions ────────────────────────────────
  
  setOperators: (operators) => {
    set(state => ({
      filters: { ...state.filters, selectedOperators: operators },
    }));
    get()._updateFilterStatus();
  },
  
  // ─── Sort Actions ────────────────────────────────────
  
  setSortBy: (sortBy) => {
    set(state => ({
      filters: { ...state.filters, sortBy },
    }));
  },
  
  setSortOrder: (order) => {
    set(state => ({
      filters: { ...state.filters, sortOrder: order },
    }));
  },
  
  // ─── Panel Actions ───────────────────────────────────
  
  toggleFilterPanel: () => {
    set(state => ({ isFilterPanelOpen: !state.isFilterPanelOpen }));
  },
  
  applyPreset: (presetKey) => {
    const preset = FILTER_PRESETS[presetKey as keyof typeof FILTER_PRESETS];
    if (preset) {
      set({
        filters: { ...DEFAULT_FILTERS, ...preset.filters },
        activePreset: presetKey,
      });
      get()._updateFilterStatus();
    }
  },
  
  resetFilters: () => {
    set({
      filters: { ...DEFAULT_FILTERS },
      activePreset: null,
      hasActiveFilters: false,
      activeFilterCount: 0,
    });
  },
  
  // ─── Query Helper ────────────────────────────────────
  
  getActiveFilters: () => {
    const { filters } = get();
    const active: Partial<DashboardFilters> = {};
    
    if (filters.selectedDecades.length > 0) {
      active.selectedDecades = filters.selectedDecades;
    }
    if (filters.selectedCategories.length > 0) {
      active.selectedCategories = filters.selectedCategories;
    }
    if (filters.selectedRegions.length > 0) {
      active.selectedRegions = filters.selectedRegions;
    }
    if (filters.selectedOperators.length > 0) {
      active.selectedOperators = filters.selectedOperators;
    }
    if (filters.fatalityRange[0] > 0 || filters.fatalityRange[1] < 600) {
      active.fatalityRange = filters.fatalityRange;
    }
    
    return active;
  },
  
  // ─── Internal Helpers ────────────────────────────────
  
  _updateFilterStatus: () => {
    const { filters } = get();
    const activeCount = 
      filters.selectedDecades.length +
      filters.selectedCategories.length +
      filters.selectedRegions.length +
      filters.selectedOperators.length +
      (filters.fatalityRange[0] > 0 || filters.fatalityRange[1] < 600 ? 1 : 0);
    
    set({
      hasActiveFilters: activeCount > 0,
      activeFilterCount: activeCount,
    });
  },
}));