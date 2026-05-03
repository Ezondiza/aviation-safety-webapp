/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Application Constants
 * =============================================================================
 * 
 * FILE PATH:    src/lib/utils/constants.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Centralized application constants and configuration values.
 * Single source of truth for decade ranges, chart colors, API limits,
 * and all hardcoded values used across the application.
 * 
 * =============================================================================
 */

// ============================================================================
// APPLICATION METADATA
// ============================================================================

export const APP_NAME = 'Aviation Safety WebApp';
export const APP_VERSION = 'A2.1';
export const APP_DESCRIPTION = 'Interactive educational dashboard showing 50 years of aviation safety evolution';

// ============================================================================
// TIME CONSTANTS
// ============================================================================

export const DATA_START_YEAR = 1975;
export const DATA_END_YEAR = 2025;
export const TOTAL_YEARS = DATA_END_YEAR - DATA_START_YEAR + 1; // 51

export const DECADES = [1970, 1980, 1990, 2000, 2010, 2020] as const;
export type Decade = (typeof DECADES)[number];

export const DECADE_LABELS: Record<number, string> = {
  1970: '1970s - The Crisis Era',
  1980: '1980s - The Learning Curve',
  1990: '1990s - Systematizing Safety',
  2000: '2000s - Modern Safety',
  2010: '2010s - Data-Driven',
  2020: '2020s - Future of Safety',
};

// ============================================================================
// REGIONS
// ============================================================================

export const REGIONS = [
  'North America',
  'South America',
  'Europe',
  'Asia',
  'Africa',
  'Middle East',
  'Oceania',
  'Atlantic Ocean',
  'Pacific Ocean',
  'Indian Ocean',
] as const;

// ============================================================================
// ACCIDENT CATEGORIES
// ============================================================================

export const ACCIDENT_CATEGORIES = [
  'CFIT',
  'midair',
  'mechanical',
  'weather',
  'human_error',
  'fire',
  'terrorism',
  'shootdown',
  'unknown',
] as const;

export const ACCIDENT_CATEGORY_LABELS: Record<string, string> = {
  'CFIT': 'Controlled Flight Into Terrain',
  'midair': 'Mid-Air Collision',
  'mechanical': 'Mechanical Failure',
  'weather': 'Weather-Related',
  'human_error': 'Human Error',
  'fire': 'In-Flight Fire',
  'terrorism': 'Terrorism/Hijacking',
  'shootdown': 'Military Shootdown',
  'unknown': 'Undetermined',
};

export const FLIGHT_PHASES = [
  'takeoff',
  'climb',
  'cruise',
  'descent',
  'approach',
  'landing',
  'ground',
] as const;

// ============================================================================
// REFORM CATEGORIES
// ============================================================================

export const REFORM_CATEGORIES = [
  'technology',
  'procedure',
  'training',
  'regulation',
] as const;

export const REFORM_CATEGORY_LABELS: Record<string, string> = {
  'technology': 'Technology',
  'procedure': 'Procedure',
  'training': 'Training',
  'regulation': 'Regulation',
};

// ============================================================================
// COLOR PALETTES
// ============================================================================

/** Category color palette for charts */
export const CATEGORY_COLORS: Record<string, string> = {
  'CFIT': '#ef4444',
  'midair': '#f97316',
  'mechanical': '#eab308',
  'weather': '#06b6d4',
  'human_error': '#8b5cf6',
  'fire': '#ec4899',
  'terrorism': '#1f2937',
  'shootdown': '#dc2626',
  'unknown': '#6b7280',
};

/** Decade color gradient (red → green showing improvement) */
export const DECADE_COLORS: Record<number, string> = {
  1970: '#ef4444', // Red - deadliest
  1980: '#f97316', // Orange
  1990: '#eab308', // Yellow
  2000: '#22c55e', // Green
  2010: '#06b6d4', // Cyan
  2020: '#3b82f6', // Blue - safest
};

/** Reform category colors */
export const REFORM_COLORS: Record<string, string> = {
  'technology': '#3b82f6',
  'procedure': '#22c55e',
  'training': '#8b5cf6',
  'regulation': '#f97316',
};

/** Theme colors */
export const THEME = {
  light: {
    background: '#ffffff',
    surface: '#f9fafb',
    text: '#111827',
    textSecondary: '#6b7280',
    border: '#e5e7eb',
  },
  dark: {
    background: '#0f172a',
    surface: '#1e293b',
    text: '#f1f5f9',
    textSecondary: '#94a3b8',
    border: '#334155',
  },
} as const;

// ============================================================================
// API LIMITS
// ============================================================================

export const API = {
  DEFAULT_PAGE_SIZE: 50,
  MAX_PAGE_SIZE: 200,
  MAX_SEARCH_RESULTS: 50,
  REQUEST_TIMEOUT_MS: 10000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY_MS: 1000,
} as const;

// ============================================================================
// CACHE TTLs (milliseconds)
// ============================================================================

