/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Data Validator
 * =============================================================================
 * 
 * FILE PATH:    src/lib/data-processing/validator.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Data quality validation layer. Validates processed accidents against
 * business rules, flags anomalies for Gemini review, and ensures data
 * integrity before database insertion or visualization rendering.
 * 
 * DEPENDENCIES:
 * - src/lib/data-processing/types.ts
 * 
 * =============================================================================
 */

import { ProcessedAccident, SafetyReform } from './types';

// ============================================================================
// VALIDATION RESULT TYPES
// ============================================================================

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  anomalyFlags: AnomalyFlag[];
}

export interface ValidationError {
  field: string;
  message: string;
  value: unknown;
  severity: 'critical' | 'high' | 'medium';
}

export interface ValidationWarning {
  field: string;
  message: string;
  suggestion: string;
}

export interface AnomalyFlag {
  field: string;
  description: string;
  confidence: number;       // 0-1: How likely this is a real anomaly
  requiresAIReview: boolean; // Should Gemini double-check this?
}

// ============================================================================
// VALIDATION RULES
// ============================================================================

/** Known aircraft types for validation */
const KNOWN_AIRCRAFT = [
  'Boeing 707', 'Boeing 727', 'Boeing 737', 'Boeing 747',
  'Boeing 757', 'Boeing 767', 'Boeing 777', 'Boeing 787',
  'Airbus A300', 'Airbus A310', 'Airbus A320', 'Airbus A330',
  'Airbus A340', 'Airbus A350', 'Airbus A380',
  'McDonnell Douglas DC-9', 'McDonnell Douglas DC-10', 'McDonnell Douglas MD-11',
  'McDonnell Douglas MD-80', 'McDonnell Douglas MD-90',
  'Lockheed L-1011', 'BAe 146', 'Fokker F28', 'Fokker 100',
  'Embraer E-Jet', 'Bombardier CRJ', 'ATR 42', 'ATR 72',
  'Ilyushin Il-76', 'Tupolev Tu-154', 'Yakovlev Yak-42',
  'Concorde', 'Sukhoi Superjet', 'Comac C919'
];

/** Known airline operators */
const KNOWN_OPERATORS = [
  'American Airlines', 'United Airlines', 'Delta Air Lines',
  'Southwest Airlines', 'British Airways', 'Air France',
  'Lufthansa', 'KLM', 'Japan Airlines', 'Qantas',
  'Singapore Airlines', 'Emirates', 'Cathay Pacific',
  'Korean Air', 'China Airlines', 'Air India',
  'Pakistan International Airlines', 'Iran Air',
  'Aeroflot', 'TWA', 'Pan Am', 'Swissair', 'Sabena'
];

/** Valid flight phases */
const VALID_PHASES = ['takeoff', 'climb', 'cruise', 'descent', 'approach', 'landing', 'ground'];

/** Valid accident categories */
const VALID_CATEGORIES = [
  'CFIT', 'midair', 'mechanical', 'weather', 
  'human_error', 'fire', 'terrorism', 'shootdown', 'unknown'
];

// ============================================================================
// CORE VALIDATION FUNCTIONS
// ============================================================================

/**
 * Full validation of a processed accident
 */
export function validateAccident(accident: ProcessedAccident): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];
  const anomalyFlags: AnomalyFlag[] = [];
  
  // Required fields
  validateRequired(accident, errors);
  
  // Date validation
  validateDate(accident, errors);
  
  // Location validation
  validateLocation(accident, errors, warnings);
  
  // Fatality validation
  validateFatalities(accident, errors, anomalyFlags);
  
  // Aircraft validation
  validateAircraft(accident, errors, warnings);
  
  // Phase/category validation
  validateClassification(accident, errors);
  
  // Reform validation
  validateReforms(accident, warnings);
  
  return {
    valid: errors.filter(e => e.severity === 'critical').length === 0,
    errors,
    warnings,
    anomalyFlags
  };
}

