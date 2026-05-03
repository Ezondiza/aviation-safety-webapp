/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - AI Commentary API Route
 * =============================================================================
 * 
 * FILE PATH:    src/app/api/ai/commentary/route.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * API route for real-time AI commentary. Generates contextual insights
 * based on what the user is currently viewing on the dashboard. Supports
 * streaming responses for a more interactive feel.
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
    const { type, data, userQuery, context } = body;

    if (!type) {
      return NextResponse.json(
        { success: false, error: 'Commentary type required' },
        { status: 400 }
      );
    }

    const streamResponse = body.stream !== false;

    if (streamResponse) {
      return handleStreamingResponse(type, data, userQuery, context);
    }

    const commentary = await generateCommentary(type, data, userQuery, context);

    return NextResponse.json({
      success: true,
      data: commentary,
    });

  } catch (error) {
    console.error('AI Commentary API error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Commentary generation failed',
      },
      { status: 500 }
    );
  }
}

// ============================================================================
// STREAMING RESPONSE
// ============================================================================

async function handleStreamingResponse(
  type: string,
  data: unknown,
  userQuery?: string,
  context?: string
): Promise<NextResponse> {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const prompt = buildCommentaryPrompt(type, data, userQuery, context);
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
          // Stream mock commentary
          const mockText = generateMockCommentary(type, data);
          const words = mockText.split(' ');

          for (const word of words) {
            controller.enqueue(encoder.encode(word + ' '));
            await sleep(50);
          }

          controller.close();
          return;
        }

        // Stream from Gemini API with SSE
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:streamGenerateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 512,
              },
            }),
          }
        );

        const reader = response.body?.getReader();
        if (!reader) {
          controller.close();
          return;
        }

        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          
          // Parse SSE chunks from Gemini
          const lines = chunk.split('\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const jsonStr = line.slice(6);
              try {
                const parsed = JSON.parse(jsonStr);
                const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
                if (text) {
                  controller.enqueue(encoder.encode(text));
                }
              } catch {
                // Skip unparseable chunks
              }
            }
          }
        }

        controller.close();

      } catch (error) {
        console.error('Streaming error:', error);
        controller.enqueue(encoder.encode('Commentary generation interrupted. Please try again.'));
        controller.close();
      }
    },
  });

  return new NextResponse(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

// ============================================================================
// COMMENTARY GENERATION
// ============================================================================

async function generateCommentary(
  type: string,
  data: unknown,
  userQuery?: string,
  context?: string
): Promise<string> {
  const prompt = buildCommentaryPrompt(type, data, userQuery, context);
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return generateMockCommentary(type, data);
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
            temperature: 0.7,
            maxOutputTokens: 512,
          },
        }),
      }
    );

    const result = await response.json();
    return result.candidates?.[0]?.content?.parts?.[0]?.text || 'No commentary generated.';

  } catch (error) {
    console.error('Gemini API error:', error);
    return generateMockCommentary(type, data);
  }
}

// ============================================================================
// PROMPT BUILDER
// ============================================================================

function buildCommentaryPrompt(
  type: string,
  data: unknown,
  userQuery?: string,
  context?: string
): string {
  let prompt = 'You are an aviation safety expert providing contextual commentary for an interactive dashboard. ';

  if (context) {
    prompt += `\nCurrent view: ${context}`;
  }

  if (userQuery) {
    prompt += `\nUser question: ${userQuery}`;
  }

  switch (type) {
    case 'decade':
      prompt += `\nProvide a 2-3 sentence insight about aviation safety in this decade. Data: ${JSON.stringify(data)}`;
      break;

    case 'accident':
      prompt += `\nExplain the significance of this accident and what safety changes it drove. Data: ${JSON.stringify(data)}`;
      break;

    case 'reform':
      prompt += `\nExplain how this reform improved aviation safety. Data: ${JSON.stringify(data)}`;
      break;

    case 'investigation_hint':
      prompt += `\nGive a subtle hint to help investigate this accident, without giving away the full cause. Data: ${JSON.stringify(data)}`;
      break;

    case 'comparison':
      prompt += `\nCompare these two data points in terms of aviation safety significance. Data: ${JSON.stringify(data)}`;
      break;

    default:
      prompt += `\nProvide a brief insight about this data. Data: ${JSON.stringify(data)}`;
  }

  prompt += '\nKeep it concise (2-4 sentences). Be educational and engaging.';

  return prompt;
}

// ============================================================================
// MOCK COMMENTARY
// ============================================================================

function generateMockCommentary(type: string, data: unknown): string {
  switch (type) {
    case 'decade':
      return 'This decade saw significant changes in aviation safety. Major reforms were implemented following key accidents, leading to measurable reductions in fatality rates. The lessons learned during this period continue to influence safety protocols today.';

    case 'accident':
      return 'This accident was a watershed moment in aviation history. The investigation revealed critical gaps in safety systems, and the resulting reforms have saved an estimated thousands of lives since implementation. It stands as a powerful reminder that safety improvements often come at a terrible cost.';

    case 'reform':
      return 'This safety reform represents one of the most significant advances in aviation safety. By addressing a systemic vulnerability, it has prevented countless potential accidents and fundamentally changed how the industry approaches risk management.';

    case 'investigation_hint':
      return 'Consider examining the sequence of events leading up to the incident. What factors—human, mechanical, or environmental—might have contributed? Reviewing similar accidents from the same era may also provide valuable insights.';

    case 'comparison':
      return 'Comparing these two points reveals an important trend in aviation safety. The reduction in accident rates despite increased air traffic demonstrates the effectiveness of systematic safety reforms.';

    default:
      return 'Aviation safety has improved dramatically over the past 50 years. Each accident, while tragic, has contributed to making flying the safest form of transportation in human history.';
  }
}

// ============================================================================
// UTILITY
// ============================================================================

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}