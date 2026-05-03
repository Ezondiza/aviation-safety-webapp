/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Core Type Definitions
 * =============================================================================
 * 
 * FILE PATH:    src/lib/data-processing/types.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Centralized TypeScript interfaces and type definitions for the entire
 * aviation safety data pipeline. These types flow from raw CSV intake
 * through processing, database storage, API responses, and visualization
 * components.
 * 
 * DEPENDENCIES:
 * - Used by: ALL files in src/lib/data-processing/
 * - Used by: src/lib/database/types.ts (extends these)
 * - Used by: src/lib/hooks/useAccidentData.ts
 * - Used by: src/components/charts/*.tsx
 * - Used by: src/app/api/*/route.ts
 * 
 * REVISION HISTORY:
 * A2.1 - 2026-05-02: Initial type definitions
 *        - RawAccident for CSV parsing
 *        - ProcessedAccident for enriched data
 *        - SafetyReform for reform tracking
 *        - DashboardFilters for user state
 *        - API response wrappers
 * 
 * TODO:
 * - [ ] Add Zod validation schemas
 * - [ ] Add JSDoc examples for each type
 * - [ ] Consider discriminated unions for accident categories
 * 
 * =============================================================================
 */

// ============================================================================
// GEOGRAPHIC TYPES
// ============================================================================

/** GPS coordinates for accident locations and airport positions */
export interface Coordinates {
  latitude: number;
  longitude: number;
}

/** Detailed location information for an accident */
export interface Location {
  name: string;
  coordinates: Coordinates;
  airport?: string;
  region: Region;
}

/** Geographic regions for filtering and analysis */
export type Region = 
  | 'North America'
  | 'South America'
  | 'Europe'
  | 'Asia'
  | 'Africa'
  | 'Middle East'
  | 'Oceania'
  | 'Atlantic Ocean'
  | 'Pacific Ocean'
  | 'Indian Ocean'
  | 'South Atlantic';

// ============================================================================
// AIRCRAFT TYPES
// ============================================================================

/** Core aircraft information */
export interface Aircraft {
  type: string;
  registration: string;
  operator: string;
  flightNumber: string;
  msn?: string;              // Manufacturer Serial Number
  deliveryYear?: number;
}

/** Accident involving two aircraft (mid-air collisions) */
export interface SecondAircraft extends Aircraft {}

// ============================================================================
// ACCIDENT CORE TYPES
// ============================================================================

/** Phase of flight when accident occurred */
export type FlightPhase = 
  | 'takeoff'
  | 'climb'
  | 'cruise'
  | 'descent'
  | 'approach'
  | 'landing'
  | 'ground';

/** Primary accident category */
export type AccidentCategory = 
  | 'CFIT'                    // Controlled Flight Into Terrain
  | 'midair'                  // Mid-air collision
  | 'mechanical'              // Mechanical/structural failure
  | 'weather'                 // Weather-related
  | 'human_error'             // Pilot/ATC/crew error
  | 'fire'                    // In-flight fire
  | 'terrorism'               // Hijacking/sabotage
  | 'shootdown'               // Military shootdown
  | 'unknown';                // Undetermined cause

/** Subcategory for finer-grained classification */
export type AccidentSubcategory =
  | 'pilot_error'
  | 'automation_confusion'
  | 'pilot_suicide'
  | 'stall_response'
  | 'collision_avoidance_failure'
  | 'altitude_deviation'
  | 'structural_failure'
  | 'engine_failure'
  | 'fuel_tank_explosion'
  | 'design_flaw'
  | 'electrical_fire'
  | 'military_engagement'
  | 'hijacking'
  | 'communication_breakdown';

/** Weather conditions at time of accident */
export interface WeatherConditions {
  conditions: string;
  visibility?: string;
  ceiling?: string;
  windSpeed?: string;
  precipitation?: string;
}

/** Fatality breakdown for an accident */
export interface FatalityInfo {
  total: number;
  crew?: number;
  passengers?: number;
  survivors?: number;
  groundFatalities?: number;
  description?: string;
}

/** Core accident data structure */
export interface AccidentDetails {
  phase: FlightPhase;
  category: AccidentCategory;
  subcategory?: AccidentSubcategory;
  description: string;
  primaryFactors: string[];
  weather?: WeatherConditions;
}

// ============================================================================
// SAFETY REFORM TYPES
// ============================================================================

/** Category of safety reform */
export type ReformCategory = 
  | 'technology'    // New equipment (TCAS, EGPWS, etc.)
  | 'procedure'     // New protocols (CRM, checklists)
  | 'training'      // New training requirements
  | 'regulation';   // New laws/regulations