export const CACHE_TTL = {
  ACCIDENT_LIST: 5 * 60 * 1000,       // 5 minutes
  ACCIDENT_DETAIL: 30 * 60 * 1000,    // 30 minutes
  DECADE_SUMMARY: 60 * 60 * 1000,     // 1 hour
  REFORMS: 60 * 60 * 1000,            // 1 hour
  AI_NARRATIVE: 24 * 60 * 60 * 1000,  // 24 hours
  AI_COMMENTARY: 30 * 60 * 1000,      // 30 minutes
  STATIC_ASSETS: 7 * 24 * 60 * 60 * 1000, // 7 days
} as const;

// ============================================================================
// CHART DIMENSIONS
// ============================================================================

export const CHART = {
  TIMELINE_HEIGHT: 400,
  GLOBE_RADIUS: 200,
  CARD_WIDTH: 320,
  CARD_HEIGHT: 200,
  SCATTER_SIZE: 8,
  MAX_BUBBLE_RADIUS: 50,
} as const;

// ============================================================================
// ANIMATION
// ============================================================================

export const ANIMATION = {
  DEFAULT_DURATION: 0.5,
  STAGGER_DELAY: 0.1,
  COUNTER_DURATION: 2000,
  TRANSITION_EASE: [0.25, 0.1, 0.25, 1] as number[],
  TIMELINE_SPEED_MIN: 1,
  TIMELINE_SPEED_MAX: 5,
  TIMELINE_SPEED_DEFAULT: 2,
} as const;

// ============================================================================
// SIMULATION
// ============================================================================

export const SIMULATION = {
  INVESTIGATOR: {
    MAX_TIME_MINUTES: 120,
    EVIDENCE_POINTS: 10,
    HYPOTHESIS_POINTS: 25,
    REPORT_BONUS_MAX: 50,
    HINT_PENALTY: 5,
  },
  REFORM_ARCHITECT: {
    DEFAULT_BUDGET: 500_000_000, // $500M
    MAX_REFORMS: 5,
    COST_PER_LIFE_SAVED_TARGET: 100_000,
  },
} as const;

// ============================================================================
// ROUTES
// ============================================================================

export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  TIMELINE: '/timeline',
  STORIES: '/stories',
  STORY: (id: string) => `/stories/${id}`,
  ANALYSIS: '/analysis',
  SIMULATION: '/simulation',
  INVESTIGATOR: '/simulation/investigator',
  REFORM_ARCHITECT: '/simulation/reform-architect',
} as const;

// ============================================================================
// KNOWN AIRCRAFT & OPERATORS (for validation)
// ============================================================================

export const KNOWN_AIRCRAFT_TYPES = [
  'Boeing 707', 'Boeing 727', 'Boeing 737', 'Boeing 747',
  'Boeing 757', 'Boeing 767', 'Boeing 777', 'Boeing 787',
  'Airbus A300', 'Airbus A310', 'Airbus A320', 'Airbus A330',
  'Airbus A340', 'Airbus A350', 'Airbus A380',
  'McDonnell Douglas DC-9', 'McDonnell Douglas DC-10',
  'McDonnell Douglas MD-11', 'McDonnell Douglas MD-80',
  'Lockheed L-1011', 'BAe 146', 'Concorde',
  'Fokker F28', 'Fokker 100', 'ATR 42', 'ATR 72',
  'Ilyushin Il-76', 'Tupolev Tu-154',
] as const;

export const MAJOR_OPERATORS = [
  'American Airlines', 'United Airlines', 'Delta Air Lines',
  'Southwest Airlines', 'British Airways', 'Air France',
  'Lufthansa', 'KLM', 'Japan Airlines', 'Qantas',
  'Singapore Airlines', 'Emirates', 'Cathay Pacific',
  'Korean Air', 'China Airlines', 'Air India',
  'Pan Am', 'TWA', 'Swissair', 'Sabena',
] as const;

// ============================================================================
// SAFETY MILESTONES (for timeline markers)
// ============================================================================

export const SAFETY_MILESTONES = [
  { year: 1977, event: 'Tenerife disaster - CRM created' },
  { year: 1978, event: 'PSA 182 - TCAS development begins' },
  { year: 1980, event: 'Standardized ICAO phraseology mandated' },
  { year: 1985, event: 'JAL 123 - Aging Aircraft Program' },
  { year: 1989, event: 'United 232 - CRM proves its value' },
  { year: 1993, event: 'TCAS mandated for all US aircraft' },
  { year: 1996, event: 'EGPWS introduced' },
  { year: 1998, event: 'Swissair 111 - Fire safety revolution' },
  { year: 2001, event: '9/11 - Cockpit security transformation' },
  { year: 2003, event: 'Reinforced cockpit doors mandated' },
  { year: 2008, event: 'Fuel tank inerting mandated' },
  { year: 2013, event: 'Upset Prevention & Recovery Training' },
  { year: 2015, event: 'Germanwings - Two-person cockpit rule' },
  { year: 2018, event: 'MH370 - Global tracking mandate' },
  { year: 2020, event: '737 MAX - MCAS redesign' },
] as const;

// ============================================================================
// ENVIRONMENT
// ============================================================================

export const IS_DEVELOPMENT = process.env.NODE_ENV === 'development';
export const IS_PRODUCTION = process.env.NODE_ENV === 'production';
export const IS_CLIENT = typeof window !== 'undefined';
export const IS_SERVER = typeof window === 'undefined';