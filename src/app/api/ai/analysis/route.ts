/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - AI Analysis API Route
 * =============================================================================
 * 
 * FILE PATH:    src/app/api/ai/analysis/route.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * API route for Gemini-powered data analysis. Handles pattern detection,
 * correlation analysis, investigation evaluation, and reform effectiveness
 * scoring for the simulation features.
 * 
 * DEPENDENCIES:
 * - src/lib/ai/gemini-client.ts
 * 
 * =============================================================================
 */

import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, data, context } = body;

    if (!type) {
      return NextResponse.json(
        { success: false, error: 'Analysis type required' },
        { status: 400 }
      );
    }

    let result: unknown;

    switch (type) {

      // ─── Pattern Detection ────────────────────────────
      case 'pattern_detection': {
        const prompt = `As an aviation safety data analyst, examine this accident dataset and identify significant patterns, trends, and correlations.

Data: ${JSON.stringify(data)}

Analyze:
1. Are there accident categories that have declined more than others?
2. What time periods show the most dramatic safety improvements?
3. Are there any non-obvious correlations between factors (e.g., weather + region + aircraft age)?
4. What anomalies or outliers deserve further investigation?

Provide your analysis in JSON format:
{
  "patterns": [{"name": "", "description": "", "significance": "high|medium|low"}],
  "correlations": [{"factor1": "", "factor2": "", "strength": 0.0, "description": ""}],
  "anomalies": [{"description": "", "possibleExplanation": ""}],
  "summary": ""
}`;

        result = await callGemini(prompt);
        break;
      }

      // ─── Trend Prediction ─────────────────────────────
      case 'trend_prediction': {
        const prompt = `Based on 50 years of aviation safety data, predict future trends.

Historical data: ${JSON.stringify(data)}

Predict:
1. What will the fatal accident rate be in 2030 and 2040?
2. Which accident categories will be virtually eliminated?
3. What new safety challenges might emerge (e.g., automation, drones, space traffic)?
4. What reforms would have the greatest impact in the next decade?

Provide analysis in JSON format with confidence intervals where possible.`;

        result = await callGemini(prompt);
        break;
      }

      // ─── Investigation Evaluation ─────────────────────
      case 'evaluate_investigation': {
        const { accidentId, evidence, hypotheses, timeElapsed } = body;

        const prompt = `You are evaluating a user's aircraft accident investigation simulation.

Accident context: ${accidentId}
Evidence collected: ${JSON.stringify(evidence)}
Hypotheses formed: ${JSON.stringify(hypotheses)}
Investigation time: ${timeElapsed} minutes

Evaluate:
1. How thorough was the evidence collection? (0-100)
2. How accurate are the hypotheses compared to the actual findings?
3. What key evidence did they miss?
4. What bonus score should they receive? (0-50 points)

Respond in JSON:
{
  "thoroughnessScore": 0,
  "accuracyScore": 0,
  "missedEvidence": [""],
  "bonusScore": 0,
  "feedback": ""
}`;

        result = await callGemini(prompt);
        break;
      }

      // ─── Reform Evaluation ────────────────────────────
      case 'evaluate_reforms': {
        const { scenario, proposedReforms, budget } = body;

        const prompt = `Evaluate the following proposed aviation safety reforms for a given scenario.

Scenario: ${scenario}
Proposed reforms: ${JSON.stringify(proposedReforms)}
Available budget: $${(budget / 1000000).toFixed(0)}M

Evaluate each reform on:
1. Feasibility (0-10)
2. Potential lives saved (estimated number)
3. Cost-effectiveness (lives saved per million dollars)
4. Implementation timeline (years)

Rank the reforms and provide a final score (0-100) and feedback.

Respond in JSON:
{
  "reformEvaluations": [{"name": "", "feasibility": 0, "livesSaved": 0, "costEffectiveness": 0, "timeline": 0}],
  "overallScore": 0,
  "evaluation": ""
}`;

        result = await callGemini(prompt);
        break;
      }

      // ─── Correlation Analysis ─────────────────────────
      case 'correlation': {
        const prompt = `Analyze the correlation between aviation safety metrics.

Data: ${JSON.stringify(data)}

Calculate and interpret correlations between:
- Passenger growth vs fatal accident rate
- Reform implementation vs accident reduction
- Aircraft age vs mechanical failure probability
- Region vs accident category prevalence

Respond in JSON with correlation coefficients and interpretations.`;

        result = await callGemini(prompt);
        break;
      }

      // ─── Anomaly Detection ────────────────────────────
      case 'anomaly_detection': {
        const prompt = `Review this accident data for potential data quality issues.

Data: ${JSON.stringify(data)}

Check for:
1. Unusual fatality numbers for the aircraft type
2. Dates outside expected range (1975-2025)
3. Inconsistent location coordinates
4. Mismatched operators and aircraft types
5. Missing critical fields

Respond in JSON:
{
  "anomalies": [{"field": "", "value": "", "expectedRange": "", "confidence": 0.0, "suggestion": ""}],
  "dataQualityScore": 0,
  "recommendations": [""]
}`;

        result = await callGemini(prompt);
        break;
      }

      default:
        return NextResponse.json(
          { success: false, error: `Unknown analysis type: ${type}` },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      data: result,
    });

  } catch (error) {
    console.error('AI Analysis API error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Analysis failed',
      },
      { status: 500 }
    );
  }
}

