/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - useRealtimeData Hook
 * =============================================================================
 * 
 * FILE PATH:    src/lib/hooks/useRealtimeData.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * React hook for subscribing to Supabase real-time updates. Enables live
 * dashboard updates when accident data changes, reform updates, or new
 * analysis results are available.
 * 
 * DEPENDENCIES:
 * - src/lib/database/supabase-client.ts
 * 
 * =============================================================================
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { RealtimeChannel } from '@supabase/supabase-js';
import { subscribeToAccidents, subscribeToReforms } from '../database/supabase-client';
import { ProcessedAccident } from '../data-processing/types';

// ============================================================================
// TYPES
// ============================================================================

interface RealtimeState {
  isConnected: boolean;
  lastUpdate: Date | null;
  updateCount: number;
  latestEvent: 'INSERT' | 'UPDATE' | 'DELETE' | null;
}

interface UseRealtimeDataReturn extends RealtimeState {
  subscribe: () => void;
  unsubscribe: () => void;
  onAccidentChange: (callback: (accident: ProcessedAccident) => void) => void;
  onReformChange: (callback: (reform: Record<string, unknown>) => void) => void;
}

// ============================================================================
// HOOK IMPLEMENTATION
// ============================================================================

export function useRealtimeData(): UseRealtimeDataReturn {
  const [state, setState] = useState<RealtimeState>({
    isConnected: false,
    lastUpdate: null,
    updateCount: 0,
    latestEvent: null,
  });

  const accidentChannel = useRef<RealtimeChannel | null>(null);
  const reformChannel = useRef<RealtimeChannel | null>(null);
  const accidentCallback = useRef<((accident: ProcessedAccident) => void) | null>(null);
  const reformCallback = useRef<((reform: Record<string, unknown>) => void) | null>(null);

  // ─── Subscription management ──────────────────────
  
  const subscribe = useCallback(() => {
    // Subscribe to accident changes
    accidentChannel.current = subscribeToAccidents((payload) => {
      setState(prev => ({
        ...prev,
        isConnected: true,
        lastUpdate: new Date(),
        updateCount: prev.updateCount + 1,
        latestEvent: payload.eventType,
      }));

      if (accidentCallback.current && payload.eventType !== 'DELETE') {
        // Fetch full accident data when notified
        fetch(`/api/accidents/${payload.new.id}`)
          .then(res => res.json())
          .then(data => {
            if (data.data && accidentCallback.current) {
              accidentCallback.current(data.data);
            }
          })
          .catch(console.error);
      }
    });

    // Subscribe to reform changes
    reformChannel.current = subscribeToReforms((payload) => {
      setState(prev => ({
        ...prev,
        isConnected: true,
        lastUpdate: new Date(),
        updateCount: prev.updateCount + 1,
        latestEvent: payload.eventType,
      }));

      if (reformCallback.current && payload.eventType !== 'DELETE') {
        reformCallback.current(payload.new);
      }
    });

    setState(prev => ({ ...prev, isConnected: true }));
  }, []);

  const unsubscribe = useCallback(() => {
    if (accidentChannel.current) {
      accidentChannel.current.unsubscribe();
      accidentChannel.current = null;
    }
    if (reformChannel.current) {
      reformChannel.current.unsubscribe();
      reformChannel.current = null;
    }
    setState(prev => ({ ...prev, isConnected: false }));
  }, []);

  // ─── Callback registration ─────────────────────────
  
  const onAccidentChange = useCallback((callback: (accident: ProcessedAccident) => void) => {
    accidentCallback.current = callback;
  }, []);

  const onReformChange = useCallback((callback: (reform: Record<string, unknown>) => void) => {
    reformCallback.current = callback;
  }, []);

  // ─── Auto-subscribe on mount ───────────────────────
  
  useEffect(() => {
    subscribe();
    return () => {
      unsubscribe();
    };
  }, [subscribe, unsubscribe]);

  return {
    ...state,
    subscribe,
    unsubscribe,
    onAccidentChange,
    onReformChange,
  };
}