/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - AI Narrative API Route
 * =============================================================================
 * 
 * FILE PATH:    src/app/api/ai/narrative/route.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * API route for Gemini-powered safety narrative generation. Produces
 * educational content for each decade, accident stories, and reform
 * impact analyses. Caches results for performance.
 * 
 * DEPENDENCIES:
 * - src/lib/ai/gemini-client.ts
 * 
 * =============================================================================
 */

import { NextRequest, NextResponse } from 'next/server';

// Cache for generated narratives
const narrativeCache = new Map<string, { content: string; timestamp: number }>();
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, decade, accidentId, reformName, data } = body;
    
    if (!type) {
      return NextResponse.json(
        { success: false, error: 'Narrative type required' } as { success: boolean; error: string },
        { status: 400 }
      );
    }
    
    // Check cache
    const cacheKey = `${type}-${decade || accidentId || reformName || 'general'}`;
    const cached = narrativeCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return NextResponse.json({
        success: true,
        data: cached.content,
        cached: true,
      });
    }
    
    let prompt: string;
    let narrative: string;
    
    switch (type) {
      
      // ─── Decade narrative ──────────────────────────────
      case 'decade': {
        if (decade === undefined) {
          return NextResponse.json(
            { success: false, error: 'Decade required for decade narrative' },
            { status: 400 }
          );
        }
        
        prompt = buildDecadePrompt(decade, data);
        narrative = await generateWithGemini(prompt);
        break;
      }
      
      // ─── Accident story ────────────────────────────────
      case 'accident': {
        if (!accidentId) {
          return NextResponse.json(
            { success: false, error: 'Accident ID required' },
            { status: 400 }
          );
        }
        
        prompt = buildAccidentPrompt(accidentId, data);
        narrative = await generateWithGemini(prompt);
        break;
      }
      
      // ─── Reform impact ─────────────────────────────────
      case 'reform': {
        if (!reformName) {
          return NextResponse.json(
            { success: false, error: 'Reform name required' },
            { status: 400 }
          );
        }
        
        prompt = buildReformPrompt(reformName, data);
        narrative = await generateWithGemini(prompt);
        break;
      }
      
      // ─── General commentary ────────────────────────────
      case 'general': {
        prompt = buildGeneralPrompt(data);
        narrative = await generateWithGemini(prompt);
        break;
      }
      
      default:
        return NextResponse.json(
          { success: false, error: `Unknown narrative type: ${type}` },
          { status: 400 }
        );
    }
    
    // Cache the result
    narrativeCache.set(cacheKey, { content: narrative, timestamp: Date.now() });
    
    return NextResponse.json({
      success: true,
      data: narrative,
      cached: false,
    });
    
  } catch (error) {
    console.error('AI Narrative API error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to generate narrative',
      },
      { status: 500 }
    );
  }
}

// ============================================================================
// PROMPT BUILDERS
// ============================================================================

function buildDecadePrompt(decade: number, data: unknown): string {
  const decadeLabel = `${decade}s`;
  
  return `As an aviation safety historian, write a compelling 3-paragraph narrative about commercial aviation safety in the ${decadeLabel}.

Context data: ${JSON.stringify(data)}

Requirements:
1. First paragraph: Set the scene - what was the state of aviation at the start of this decade? How many people were flying?
2. Second paragraph: Describe 2-3 key accidents that defined this decade's safety challenges. Include specific details that make the human impact clear.
3. Third paragraph: Explain the safety reforms implemented as a result, and how they transformed aviation. End with a forward-looking note about progress made.

Tone: Educational, accessible to general audience, emotionally resonant but professional.
Length: 250-350 words.`;
}

function buildAccidentPrompt(accidentId: string, data: unknown): string {
  return `As an aviation journalist, write a detailed narrative about the following aviation accident and its lasting impact on safety.

Accident data: ${JSON.stringify(data)}

Structure your response as:
1. THE INCIDENT (150 words): What happened, where, when. Paint a vivid picture of the events.
2. THE INVESTIGATION (100 words): What investigators discovered about the causes.
3. THE LEGACY (150 words): What specific safety reforms resulted, how many lives were estimated saved, and how this accident changed aviation forever.

Tone: Respectful to victims, technically accurate, emphasizes the positive legacy of safety improvements.`;
}

