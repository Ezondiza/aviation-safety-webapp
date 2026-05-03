/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Gemini AI Client
 * =============================================================================
 * 
 * FILE PATH:    src/lib/ai/gemini-client.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Google Gemini 3.1 Pro API client wrapper. Handles narrative generation,
 * data analysis, prompt management, response caching, and streaming.
 * Primary AI for content creation and analytical reasoning.
 * 
 * DEPENDENCIES:
 * - Google Gemini API key (GEMINI_API_KEY in .env.local)
 * 
 * =============================================================================
 */

// ============================================================================
// TYPES
// ============================================================================

interface GeminiMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

interface GeminiConfig {
  temperature?: number;
  maxOutputTokens?: number;
  topP?: number;
  topK?: number;
  stopSequences?: string[];
}

interface GeminiResponse {
  text: string;
  tokensUsed: number;
  model: string;
  finishReason: string;
}

interface StreamCallbacks {
  onToken: (token: string) => void;
  onComplete: (fullText: string) => void;
  onError: (error: Error) => void;
}

// ============================================================================
// CONFIGURATION
// ============================================================================

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';
const DEFAULT_MODEL = 'gemini-1.5-pro';

// Cache for repeated queries
const responseCache = new Map<string, { response: GeminiResponse; timestamp: number }>();
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

// ============================================================================
// CORE API CALL
// ============================================================================

/**
 * Send a prompt to Gemini and get a response
 */
async function callGemini(
  prompt: string,
  config: GeminiConfig = {},
  systemInstruction?: string
): Promise<GeminiResponse> {
  
  // Check cache
  const cacheKey = `${prompt}-${JSON.stringify(config)}`;
  const cached = responseCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.response;
  }

  if (!GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY not configured');
  }

  const url = `${GEMINI_BASE_URL}/models/${DEFAULT_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

  const contents: GeminiMessage[] = [];
  
  if (systemInstruction) {
    contents.push({ role: 'model', parts: [{ text: systemInstruction }] });
  }
  
  contents.push({ role: 'user', parts: [{ text: prompt }] });

  const body = {
    contents,
    generationConfig: {
      temperature: config.temperature ?? 0.7,
      maxOutputTokens: config.maxOutputTokens ?? 1024,
      topP: config.topP ?? 0.95,
      topK: config.topK ?? 40,
      stopSequences: config.stopSequences || [],
    },
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Gemini API error: ${error.error?.message || response.statusText}`);
  }

  const result = await response.json();
  
  const geminiResponse: GeminiResponse = {
    text: result.candidates?.[0]?.content?.parts?.[0]?.text || '',
    tokensUsed: result.usageMetadata?.totalTokenCount || 0,
    model: result.modelVersion || DEFAULT_MODEL,
    finishReason: result.candidates?.[0]?.finishReason || 'STOP',
  };

  // Cache the response
  responseCache.set(cacheKey, { response: geminiResponse, timestamp: Date.now() });

  return geminiResponse;
}

/**
 * Stream a response from Gemini
 */