/**
 * Validate all required fields are present and non-empty
 */
function validateRequired(accident: ProcessedAccident, errors: ValidationError[]): void {
  const requiredFields: [string, unknown, string][] = [
    ['id', accident.id, 'Accident ID is required'],
    ['date', accident.date, 'Date is required'],
    ['location.name', accident.location?.name, 'Location name is required'],
    ['aircraft.type', accident.aircraft?.type, 'Aircraft type is required'],
    ['aircraft.operator', accident.aircraft?.operator, 'Operator is required'],
    ['accident.description', accident.accident?.description, 'Description is required'],
    ['fatalities.total', accident.fatalities?.total, 'Fatality count is required']
  ];
  
  for (const [field, value, message] of requiredFields) {
    if (value === undefined || value === null || value === '') {
      errors.push({
        field,
        message,
        value,
        severity: 'critical'
      });
    }
  }
}

/**
 * Validate date format and range
 */
function validateDate(accident: ProcessedAccident, errors: ValidationError[]): void {
  if (!accident.date) return;
  
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(accident.date)) {
    errors.push({
      field: 'date',
      message: `Invalid date format: ${accident.date}. Expected YYYY-MM-DD`,
      value: accident.date,
      severity: 'critical'
    });
    return;
  }
  
  const year = parseInt(accident.date.substring(0, 4), 10);
  if (year < 1975 || year > 2025) {
    errors.push({
      field: 'date',
      message: `Year ${year} outside expected range (1975-2025)`,
      value: accident.date,
      severity: 'high'
    });
  }
  
  // Check decade matches computed decade
  const expectedDecade = Math.floor(year / 10) * 10;
  if (accident.decade !== expectedDecade) {
    errors.push({
      field: 'decade',
      message: `Decade mismatch: ${accident.decade} vs expected ${expectedDecade}`,
      value: accident.decade,
      severity: 'medium'
    });
  }
}

/**
 * Validate location data
 */
function validateLocation(
  accident: ProcessedAccident, 
  errors: ValidationError[], 
  warnings: ValidationWarning[]
): void {
  const loc = accident.location;
  if (!loc) return;
  
  // Validate coordinates
  if (loc.coordinates.latitude < -90 || loc.coordinates.latitude > 90) {
    errors.push({
      field: 'location.coordinates.latitude',
      message: `Invalid latitude: ${loc.coordinates.latitude}`,
      value: loc.coordinates.latitude,
      severity: 'high'
    });
  }
  
  if (loc.coordinates.longitude < -180 || loc.coordinates.longitude > 180) {
    errors.push({
      field: 'location.coordinates.longitude',
      message: `Invalid longitude: ${loc.coordinates.longitude}`,
      value: loc.coordinates.longitude,
      severity: 'high'
    });
  }
  
  // Warn if coordinates are 0,0 (likely placeholder/default)
  if (loc.coordinates.latitude === 0 && loc.coordinates.longitude === 0) {
    warnings.push({
      field: 'location.coordinates',
      message: 'Coordinates are 0,0 - likely placeholder data',
      suggestion: 'Verify actual accident coordinates'
    });
  }
}

/**
 * Validate fatality numbers for consistency
 */
