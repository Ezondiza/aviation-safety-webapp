/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Safety Calculator
 * =============================================================================
 * 
 * FILE PATH:    src/lib/utils/safety-calculator.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Safety metric calculation utilities. Computes fatality rates,
 * reform effectiveness, lives-saved estimates, and statistical
 * comparisons for dashboard visualizations and AI analysis.
 * 
 * DEPENDENCIES:
 * - src/lib/data-processing/types.ts
 * 
 * =============================================================================
 */

import { ProcessedAccident, PassengerStats, SafetyReform } from '../data-processing/types';

// ============================================================================
// FATALITY RATE CALCULATIONS
// ============================================================================

/**
 * Calculate fatalities per million flights
 */
export function calculateFatalityRate(
  fatalities: number,
  totalFlights: number
): number {
  if (totalFlights === 0) return 0;
  return (fatalities / totalFlights) * 1_000_000;
}

/**
 * Calculate fatal accidents per million flights
 */
export function calculateAccidentRate(
  fatalAccidents: number,
  totalFlights: number
): number {
  if (totalFlights === 0) return 0;
  return (fatalAccidents / totalFlights) * 1_000_000;
}

/**
 * Calculate fatalities per billion passenger-miles
 */
export function calculateFatalityRatePerPassengerMile(
  fatalities: number,
  passengerMiles: number
): number {
  if (passengerMiles === 0) return 0;
  return (fatalities / passengerMiles) * 1_000_000_000;
}

// ============================================================================
// SAFETY IMPROVEMENT CALCULATIONS
// ============================================================================

/**
 * Calculate percentage improvement between two time periods
 */
export function calculateImprovement(
  beforeRate: number,
  afterRate: number
): number {
  if (beforeRate === 0) return 0;
  return ((beforeRate - afterRate) / beforeRate) * 100;
}

/**
 * Calculate the compound annual improvement rate
 */
export function calculateAnnualImprovement(
  startRate: number,
  endRate: number,
  years: number
): number {
  if (years === 0 || startRate === 0) return 0;
  return (Math.pow(endRate / startRate, 1 / years) - 1) * 100;
}

/**
 * Calculate decade-over-decade safety improvement
 */
export function calculateDecadeImprovement(
  currentDecade: { fatalities: number; flights: number },
  previousDecade: { fatalities: number; flights: number }
): {
  fatalityRateChange: number;
  improvementPercent: number;
  isImproved: boolean;
} {
  const currentRate = calculateFatalityRate(currentDecade.fatalities, currentDecade.flights);
  const previousRate = calculateFatalityRate(previousDecade.fatalities, previousDecade.flights);
  
  const improvement = calculateImprovement(previousRate, currentRate);
  
  return {
    fatalityRateChange: currentRate - previousRate,
    improvementPercent: Math.round(improvement * 10) / 10,
    isImproved: improvement > 0,
  };
}

// ============================================================================
// LIVES SAVED ESTIMATION
// ============================================================================

/**
 * Estimate lives saved by a single reform
 * Uses historical accident rates before/after implementation
 */
export function estimateLivesSavedByReform(
  reform: SafetyReform,
  beforeAccidents: ProcessedAccident[],
  afterAccidents: ProcessedAccident[],
  passengerGrowth: number
): {
  estimatedLivesSaved: number;
  confidence: number;
  methodology: string;
} {
  const implementationYear = reform.yearImplemented;
  
  // Average fatalities per accident BEFORE reform
  const beforeAvgFatalities = beforeAccidents.length > 0
    ? beforeAccidents.reduce((sum, a) => sum + a.fatalities.total, 0) / beforeAccidents.length
    : 0;
  
  // Average fatalities per accident AFTER reform
  const afterAvgFatalities = afterAccidents.length > 0
    ? afterAccidents.reduce((sum, a) => sum + a.fatalities.total, 0) / afterAccidents.length
    : 0;
  
  // Expected accidents without reform (projecting before rate)
  const accidentRateBefore = beforeAccidents.length / 10; // per year over 10 years
  const yearsAfter = Math.min(new Date().getFullYear() - implementationYear, 30);
  const expectedAccidents = accidentRateBefore * yearsAfter * passengerGrowth;
  
  // Actual accidents after reform
  const actualAccidents = afterAccidents.length;
  const preventedAccidents = Math.max(0, expectedAccidents - actualAccidents);
  
  // Lives saved = prevented accidents × average fatalities
  const estimatedLivesSaved = Math.round(preventedAccidents * beforeAvgFatalities);
  
  // Confidence based on data quality
  const confidence = beforeAccidents.length > 5 && afterAccidents.length > 5 ? 0.9 : 0.6;
  
  return {
    estimatedLivesSaved,
    confidence,
    methodology: `Compared ${beforeAccidents.length} accidents before vs ${afterAccidents.length} after implementation, adjusted for ${Math.round(passengerGrowth * 100)}% passenger growth`,
  };
}

