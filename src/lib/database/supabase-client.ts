/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Supabase Client Configuration
 * =============================================================================
 * 
 * FILE PATH:    src/lib/database/supabase-client.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Initializes and exports the Supabase client with proper configuration
 * for both server-side and client-side usage. Includes connection pooling,
 * error handling, and environment-aware setup.
 * 
 * DEPENDENCIES:
 * - @supabase/supabase-js
 * - .env.local (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY)
 * 
 * =============================================================================
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

// ============================================================================
// ENVIRONMENT VALIDATION
// ============================================================================

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl) {
  throw new Error(
    'Missing NEXT_PUBLIC_SUPABASE_URL environment variable.\n' +
    'Create a .env.local file with your Supabase project URL:\n' +
    'NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co'
  );
}

if (!supabaseAnonKey) {
  throw new Error(
    'Missing NEXT_PUBLIC_SUPABASE_ANON_KEY environment variable.\n' +
    'Create a .env.local file with your Supabase anon key:\n' +
    'NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...'
  );
}

// ============================================================================
// CLIENT CREATION
// ============================================================================

/** Singleton Supabase client instance */
let supabaseInstance: SupabaseClient | null = null;

/**
 * Get or create the Supabase client (singleton pattern)
 * Safe for both client and server components in Next.js 14
 */
export function getSupabaseClient(): SupabaseClient {
  if (supabaseInstance) {
    return supabaseInstance;
  }

  supabaseInstance = createClient(supabaseUrl!, supabaseAnonKey!, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
    global: {
      headers: {
        'x-application-name': 'aviation-safety-webapp',
        'x-application-version': 'A2.1',
      },
    },
    db: {
      schema: 'public',
    },
    realtime: {
      params: {
        eventsPerSecond: 10,
      },
    },
  });

  return supabaseInstance;
}

/**
 * Create a fresh Supabase client (for server-side usage)
 * Avoids singleton issues in server components
 */
export function createServerClient(): SupabaseClient {
  return createClient(supabaseUrl!, supabaseAnonKey!, {
    auth: {
      persistSession: false, // No sessions on server
    },
    global: {
      headers: {
        'x-application-name': 'aviation-safety-webapp-server',
        'x-application-version': 'A2.1',
      },
    },
  });
}

// ============================================================================
// CONVENIENCE EXPORTS
// ============================================================================

/** Default client instance for most use cases */
export const supabase = getSupabaseClient();

/** Server-side client for API routes */
export const supabaseServer = createServerClient();

// ============================================================================
// CONNECTION HEALTH CHECK
// ============================================================================

/**
 * Test the Supabase connection
 * Returns connection status and latency
 */
export async function checkConnection(): Promise<{
  connected: boolean;
  latency: number;
  error?: string;
}> {
  const start = performance.now();
  
  try {
    const { data, error } = await supabase
      .from('accidents')
      .select('count', { count: 'exact', head: true });
    
    const latency = Math.round(performance.now() - start);
    
    if (error) {
      return { connected: false, latency, error: error.message };
    }
    
    return { connected: true, latency };
  } catch (err) {
    const latency = Math.round(performance.now() - start);
    return {
      connected: false,
      latency,
      error: err instanceof Error ? err.message : 'Unknown connection error',
    };
  }
}

// ============================================================================
// REALTIME SUBSCRIPTION HELPERS
// ============================================================================

/**
 * Subscribe to real-time accident updates
 * Used for live dashboard updates
 */
export function subscribeToAccidents(
  callback: (payload: {
    eventType: 'INSERT' | 'UPDATE' | 'DELETE';
    new: Record<string, unknown>;
    old: Record<string, unknown>;
  }) => void
) {
  return supabase
    .channel('accidents-changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'accidents',
      },
      (payload) => {
        callback({
          eventType: payload.eventType as 'INSERT' | 'UPDATE' | 'DELETE',
          new: payload.new as Record<string, unknown>,
          old: payload.old as Record<string, unknown>,
        });
      }
    )
    .subscribe();
}

/**
 * Subscribe to reform updates
 */
export function subscribeToReforms(
  callback: (payload: {
    eventType: 'INSERT' | 'UPDATE' | 'DELETE';
    new: Record<string, unknown>;
    old: Record<string, unknown>;
  }) => void
) {
  return supabase
    .channel('reforms-changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'safety_reforms',
      },
      (payload) => {
        callback({
          eventType: payload.eventType as 'INSERT' | 'UPDATE' | 'DELETE',
          new: payload.new as Record<string, unknown>,
          old: payload.old as Record<string, unknown>,
        });
      }
    )
    .subscribe();
}