function validateFatalities(
  accident: ProcessedAccident, 
  errors: ValidationError[],
  anomalyFlags: AnomalyFlag[]
): void {
  const f = accident.fatalities;
  if (!f) return;
  
  // Total must be positive for fatal accidents category
  if (f.total === 0 && accident.accident?.category !== 'unknown') {
    anomalyFlags.push({
      field: 'fatalities.total',
      description: `Zero fatalities for ${accident.accident?.category} accident - verify`,
      confidence: 0.6,
      requiresAIReview: false
    });
  }
  
  // Crew + passengers should roughly equal total (when both provided)
  if (f.crew !== undefined && f.passengers !== undefined && f.crew + f.passengers > 0) {
    const sum = f.crew + f.passengers;
    const diff = Math.abs(f.total - sum);
    
    if (diff > 2 && f.total > 0) {
      errors.push({
        field: 'fatalities',
        message: `Fatality mismatch: crew(${f.crew}) + passengers(${f.passengers}) = ${sum} ≠ total(${f.total})`,
        value: { crew: f.crew, passengers: f.passengers, total: f.total },
        severity: 'high'
      });
    }
  }
  
  // Flag unusually high fatality numbers for review
  if (f.total > 300) {
    anomalyFlags.push({
      field: 'fatalities.total',
      description: `Very high fatality count (${f.total}) - verify against sources`,
      confidence: 0.9,
      requiresAIReview: true
    });
  }
  
  // Check survivors + fatalities roughly match typical aircraft capacity
  if (f.survivors !== undefined && f.total > 0) {
    const totalOnBoard = f.total + f.survivors;
    
    // Flag if total onboard seems impossible for aircraft type
    if (accident.aircraft?.type?.includes('737') && totalOnBoard > 200) {
      warnings.push({
        field: 'fatalities',
        message: `Total onboard (${totalOnBoard}) exceeds typical 737 capacity (~200)`,
        suggestion: 'Verify aircraft variant and passenger count'
      });
    }
    
    // 100% fatality rate is notable - flag for narrative emphasis
    if (f.survivors === 0 && f.total > 100) {
      anomalyFlags.push({
        field: 'fatalities.survivors',
        description: 'Zero survivors in high-fatality accident - historically significant',
        confidence: 1.0,
        requiresAIReview: false
      });
    }
  }
}

/**
 * Validate aircraft data
 */
function validateAircraft(
  accident: ProcessedAccident,
  errors: ValidationError[],
  warnings: ValidationWarning[]
): void {
  const ac = accident.aircraft;
  if (!ac) return;
  
  // Check if aircraft type is known
  const isKnownType = KNOWN_AIRCRAFT.some(known => 
    ac.type.toLowerCase().includes(known.toLowerCase())
  );
  
  if (!isKnownType && ac.type.length > 0) {
    warnings.push({
      field: 'aircraft.type',
      message: `Unknown aircraft type: "${ac.type}"`,
      suggestion: 'Verify against known aircraft types list'
    });
  }
  
  // Check operator is known
  const isKnownOperator = KNOWN_OPERATORS.some(known =>
    ac.operator.toLowerCase().includes(known.toLowerCase())
  );
  
  if (!isKnownOperator && ac.operator.length > 0) {
    warnings.push({
      field: 'aircraft.operator',
      message: `Unknown operator: "${ac.operator}"`,
      suggestion: 'Verify operator name spelling'
    });
  }
  
  // Validate registration format (basic check)
  if (ac.registration && !/^[A-Z0-9-]+$/i.test(ac.registration)) {
    warnings.push({
      field: 'aircraft.registration',
      message: `Unusual registration format: ${ac.registration}`,
      suggestion: 'Verify aircraft registration number'
    });
  }
}

/**
 * Validate accident classification
 */
function validateClassification(
  accident: ProcessedAccident,
  errors: ValidationError[]
): void {
  // Phase validation
  if (accident.accident?.phase && !VALID_PHASES.includes(accident.accident.phase)) {
    errors.push({
      field: 'accident.phase',
      message: `Invalid flight phase: "${accident.accident.phase}"`,
      value: accident.accident.phase,
      severity: 'medium'
    });
  }
  
  // Category validation
  if (accident.accident?.category && !VALID_CATEGORIES.includes(accident.accident.category)) {
    errors.push({
      field: 'accident.category',
      message: `Invalid accident category: "${accident.accident.category}"`,
      value: accident.accident.category,
      severity: 'high'
    });
  }
}

/**
 * Validate safety reforms linked to accident
 */