/**
 * Calculate total estimated lives saved by all reforms
 */
export function calculateTotalLivesSaved(reforms: SafetyReform[]): {
  total: number;
  byReform: { name: string; livesSaved: number }[];
  byCategory: { category: string; livesSaved: number }[];
} {
  const total = reforms.reduce((sum, r) => sum + r.estimatedLivesSaved, 0);
  
  const byReform = reforms
    .map(r => ({ name: r.name, livesSaved: r.estimatedLivesSaved }))
    .sort((a, b) => b.livesSaved - a.livesSaved);
  
  const categoryMap = new Map<string, number>();
  for (const reform of reforms) {
    const existing = categoryMap.get(reform.category) || 0;
    categoryMap.set(reform.category, existing + reform.estimatedLivesSaved);
  }
  
  const byCategory = Array.from(categoryMap.entries())
    .map(([category, livesSaved]) => ({ category, livesSaved }))
    .sort((a, b) => b.livesSaved - a.livesSaved);
  
  return { total, byReform, byCategory };
}

// ============================================================================
// RISK CALCULATIONS
// ============================================================================

/**
 * Calculate the probability of a fatal accident on a single flight
 */
export function calculateFlightRisk(
  fatalAccidents: number,
  totalFlights: number
): {
  probability: number;        // 1 in X
  description: string;
  riskLevel: 'extremely_low' | 'very_low' | 'low' | 'moderate';
} {
  if (fatalAccidents === 0 || totalFlights === 0) {
    return { probability: 0, description: 'Incalculable', riskLevel: 'extremely_low' };
  }
  
  const probability = totalFlights / fatalAccidents;
  
  let riskLevel: 'extremely_low' | 'very_low' | 'low' | 'moderate';
  let description: string;
  
  if (probability > 10_000_000) {
    riskLevel = 'extremely_low';
    description = `1 in ${Math.round(probability / 1_000_000)} million flights`;
  } else if (probability > 1_000_000) {
    riskLevel = 'very_low';
    description = `1 in ${Math.round(probability / 1_000_000)} million flights`;
  } else if (probability > 100_000) {
    riskLevel = 'low';
    description = `1 in ${Math.round(probability / 1_000)}K flights`;
  } else {
    riskLevel = 'moderate';
    description = `1 in ${Math.round(probability)} flights`;
  }
  
  return { probability, description, riskLevel };
}

/**
 * Compare aviation safety to other transportation modes
 */
export function compareTransportSafety(
  aviationFatalitiesPerBillionMiles: number
): {
  mode: string;
  fatalitiesPerBillionMiles: number;
  isSaferThanAviation: boolean;
}[] {
  // Approximate fatality rates per billion passenger-miles (US data)
  const transportModes = [
    { mode: 'Motorcycle', rate: 212.57 },
    { mode: 'Passenger Car', rate: 7.28 },
    { mode: 'Bus', rate: 0.43 },
    { mode: 'Rail', rate: 0.24 },
    { mode: 'Commercial Aviation', rate: 0.07 },
  ];
  
  return transportModes.map(mode => ({
    mode: mode.mode,
    fatalitiesPerBillionMiles: mode.rate,
    isSaferThanAviation: mode.rate > aviationFatalitiesPerBillionMiles,
  }));
}

// ============================================================================
// TREND CALCULATIONS
// ============================================================================

/**
 * Calculate moving average for smoothing time series data
 */
export function calculateMovingAverage(
  data: number[],
  windowSize: number = 3
): number[] {
  if (data.length < windowSize) return data;
  
  const result: number[] = [];
  for (let i = 0; i < data.length; i++) {
    const start = Math.max(0, i - Math.floor(windowSize / 2));
    const end = Math.min(data.length, i + Math.floor(windowSize / 2) + 1);
    const window = data.slice(start, end);
    const average = window.reduce((sum, val) => sum + val, 0) / window.length;
    result.push(Math.round(average * 100) / 100);
  }
  
  return result;
}

/**
 * Calculate year-over-year change
 */
export function calculateYearOverYearChange(
  currentValue: number,
  previousValue: number
): {
  absoluteChange: number;
  percentChange: number;
  trend: 'improving' | 'worsening' | 'stable';
} {
  const absoluteChange = currentValue - previousValue;
  const percentChange = previousValue !== 0
    ? (absoluteChange / previousValue) * 100
    : 0;
  
  let trend: 'improving' | 'worsening' | 'stable';
  if (Math.abs(percentChange) < 1) {
    trend = 'stable';
  } else if (percentChange < 0) {
    trend = 'improving'; // Negative change = fewer fatalities = improving
  } else {
    trend = 'worsening';
  }
  
  return {
    absoluteChange: Math.round(absoluteChange * 100) / 100,
    percentChange: Math.round(percentChange * 10) / 10,
    trend,
  };
}

