/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - CSV Parser
 * =============================================================================
 * 
 * FILE PATH:    src/lib/data-processing/csv-parser.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Parses raw CSV accident data into strongly-typed RawAccident objects
 * and then transforms them into ProcessedAccident objects ready for
 * database insertion and visualization.
 * 
 * DEPENDENCIES:
 * - src/lib/data-processing/types.ts
 * - npm: csv-parse (for production) or manual parsing (current)
 * 
 * =============================================================================
 */

import { 
  RawAccident, 
  ProcessedAccident, 
  Location,
  Aircraft,
  SecondAircraft,
  FatalityInfo,
  AccidentDetails,
  Investigation,
  SafetyReform,
  parseNumeric,
  parseFloatSafe,
  generateAccidentId,
  yearToDecade,
  FlightPhase,
  AccidentCategory,
  AccidentSubcategory,
  Region,
  WeatherConditions
} from './types';

/**
 * Parse a single CSV row string into RawAccident object
 * Handles semicolon-separated multi-value fields
 */
export function parseCSVRow(row: string): RawAccident {
  // Simple CSV split (production should use csv-parse library for edge cases)
  const columns = row.split(',').map(col => col.trim().replace(/^"|"$/g, ''));
  
  return {
    date: columns[0] || '',
    location_name: columns[1] || '',
    latitude: columns[2] || '0',
    longitude: columns[3] || '0',
    airport: columns[4] || '',
    region: columns[5] || '',
    aircraft_type: columns[6] || '',
    registration: columns[7] || '',
    operator: columns[8] || '',
    flight_number: columns[9] || '',
    msn: columns[10] || '',
    delivery_year: columns[11] || '',
    second_aircraft_type: columns[12] || '',
    second_registration: columns[13] || '',
    second_operator: columns[14] || '',
    second_flight_number: columns[15] || '',
    total_fatalities: columns[16] || '0',
    crew_fatalities: columns[17] || '0',
    passenger_fatalities: columns[18] || '0',
    survivors: columns[19] || '0',
    ground_fatalities: columns[20] || '0',
    phase: columns[21] || '',
    category: columns[22] || '',
    subcategory: columns[23] || '',
    description: columns[24] || '',
    primary_factors: columns[25] || '',
    weather_conditions: columns[26] || '',
    visibility: columns[27] || '',
    ceiling: columns[28] || '',
    investigation_agency: columns[29] || '',
    investigation_year: columns[30] || '',
    key_findings: columns[31] || '',
    report_url: columns[32] || '',
    historical_significance: columns[33] || '5',
    type: columns[34] || ''
  };
}

/**
 * Parse semicolon-separated field into array
 */
function parseSemicolonList(value: string): string[] {
  if (!value || value.trim() === '') return [];
  return value.split(';').map(item => item.trim()).filter(Boolean);
}

/**
 * Transform RawAccident (from CSV) into ProcessedAccident (application-ready)
 * This is the main data pipeline function
 */