/** Timeline entry for reform adoption rates */
export interface AdoptionTimelineEntry {
  year: number;
  region: string;
  adoptionRate: number; // 0-100 percentage
}

/** A safety reform triggered by one or more accidents */
export interface SafetyReform {
  reformId: string;
  name: string;
  description: string;
  yearImplemented: number;
  regulatoryBody: string;
  estimatedLivesSaved: number;
  category: ReformCategory;
  adoptionTimeline?: AdoptionTimelineEntry[];
  note?: string;
}

// ============================================================================
// INVESTIGATION TYPES
// ============================================================================

/** NTSB/ICAO investigation findings */
export interface Investigation {
  agency: string;
  reportYear: number;
  keyFindings: string[];
  reportUrl?: string;
}

// ============================================================================
// RAW vs PROCESSED ACCIDENT TYPES
// ============================================================================

/**
 * RAW ACCIDENT - Direct CSV import structure
 * Minimal processing, matches CSV column names closely
 */
export interface RawAccident {
  // CSV columns
  date: string;                    // "1977-03-27"
  location_name: string;           // "Tenerife, Canary Islands, Spain"
  latitude: string;                // "28.4811"
  longitude: string;               // "-16.3184"
  airport: string;                 // "Los Rodeos Airport (TFN)"
  region: string;                  // "Europe"
  aircraft_type: string;           // "Boeing 747-206B"
  registration: string;            // "PH-BUF"
  operator: string;                // "KLM Royal Dutch Airlines"
  flight_number: string;           // "KLM 4805"
  msn: string;                     // "20400"
  delivery_year: string;           // "1973"
  second_aircraft_type: string;    // Empty string if none
  second_registration: string;
  second_operator: string;
  second_flight_number: string;
  total_fatalities: string;        // "583"
  crew_fatalities: string;         // "20"
  passenger_fatalities: string;    // "563"
  survivors: string;               // "61"
  ground_fatalities: string;       // "0"
  phase: string;                   // "takeoff"
  category: string;                // "human_error"
  subcategory: string;             // "pilot_error"
  description: string;
  primary_factors: string;         // Semicolon-separated: "factor1;factor2;..."
  weather_conditions: string;      // "Heavy fog"
  visibility: string;              // "Less than 100 meters"
  ceiling: string;                 // "500 feet"
  investigation_agency: string;    // "Spanish Civil Aviation Accident Commission"
  investigation_year: string;      // "1978"
  key_findings: string;            // Semicolon-separated
  report_url: string;
  historical_significance: string; // "10"
  type: string;                    // "mid_air_collision"
}

/**
 * PROCESSED ACCIDENT - Fully cleaned, typed, and enriched
 * This is the primary data structure used throughout the application
 */
export interface ProcessedAccident {
  // Unique identifier
  id: string;                      // "acc-1977-001"
  
  // Temporal
  date: string;                    // ISO format: "1977-03-27"
  decade: number;                  // Computed: 1970
  
  // Location
  location: Location;
  
  // Primary aircraft
  aircraft: Aircraft;
  
  // Secondary aircraft (mid-air collisions, etc.)
  secondAircraft?: SecondAircraft;
  
  // Multiple aircraft (for 9/11 type events)
  aircraftList?: Aircraft[];
  
  // Casualties
  fatalities: FatalityInfo;
  
  // Accident details
  accident: AccidentDetails;
  
  // Investigation
  investigation: Investigation;
  
  // Safety reforms triggered by this accident
  safetyReforms: SafetyReform[];
  
  // Metadata
  historicalSignificance: number;  // 1-10 scale
  type: string;                    // Original type classification
  
  // Computed fields
  fatalAccidentRate?: number;      // Per million flights for that year
}

// ============================================================================
// PASSENGER STATISTICS (for growth vs safety correlation)
// ============================================================================

/** Annual passenger and flight statistics */
export interface PassengerStats {
  year: number;
  totalPassengers: number;         // In billions (e.g., 250000000 for 250M)
  totalFlights: number;
  fatalities: number;
  fatalAccidents: number;
  
  // Computed safety metrics
  fatalitiesPerMillionFlights: number;
  fatalAccidentsPerMillionFlights: number;
  
  // Change from previous year (for trend analysis)
  passengerGrowthPct?: number;
  safetyImprovementPct?: number;
}

// ============================================================================
// DECADE SUMMARY (for aggregated views)
// ============================================================================

/** Aggregated statistics for a decade */
export interface DecadeSummary {
  decade: number;                  // 1970, 1980, etc.
  totalAccidents: number;
  totalFatalities: number;
  averageFatalitiesPerAccident: number;
  totalPassengers: number;
  