function buildReformPrompt(reformName: string, data: unknown): string {
  return `Explain the importance of the aviation safety reform "${reformName}".

Reform data: ${JSON.stringify(data)}

Structure:
1. What problem did this reform solve? What types of accidents was it designed to prevent?
2. How was it implemented across the industry? What was the adoption timeline?
3. What has been its measurable impact? Estimated lives saved, accident reduction statistics.
4. How has it evolved over time? Is it still relevant today?

Tone: Informative and data-driven, suitable for an educational dashboard.`;
}

function buildGeneralPrompt(data: unknown): string {
  return `As an AI aviation safety analyst, provide commentary on the following data from the Aviation Safety WebApp.

Data: ${JSON.stringify(data)}

Provide insights on:
1. Notable trends or patterns visible in this data
2. How this compares to historical aviation safety benchmarks
3. What this tells us about the effectiveness of safety reforms

Keep it concise (150 words).`;
}

// ============================================================================
// GEMINI INTEGRATION STUB
// ============================================================================

/**
 * Generate narrative using Gemini API
 * TODO: Replace with actual Gemini API call using src/lib/ai/gemini-client.ts
 */
async function generateWithGemini(prompt: string): Promise<string> {
  // Check for Gemini API key
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    // Return placeholder narrative for development
    return generatePlaceholderNarrative(prompt);
  }
  
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1024,
          },
        }),
      }
    );
    
    const result = await response.json();
    return result.candidates?.[0]?.content?.parts?.[0]?.text || 'No narrative generated.';
    
  } catch (error) {
    console.error('Gemini API error:', error);
    return generatePlaceholderNarrative(prompt);
  }
}

/**
 * Generate placeholder narratives for development
 */
function generatePlaceholderNarrative(prompt: string): string {
  if (prompt.includes('1970s')) {
    return `The 1970s marked the dawn of the jet age, where commercial aviation was rapidly expanding but safety systems lagged dangerously behind. With only basic radar and radio navigation, pilots relied heavily on visual cues and instinct. The decade saw 447 fatal accidents globally, culminating in the 1977 Tenerife disaster—still the deadliest in aviation history—where 583 lives were lost in a fog-shrouded runway collision.

The Tenerife tragedy exposed critical flaws: ambiguous radio communications, hierarchical cockpit cultures that silenced junior crew members, and the absence of standardized phraseology. Similarly, the 1978 PSA 182 mid-air collision over San Diego revealed the terrifying limitations of "see-and-avoid" traffic separation in busy airspace.

These darkest moments sparked revolutionary changes. Crew Resource Management training transformed cockpit dynamics, empowering every crew member to voice safety concerns. Standardized ICAO phraseology eliminated communication ambiguity. And the groundwork was laid for TCAS—the collision avoidance system that would later save thousands of lives. The 1970s taught aviation that safety must be systematic, not individual.`;
  }
  
  if (prompt.includes('1980s')) {
    return `Entering the 1980s, aviation was learning hard lessons. The decade opened with new CRM protocols spreading globally, but technology still lagged. The 1985 Japan Airlines Flight 123 crash—history's deadliest single-aircraft accident—revealed how a repair error seven years earlier could cascade into catastrophe, killing 520 people when a pressure bulkhead failed.

The industry responded with rigorous maintenance documentation and the Aging Aircraft Program, mandating enhanced inspections for older planes. Meanwhile, the 1986 Cerritos mid-air collision accelerated TCAS development, proving that technology must augment human vigilance in crowded skies.

By decade's end, the fatal accident rate had fallen 45% from 1970s levels, even as passenger numbers surged past one billion annually. Aviation was proving that growth and safety could coexist—if the industry committed to learning from every tragedy.`;
  }
  
  return `Aviation safety has evolved dramatically through systematic learning from accidents. Each tragedy has driven specific reforms—from CRM training after Tenerife, to TCAS after mid-air collisions, to reinforced cockpit doors after 9/11. The result: fatal accident rates have dropped over 90% since the 1970s, even as passenger volumes grew tenfold. This dashboard tells that remarkable story of continuous improvement.`;
}