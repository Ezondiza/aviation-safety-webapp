/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Dashboard Store
 * =============================================================================
 * 
 * FILE PATH:    src/store/useDashboardStore.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Central Zustand store for dashboard state management. Manages the
 * currently selected decade, active visualizations, UI state, and
 * coordinates data flow between components.
 * 
 * DEPENDENCIES:
 * - zustand
 * - src/lib/data-processing/types.ts
 * 
 * =============================================================================
 */

'use client';

import { create } from 'zustand';
import { ProcessedAccident, DecadeSummary } from '../lib/data-processing/types';

// ============================================================================
// STORE STATE TYPE
// ============================================================================

interface DashboardState {
  // ─── Selected Data ────────────────────────────────
  selectedDecade: number | null;
  selectedAccident: ProcessedAccident | null;
  hoveredAccident: ProcessedAccident | null;
  
  // ─── Visualization State ──────────────────────────
  activeView: 'timeline' | 'globe' | 'charts' | 'stories';
  isGlobeRotating: boolean;
  isTimelinePlaying: boolean;
  timelineSpeed: number; // 1-5
  
  // ─── UI State ─────────────────────────────────────
  isSidebarOpen: boolean;
  isModalOpen: boolean;
  modalContent: 'accident' | 'reform' | 'story' | 'simulation' | null;
  isAIPanelOpen: boolean;
  theme: 'light' | 'dark';
  
  // ─── Data Cache ───────────────────────────────────
  accidents: ProcessedAccident[];
  decadeSummaries: DecadeSummary[];
  isLoading: boolean;
  
  // ─── Actions ──────────────────────────────────────
  setSelectedDecade: (decade: number | null) => void;
  setSelectedAccident: (accident: ProcessedAccident | null) => void;
  setHoveredAccident: (accident: ProcessedAccident | null) => void;
  setActiveView: (view: DashboardState['activeView']) => void;
  toggleGlobeRotation: () => void;
  toggleTimeline: () => void;
  setTimelineSpeed: (speed: number) => void;
  toggleSidebar: () => void;
  openModal: (content: DashboardState['modalContent'], accident?: ProcessedAccident) => void;
  closeModal: () => void;
  toggleAIPanel: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setAccidents: (accidents: ProcessedAccident[]) => void;
  setDecadeSummaries: (summaries: DecadeSummary[]) => void;
  setLoading: (loading: boolean) => void;
  
  // ─── Computed Helpers ─────────────────────────────
  getFilteredAccidents: () => ProcessedAccident[];
  getCurrentDecadeSummary: () => DecadeSummary | undefined;
}

// ============================================================================
// STORE IMPLEMENTATION
// ============================================================================

export const useDashboardStore = create<DashboardState>((set, get) => ({
  
  // ─── Initial State ──────────────────────────────────
  
  selectedDecade: null,
  selectedAccident: null,
  hoveredAccident: null,
  
  activeView: 'timeline',
  isGlobeRotating: true,
  isTimelinePlaying: false,
  timelineSpeed: 2,
  
  isSidebarOpen: true,
  isModalOpen: false,
  modalContent: null,
  isAIPanelOpen: false,
  theme: 'dark',
  
  accidents: [],
  decadeSummaries: [],
  isLoading: false,
  
  // ─── Selection Actions ──────────────────────────────
  
  setSelectedDecade: (decade) => {
    set({ selectedDecade: decade, selectedAccident: null });
  },
  
  setSelectedAccident: (accident) => {
    set({ selectedAccident: accident });
    if (accident) {
      set({ selectedDecade: accident.decade });
    }
  },
  
  setHoveredAccident: (accident) => {
    set({ hoveredAccident: accident });
  },
  
  // ─── View Actions ───────────────────────────────────
  
  setActiveView: (view) => {
    set({ activeView: view });
  },
  
  toggleGlobeRotation: () => {
    set(state => ({ isGlobeRotating: !state.isGlobeRotating }));
  },
  
  toggleTimeline: () => {
    set(state => ({ isTimelinePlaying: !state.isTimelinePlaying }));
  },
  
  setTimelineSpeed: (speed) => {
    set({ timelineSpeed: Math.max(1, Math.min(5, speed)) });
  },
  
  // ─── UI Actions ─────────────────────────────────────
  
  toggleSidebar: () => {
    set(state => ({ isSidebarOpen: !state.isSidebarOpen }));
  },
  
  openModal: (content, accident) => {
    set({
      isModalOpen: true,
      modalContent: content,
      selectedAccident: accident || get().selectedAccident,
    });
  },
  
  closeModal: () => {
    set({ isModalOpen: false, modalContent: null });
  },
  
  toggleAIPanel: () => {
    set(state => ({ isAIPanelOpen: !state.isAIPanelOpen }));
  },
  
  setTheme: (theme) => {
    set({ theme });
    if (typeof document !== 'undefined') {
      document.documentElement.className = theme;
    }
  },
  
  // ─── Data Actions ───────────────────────────────────
  
  setAccidents: (accidents) => {
    set({ accidents, isLoading: false });
  },
  
  setDecadeSummaries: (summaries) => {
    set({ decadeSummaries: summaries });
  },
  
  setLoading: (loading) => {
    set({ isLoading: loading });
  },
  
  // ─── Computed Helpers ───────────────────────────────
  
  getFilteredAccidents: () => {
    const { accidents, selectedDecade } = get();
    if (!selectedDecade) return accidents;
    return accidents.filter(a => a.decade === selectedDecade);
  },
  
  getCurrentDecadeSummary: () => {
    const { decadeSummaries, selectedDecade } = get();
    if (!selectedDecade) {
      // Return combined summary
      return undefined;
    }
    return decadeSummaries.find(s => s.decade === selectedDecade);
  },
}));