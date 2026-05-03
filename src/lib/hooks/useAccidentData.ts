/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - useAccidentData Hook
 * =============================================================================
 * 
 * FILE PATH:    src/lib/hooks/useAccidentData.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Primary React hook for fetching and managing accident data from Supabase.
 * Handles loading states, error handling, caching, pagination, and real-time
 * updates. Used by all dashboard visualization components.
 * 
 * DEPENDENCIES:
 * - src/lib/database/queries/accident-queries.ts
 * - src/lib/data-processing/types.ts
 * 
 * =============================================================================
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { ProcessedAccident, DashboardFilters } from '../data-processing/types';
import { 
  getAccidents, 
  getAccidentsByDecade, 
  getAccidentById,
  getDistinctValues,
  getDeadliestAccidents 
} from '../database/queries/accident-queries';
import { PaginatedResult } from '../database/types';

// ============================================================================
// HOOK STATE TYPES
// ============================================================================

interface UseAccidentDataState {
  accidents: ProcessedAccident[];
  totalCount: number;
  isLoading: boolean;
  isError: boolean;
  error: string | null;
  page: number;
  pageSize: number;
  totalPages: number;
  hasMore: boolean;
}

interface UseAccidentDataReturn extends UseAccidentDataState {
  // Data fetching
  fetchAccidents: (params?: Partial<DashboardFilters>) => Promise<void>;
  fetchNextPage: () => Promise<void>;
  fetchPrevPage: () => Promise<void>;
  fetchById: (id: string) => Promise<ProcessedAccident | null>;
  
  // Filter options
  categories: string[];
  regions: string[];
  operators: string[];
  phases: string[];
  
  // Aggregations
  decadeStats: { decade: number; count: number; total_fatalities: number }[];
  deadliestAccidents: ProcessedAccident[];
  
  // Controls
  refresh: () => void;
  setPageSize: (size: number) => void;
}

// ============================================================================
// HOOK IMPLEMENTATION
// ============================================================================

export function useAccidentData(
  initialFilters?: Partial<DashboardFilters>
): UseAccidentDataReturn {
  
  // ─── State ─────────────────────────────────────────
  const [state, setState] = useState<UseAccidentDataState>({
    accidents: [],
    totalCount: 0,
    isLoading: true,
    isError: false,
    error: null,
    page: 1,
    pageSize: 50,
    totalPages: 0,
    hasMore: false,
  });

  // Filter options (populated on mount)
  const [categories, setCategories] = useState<string[]>([]);
  const [regions, setRegions] = useState<string[]>([]);
  const [operators, setOperators] = useState<string[]>([]);
  const [phases, setPhases] = useState<string[]>([]);

  // Aggregations
  const [decadeStats, setDecadeStats] = useState<UseAccidentDataReturn['decadeStats']>([]);
  const [deadliestAccidents, setDeadliestAccidents] = useState<ProcessedAccident[]>([]);

  // Refs for cleanup
  const currentFilters = useRef<Partial<DashboardFilters>>(initialFilters || {});
  const abortController = useRef<AbortController | null>(null);

  // ─── Data Fetching ─────────────────────────────────
  
  const fetchAccidents = useCallback(async (filters?: Partial<DashboardFilters>) => {
    // Cancel previous request
    if (abortController.current) {
      abortController.current.abort();
    }
    abortController.current = new AbortController();

    setState(prev => ({ ...prev, isLoading: true, isError: false, error: null }));

    if (filters) {
      currentFilters.current = { ...currentFilters.current, ...filters };
    }

    try {
      const result = await getAccidents({
        decade: currentFilters.current.selectedDecades?.[0],
        categories: currentFilters.current.selectedCategories,
        regions: currentFilters.current.selectedRegions,
        operators: currentFilters.current.selectedOperators,
        minFatalities: currentFilters.current.fatalityRange?.[0],
        maxFatalities: currentFilters.current.fatalityRange?.[1],
        sortBy: currentFilters.current.sortBy || 'date',
        sortOrder: currentFilters.current.sortOrder || 'desc',
        page: state.page,
        pageSize: state.pageSize,
      });

      setState(prev => ({
        ...prev,
        accidents: result.data,
        totalCount: result.count,
        totalPages: result.totalPages,
        hasMore: result.hasMore,
        isLoading: false,
      }));
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        isError: true,
        error: error instanceof Error ? error.message : 'Failed to fetch accidents',
      }));
    }
  }, [state.page, state.pageSize]);

  // Pagination
  const fetchNextPage = useCallback(async () => {
    if (state.hasMore) {
      setState(prev => ({ ...prev, page: prev.page + 1 }));
    }
  }, [state.hasMore]);

  const fetchPrevPage = useCallback(async () => {
    if (state.page > 1) {
      setState(prev => ({ ...prev, page: prev.page - 1 }));
    }
  }, [state.page]);

  // Fetch single accident
  const fetchById = useCallback(async (id: string): Promise<ProcessedAccident | null> => {
    try {
      const accident = await getAccidentById(id);
      return accident;
    } catch (error) {
      console.error('Error fetching accident by ID:', error);
      return null;
    }
  }, []);

  // Refresh current page
  const refresh = useCallback(() => {
    fetchAccidents();
  }, [fetchAccidents]);

  // Change page size
  const setPageSize = useCallback((size: number) => {
    setState(prev => ({ ...prev, pageSize: size, page: 1 }));
  }, []);

  // ─── Load filter options on mount ──────────────────
  
  useEffect(() => {
    async function loadFilterOptions() {
      try {
        const [cats, regs, ops, phs] = await Promise.all([
          getDistinctValues('category'),
          getDistinctValues('region'),
          getDistinctValues('operator'),
          getDistinctValues('phase'),
        ]);

        setCategories(cats);
        setRegions(regs);
        setOperators(ops);
        setPhases(phs);
      } catch (error) {
        console.error('Error loading filter options:', error);
      }
    }

    loadFilterOptions();
  }, []);

  // ─── Load aggregations on mount ────────────────────
  
  useEffect(() => {
    async function loadAggregations() {
      try {
        const [decadeData, deadliestData] = await Promise.all([
          getAccidentsByDecade(),
          getDeadliestAccidents(10),
        ]);

        setDecadeStats(decadeData);
        setDeadliestAccidents(deadliestData);
      } catch (error) {
        console.error('Error loading aggregations:', error);
      }
    }

    loadAggregations();
  }, []);

  // ─── Fetch data on page/filter change ──────────────
  
  useEffect(() => {
    fetchAccidents();
  }, [state.page, state.pageSize, fetchAccidents]);

  // ─── Cleanup on unmount ────────────────────────────
  
  useEffect(() => {
    return () => {
      if (abortController.current) {
        abortController.current.abort();
      }
    };
  }, []);

  return {
    ...state,
    fetchAccidents,
    fetchNextPage,
    fetchPrevPage,
    fetchById,
    categories,
    regions,
    operators,
    phases,
    decadeStats,
    deadliestAccidents,
    refresh,
    setPageSize,
  };
}