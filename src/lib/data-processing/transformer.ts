/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Data Transformer
 * =============================================================================
 * 
 * FILE PATH:    src/lib/data-processing/transformer.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Transforms enriched accident data into formats optimized for specific
 * visualization components (D3.js charts, Three.js globe, timeline views).
 * Each transformer produces the exact shape needed by its target component.
 * 
 * DEPENDENCIES:
 * - src/lib/data-processing/types.ts
 * 
 * =============================================================================
 */

import { 
  ProcessedAccident, 
  DecadeSummary, 
  PassengerStats,
  Coordinates,
  Region 
} from './types';

// ============================================================================
// TIMELINE TRANSFORMERS
// ============================================================================

/** Data point for the accident timeline visualization */
export interface TimelineDataPoint {
  date: string;
  year: number;
  month: number;
  fatalities: number;
  category: string;
  operator: string;
  location: string;
  accidentId: string;
  significance: number;
  reformCount: number;
}

/** Series data for the timeline chart */
export interface TimelineSeries {
  decade: number;
  points: TimelineDataPoint[];
  totalFatalities: number;
  totalAccidents: number;
  majorReforms: string[];
}

/**
 * Transform accidents into timeline visualization data
 * Groups by decade with individual accident points
 */
export function transformForTimeline(accidents: ProcessedAccident[]): TimelineSeries[] {
  const decadeMap = new Map<number, TimelineDataPoint[]>();
  
  for (const accident of accidents) {
    const date = new Date(accident.date);
    const point: TimelineDataPoint = {
      date: accident.date,
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      fatalities: accident.fatalities.total,
      category: accident.accident.category,
      operator: accident.aircraft.operator,
      location: accident.location.name,
      accidentId: accident.id,
      significance: accident.historicalSignificance,
      reformCount: accident.safetyReforms.length
    };
    
    const existing = decadeMap.get(accident.decade) || [];
    existing.push(point);
    decadeMap.set(accident.decade, existing);
  }
  
  const series: TimelineSeries[] = [];
  
  for (const [decade, points] of decadeMap) {
    // Collect reforms implemented in this decade
    const reforms = new Set<string>();
    for (const accident of accidents.filter(a => a.decade === decade)) {
      for (const reform of accident.safetyReforms) {
        if (reform.yearImplemented >= decade && reform.yearImplemented < decade + 10) {
          reforms.add(reform.name);
        }
      }
    }
    
    series.push({
      decade,
      points: points.sort((a, b) => a.date.localeCompare(b.date)),
      totalFatalities: points.reduce((sum, p) => sum + p.fatalities, 0),
      totalAccidents: points.length,
      majorReforms: Array.from(reforms)
    });
  }
  
  return series.sort((a, b) => a.decade - b.decade);
}

// ============================================================================
// BAR/AREA CHART TRANSFORMERS
// ============================================================================

/** Data point for decade comparison bar charts */
export interface DecadeBarData {
  decade: string;              // "1970s", "1980s", etc.
  decadeStart: number;         // 1970, 1980, etc.
  totalAccidents: number;
  totalFatalities: number;
  fatalitiesPerMillion: number;
  passengerBillions: number;
  improvementPct: number;
  color: string;
}

/**
 * Transform decade summaries into bar chart data
 */
export function transformForDecadeBars(summaries: DecadeSummary[]): DecadeBarData[] {
  const colors = [
    '#ef4444', // red - 1970s (high fatality)
    '#f97316', // orange - 1980s
    '#eab308', // yellow - 1990s
    '#22c55e', // green - 2000s
    '#06b6d4', // cyan - 2010s
    '#3b82f6', // blue - 2020s (low fatality)
  ];
  
  return summaries.map((summary, index) => ({
    decade: `${summary.decade}s`,
    decadeStart: summary.decade,
    totalAccidents: summary.totalAccidents,
    totalFatalities: summary.totalFatalities,
    fatalitiesPerMillion: summary.fatalitiesPerMillionFlights,
    passengerBillions: Math.round((summary.totalPassengers / 1_000_000_000) * 10) / 10,
    improvementPct: summary.improvementFromPreviousDecade,
    color: colors[index] || colors[colors.length - 1]
  }));
}

