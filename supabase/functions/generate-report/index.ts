/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Generate Report Edge Function
 * =============================================================================
 * 
 * FILE PATH:    supabase/functions/generate-report/index.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Supabase Edge Function for generating NTSB-style investigation reports
 * using Gemini AI. Runs at the edge for low latency. Triggered by dashboard
 * "Generate Report" button or scheduled analysis jobs.
 * 
 * DEPLOYMENT:
 *   supabase functions deploy generate-report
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

// ============================================================================
// CORS HEADERS
// ============================================================================

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// ============================================================================
// TYPES
// ============================================================================

interface ReportRequest {
  accidentId: string;
  reportType: 'preliminary' | 'final' | 'summary';
  includeAI: boolean;
  format: 'markdown' | 'html' | 'pdf';
}

interface AccidentData {
  id: string;
  date: string;
  location_name: string;
  operator: string;
  flight_number: string;
  aircraft_type: string;
  total_fatalities: number;
  category: string;
  description: string;
  primary_factors: string[];
  investigation_agency: string;
  key_findings: string[];
  safety_reforms?: { name: string; description: string }[];
}

// ============================================================================
// MAIN HANDLER
// ============================================================================

serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { accidentId, reportType, includeAI, format } = await req.json() as ReportRequest;

    if (!accidentId) {
      return new Response(
        JSON.stringify({ success: false, error: 'accidentId required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ─── Fetch accident data from Supabase ──────────
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const { data: accidentData, error: accidentError } = await supabase
      .from('accidents')
      .select(`
        *,
        accident_reforms (
          safety_reforms (name, description)
        )
      `)
      .eq('id', accidentId)
      .single();

    if (accidentError || !accidentData) {
      return new Response(
        JSON.stringify({ success: false, error: 'Accident not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ─── Extract reforms ────────────────────────────
    const reforms = accidentData.accident_reforms
      ?.map((ar: { safety_reforms: { name: string; description: string } }) => ar.safety_reforms)
      .filter(Boolean) || [];

    // ─── Generate report ────────────────────────────
    let report: string;

    if (includeAI) {
      report = await generateAIReport(accidentData, reforms, reportType);
    } else {
      report = generateTemplateReport(accidentData, reforms, reportType);
    }

    // ─── Format report ──────────────────────────────
    const formattedReport = formatReport(report, format);

    // ─── Log generation to database ─────────────────
    await supabase.from('generated_reports').insert({
      accident_id: accidentId,
      report_type: reportType,
      format,
      ai_generated: includeAI,
      generated_at: new Date().toISOString(),
    });

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          report: formattedReport,
          accidentId,
          reportType,
          format,
          generatedAt: new Date().toISOString(),
        },
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Report generation error:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// ============================================================================
// REPORT GENERATION
// ============================================================================

/**
 * Generate a report using Gemini AI
 */
async function generateAIReport(
  accident: AccidentData,
  reforms: { name: string; description: string }[],
  type: string
): Promise<string> {
  const apiKey = Deno.env.get('GEMINI_API_KEY');
  
  if (!apiKey) {
    return generateTemplateReport(accident, reforms, type);
  }

  const prompt = buildReportPrompt(accident, reforms, type);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 2048,
          },
        }),
      }
    );

    const result = await response.json();
    return result.candidates?.[0]?.content?.parts?.[0]?.text || 
           generateTemplateReport(accident, reforms, type);

  } catch (error) {
    console.error('Gemini API error:', error);
    return generateTemplateReport(accident, reforms, type);
  }
}

/**
 * Build the prompt for Gemini report generation
 */
function buildReportPrompt(
  accident: AccidentData,
  reforms: { name: string; description: string }[],
  type: string
): string {
  const typeLabel = type === 'preliminary' ? 'PRELIMINARY' : 
                    type === 'summary' ? 'SUMMARY' : 'FINAL';

  return `Generate a ${typeLabel} NTSB-style aviation accident investigation report.

ACCIDENT DATA:
- Date: ${accident.date}
- Location: ${accident.location_name}
- Operator: ${accident.operator}
- Flight: ${accident.flight_number}
- Aircraft: ${accident.aircraft_type}
- Fatalities: ${accident.total_fatalities}
- Category: ${accident.category}
- Description: ${accident.description}
- Primary Factors: ${accident.primary_factors?.join(', ')}
- Investigation Agency: ${accident.investigation_agency}
- Key Findings: ${accident.key_findings?.join(', ')}

SAFETY REFORMS TRIGGERED:
${reforms.map(r => `- ${r.name}: ${r.description}`).join('\n')}

FORMAT THE REPORT WITH THESE SECTIONS:
1. SYNOPSIS - Brief overview (2-3 sentences)
2. FACTUAL INFORMATION - History of flight, injuries, damage
3. ANALYSIS - Detailed examination of factors
4. PROBABLE CAUSE - The determined cause(s)
5. SAFETY RECOMMENDATIONS - Reforms implemented or recommended
6. LEGACY - How this accident changed aviation safety

Write in formal NTSB report style. Be technically accurate and professional.`;
}

/**
 * Generate a template-based report (no AI)
 */
function generateTemplateReport(
  accident: AccidentData,
  reforms: { name: string; description: string }[],
  type: string
): string {
  const typeLabel = type === 'preliminary' ? 'PRELIMINARY' :
                    type === 'summary' ? 'SUMMARY' : 'FINAL';

  return `# ${typeLabel} AVIATION ACCIDENT REPORT

## SYNOPSIS
On ${accident.date}, ${accident.operator} Flight ${accident.flight_number}, 
a ${accident.aircraft_type}, was involved in a fatal accident near 
${accident.location_name}. The accident resulted in 
${accident.total_fatalities} fatalities.

## FACTUAL INFORMATION
- **Date:** ${accident.date}
- **Location:** ${accident.location_name}
- **Operator:** ${accident.operator}
- **Flight Number:** ${accident.flight_number}
- **Aircraft Type:** ${accident.aircraft_type}
- **Category:** ${accident.category}

## DESCRIPTION
${accident.description}

## PRIMARY FACTORS
${accident.primary_factors?.map((f: string) => `- ${f}`).join('\n') || 'N/A'}

## INVESTIGATION
- **Agency:** ${accident.investigation_agency}
${accident.key_findings?.map((f: string) => `- ${f}`).join('\n') || '- N/A'}

## SAFETY REFORMS TRIGGERED
${reforms.length > 0 
  ? reforms.map(r => `- **${r.name}:** ${r.description}`).join('\n')
  : '- No specific reforms documented'}

## LEGACY
This accident contributed to the continuous improvement of aviation safety 
through the reforms listed above. Each tragedy in aviation history has 
driven the industry toward making flying the safest form of transportation.

---
*Report generated by Aviation Safety WebApp on ${new Date().toISOString()}*`;
}

// ============================================================================
// FORMAT CONVERSION
// ============================================================================

/**
 * Convert markdown report to requested format
 */
function formatReport(report: string, format: string): string {
  switch (format) {
    case 'html':
      return convertMarkdownToHTML(report);
    
    case 'pdf':
      // In production, use a PDF generation service
      return report; // Return markdown with PDF flag
    
    default:
      return report; // Return raw markdown
  }
}

/**
 * Simple markdown to HTML conversion
 */
function convertMarkdownToHTML(markdown: string): string {
  return markdown
    .replace(/^# (.*$)/gm, '<h1>$1</h1>')
    .replace(/^## (.*$)/gm, '<h2>$1</h2>')
    .replace(/^### (.*$)/gm, '<h3>$1</h3>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/^- (.*$)/gm, '<li>$1</li>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(.+)$/gm, (match) => {
      if (!match.startsWith('<')) return `<p>${match}</p>`;
      return match;
    });
}