// ============================================================================
// GEMINI API CALL
// ============================================================================

async function callGemini(prompt: string): Promise<unknown> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    // Return mock analysis for development
    return generateMockAnalysis(prompt);
  }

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
    const text = result.candidates?.[0]?.content?.parts?.[0]?.text || '';

    // Try to parse JSON from response
    try {
      return JSON.parse(text);
    } catch {
      return { rawAnalysis: text };
    }

  } catch (error) {
    console.error('Gemini API error:', error);
    return generateMockAnalysis(prompt);
  }
}

// ============================================================================
// MOCK ANALYSIS FOR DEVELOPMENT
// ============================================================================

function generateMockAnalysis(prompt: string): unknown {
  if (prompt.includes('evaluate_investigation')) {
    return {
      thoroughnessScore: 75,
      accuracyScore: 80,
      missedEvidence: [
        'CVR (Cockpit Voice Recorder) analysis',
        'Weather radar data from nearby stations',
      ],
      bonusScore: 30,
      feedback: 'Good investigation! You identified the key human factors but missed some technical evidence. Consider examining maintenance records and ATC transcripts for a more complete picture.',
    };
  }

  if (prompt.includes('evaluate_reforms')) {
    return {
      reformEvaluations: [
        { name: 'Proposed Reform', feasibility: 8, livesSaved: 500, costEffectiveness: 85, timeline: 3 },
      ],
      overallScore: 78,
      evaluation: 'Your reform proposal addresses the core issues effectively. Consider adding a training component to maximize adoption and effectiveness.',
    };
  }

  if (prompt.includes('pattern_detection')) {
    return {
      patterns: [
        { name: 'CFIT Decline', description: 'CFIT accidents dropped 95% after EGPWS mandate', significance: 'high' },
        { name: 'Mid-air Elimination', description: 'Mid-air collisions virtually eliminated post-TCAS', significance: 'high' },
      ],
      correlations: [
        { factor1: 'Reform Age', factor2: 'Accident Rate', strength: -0.89, description: 'Strong inverse correlation' },
      ],
      anomalies: [
        { description: 'MH370 disappearance - no cause determined', possibleExplanation: 'Inadequate tracking technology' },
      ],
      summary: 'Safety reforms show clear causal relationship with accident reduction across all categories.',
    };
  }

  return {
    analysis: 'Mock analysis for development. Set GEMINI_API_KEY environment variable for real analysis.',
    timestamp: new Date().toISOString(),
  };
}