// ============================================================================
// SCATTER PLOT TRANSFORMERS
// ============================================================================

/** Data point for passenger growth vs safety scatter plot */
export interface ScatterDataPoint {
  year: number;
  passengersBillions: number;
  fatalAccidents: number;
  fatalitiesPerMillion: number;
  decade: number;
  label: string;
}

/**
 * Transform passenger stats into scatter plot data
 * Shows inverse correlation between growth and accident rate
 */
export function transformForGrowthScatter(
  stats: PassengerStats[]
): ScatterDataPoint[] {
  return stats.map(stat => ({
    year: stat.year,
    passengersBillions: Math.round((stat.totalPassengers / 1_000_000_000) * 100) / 100,
    fatalAccidents: stat.fatalAccidents,
    fatalitiesPerMillion: Math.round(stat.fatalitiesPerMillionFlights * 100) / 100,
    decade: Math.floor(stat.year / 10) * 10,
    label: `${stat.year}: ${stat.fatalAccidents} accidents, ${Math.round(stat.totalPassengers / 1_000_000_000 * 10) / 10}B passengers`
  }));
}

// ============================================================================
// 3D GLOBE TRANSFORMERS
// ============================================================================

/** Data point for the Three.js 3D globe visualization */
export interface GlobeDataPoint {
  lat: number;
  lng: number;
  radius: number;            // Sphere size proportional to fatalities
  color: string;             // Color by category
  accidentId: string;
  operator: string;
  fatalities: number;
  date: string;
  category: string;
  label: string;
}

/**
 * Transform accidents into 3D globe data points
 */
export function transformForGlobe(accidents: ProcessedAccident[]): GlobeDataPoint[] {
  const categoryColors: Record<string, string> = {
    'CFIT': '#ef4444',
    'midair': '#f97316',
    'mechanical': '#eab308',
    'weather': '#06b6d4',
    'human_error': '#8b5cf6',
    'fire': '#ec4899',
    'terrorism': '#000000',
    'shootdown': '#dc2626',
    'unknown': '#6b7280'
  };
  
  return accidents.map(accident => ({
    lat: accident.location.coordinates.latitude,
    lng: accident.location.coordinates.longitude,
    radius: Math.max(0.3, Math.min(accident.fatalities.total / 200, 2.0)),
    color: categoryColors[accident.accident.category] || '#6b7280',
    accidentId: accident.id,
    operator: accident.aircraft.operator,
    fatalities: accident.fatalities.total,
    date: accident.date,
    category: accident.accident.category,
    label: `${accident.aircraft.operator} ${accident.aircraft.flightNumber}\n${accident.fatalities.total} fatalities\n${accident.date}`
  }));
}

// ============================================================================
// REFORM NETWORK TRANSFORMERS
// ============================================================================

/** Node in the reform network graph */
export interface ReformNetworkNode {
  id: string;
  name: string;
  type: 'accident' | 'reform';
  size: number;              // Node size (fatalities or lives saved)
  group: string;             // Category for coloring
  year: number;
}

/** Link between accidents and reforms */
export interface ReformNetworkLink {
  source: string;            // Accident ID or Reform ID
  target: string;            // Reform ID or Accident ID
  value: number;             // Link strength
  relationship: string;      // 'triggered' or 'prevented'
}

/** Full network graph data */
export interface ReformNetworkData {
  nodes: ReformNetworkNode[];
  links: ReformNetworkLink[];
}

/**
 * Transform accidents into force-directed network graph data
 * Shows accidents connected to resulting reforms
 */
