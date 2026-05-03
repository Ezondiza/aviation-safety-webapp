/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Data Enricher
 * =============================================================================
 * 
 * FILE PATH:    src/lib/data-processing/enricher.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Enriches processed accident data with computed fields, reform linkages,
 * statistical calculations, and cross-references. Prepares data for
 * visualization components and AI analysis.
 * 
 * DEPENDENCIES:
 * - src/lib/data-processing/types.ts
 * 
 * =============================================================================
 */

import { 
  ProcessedAccident, 
  SafetyReform, 
  DecadeSummary, 
  PassengerStats,
  ReformCategory,
  AccidentCategory
} from './types';

// ============================================================================
// REFORM ENRICHMENT
// ============================================================================

/**
 * Master list of all known safety reforms with their triggering accidents
 * This would eventually come from the database
 */
const MASTER_REFORMS: SafetyReform[] = [
  {
    reformId: 'ref-crm-001',
    name: 'Crew Resource Management (CRM)',
    description: 'Mandatory crew communication and hierarchical gradient reduction training',
    yearImplemented: 1981,
    regulatoryBody: 'ICAO',
    estimatedLivesSaved: 2400,
    category: 'training'
  },
  {
    reformId: 'ref-tcas-001',
    name: 'Traffic Collision Avoidance System (TCAS)',
    description: 'Mandatory onboard collision avoidance system',
    yearImplemented: 1993,
    regulatoryBody: 'FAA',
    estimatedLivesSaved: 3200,
    category: 'technology'
  },
  {
    reformId: 'ref-egpws-001',
    name: 'Enhanced Ground Proximity Warning System (EGPWS)',
    description: 'Terrain awareness and warning system to prevent CFIT accidents',
    yearImplemented: 1996,
    regulatoryBody: 'FAA',
    estimatedLivesSaved: 1800,
    category: 'technology'
  },
  {
    reformId: 'ref-cockpit-001',
    name: 'Reinforced Cockpit Doors',
    description: 'Bulletproof forced-entry resistant cockpit doors',
    yearImplemented: 2003,
    regulatoryBody: 'ICAO',
    estimatedLivesSaved: 2000,
    category: 'technology'
  },
  {
    reformId: 'ref-phrase-001',
    name: 'Standardized Aviation Phraseology',
    description: 'Mandatory ICAO standard phraseology for all ATC communications',
    yearImplemented: 1980,
    regulatoryBody: 'ICAO',
    estimatedLivesSaved: 1200,
    category: 'procedure'
  }
];

/**
 * Mapping of accident IDs to reform IDs
 * Which reforms each accident triggered
 */
const ACCIDENT_REFORM_MAP: Record<string, string[]> = {
  'acc-1977-001': ['ref-crm-001', 'ref-phrase-001'],    // Tenerife
  'acc-1978-001': ['ref-tcas-001'],                       // PSA 182
  // Add more mappings as data grows
};

/**
 * Link safety reforms to an accident based on the master mapping
 */
export function enrichWithReforms(accident: ProcessedAccident): ProcessedAccident {
  const reformIds = ACCIDENT_REFORM_MAP[accident.id] || [];
  
  const linkedReforms = reformIds
    .map(id => MASTER_REFORMS.find(r => r.reformId === id))
    .filter((r): r is SafetyReform => r !== undefined);
  
  // Also link reforms by category match
  const categoryReforms = MASTER_REFORMS.filter(reform => {
    // CFIT accidents → EGPWS
    if (accident.accident.category === 'CFIT' && reform.reformId === 'ref-egpws-001') return true;
    // Midair → TCAS
    if (accident.accident.category === 'midair' && reform.reformId === 'ref-tcas-001') return true;
    // Human error → CRM
    if (accident.accident.category === 'human_error' && reform.reformId === 'ref-crm-001') return true;
    return false;
  });
  
  // Merge and deduplicate
  const allReforms = [...linkedReforms, ...categoryReforms];
  const uniqueReforms = allReforms.filter(
    (reform, index, self) => self.findIndex(r => r.reformId === reform.reformId) === index
  );
  
  return {
    ...accident,
    safetyReforms: uniqueReforms
  };
}

// ============================================================================
// STATISTICAL ENRICHMENT
// ============================================================================

/**
 * Add computed statistical fields to an accident
 * Requires passenger stats for context
 */
export function enrichWithStatistics(
  accident: ProcessedAccident,
  passengerStats: PassengerStats[]
): ProcessedAccident {
  const year = parseInt(accident.date.substring(0, 4), 10);
  const yearStats = passengerStats.find(s => s.year === year);
  
  if (!yearStats) return accident;
  
  return {
    ...accident,
    fatalAccidentRate: yearStats.fatalAccidentsPerMillionFlights
  };
}

/**
 * Calculate decade-level summary statistics
 */
