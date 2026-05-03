/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - useAICommentary Hook
 * =============================================================================
 * 
 * FILE PATH:    src/lib/hooks/useAICommentary.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * React hook for fetching Gemini-generated safety commentary in response
 * to user interactions. Handles streaming responses, caching, and context
 * building from currently displayed data.
 * 
 * DEPENDENCIES:
 * - src/lib/ai/gemini-client.ts
 * 
 * =============================================================================
 */

'use client';

import { useState, useCallback, useRef } from 'react';
import { ProcessedAccident, DecadeSummary } from '../data-processing/types';

// ============================================================================
// TYPES
// ============================================================================

interface AICommentaryState {
  commentary: string;
  isLoading: boolean;
  isStreaming: boolean;
  error: string | null;
  history: CommentaryEntry[];
}

interface CommentaryEntry {
  id: string;
  context: string;
  content: string;
  timestamp: Date;
}

interface UseAICommentaryReturn extends AICommentaryState {
  generateCommentary: (context: CommentaryContext) => Promise<void>;
  generateDecadeNarrative: (decade: DecadeSummary) => Promise<void>;
  generateAccidentAnalysis: (accident: ProcessedAccident) => Promise<void>;
  generateReformImpact: (reformName: string, stats: unknown) => Promise<void>;
  clearHistory: () => void;
  stopGeneration: () => void;
}

interface CommentaryContext {
  type: 'decade' | 'accident' | 'reform' | 'comparison' | 'general';
  data: unknown;
  userQuery?: string;
}

// ============================================================================
// HOOK IMPLEMENTATION
// ============================================================================

export function useAICommentary(): UseAICommentaryReturn {
  const [state, setState] = useState<AICommentaryState>({
    commentary: '',
    isLoading: false,
    isStreaming: false,
    error: null,
    history: [],
  });

  const abortController = useRef<AbortController | null>(null);

  // ─── Generate commentary based on context ──────────
  
  const generateCommentary = useCallback(async (context: CommentaryContext) => {
    // Cancel previous generation
    if (abortController.current) {
      abortController.current.abort();
    }
    abortController.current = new AbortController();

    setState(prev => ({
      ...prev,
      isLoading: true,
      isStreaming: true,
      error: null,
      commentary: '',
    }));

    try {
      const response = await fetch('/api/ai/commentary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(context),
        signal: abortController.current.signal,
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      // Handle streaming response
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullText = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          fullText += chunk;

          setState(prev => ({
            ...prev,
            commentary: fullText,
          }));
        }
      }

      // Add to history
      const entry: CommentaryEntry = {
        id: `commentary-${Date.now()}`,
        context: context.type,
        content: fullText,
        timestamp: new Date(),
      };

      setState(prev => ({
        ...prev,
        isLoading: false,
        isStreaming: false,
        history: [...prev.history, entry],
      }));
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;

      setState(prev => ({
        ...prev,
        isLoading: false,
        isStreaming: false,
        error: error instanceof Error ? error.message : 'Failed to generate commentary',
      }));
    }
  }, []);

  // ─── Convenience methods ───────────────────────────
  
  const generateDecadeNarrative = useCallback(async (decade: DecadeSummary) => {
    await generateCommentary({
      type: 'decade',
      data: decade,
    });
  }, [generateCommentary]);

  const generateAccidentAnalysis = useCallback(async (accident: ProcessedAccident) => {
    await generateCommentary({
      type: 'accident',
      data: accident,
    });
  }, [generateCommentary]);

  const generateReformImpact = useCallback(async (reformName: string, stats: unknown) => {
    await generateCommentary({
      type: 'reform',
      data: { reformName, stats },
    });
  }, [generateCommentary]);

  // ─── Controls ──────────────────────────────────────
  
  const clearHistory = useCallback(() => {
    setState(prev => ({ ...prev, history: [], commentary: '' }));
  }, []);

  const stopGeneration = useCallback(() => {
    if (abortController.current) {
      abortController.current.abort();
    }
    setState(prev => ({ ...prev, isLoading: false, isStreaming: false }));
  }, []);

  return {
    ...state,
    generateCommentary,
    generateDecadeNarrative,
    generateAccidentAnalysis,
    generateReformImpact,
    clearHistory,
    stopGeneration,
  };
}