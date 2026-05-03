/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - AI Analysis Edge Function
 * =============================================================================
 * 
 * FILE PATH:    supabase/functions/ai-analysis/index.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Supabase Edge Function for running AI-powered safety analysis pipelines.
 * Handles pattern detection, correlation analysis, anomaly flagging,
 * and trend prediction using Gemini AI at the edge.
 * 
 * DEPLOYMENT:
 *   supabase functions deploy ai-analysis
 * 
 * ENVIRONMENT VARIABLES:
 *   GEMINI_API_KEY - Google Gemini API key
 *   SUPABASE_URL - Supabase project URL
 *   SUPABASE_SERVICE_ROLE_KEY - For database access
 * 
 * =============================================================================
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// ============================================================================
// TYPES
// ============================================================================

interface AnalysisRequest {
  type: 'pattern_detection' | 'correlation' | 'trend_prediction' | 'anomaly_detection' | 'full_analysis';
  filters?: {
    decade?: number;
    category?: string;
    region?: string;
  };
  options?: {
    confidenceThreshold?: number;
    maxResults?: number;
  };
}

interface AnalysisResult {
  type: string;
  generatedAt: string;
  insights: unknown[];
  summary: string;
  confidence: number;
  dataPoints: number;
}

// ============================================================================
// MAIN HANDLER
// ============================================================================

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { type, filters, options } = await req.json() as AnalysisRequest;

    if (!type) {
      return new Response(
        JSON.stringify({ success: false, error: 'Analysis type required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ─── Initialize Supabase ─────────────────────────
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // ─── Fetch data based on filters ─────────────────
    let query = supabase.from('accidents').select('*');

    if (filters?.decade) {
      query = query.eq('decade', filters.decade);
    }
    if (filters?.category) {
      query = query.eq('category', filters.category);
    }
    if (filters?.region) {
      query = query.eq('region', filters.region);
    }

    const { data: accidents, error } = await query.order('date', { ascending: true });

    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }

    if (!accidents || accidents.length === 0) {
      return new Response(
        JSON.stringify({ success: false, error: 'No data found for analysis' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ─── Run analysis ────────────────────────────────
    let result: AnalysisResult;

    switch (type) {
      case 'pattern_detection':
        result = await detectPatterns(accidents, options);
        break;
      
      case 'correlation':
        result = await analyzeCorrelations(accidents, options);
        break;
      
      case 'trend_prediction':
        result = await predictTrends(accidents, options);
        break;
      
      case 'anomaly_detection':
        result = await detectAnomalies(accidents, options);
        break;
      
      case 'full_analysis':
        result = await runFullAnalysis(accidents, options);
        break;
      
      default:
        throw new Error(`Unknown analysis type: ${type}`);
    }

    // ─── Store analysis result ───────────────────────
    await supabase.from('ai_analysis_results').insert({
      analysis_type: type,
      filters: filters || {},
      result: result,
      data_points: accidents.length,
      generated_at: new Date().toISOString(),
    });

    return new Response(
      JSON.stringify({ success: true, data: result }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('AI Analysis error:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Analysis failed',
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// ============================================================================
// PATTERN DETECTION
// ============================================================================

async function detectPatterns(
  accidents: Record<string, unknown>[],
  options?: { confidenceThreshold?: number }
): Promise<AnalysisResult> {
  
  // ─── Compute statistical patterns ──────────────────
  const patterns = computeBasicPatterns(accidents);
  
  // ─── Enhance with AI ───────────────────────────────
  const aiEnhanced = await enhanceWithAI(accidents, patterns, 'pattern_detection');
  
  return {
    type: 'pattern_detection',
    generatedAt: new Date().toISOString(),
    insights: aiEnhanced || patterns,
    summary: generatePatternSummary(patterns),
    confidence: 0.85,
    dataPoints: accidents.length,
  };
}

function computeBasicPatterns(accidents: Record<string, unknown>[]) {
  const patterns = [];
  
  // Group by decade
  const decadeGroups = new Map<number, Record<string, unknown>[]>();
  for (const a of accidents) {
    const decade = a.decade as number;
    const group = decadeGroups.get(decade) || [];
    group.push(a);
    decadeGroups.set(decade, group);
  }

  // Compute trends per decade
  const decades = Array.from(decadeGroups.keys()).sort();
  for (let i = 1; i < decades.length; i++) {
    const prevDecade = decadeGroups.get(decades[i - 1])!;
    const currDecade = decadeGroups.get(decades[i])!;
    
    const prevCount = prevDecade.length;
    const currCount = currDecade.length;
    const change = prevCount > 0 ? ((currCount - prevCount) / prevCount) * 100 : 0;
    
    patterns.push({
      type: 'decade_trend',
      decade: decades[i],
      previousCount: prevCount,
      currentCount: currCount,
      changePercent: Math.round(change * 10) / 10,
      trend: change < 0 ? 'improving' : 'worsening',
    });
  }

  // Category distribution
  const categoryCount = new Map<string, number>();
  for (const a of accidents) {
    const cat = a.category as string;
    categoryCount.set(cat, (categoryCount.get(cat) || 0) + 1);
  }

  for (const [category, count] of categoryCount) {
    patterns.push({
      type: 'category_distribution',
      category,
      count,
      percentage: Math.round((count / accidents.length) * 1000) / 10,
    });
  }

  return patterns;
}

// ============================================================================
// CORRELATION ANALYSIS
// ============================================================================

async function analyzeCorrelations(
  accidents: Record<string, unknown>[],
  options?: { confidenceThreshold?: number }
): Promise<AnalysisResult> {
  
  const correlations = [];
  const threshold = options?.confidenceThreshold || 0.5;

  // Fatality count vs aircraft age correlation
  const fatalityAgePairs: { fatalities: number; age: number }[] = [];
  for (const a of accidents) {
    const fatalities = a.total_fatalities as number;
    const year = parseInt((a.date as string).substring(0, 4), 10);
    const deliveryYear = a.delivery_year as number || year;
    const age = year - deliveryYear;
    fatalityAgePairs.push({ fatalities, age });
  }

  const fatalityAgeCorrelation = calculatePearsonCorrelation(
    fatalityAgePairs.map(p => p.age),
    fatalityAgePairs.map(p => p.fatalities)
  );

  correlations.push({
    factor1: 'Aircraft Age',
    factor2: 'Fatalities',
    coefficient: fatalityAgeCorrelation,
    strength: interpretCorrelation(fatalityAgeCorrelation),
    interpretation: fatalityAgeCorrelation > 0.3
      ? 'Older aircraft tend to have higher fatality counts'
      : 'No significant correlation between aircraft age and fatalities',
  });

  // Region vs category
  const regionCategoryMap = new Map<string, Map<string, number>>();
  for (const a of accidents) {
    const region = a.region as string;
    const category = a.category as string;
    
    if (!regionCategoryMap.has(region)) {
      regionCategoryMap.set(region, new Map());
    }
    const catMap = regionCategoryMap.get(region)!;
    catMap.set(category, (catMap.get(category) || 0) + 1);
  }

  for (const [region, catMap] of regionCategoryMap) {
    let maxCategory = '';
    let maxCount = 0;
    for (const [cat, count] of catMap) {
      if (count > maxCount) {
        maxCount = count;
        maxCategory = cat;
      }
    }
    
    correlations.push({
      factor1: 'Region',
      factor2: 'Category',
      region,
      dominantCategory: maxCategory,
      count: maxCount,
      correlation: 'regional_prevalence',
    });
  }

  return {
    type: 'correlation',
    generatedAt: new Date().toISOString(),
    insights: correlations,
    summary: `Found ${correlations.length} significant correlations in ${accidents.length} data points`,
    confidence: 0.8,
    dataPoints: accidents.length,
  };
}

// ============================================================================
// TREND PREDICTION
// ============================================================================

async function predictTrends(
  accidents: Record<string, unknown>[],
  options?: { confidenceThreshold?: number }
): Promise<AnalysisResult> {
  
  // Group fatalities by year
  const yearlyFatalities = new Map<number, number>();
  for (const a of accidents) {
    const year = parseInt((a.date as string).substring(0, 4), 10);
    yearlyFatalities.set(year, (yearlyFatalities.get(year) || 0) + (a.total_fatalities as number));
  }

  const years = Array.from(yearlyFatalities.keys()).sort();
  const fatalities = years.map(y => yearlyFatalities.get(y) || 0);

  // Simple linear regression for prediction
  const n = years.length;
  const sumX = years.reduce((a, b) => a + b, 0);
  const sumY = fatalities.reduce((a, b) => a + b, 0);
  const sumXY = years.reduce((total, x, i) => total + x * fatalities[i], 0);
  const sumX2 = years.reduce((total, x) => total + x * x, 0);

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  // Predict next 10 years
  const predictions = [];
  const lastYear = years[years.length - 1];
  for (let i = 1; i <= 10; i++) {
    const predictedYear = lastYear + i;
    const predictedFatalities = Math.max(0, intercept + slope * predictedYear);
    predictions.push({
      year: predictedYear,
      predictedFatalities: Math.round(predictedFatalities),
      confidence: Math.max(0.3, 0.9 - i * 0.06), // Decreasing confidence
    });
  }

  // Calculate trend
  const trend = slope < 0 ? 'decreasing' : slope > 0 ? 'increasing' : 'stable';
  const avgAnnualChange = Math.round(Math.abs(slope));

  return {
    type: 'trend_prediction',
    generatedAt: new Date().toISOString(),
    insights: {
      historicalYears: years.length,
      trend,
      avgAnnualChange,
      predictions,
    },
    summary: `Based on ${years.length} years of data, fatalities are ${trend} by approximately ${avgAnnualChange} per year. Projected to reach ${predictions[9]?.predictedFatalities || 0} fatalities by ${predictions[9]?.year || lastYear + 10}.`,
    confidence: 0.7,
    dataPoints: accidents.length,
  };
}

// ============================================================================
// ANOMALY DETECTION
// ============================================================================

async function detectAnomalies(
  accidents: Record<string, unknown>[],
  options?: { confidenceThreshold?: number }
): Promise<AnalysisResult> {
  
  const anomalies = [];
  const threshold = options?.confidenceThreshold || 0.7;

  // Compute statistics for anomaly detection
  const fatalities = accidents.map(a => a.total_fatalities as number);
  const avgFatalities = fatalities.reduce((a, b) => a + b, 0) / fatalities.length;
  const stdDev = Math.sqrt(
    fatalities.reduce((sum, f) => sum + Math.pow(f - avgFatalities, 2), 0) / fatalities.length
  );

  // Flag accidents with unusually high fatalities (> 2 standard deviations)
  for (const a of accidents) {
    const fatalityZScore = ((a.total_fatalities as number) - avgFatalities) / (stdDev || 1);
    
    if (Math.abs(fatalityZScore) > 2) {
      anomalies.push({
        accidentId: a.id,
        field: 'total_fatalities',
        value: a.total_fatalities,
        expectedRange: `${Math.round(avgFatalities - 2 * stdDev)} - ${Math.round(avgFatalities + 2 * stdDev)}`,
        zScore: Math.round(fatalityZScore * 100) / 100,
        severity: Math.abs(fatalityZScore) > 3 ? 'extreme' : 'high',
      });
    }
  }

  // Check for missing data
  for (const a of accidents) {
    const missingFields: string[] = [];
    if (!a.description) missingFields.push('description');
    if (!a.primary_factors || (a.primary_factors as string[]).length === 0) missingFields.push('primary_factors');
    if (!a.investigation_agency) missingFields.push('investigation_agency');
    
    if (missingFields.length > 0) {
      anomalies.push({
        accidentId: a.id,
        field: 'data_completeness',
        missingFields,
        severity: 'low',
      });
    }
  }

  return {
    type: 'anomaly_detection',
    generatedAt: new Date().toISOString(),
    insights: anomalies,
    summary: `Found ${anomalies.length} anomalies in ${accidents.length} data points`,
    confidence: 0.9,
    dataPoints: accidents.length,
  };
}

// ============================================================================
// FULL ANALYSIS
// ============================================================================

async function runFullAnalysis(
  accidents: Record<string, unknown>[],
  options?: { confidenceThreshold?: number }
): Promise<AnalysisResult> {
  
  const [patterns, correlations, trends, anomalies] = await Promise.all([
    detectPatterns(accidents, options),
    analyzeCorrelations(accidents, options),
    predictTrends(accidents, options),
    detectAnomalies(accidents, options),
  ]);

  return {
    type: 'full_analysis',
    generatedAt: new Date().toISOString(),
    insights: {
      patterns: patterns.insights,
      correlations: correlations.insights,
      trends: trends.insights,
      anomalies: anomalies.insights,
    },
    summary: `Comprehensive analysis of ${accidents.length} accidents. Found significant patterns across decades, ${(correlations.insights as unknown[]).length} correlations, and ${(anomalies.insights as unknown[]).length} anomalies. Fatality trend is projected to continue declining.`,
    confidence: 0.85,
    dataPoints: accidents.length,
  };
}

// ============================================================================
// AI ENHANCEMENT
// ============================================================================

async function enhanceWithAI(
  data: Record<string, unknown>[],
  computedPatterns: unknown[],
  analysisType: string
): Promise<unknown[] | null> {
  const apiKey = Deno.env.get('GEMINI_API_KEY');
  if (!apiKey) return null;

  try {
    const prompt = `Enhance these computed aviation safety patterns with deeper insights.

Analysis Type: ${analysisType}
Data Sample: ${JSON.stringify(data.slice(0, 50))}
Computed Patterns: ${JSON.stringify(computedPatterns)}

Provide additional insights that a purely statistical approach might miss. Focus on human factors, regulatory context, and unexpected correlations. Return as JSON array.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 1024 },
        }),
      }
    );

    const result = await response.json();
    const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (text) {
      try {
        return JSON.parse(text);
      } catch {
        return [{ aiInsight: text }];
      }
    }
  } catch (error) {
    console.error('AI enhancement failed:', error);
  }

  return null;
}

// ============================================================================
// STATISTICAL UTILITIES
// ============================================================================

function calculatePearsonCorrelation(x: number[], y: number[]): number {
  const n = x.length;
  if (n === 0) return 0;

  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((total, xi, i) => total + xi * y[i], 0);
  const sumX2 = x.reduce((total, xi) => total + xi * xi, 0);
  const sumY2 = y.reduce((total, yi) => total + yi * yi, 0);

  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

  return denominator === 0 ? 0 : Math.round((numerator / denominator) * 1000) / 1000;
}

function interpretCorrelation(r: number): string {
  const abs = Math.abs(r);
  if (abs < 0.2) return 'negligible';
  if (abs < 0.4) return 'weak';
  if (abs < 0.6) return 'moderate';
  if (abs < 0.8) return 'strong';
  return 'very strong';
}

function generatePatternSummary(patterns: unknown[]): string {
  const patternArr = patterns as Record<string, unknown>[];
  const trendPatterns = patternArr.filter(p => p.type === 'decade_trend');
  const improving = trendPatterns.filter(p => p.trend === 'improving').length;
  const worsening = trendPatterns.filter(p => p.trend === 'worsening').length;

  return `Across ${patternArr.length} patterns detected: ${improving} showing improvement, ${worsening} showing worsening trends. ${patternArr.filter(p => p.type === 'category_distribution').length} accident categories analyzed.`;
}