/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - DeepSeek AI Client
 * =============================================================================
 * 
 * FILE PATH:    src/lib/ai/deepseek-client.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * DeepSeek API client wrapper for code generation, SQL optimization,
 * and technical architecture tasks. Used to accelerate development
 * and optimize database queries.
 * 
 * DEPENDENCIES:
 * - DeepSeek API key (DEEPSEEK_API_KEY in .env.local)
 * 
 * =============================================================================
 */

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || '';
const DEEPSEEK_BASE_URL = 'https://api.deepseek.com/v1';

interface DeepSeekResponse {
  text: string;
  tokensUsed: number;
}

/**
 * Send a prompt to DeepSeek for code generation
 */
async function callDeepSeek(
  prompt: string,
  maxTokens: number = 2048
): Promise<DeepSeekResponse> {
  
  if (!DEEPSEEK_API_KEY) {
    throw new Error('DEEPSEEK_API_KEY not configured');
  }

  const response = await fetch(`${DEEPSEEK_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'deepseek-coder',
      messages: [
        {
          role: 'system',
          content: 'You are an expert TypeScript and React developer. Write production-ready, type-safe code with proper error handling.',
        },
        { role: 'user', content: prompt },
      ],
      max_tokens: maxTokens,
      temperature: 0.3,
    }),
  });

  if (!response.ok) {
    throw new Error(`DeepSeek API error: ${response.statusText}`);
  }

  const result = await response.json();

  return {
    text: result.choices?.[0]?.message?.content || '',
    tokensUsed: result.usage?.total_tokens || 0,
  };
}

/**
 * Generate React component code
 */
export async function generateComponent(
  componentName: string,
  requirements: string,
  types: string
): Promise<string> {
  const prompt = `Generate a production-ready React component for an aviation safety dashboard.

Component: ${componentName}
Requirements: ${requirements}
Available types: ${types}

Use:
- Next.js 14 with App Router
- TypeScript with strict types
- Tailwind CSS for styling
- Framer Motion for animations (if appropriate)
- Proper error and loading states
- Accessibility attributes

Return ONLY the complete component code, no explanations.`;

  const response = await callDeepSeek(prompt);
  return response.text;
}

/**
 * Optimize a Supabase/PostgreSQL query
 */
export async function optimizeQuery(
  query: string,
  tableSchemas: string
): Promise<{ optimized: string; explanation: string }> {
  const prompt = `Optimize this PostgreSQL query for a Supabase database.

Query: ${query}
Table schemas: ${tableSchemas}

Provide:
1. The optimized query
2. Explanation of improvements (indexes used, query plan improvements)

The database has the following indexes already:
- idx_accidents_date ON accidents(date)
- idx_accidents_decade ON accidents(decade)
- idx_accidents_category ON accidents(category)
- idx_accidents_location ON accidents USING GIST(location)

Respond in JSON:
{
  "optimized": "OPTIMIZED SQL HERE",
  "explanation": "What was improved"
}`;

  const response = await callDeepSeek(prompt);
  
  try {
    return JSON.parse(response.text);
  } catch {
    return { optimized: query, explanation: 'Could not optimize' };
  }
}

/**
 * Generate test cases
 */
export async function generateTests(
  componentPath: string,
  componentCode: string
): Promise<string> {
  const prompt = `Write comprehensive unit tests for this React component using Vitest and React Testing Library.

Component: ${componentPath}
Code: ${componentCode}

Include tests for:
- Rendering with default props
- All prop variations
- User interactions (clicks, hover, etc.)
- Error states
- Loading states
- Edge cases

Use TypeScript. Return ONLY the test code.`;

  const response = await callDeepSeek(prompt);
  return response.text;
}

/**
 * Generate TypeScript types from JSON data
 */
export async function generateTypes(jsonData: string): Promise<string> {
  const prompt = `Generate TypeScript interfaces for this JSON data structure.

Data: ${jsonData}

Create:
- Main interface with all fields properly typed
- Enums for string unions
- Optional fields marked with ?
- JSDoc comments for each field
- Export all types

Return ONLY the TypeScript code.`;

  const response = await callDeepSeek(prompt);
  return response.text;
}

/**
 * Check if DeepSeek API is available
 */
export async function checkAvailability(): Promise<boolean> {
  if (!DEEPSEEK_API_KEY) return false;
  
  try {
    const response = await callDeepSeek('Respond with OK', 10);
    return response.text.includes('OK');
  } catch {
    return false;
  }
}