export function generateDecadeSummaries(
  accidents: ProcessedAccident[],
  passengerStats: PassengerStats[]
): DecadeSummary[] {
  const decadeGroups = new Map<number, ProcessedAccident[]>();
  
  // Group accidents by decade
  for (const accident of accidents) {
    const existing = decadeGroups.get(accident.decade) || [];
    existing.push(accident);
    decadeGroups.set(accident.decade, existing);
  }
  
  const summaries: DecadeSummary[] = [];
  
  for (const [decade, decadeAccidents] of decadeGroups) {
    const totalAccidents = decadeAccidents.length;
    const totalFatalities = decadeAccidents.reduce((sum, a) => sum + a.fatalities.total, 0);
    
    // Get passenger stats for this decade
    const decadeStats = passengerStats.filter(s => 
      s.year >= decade && s.year < decade + 10
    );
    
    const totalPassengers = decadeStats.reduce((sum, s) => sum + s.totalPassengers, 0);
    const avgFatalitiesPerMillion = totalPassengers > 0
      ? (totalFatalities / totalPassengers) * 1_000_000
      : 0;
    
    // Find deadliest accident in decade
    const deadliest = decadeAccidents.reduce((max, a) =>
      a.fatalities.total > (max?.fatalities.total || 0) ? a : max,
      decadeAccidents[0]
    );
    
    // Collect unique reforms from this decade's accidents
    const reforms = new Set<string>();
    for (const accident of decadeAccidents) {
      for (const reform of accident.safetyReforms) {
        if (reform.yearImplemented >= decade && reform.yearImplemented < decade + 10) {
          reforms.add(reform.name);
        }
      }
    }
    
    // Calculate improvement from previous decade
    const prevSummary = summaries[summaries.length - 1];
    const improvement = prevSummary
      ? ((prevSummary.fatalitiesPerMillionFlights - avgFatalitiesPerMillion) / 
         prevSummary.fatalitiesPerMillionFlights) * 100
      : 0;
    
    summaries.push({
      decade,
      totalAccidents,
      totalFatalities,
      averageFatalitiesPerAccident: totalAccidents > 0 
        ? Math.round((totalFatalities / totalAccidents) * 10) / 10 
        : 0,
      totalPassengers,
      fatalitiesPerMillionFlights: Math.round(avgFatalitiesPerMillion * 100) / 100,
      improvementFromPreviousDecade: Math.round(improvement * 10) / 10,
      majorReforms: Array.from(reforms),
      deadliestAccident: {
        id: deadliest?.id || '',
        name: deadliest 
          ? `${deadliest.aircraft.operator} ${deadliest.aircraft.flightNumber}`
          : 'Unknown',
        fatalities: deadliest?.fatalities.total || 0
      }
    });
  }
  
  return summaries.sort((a, b) => a.decade - b.decade);
}

// ============================================================================
// CORRELATION ENRICHMENT
// ============================================================================

/**
 * Calculate safety improvement metrics
 * Shows the relationship between reforms and accident reduction
 */
export interface SafetyCorrelation {
  category: AccidentCategory;
  beforeReforms: {
    period: string;
    totalAccidents: number;
    avgFatalitiesPerYear: number;
  };
  afterReforms: {
    period: string;
    totalAccidents: number;
    avgFatalitiesPerYear: number;
  };
  reductionPercent: number;
  keyReform: string;
}

/**
 * Calculate before/after statistics for a specific reform
 */
export function calculateReformImpact(
  accidents: ProcessedAccident[],
  reform: SafetyReform,
  category: AccidentCategory,
  yearsBefore: number = 10
): SafetyCorrelation {
  const reformYear = reform.yearImplemented;
  
  // Accidents BEFORE reform
  const beforeAccidents = accidents.filter(a => {
    const year = parseInt(a.date.substring(0, 4), 10);
    return a.accident.category === category &&
           year >= reformYear - yearsBefore &&
           year < reformYear;
  });
  
  // Accidents AFTER reform
  const afterAccidents = accidents.filter(a => {
    const year = parseInt(a.date.substring(0, 4), 10);
    return a.accident.category === category &&
           year >= reformYear &&
           year < reformYear + yearsBefore;
  });
  
  const beforeAvg = beforeAccidents.length > 0
    ? beforeAccidents.reduce((sum, a) => sum + a.fatalities.total, 0) / beforeAccidents.length
    : 0;
  
  const afterAvg = afterAccidents.length > 0
    ? afterAccidents.reduce((sum, a) => sum + a.fatalities.total, 0) / afterAccidents.length
    : 0;
  
  const reduction = beforeAvg > 0
    ? ((beforeAvg - afterAvg) / beforeAvg) * 100
    : 0;
  
  return {
    category,
    beforeReforms: {
      period: `${reformYear - yearsBefore}-${reformYear - 1}`,
      totalAccidents: beforeAccidents.length,
      avgFatalitiesPerYear: Math.round(beforeAvg * 10) / 10
    },
    afterReforms: {
      period: `${reformYear}-${reformYear + yearsBefore - 1}`,
      totalAccidents: afterAccidents.length,
      avgFatalitiesPerYear: Math.round(afterAvg * 10) / 10
    },
    reductionPercent: Math.round(reduction * 10) / 10,
    keyReform: reform.name
  };
}

