/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Validate Data Edge Function
 * =============================================================================
 * 
 * FILE PATH:    supabase/functions/validate-data/index.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Supabase Edge Function for AI-powered data quality validation.
 * Uses Gemini to detect anomalies, inconsistencies, and missing data
 * in the accident dataset. Provides fix suggestions and quality scores.
 * 
 * DEPLOYMENT:
 *   supabase functions deploy validate-data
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

interface ValidationRequest {
  scope: 'all' | 'recent' | 'single';
  accidentId?: string;
  autoFix?: boolean;
  checkTypes?: ('completeness' | 'consistency' | 'accuracy' | 'duplicates')[];
}

interface ValidationIssue {
  accidentId: string;
  field: string;
  issue: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  currentValue: unknown;
  suggestedValue?: unknown;
  confidence: number;
  aiAnalysis?: string;
}

interface ValidationReport {
  totalRecords: number;
  validRecords: number;
  issuesFound: number;
  issuesBySeverity: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  issues: ValidationIssue[];
  overallQualityScore: number;
  recommendations: string[];
}

// ============================================================================
// MAIN HANDLER
// ============================================================================

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { scope, accidentId, autoFix, checkTypes } = await req.json() as ValidationRequest;

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // ─── Fetch data to validate ──────────────────────
    let query = supabase.from('accidents').select('*');

    if (scope === 'single' && accidentId) {
      query = query.eq('id', accidentId);
    } else if (scope === 'recent') {
      query = query.order('created_at', { ascending: false }).limit(100);
    }

    const { data: accidents, error } = await query;

    if (error) throw new Error(`Database error: ${error.message}`);
    if (!accidents || accidents.length === 0) {
      return new Response(
        JSON.stringify({ success: false, error: 'No data found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ─── Run validation checks ───────────────────────
    const issues: ValidationIssue[] = [];
    const checksToRun = checkTypes || ['completeness', 'consistency', 'accuracy', 'duplicates'];

    for (const check of checksToRun) {
      switch (check) {
        case 'completeness':
          issues.push(...checkCompleteness(accidents));
          break;
        case 'consistency':
          issues.push(...checkConsistency(accidents));
          break;
        case 'accuracy':
          issues.push(...checkAccuracy(accidents));
          break;
        case 'duplicates':
          issues.push(...checkDuplicates(accidents));
          break;
      }
    }

    // ─── Enhance with AI ─────────────────────────────
    const aiInsights = await getAIInsights(accidents, issues);

    // ─── Build report ────────────────────────────────
    const severityCounts = {
      critical: issues.filter(i => i.severity === 'critical').length,
      high: issues.filter(i => i.severity === 'high').length,
      medium: issues.filter(i => i.severity === 'medium').length,
      low: issues.filter(i => i.severity === 'low').length,
    };

    const validRecords = accidents.length - 
      new Set(issues.filter(i => i.severity === 'critical').map(i => i.accidentId)).size;

    const qualityScore = calculateQualityScore(accidents.length, severityCounts);

    const report: ValidationReport = {
      totalRecords: accidents.length,
      validRecords,
      issuesFound: issues.length,
      issuesBySeverity: severityCounts,
      issues,
      overallQualityScore: qualityScore,
      recommendations: aiInsights?.recommendations || generateRecommendations(issues),
    };

    // ─── Auto-fix if enabled ─────────────────────────
    if (autoFix && issues.length > 0) {
      const fixResults = await autoFixIssues(supabase, issues);
      return new Response(
        JSON.stringify({ success: true, data: { report, fixes: fixResults } }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, data: report }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Validation error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : 'Validation failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// ============================================================================
// COMPLETENESS CHECK
// ============================================================================

function checkCompleteness(accidents: Record<string, unknown>[]): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  const requiredFields = [
    'date', 'location_name', 'aircraft_type', 'operator',
    'flight_number', 'total_fatalities', 'category', 'description'
  ];

  const recommendedFields = [
    'latitude', 'longitude', 'registration', 'phase',
    'investigation_agency', 'key_findings'
  ];

  for (const accident of accidents) {
    // Check required fields
    for (const field of requiredFields) {
      if (!accident[field] || accident[field] === '') {
        issues.push({
          accidentId: accident.id as string,
          field,
          issue: `Missing required field: ${field}`,
          severity: 'critical',
          currentValue: null,
          confidence: 1.0,
        });
      }
    }

    // Check recommended fields
    for (const field of recommendedFields) {
      if (!accident[field] || accident[field] === '') {
        issues.push({
          accidentId: accident.id as string,
          field,
          issue: `Missing recommended field: ${field}`,
          severity: 'medium',
          currentValue: null,
          confidence: 0.8,
        });
      }
    }

    // Check arrays aren't empty
    if (Array.isArray(accident.primary_factors) && accident.primary_factors.length === 0) {
      issues.push({
        accidentId: accident.id as string,
        field: 'primary_factors',
        issue: 'Primary factors array is empty',
        severity: 'high',
        currentValue: [],
        confidence: 0.9,
      });
    }
  }

  return issues;
}

// ============================================================================
// CONSISTENCY CHECK
// ============================================================================

function checkConsistency(accidents: Record<string, unknown>[]): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  for (const accident of accidents) {
    // Check date consistency with decade
    if (accident.date && accident.decade !== undefined) {
      const year = parseInt((accident.date as string).substring(0, 4), 10);
      const expectedDecade = Math.floor(year / 10) * 10;
      
      if (accident.decade !== expectedDecade) {
        issues.push({
          accidentId: accident.id as string,
          field: 'decade',
          issue: `Decade mismatch: stored=${accident.decade}, computed=${expectedDecade}`,
          severity: 'high',
          currentValue: accident.decade,
          suggestedValue: expectedDecade,
          confidence: 1.0,
        });
      }
    }

    // Check fatality consistency
    const total = accident.total_fatalities as number;
    const crew = (accident.crew_fatalities as number) || 0;
    const passengers = (accident.passenger_fatalities as number) || 0;

    if (crew + passengers > 0 && Math.abs(total - (crew + passengers)) > 2) {
      issues.push({
        accidentId: accident.id as string,
        field: 'fatalities',
        issue: `Fatality sum mismatch: crew(${crew}) + passengers(${passengers}) ≠ total(${total})`,
        severity: 'high',
        currentValue: { total, crew, passengers },
        confidence: 0.95,
      });
    }

    // Check location vs region consistency
    const region = accident.region as string;
    const validRegions = [
      'North America', 'South America', 'Europe', 'Asia',
      'Africa', 'Middle East', 'Oceania',
      'Atlantic Ocean', 'Pacific Ocean', 'Indian Ocean',
    ];

    if (region && !validRegions.includes(region)) {
      issues.push({
        accidentId: accident.id as string,
        field: 'region',
        issue: `Invalid region: "${region}"`,
        severity: 'medium',
        currentValue: region,
        confidence: 0.9,
      });
    }
  }

  return issues;
}

// ============================================================================
// ACCURACY CHECK
// ============================================================================

function checkAccuracy(accidents: Record<string, unknown>[]): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  for (const accident of accidents) {
    // Validate coordinates
    const lat = accident.latitude as number;
    const lng = accident.longitude as number;

    if (lat !== undefined && (lat < -90 || lat > 90)) {
      issues.push({
        accidentId: accident.id as string,
        field: 'latitude',
        issue: `Latitude out of range: ${lat}`,
        severity: 'critical',
        currentValue: lat,
        confidence: 1.0,
      });
    }

    if (lng !== undefined && (lng < -180 || lng > 180)) {
      issues.push({
        accidentId: accident.id as string,
        field: 'longitude',
        issue: `Longitude out of range: ${lng}`,
        severity: 'critical',
        currentValue: lng,
        confidence: 1.0,
      });
    }

    // Zero coordinates flag
    if (lat === 0 && lng === 0) {
      issues.push({
        accidentId: accident.id as string,
        field: 'coordinates',
        issue: 'Coordinates are 0,0 (likely placeholder)',
        severity: 'high',
        currentValue: { lat, lng },
        confidence: 0.85,
      });
    }

    // Validate year range
    if (accident.date) {
      const year = parseInt((accident.date as string).substring(0, 4), 10);
      if (year < 1975 || year > 2025) {
        issues.push({
          accidentId: accident.id as string,
          field: 'date',
          issue: `Year ${year} outside expected range (1975-2025)`,
          severity: 'high',
          currentValue: accident.date,
          confidence: 0.95,
        });
      }
    }

    // Validate fatality numbers
    const fatalities = accident.total_fatalities as number;
    if (fatalities !== undefined && fatalities < 0) {
      issues.push({
        accidentId: accident.id as string,
        field: 'total_fatalities',
        issue: `Negative fatality count: ${fatalities}`,
        severity: 'critical',
        currentValue: fatalities,
        confidence: 1.0,
      });
    }
  }

  return issues;
}

// ============================================================================
// DUPLICATE CHECK
// ============================================================================

function checkDuplicates(accidents: Record<string, unknown>[]): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const seen = new Map<string, string>();

  for (const accident of accidents) {
    // Create a fingerprint: date + operator + flight_number
    const fingerprint = `${accident.date}_${accident.operator}_${accident.flight_number}`;

    if (seen.has(fingerprint)) {
      issues.push({
        accidentId: accident.id as string,
        field: 'duplicate',
        issue: `Possible duplicate of accident ${seen.get(fingerprint)}`,
        severity: 'high',
        currentValue: fingerprint,
        confidence: 0.8,
        aiAnalysis: 'Similar date, operator, and flight number combination detected',
      });
    } else {
      seen.set(fingerprint, accident.id as string);
    }
  }

  return issues;
}

// ============================================================================
// AI INSIGHTS
// ============================================================================

async function getAIInsights(
  accidents: Record<string, unknown>[],
  issues: ValidationIssue[]
): Promise<{ recommendations: string[] } | null> {
  const apiKey = Deno.env.get('GEMINI_API_KEY');
  if (!apiKey) return null;

  try {
    const prompt = `Review these data quality issues found in an aviation accident database.

Total records: ${accidents.length}
Issues found: ${issues.length}

Issue summary:
${issues.slice(0, 20).map(i => `- [${i.severity}] ${i.field}: ${i.issue}`).join('\n')}

Provide:
1. Overall assessment of data quality
2. Top 3-5 recommendations for improving data quality
3. Any systematic issues you detect

Respond in JSON:
{
  "recommendations": ["recommendation1", "recommendation2", ...]
}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 500 },
        }),
      }
    );

    const result = await response.json();
    const text = result.candidates?.[0]?.content?.parts?.[0]?.text;

    if (text) {
      try {
        return JSON.parse(text);
      } catch {
        return { recommendations: [text] };
      }
    }
  } catch (error) {
    console.error('AI insights error:', error);
  }

  return null;
}

// ============================================================================
// AUTO-FIX
// ============================================================================

async function autoFixIssues(
  supabase: ReturnType<typeof createClient>,
  issues: ValidationIssue[]
): Promise<{ fixed: number; failed: number; errors: string[] }> {
  let fixed = 0;
  let failed = 0;
  const errors: string[] = [];

  for (const issue of issues) {
    if (!issue.suggestedValue) continue;

    try {
      const { error } = await supabase
        .from('accidents')
        .update({ [issue.field]: issue.suggestedValue })
        .eq('id', issue.accidentId);

      if (error) {
        failed++;
        errors.push(`${issue.accidentId}: ${error.message}`);
      } else {
        fixed++;
      }
    } catch (err) {
      failed++;
      errors.push(`${issue.accidentId}: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  }

  return { fixed, failed, errors };
}

// ============================================================================
// UTILITIES
// ============================================================================

function calculateQualityScore(
  total: number,
  severityCounts: { critical: number; high: number; medium: number; low: number }
): number {
  if (total === 0) return 100;

  const deductions = 
    severityCounts.critical * 20 +
    severityCounts.high * 10 +
    severityCounts.medium * 5 +
    severityCounts.low * 1;

  return Math.max(0, Math.round(100 - (deductions / total) * 100));
}

function generateRecommendations(issues: ValidationIssue[]): string[] {
  const recommendations: string[] = [];
  
  const hasCriticalIssues = issues.some(i => i.severity === 'critical');
  const hasHighIssues = issues.some(i => i.severity === 'high');
  const completenessIssues = issues.filter(i => i.issue.startsWith('Missing'));
  const coordinateIssues = issues.filter(i => i.field === 'coordinates' || i.field === 'latitude' || i.field === 'longitude');

  if (hasCriticalIssues) {
    recommendations.push('Address critical issues immediately - these affect data integrity');
  }
  if (completenessIssues.length > 0) {
    recommendations.push(`Fill in ${completenessIssues.length} missing required fields`);
  }
  if (coordinateIssues.length > 0) {
    recommendations.push('Verify and correct geographic coordinates for affected records');
  }
  if (hasHighIssues) {
    recommendations.push('Review high-severity issues and verify against original sources');
  }
  if (recommendations.length === 0) {
    recommendations.push('Data quality is good - continue regular validation');
  }

  return recommendations;
}