  // Safety improvements
  fatalitiesPerMillionFlights: number;
  improvementFromPreviousDecade: number; // Percentage
  
  // Key reforms in this decade
  majorReforms: string[];
  
  // Worst accidents
  deadliestAccident: {
    id: string;
    name: string;
    fatalities: number;
  };
  
  // Narrative
  aiGeneratedNarrative?: string;   // Gemini-generated summary
}

// ============================================================================
// DASHBOARD FILTERS (user state)
// ============================================================================

/** User-controlled filter state for dashboard */
export interface DashboardFilters {
  // Time range
  decadeRange: [number, number];   // [1970, 2020]
  selectedDecades: number[];
  
  // Location
  selectedRegions: Region[];
  
  // Accident type
  selectedCategories: AccidentCategory[];
  
  // Aircraft
  selectedOperators: string[];
  
  // Fatality range
  fatalityRange: [number, number]; // [0, 600]
  
  // Reform type
  selectedReformCategories: ReformCategory[];
  
  // Sort
  sortBy: 'date' | 'fatalities' | 'significance';
  sortOrder: 'asc' | 'desc';
}

// ============================================================================
// API RESPONSE TYPES
// ============================================================================

/** Standard API response wrapper */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  metadata?: {
    total: number;
    page: number;
    pageSize: number;
    queryTime: string;           // "2026-05-02T17:43:00Z"
  };
}

/** Accident list API response */
export type AccidentListResponse = ApiResponse<ProcessedAccident[]>;

/** Single accident API response */
export type AccidentDetailResponse = ApiResponse<ProcessedAccident>;

/** Decade summary API response */
export type DecadeSummaryResponse = ApiResponse<DecadeSummary[]>;

/** Safety reform list API response */
export interface SafetyReformResponse {
  success: boolean;
  data: SafetyReform[];
  linkedAccidents: string[];     // Accident IDs linked to these reforms
}

// ============================================================================
// AI-GENERATED CONTENT TYPES
// ============================================================================

/** Gemini-generated safety narrative */
export interface SafetyNarrative {
  decade: number;
  title: string;
  content: string;               // Markdown formatted
  generatedAt: string;           // ISO timestamp
  modelVersion: string;          // "gemini-1.5-pro"
  promptVersion: string;         // "A2.1"
  reviewed: boolean;
  reviewer?: string;
}

/** AI commentary for dashboard context */
export interface AICommentary {
  id: string;
  context: string;               // What triggered this commentary
  content: string;               // The AI-generated text
  relatedDataPoints: string[];   // Accident IDs referenced
  confidence: number;            // 0-1 AI confidence score
}

// ============================================================================
// SIMULATION TYPES (for game-like features)
// ============================================================================

/** State for the accident investigator simulation */
export interface InvestigatorSimState {
  currentAccidentId: string;
  phase: 'briefing' | 'investigation' | 'analysis' | 'report' | 'complete';
  evidenceCollected: string[];
  hypotheses: string[];
  score: number;
  timeElapsed: number;           // In-game minutes
  aiFeedback?: string;           // Gemini feedback on investigation
}

/** State for the reform architect simulation */
export interface ReformArchitectState {
  scenario: string;              // Accident scenario description
  proposedReforms: {
    name: string;
    category: ReformCategory;
    description: string;
    estimatedCost: number;
    estimatedLivesSaved: number;
  }[];
  budget: number;
  score: number;
  aiEvaluation?: string;         // Gemini evaluation of reform effectiveness
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

/** Type guard: Check if value is ProcessedAccident */
export function isProcessedAccident(value: unknown): value is ProcessedAccident {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'decade' in value &&
    'location' in value &&
    'accident' in value
  );
}

/** Safe parse helper for CSV numeric strings */
export function parseNumeric(value: string, fallback: number = 0): number {
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? fallback : parsed;
}

/** Safe parse helper for CSV float strings */
export function parseFloatSafe(value: string, fallback: number = 0): number {
  const parsed = parseFloat(value);
  return isNaN(parsed) ? fallback : parsed;
}

/** Generate accident ID from date and sequence */
export function generateAccidentId(date: string, sequence: number): string {
  const year = new Date(date).getFullYear();
  return `acc-${year}-${String(sequence).padStart(3, '0')}`;
}

/** Calculate decade from year */
export function yearToDecade(year: number | string): number {
  const y = typeof year === 'string' ? parseInt(year, 10) : year;
  return Math.floor(y / 10) * 10;
}