// ============================================================================
// DATA QUALITY ENRICHMENT
// ============================================================================

/**
 * Add data quality metadata to each accident
 */
export interface QualityMetadata {
  completeness: number;     // 0-100: How complete is the data
  confidence: number;       // 0-1: Confidence in accuracy
  missingFields: string[];
  estimatedValues: string[];
}

/**
 * Assess data quality for an accident
 */
export function assessDataQuality(accident: ProcessedAccident): QualityMetadata {
  const fields = [
    'date', 'location.name', 'location.coordinates',
    'aircraft.type', 'aircraft.operator', 'aircraft.flightNumber',
    'fatalities.total', 'fatalities.crew', 'fatalities.passengers',
    'accident.phase', 'accident.category', 'accident.description',
    'accident.primaryFactors', 'investigation.agency',
    'investigation.keyFindings', 'safetyReforms'
  ];
  
  const missingFields: string[] = [];
  const estimatedValues: string[] = [];
  
  // Check each field
  if (!accident.location.coordinates.latitude || !accident.location.coordinates.longitude) {
    missingFields.push('location.coordinates');
  }
  if (!accident.aircraft.msn) missingFields.push('aircraft.msn');
  if (accident.fatalities.crew === undefined) missingFields.push('fatalities.crew');
  if (accident.fatalities.passengers === undefined) missingFields.push('fatalities.passengers');
  if (accident.accident.primaryFactors.length === 0) missingFields.push('accident.primaryFactors');
  if (accident.investigation.keyFindings.length === 0) missingFields.push('investigation.keyFindings');
  if (accident.safetyReforms.length === 0) missingFields.push('safetyReforms');
  
  // Calculate completeness
  const completeness = Math.round(((fields.length - missingFields.length) / fields.length) * 100);
  
  // Calculate confidence based on data source era
  const year = parseInt(accident.date.substring(0, 4), 10);
  let confidence: number;
  if (year >= 2000) confidence = 0.95;
  else if (year >= 1990) confidence = 0.90;
  else if (year >= 1980) confidence = 0.80;
  else confidence = 0.70;
  
  // Reduce confidence if fields are missing
  confidence *= (completeness / 100);
  
  return {
    completeness,
    confidence: Math.round(confidence * 100) / 100,
    missingFields,
    estimatedValues
  };
}

// ============================================================================
// SEARCH/SORT ENRICHMENT
// ============================================================================

/**
 * Generate searchable text index for an accident
 */
export function generateSearchText(accident: ProcessedAccident): string {
  const parts = [
    accident.id,
    accident.date,
    accident.location.name,
    accident.location.region,
    accident.aircraft.type,
    accident.aircraft.operator,
    accident.aircraft.flightNumber,
    accident.accident.category,
    accident.accident.phase,
    accident.accident.description,
    ...accident.accident.primaryFactors,
    accident.investigation.agency,
    ...accident.investigation.keyFindings,
    ...accident.safetyReforms.map(r => r.name)
  ];
  
  return parts.filter(Boolean).join(' ').toLowerCase();
}

/**
 * Calculate a severity score for sorting/filtering
 */
export function calculateSeverityScore(accident: ProcessedAccident): number {
  const fatalityWeight = Math.min(accident.fatalities.total / 583, 1) * 40; // 40% weight
  const significanceWeight = (accident.historicalSignificance / 10) * 40;   // 40% weight
  const reformWeight = Math.min(accident.safetyReforms.length / 5, 1) * 20; // 20% weight
  
  return Math.round(fatalityWeight + significanceWeight + reformWeight);
}

// ============================================================================
// EXPORT AGGREGATOR
// ============================================================================

/**
 * Full enrichment pipeline - run all enrichers on a dataset
 */
export function enrichDataset(
  accidents: ProcessedAccident[],
  passengerStats: PassengerStats[]
): {
  enrichedAccidents: ProcessedAccident[];
  decadeSummaries: DecadeSummary[];
  qualityReport: { averageCompleteness: number; averageConfidence: number };
} {
  // Enrich each accident
  const enrichedAccidents = accidents.map(accident => {
    let enriched = enrichWithReforms(accident);
    enriched = enrichWithStatistics(enriched, passengerStats);
    return enriched;
  });
  
  // Generate decade summaries
  const decadeSummaries = generateDecadeSummaries(enrichedAccidents, passengerStats);
  
  // Assess quality across dataset
  const qualityAssessments = enrichedAccidents.map(assessDataQuality);
  const averageCompleteness = qualityAssessments.reduce((sum, q) => sum + q.completeness, 0) / qualityAssessments.length;
  const averageConfidence = qualityAssessments.reduce((sum, q) => sum + q.confidence, 0) / qualityAssessments.length;
  
  return {
    enrichedAccidents,
    decadeSummaries,
    qualityReport: {
      averageCompleteness: Math.round(averageCompleteness * 10) / 10,
      averageConfidence: Math.round(averageConfidence * 100) / 100
    }
  };
}