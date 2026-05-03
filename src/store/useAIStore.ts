/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - AI Store
 * =============================================================================
 * 
 * FILE PATH:    src/store/useAIStore.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Zustand store for managing AI interaction state. Tracks Gemini
 * commentary generation, response caching, user feedback, and
 * AI feature enablement.
 * 
 * DEPENDENCIES:
 * - zustand
 * 
 * =============================================================================
 */

'use client';

import { create } from 'zustand';

// ============================================================================
// TYPES
// ============================================================================

interface AICommentaryEntry {
  id: string;
  context: string;
  content: string;
  timestamp: number;
  feedback?: 'positive' | 'negative' | null;
}

interface AIState {
  // ─── Commentary ──────────────────────────────────────
  commentaryHistory: AICommentaryEntry[];
  currentCommentary: string;
  isGenerating: boolean;
  
  // ─── Features ────────────────────────────────────────
  isAIEnabled: boolean;
  autoGenerateEnabled: boolean;
  streamResponses: boolean;
  
  // ─── Cache ───────────────────────────────────────────
  cachedAnalyses: Map<string, string>;
  
  // ─── Usage Stats ─────────────────────────────────────
  totalGenerations: number;
  totalTokensUsed: number;
  
  // ─── Actions ─────────────────────────────────────────
  addCommentary: (entry: AICommentaryEntry) => void;
  setCurrentCommentary: (text: string) => void;
  setGenerating: (generating: boolean) => void;
  clearHistory: () => void;
  submitFeedback: (id: string, feedback: 'positive' | 'negative') => void;
  
  toggleAI: () => void;
  toggleAutoGenerate: () => void;
  toggleStreamResponses: () => void;
  
  cacheAnalysis: (key: string, content: string) => void;
  getCachedAnalysis: (key: string) => string | undefined;
  
  incrementGenerations: (tokens: number) => void;
  resetUsageStats: () => void;
}

// ============================================================================
// STORE IMPLEMENTATION
// ============================================================================

export const useAIStore = create<AIState>((set, get) => ({
  
  // ─── Initial State ──────────────────────────────────
  
  commentaryHistory: [],
  currentCommentary: '',
  isGenerating: false,
  
  isAIEnabled: true,
  autoGenerateEnabled: false,
  streamResponses: true,
  
  cachedAnalyses: new Map(),
  
  totalGenerations: 0,
  totalTokensUsed: 0,
  
  // ─── Commentary Actions ──────────────────────────────
  
  addCommentary: (entry) => {
    set(state => ({
      commentaryHistory: [...state.commentaryHistory, entry],
      currentCommentary: entry.content,
    }));
  },
  
  setCurrentCommentary: (text) => {
    set({ currentCommentary: text });
  },
  
  setGenerating: (generating) => {
    set({ isGenerating: generating });
  },
  
  clearHistory: () => {
    set({
      commentaryHistory: [],
      currentCommentary: '',
    });
  },
  
  submitFeedback: (id, feedback) => {
    set(state => ({
      commentaryHistory: state.commentaryHistory.map(entry =>
        entry.id === id ? { ...entry, feedback } : entry
      ),
    }));
  },
  
  // ─── Feature Toggles ─────────────────────────────────
  
  toggleAI: () => {
    set(state => ({ isAIEnabled: !state.isAIEnabled }));
  },
  
  toggleAutoGenerate: () => {
    set(state => ({ autoGenerateEnabled: !state.autoGenerateEnabled }));
  },
  
  toggleStreamResponses: () => {
    set(state => ({ streamResponses: !state.streamResponses }));
  },
  
  // ─── Cache Actions ───────────────────────────────────
  
  cacheAnalysis: (key, content) => {
    set(state => {
      const newCache = new Map(state.cachedAnalyses);
      newCache.set(key, content);
      // Limit cache size
      if (newCache.size > 100) {
        const firstKey = newCache.keys().next().value;
        if (firstKey) newCache.delete(firstKey);
      }
      return { cachedAnalyses: newCache };
    });
  },
  
  getCachedAnalysis: (key) => {
    return get().cachedAnalyses.get(key);
  },
  
  // ─── Usage Stats ─────────────────────────────────────
  
  incrementGenerations: (tokens) => {
    set(state => ({
      totalGenerations: state.totalGenerations + 1,
      totalTokensUsed: state.totalTokensUsed + tokens,
    }));
  },
  
  resetUsageStats: () => {
    set({ totalGenerations: 0, totalTokensUsed: 0 });
  },
}));