export function transformForReformNetwork(
  accidents: ProcessedAccident[]
): ReformNetworkData {
  const nodes: ReformNetworkNode[] = [];
  const links: ReformNetworkLink[] = [];
  const addedReforms = new Set<string>();
  const addedAccidents = new Set<string>();
  
  for (const accident of accidents) {
    // Add accident node
    if (!addedAccidents.has(accident.id)) {
      nodes.push({
        id: accident.id,
        name: `${accident.aircraft.operator} ${accident.aircraft.flightNumber}`,
        type: 'accident',
        size: Math.min(accident.fatalities.total / 10, 50),
        group: accident.accident.category,
        year: parseInt(accident.date.substring(0, 4), 10)
      });
      addedAccidents.add(accident.id);
    }
    
    // Add reform nodes and links
    for (const reform of accident.safetyReforms) {
      if (!addedReforms.has(reform.reformId)) {
        nodes.push({
          id: reform.reformId,
          name: reform.name,
          type: 'reform',
          size: Math.min(reform.estimatedLivesSaved / 50, 50),
          group: reform.category,
          year: reform.yearImplemented
        });
        addedReforms.add(reform.reformId);
      }
      
      links.push({
        source: accident.id,
        target: reform.reformId,
        value: accident.historicalSignificance,
        relationship: 'triggered'
      });
    }
  }
  
  return { nodes, links };
}

// ============================================================================
// CASUAL CHAIN TRANSFORMERS
// ============================================================================

/** Step in an accident's causal chain */
export interface CausalChainStep {
  order: number;
  event: string;
  type: 'primary_factor' | 'contributing_factor' | 'reform' | 'outcome';
  detail: string;
  year?: number;
}

/**
 * Transform an accident into an interactive causal chain
 */
export function transformForCausalChain(accident: ProcessedAccident): CausalChainStep[] {
  const steps: CausalChainStep[] = [];
  let order = 0;
  
  // Add primary factors
  for (const factor of accident.accident.primaryFactors) {
    steps.push({
      order: order++,
      event: factor,
      type: 'primary_factor',
      detail: factor
    });
  }
  
  // Add reforms
  for (const reform of accident.safetyReforms) {
    steps.push({
      order: order++,
      event: reform.name,
      type: 'reform',
      detail: reform.description,
      year: reform.yearImplemented
    });
  }
  
  // Add outcome
  steps.push({
    order: order++,
    event: `${accident.fatalities.total} fatalities`,
    type: 'outcome',
    detail: accident.accident.description
  });
  
  return steps.sort((a, b) => a.order - b.order);
}

// ============================================================================
// HEATMAP TRANSFORMERS
// ============================================================================

/** Data cell for correlation heatmap */
export interface HeatmapCell {
  x: string;                 // Category 1 (e.g., accident category)
  y: string;                 // Category 2 (e.g., reform type)
  value: number;             // Correlation strength
  color: string;
}

/**
 * Transform data into correlation heatmap format
 * Shows relationships between accident categories and reform types
 */
export function transformForHeatmap(accidents: ProcessedAccident[]): HeatmapCell[] {
  const categories = ['CFIT', 'midair', 'mechanical', 'weather', 'human_error', 'fire'];
  const reformTypes = ['technology', 'procedure', 'training', 'regulation'];
  
  const matrix: Record<string, Record<string, number>> = {};
  
  // Initialize matrix
  for (const cat of categories) {
    matrix[cat] = {};
    for (const ref of reformTypes) {
      matrix[cat][ref] = 0;
    }
  }
  
  // Count co-occurrences
  for (const accident of accidents) {
    const cat = accident.accident.category;
    if (!categories.includes(cat)) continue;
    
    for (const reform of accident.safetyReforms) {
      if (reformTypes.includes(reform.category)) {
        matrix[cat][reform.category]++;
      }
    }
  }
  
  // Convert to heatmap cells
  const cells: HeatmapCell[] = [];
  const maxValue = Math.max(
    ...Object.values(matrix).flatMap(row => Object.values(row))
  );
  
  for (const cat of categories) {
    for (const ref of reformTypes) {
      const value = matrix[cat][ref];
      const intensity = maxValue > 0 ? value / maxValue : 0;
      
      // Color scale: white (0) → red (high)
      const red = Math.round(255);
      const green = Math.round(255 * (1 - intensity));
      const blue = Math.round(255 * (1 - intensity));
      
      cells.push({
        x: cat,
        y: ref,
        value,
        color: `rgb(${red}, ${green}, ${blue})`
      });
    }
  }
  
  return cells;
}