export function transformToProcessedAccident(
  raw: RawAccident, 
  index: number
): ProcessedAccident {
  
  // Generate unique ID
  const id = generateAccidentId(raw.date, index + 1);
  
  // Parse location
  const location: Location = {
    name: raw.location_name,
    coordinates: {
      latitude: parseFloatSafe(raw.latitude),
      longitude: parseFloatSafe(raw.longitude)
    },
    airport: raw.airport || undefined,
    region: raw.region as Region || 'North America'
  };
  
  // Parse primary aircraft
  const aircraft: Aircraft = {
    type: raw.aircraft_type,
    registration: raw.registration,
    operator: raw.operator,
    flightNumber: raw.flight_number,
    msn: raw.msn || undefined,
    deliveryYear: parseNumeric(raw.delivery_year) || undefined
  };
  
  // Parse second aircraft (if exists)
  let secondAircraft: SecondAircraft | undefined;
  if (raw.second_aircraft_type && raw.second_aircraft_type.trim() !== '') {
    secondAircraft = {
      type: raw.second_aircraft_type,
      registration: raw.second_registration,
      operator: raw.second_operator,
      flightNumber: raw.second_flight_number
    };
  }
  
  // Parse fatalities
  const fatalities: FatalityInfo = {
    total: parseNumeric(raw.total_fatalities),
    crew: parseNumeric(raw.crew_fatalities),
    passengers: parseNumeric(raw.passenger_fatalities),
    survivors: parseNumeric(raw.survivors) || undefined,
    groundFatalities: parseNumeric(raw.ground_fatalities) || undefined
  };
  
  // Parse weather conditions
  const weather: WeatherConditions | undefined = raw.weather_conditions 
    ? {
        conditions: raw.weather_conditions,
        visibility: raw.visibility || undefined,
        ceiling: raw.ceiling || undefined
      }
    : undefined;
  
  // Parse accident details
  const accident: AccidentDetails = {
    phase: raw.phase as FlightPhase || 'cruise',
    category: raw.category as AccidentCategory || 'unknown',
    subcategory: (raw.subcategory as AccidentSubcategory) || undefined,
    description: raw.description,
    primaryFactors: parseSemicolonList(raw.primary_factors),
    weather
  };
  
  // Parse investigation
  const investigation: Investigation = {
    agency: raw.investigation_agency,
    reportYear: parseNumeric(raw.investigation_year),
    keyFindings: parseSemicolonList(raw.key_findings),
    reportUrl: raw.report_url || undefined
  };
  
  // Parse decade
  const decade = yearToDecade(raw.date);
  
  // Build processed accident
  const processed: ProcessedAccident = {
    id,
    date: raw.date,
    decade,
    location,
    aircraft,
    secondAircraft,
    fatalities,
    accident,
    investigation,
    safetyReforms: [], // Populated separately from reform data
    historicalSignificance: parseNumeric(raw.historical_significance, 5),
    type: raw.type
  };
  
  return processed;
}

/**
 * Parse an entire CSV file content into ProcessedAccident array
 */
export function parseCSVFile(csvContent: string): ProcessedAccident[] {
  const lines = csvContent.split('\n').filter(line => line.trim() !== '');
  
  // Skip header row
  const dataLines = lines.slice(1);
  
  return dataLines
    .map((line, index) => {
      try {
        const raw = parseCSVRow(line);
        return transformToProcessedAccident(raw, index);
      } catch (error) {
        console.error(`Error parsing line ${index + 1}:`, error);
        return null;
      }
    })
    .filter((accident): accident is ProcessedAccident => accident !== null);
}

/**
 * Validate a RawAccident has all required fields
 */
export function validateRawAccident(raw: RawAccident): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!raw.date) errors.push('Missing date');
  if (!raw.location_name) errors.push('Missing location');
  if (!raw.aircraft_type) errors.push('Missing aircraft type');
  if (!raw.operator) errors.push('Missing operator');
  if (!raw.total_fatalities || parseNumeric(raw.total_fatalities) < 0) {
    errors.push('Invalid fatality count');
  }
  
  // Validate date format
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (raw.date && !dateRegex.test(raw.date)) {
    errors.push(`Invalid date format: ${raw.date}`);
  }
  
  // Validate coordinates
  const lat = parseFloatSafe(raw.latitude);
  const lon = parseFloatSafe(raw.longitude);
  if (lat < -90 || lat > 90) errors.push(`Invalid latitude: ${lat}`);
  if (lon < -180 || lon > 180) errors.push(`Invalid longitude: ${lon}`);
  
  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Get statistics about a collection of processed accidents
 */
export function getAccidentStats(accidents: ProcessedAccident[]) {
  const total = accidents.length;
  const totalFatalities = accidents.reduce((sum, a) => sum + a.fatalities.total, 0);
  const averageFatalities = total > 0 ? totalFatalities / total : 0;
  const decades = [...new Set(accidents.map(a => a.decade))].sort();
  const categories = [...new Set(accidents.map(a => a.accident.category))];
  
  return {
    total,
    totalFatalities,
    averageFatalities: Math.round(averageFatalities * 10) / 10,
    dateRange: {
      earliest: accidents.reduce((min, a) => a.date < min ? a.date : min, accidents[0]?.date || ''),
      latest: accidents.reduce((max, a) => a.date > max ? a.date : max, accidents[0]?.date || '')
    },
    decades,
    categories,
    deadliestAccident: accidents.reduce((max, a) => 
      a.fatalities.total > (max?.fatalities.total || 0) ? a : max, 
      accidents[0]
    )
  };
}