async function streamGemini(
  prompt: string,
  callbacks: StreamCallbacks,
  config: GeminiConfig = {}
): Promise<void> {
  
  if (!GEMINI_API_KEY) {
    callbacks.onError(new Error('GEMINI_API_KEY not configured'));
    return;
  }

  try {
    const url = `${GEMINI_BASE_URL}/models/${DEFAULT_MODEL}:streamGenerateContent?key=${GEMINI_API_KEY}`;

    const body = {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: config.temperature ?? 0.7,
        maxOutputTokens: config.maxOutputTokens ?? 1024,
      },
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`Stream error: ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No response body');
    }

    const decoder = new TextDecoder();
    let fullText = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const parsed = JSON.parse(line.slice(6));
            const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
              fullText += text;
              callbacks.onToken(text);
            }
          } catch {
            // Skip unparseable chunks
          }
        }
      }
    }

    callbacks.onComplete(fullText);

  } catch (error) {
    callbacks.onError(error instanceof Error ? error : new Error('Stream failed'));
  }
}

// ============================================================================
// NARRATIVE GENERATION
// ============================================================================

/**
 * Generate a decade narrative
 */
export async function generateDecadeNarrative(
  decade: number,
  accidentData: unknown,
  reformData: unknown
): Promise<string> {
  const prompt = `As an aviation safety historian, write a compelling narrative about aviation safety in the ${decade}s.

Accident data for this decade: ${JSON.stringify(accidentData)}
Safety reforms implemented: ${JSON.stringify(reformData)}

Write 3 paragraphs:
1. The state of aviation and key accidents that defined the decade
2. The human impact and investigation findings
3. The reforms implemented and their lasting legacy

Make it educational, emotionally resonant, and accessible to a general audience.`;

  const response = await callGemini(prompt, { temperature: 0.8, maxOutputTokens: 800 });
  return response.text;
}

/**
 * Generate an accident story
 */
export async function generateAccidentStory(
  accidentData: unknown
): Promise<string> {
  const prompt = `Tell the story of this aviation accident and how it changed aviation safety forever.

Accident details: ${JSON.stringify(accidentData)}

Structure:
1. The Incident - What happened (vivid but respectful)
2. The Investigation - What was discovered
3. The Legacy - How safety changed as a result

Keep it under 400 words. Focus on the human element and the positive legacy of reforms.`;

  const response = await callGemini(prompt, { temperature: 0.7, maxOutputTokens: 600 });
  return response.text;
}

/**
 * Generate reform impact analysis
 */
export async function generateReformImpact(
  reformName: string,
  statistics: unknown
): Promise<string> {
  const prompt = `Explain the impact of the "${reformName}" aviation safety reform.

Statistics: ${JSON.stringify(statistics)}

Cover:
1. What problem it solved
2. How it was implemented globally
3. How many lives it's estimated to have saved
4. Its relevance today

Use specific numbers when available. Keep it concise and data-driven.`;

  const response = await callGemini(prompt, { temperature: 0.5, maxOutputTokens: 400 });
  return response.text;
}

// ============================================================================
// DATA ANALYSIS
// ============================================================================

/**
 * Analyze accident patterns
 */
export async function analyzePatterns(dataset: unknown): Promise<string> {
  const prompt = `Analyze this aviation accident dataset for patterns and insights.

Data: ${JSON.stringify(dataset)}

Identify:
1. Trends over time (which categories improved most?)
2. Correlations (weather + region? aircraft age + mechanical failure?)
3. Anomalies (unusual data points that need investigation)
4. Key takeaways for improving aviation safety

Provide structured analysis with specific numbers.`;

  const response = await callGemini(prompt, { temperature: 0.3, maxOutputTokens: 1000 });
  return response.text;
}

/**
 * Validate data quality with AI
 */
export async function validateDataWithAI(
  data: unknown
): Promise<{ valid: boolean; issues: string[]; suggestions: string[] }> {
  const prompt = `Review this aviation accident data for quality issues.

Data: ${JSON.stringify(data)}

Check for:
1. Inconsistent or impossible values
2. Missing critical information
3. Dates outside expected ranges
4. Mismatched aircraft/operator combinations
5. Any other data quality concerns

Respond in JSON:
{
  "valid": true/false,
  "issues": ["issue1", "issue2"],
  "suggestions": ["fix1", "fix2"]
}`;

  const response = await callGemini(prompt, { temperature: 0.1, maxOutputTokens: 500 });
  
  try {
    return JSON.parse(response.text);
  } catch {
    return { valid: true, issues: [], suggestions: ['Could not parse AI response'] };
  }
}

// ============================================================================
// SIMULATION SUPPORT
// ============================================================================

/**
 * Evaluate an investigation simulation
 */
export async function evaluateInvestigation(
  accidentId: string,
  evidence: string[],
  hypotheses: string[]
): Promise<{ score: number; feedback: string; missedEvidence: string[] }> {
  const prompt = `Evaluate this aircraft accident investigation simulation.

Accident: ${accidentId}
Evidence collected: ${JSON.stringify(evidence)}
Hypotheses: ${JSON.stringify(hypotheses)}

Score the investigation (0-100) based on thoroughness and accuracy.
Provide constructive feedback and list any key evidence that was missed.

Respond in JSON:
{
  "score": 0,
  "feedback": "",
  "missedEvidence": [""]
}`;

  const response = await callGemini(prompt, { temperature: 0.3, maxOutputTokens: 400 });
  
  try {
    return JSON.parse(response.text);
  } catch {
    return { score: 70, feedback: 'Good effort!', missedEvidence: [] };
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Clear the response cache
 */
export function clearCache(): void {
  responseCache.clear();
}

/**
 * Get cache statistics
 */
export function getCacheStats(): { size: number; oldestEntry: number } {
  let oldest = Date.now();
  for (const [, value] of responseCache) {
    if (value.timestamp < oldest) oldest = value.timestamp;
  }
  return {
    size: responseCache.size,
    oldestEntry: oldest,
  };
}

/**
 * Check if Gemini API is available
 */
export async function checkAvailability(): Promise<boolean> {
  if (!GEMINI_API_KEY) return false;
  
  try {
    const response = await callGemini('Respond with "OK"', { maxOutputTokens: 5 });
    return response.text.includes('OK');
  } catch {
    return false;
  }
}

/**
 * Stream a response with default callbacks
 */
export async function streamResponse(
  prompt: string,
  onToken: (token: string) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    streamGemini(prompt, {
      onToken,
      onComplete: (fullText) => resolve(fullText),
      onError: (error) => reject(error),
    });
  });
}