// ============================================================================
// SUMMARY CARD TRANSFORMERS
// ============================================================================

/** Data for the dashboard summary cards */
export interface SummaryCardData {
  title: string;
  value: string;
  subtitle: string;
  trend: 'up' | 'down' | 'stable';
  trendValue: string;
  icon: string;
}

/**
 * Generate summary card data from accident dataset
 */
export function transformForSummaryCards(
  accidents: ProcessedAccident[],
  stats: PassengerStats[]
): SummaryCardData[] {
  // Total fatalities
  const totalFatalities = accidents.reduce((sum, a) => sum + a.fatalities.total, 0);
  
  // Latest decade fatality rate
  const latestDecade = stats.filter(s => s.year >= 2010);
  const latestRate = latestDecade.length > 0
    ? latestDecade.reduce((sum, s) => sum + s.fatalitiesPerMillionFlights, 0) / latestDecade.length
    : 0;
  
  // 1970s rate for comparison
  const earliestDecade = stats.filter(s => s.year < 1980);
  const earliestRate = earliestDecade.length > 0
    ? earliestDecade.reduce((sum, s) => sum + s.fatalitiesPerMillionFlights, 0) / earliestDecade.length
    : 0;
  
  const improvementPct = earliestRate > 0
    ? Math.round(((earliestRate - latestRate) / earliestRate) * 100)
    : 0;
  
  // Total reforms
  const allReforms = new Set<string>();
  for (const accident of accidents) {
    for (const reform of accident.safetyReforms) {
      allReforms.add(reform.reformId);
    }
  }
  
  // Total passengers (latest year)
  const latestYear = stats[stats.length - 1];
  
  return [
    {
      title: 'Total Fatalities (1975-2025)',
      value: totalFatalities.toLocaleString(),
      subtitle: 'Across all recorded accidents',
      trend: 'down',
      trendValue: `${improvementPct}% reduction in rate`,
      icon: 'skull'
    },
    {
      title: 'Safety Improvement',
      value: `${improvementPct}%`,
      subtitle: 'Reduction in fatalities per million flights',
      trend: 'up',
      trendValue: `From ${Math.round(earliestRate)} to ${Math.round(latestRate)} per million`,
      icon: 'shield'
    },
    {
      title: 'Safety Reforms',
      value: allReforms.size.toString(),
      subtitle: 'Major reforms implemented globally',
      trend: 'up',
      trendValue: 'Each accident drove meaningful change',
      icon: 'lightbulb'
    },
    {
      title: 'Passengers Carried',
      value: latestYear 
        ? `${(latestYear.totalPassengers / 1_000_000_000).toFixed(1)}B`
        : 'N/A',
      subtitle: `Annual passengers (${latestYear?.year || 'latest'})`,
      trend: 'up',
      trendValue: 'Despite growth, safety improved dramatically',
      icon: 'users'
    }
  ];
}

// ============================================================================
// EXPORT UTILITY
// ============================================================================

/**
 * All visualization-ready data in one object
 */
export interface VisualizationData {
  timeline: TimelineSeries[];
  decadeBars: DecadeBarData[];
  scatter: ScatterDataPoint[];
  globe: GlobeDataPoint[];
  reformNetwork: ReformNetworkData;
  heatmap: HeatmapCell[];
  summaryCards: SummaryCardData[];
}

/**
 * Master transform - generates all visualization data at once
 */
export function transformAll(
  accidents: ProcessedAccident[],
  decadeSummaries: DecadeSummary[],
  passengerStats: PassengerStats[]
): VisualizationData {
  return {
    timeline: transformForTimeline(accidents),
    decadeBars: transformForDecadeBars(decadeSummaries),
    scatter: transformForGrowthScatter(passengerStats),
    globe: transformForGlobe(accidents),
    reformNetwork: transformForReformNetwork(accidents),
    heatmap: transformForHeatmap(accidents),
    summaryCards: transformForSummaryCards(accidents, passengerStats)
  };
}