function validateReforms(
  accident: ProcessedAccident,
  warnings: ValidationWarning[]
): void {
  // Flag accidents with high historical significance but no reforms
  if (accident.historicalSignificance >= 8 && accident.safetyReforms.length === 0) {
    warnings.push({
      field: 'safetyReforms',
      message: `High-significance accident (${accident.historicalSignificance}/10) has no linked reforms`,
      suggestion: 'Review historical record for reforms triggered by this accident'
    });
  }
  
  // Check reform dates are after accident date
  const accidentYear = accident.date ? parseInt(accident.date.substring(0, 4), 10) : 0;
  
  for (const reform of accident.safetyReforms) {
    if (reform.yearImplemented < accidentYear) {
      warnings.push({
        field: `safetyReforms.${reform.reformId}.yearImplemented`,
        message: `Reform "${reform.name}" (${reform.yearImplemented}) predates accident (${accidentYear})`,
        suggestion: 'Verify reform was implemented in response to this accident'
      });
    }
  }
}

// ============================================================================
// BATCH VALIDATION
// ============================================================================

export interface BatchValidationReport {
  totalAccidents: number;
  validAccidents: number;
  invalidAccidents: number;
  totalErrors: number;
  totalWarnings: number;
  anomaliesRequiringAIReview: number;
  results: Map<string, ValidationResult>;
  summary: string;
}

/**
 * Validate an entire dataset of processed accidents
 */
export function validateDataset(accidents: ProcessedAccident[]): BatchValidationReport {
  const results = new Map<string, ValidationResult>();
  let validCount = 0;
  let invalidCount = 0;
  let totalErrors = 0;
  let totalWarnings = 0;
  let aiReviewCount = 0;
  
  for (const accident of accidents) {
    const result = validateAccident(accident);
    results.set(accident.id, result);
    
    if (result.valid) {
      validCount++;
    } else {
      invalidCount++;
    }
    
    totalErrors += result.errors.length;
    totalWarnings += result.warnings.length;
    aiReviewCount += result.anomalyFlags.filter(f => f.requiresAIReview).length;
  }
  
  const report: BatchValidationReport = {
    totalAccidents: accidents.length,
    validAccidents: validCount,
    invalidAccidents: invalidCount,
    totalErrors,
    totalWarnings,
    anomaliesRequiringAIReview: aiReviewCount,
    results,
    summary: generateSummary(accidents.length, validCount, invalidCount, totalErrors, totalWarnings)
  };
  
  return report;
}

/**
 * Generate human-readable validation summary
 */
function generateSummary(
  total: number, 
  valid: number, 
  invalid: number, 
  errors: number, 
  warnings: number
): string {
  const validPct = total > 0 ? ((valid / total) * 100).toFixed(1) : '0';
  
  return [
    `Dataset Validation Report`,
    `─────────────────────────`,
    `Total accidents: ${total}`,
    `Valid: ${valid} (${validPct}%)`,
    `Invalid: ${invalid}`,
    `Errors: ${errors}`,
    `Warnings: ${warnings}`,
    ``,
    invalid > 0 
      ? `⚠️  ${invalid} accidents require manual review.`
      : `✅ All accidents passed validation.`
  ].join('\n');
}

// ============================================================================
// GEMINI INTEGRATION HOOKS
// ============================================================================

/**
 * Extract anomalies that should be sent to Gemini for review
 */
export function extractAIReviewItems(report: BatchValidationReport): {
  accidentId: string;
  anomaly: AnomalyFlag;
}[] {
  const reviewItems: { accidentId: string; anomaly: AnomalyFlag }[] = [];
  
  for (const [accidentId, result] of report.results) {
    for (const anomaly of result.anomalyFlags) {
      if (anomaly.requiresAIReview) {
        reviewItems.push({ accidentId, anomaly });
      }
    }
  }
  
  return reviewItems;
}