// ============================================================================
// CORRELATION CALCULATIONS
// ============================================================================

/**
 * Calculate Pearson correlation coefficient between two arrays
 */
export function calculateCorrelation(x: number[], y: number[]): number {
  if (x.length !== y.length || x.length === 0) return 0;
  
  const n = x.length;
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((total, xi, i) => total + xi * y[i], 0);
  const sumX2 = x.reduce((total, xi) => total + xi * xi, 0);
  const sumY2 = y.reduce((total, yi) => total + yi * yi, 0);
  
  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt(
    (n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY)
  );
  
  if (denominator === 0) return 0;
  
  return Math.round((numerator / denominator) * 1000) / 1000;
}

/**
 * Interpret correlation coefficient
 */
export function interpretCorrelation(r: number): {
  strength: 'none' | 'weak' | 'moderate' | 'strong' | 'very_strong';
  direction: 'positive' | 'negative' | 'none';
  description: string;
} {
  const absR = Math.abs(r);
  
  let strength: 'none' | 'weak' | 'moderate' | 'strong' | 'very_strong';
  if (absR < 0.2) strength = 'none';
  else if (absR < 0.4) strength = 'weak';
  else if (absR < 0.6) strength = 'moderate';
  else if (absR < 0.8) strength = 'strong';
  else strength = 'very_strong';
  
  const direction = r > 0.1 ? 'positive' : r < -0.1 ? 'negative' : 'none';
  
  return {
    strength,
    direction,
    description: `${strength.replace('_', ' ')} ${direction} correlation (r = ${r})`,
  };
}

// ============================================================================
// PROJECTION CALCULATIONS
// ============================================================================

/**
 * Project future fatality rate based on historical trend
 */
export function projectFutureRate(
  historicalRates: number[],
  yearsToProject: number
): {
  projectedRate: number;
  confidence: number;
  methodology: string;
} {
  if (historicalRates.length < 3) {
    return { projectedRate: 0, confidence: 0, methodology: 'Insufficient data' };
  }
  
  // Simple linear regression
  const years = historicalRates.map((_, i) => i);
  const n = years.length;
  
  const sumX = years.reduce((a, b) => a + b, 0);
  const sumY = historicalRates.reduce((a, b) => a + b, 0);
  const sumXY = years.reduce((total, x, i) => total + x * historicalRates[i], 0);
  const sumX2 = years.reduce((total, x) => total + x * x, 0);
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  
  const lastYear = years[years.length - 1];
  const projectedRate = intercept + slope * (lastYear + yearsToProject);
  
  // Ensure non-negative
  const safeProjection = Math.max(0, projectedRate);
  
  return {
    projectedRate: Math.round(safeProjection * 1000) / 1000,
    confidence: Math.min(0.9, historicalRates.length / 20),
    methodology: `Linear regression on ${historicalRates.length} data points`,
  };
}

// ============================================================================
// SAFETY SCORE
// ============================================================================

/**
 * Calculate an overall safety score for a given year/decade
 */
export function calculateSafetyScore(
  fatalityRate: number,
  accidentRate: number,
  reformsActive: number
): {
  score: number;        // 0-100
  grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
  description: string;
} {
  // Lower rates = higher score
  // Base score from fatality rate (lower is better)
  const fatalityScore = Math.max(0, 50 - fatalityRate * 10);
  
  // Accident rate score (lower is better)
  const accidentScore = Math.max(0, 30 - accidentRate * 5);
  
  // Reform bonus (more active reforms = better)
  const reformScore = Math.min(20, reformsActive * 2);
  
  const totalScore = Math.min(100, Math.round(fatalityScore + accidentScore + reformScore));
  
  let grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
  if (totalScore >= 95) grade = 'A+';
  else if (totalScore >= 85) grade = 'A';
  else if (totalScore >= 70) grade = 'B';
  else if (totalScore >= 50) grade = 'C';
  else if (totalScore >= 30) grade = 'D';
  else grade = 'F';
  
  const descriptions: Record<string, string> = {
    'A+': 'Exceptional safety - world-class standards',
    'A': 'Excellent safety performance',
    'B': 'Good safety with room for improvement',
    'C': 'Moderate safety concerns',
    'D': 'Significant safety issues',
    'F': 'Critical safety failures',
  };
  
  return {
    score: totalScore,
    grade,
    description: descriptions[grade],
  };
}