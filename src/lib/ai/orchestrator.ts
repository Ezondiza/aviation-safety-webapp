/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - AI Orchestrator
 * =============================================================================
 * 
 * FILE PATH:    src/lib/ai/orchestrator.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Central AI orchestration layer that routes tasks to the optimal AI model.
 * Gemini handles narratives and analysis, DeepSeek handles code generation.
 * Provides a unified interface for the entire application.
 * 
 * DEPENDENCIES:
 * - src/lib/ai/gemini-client.ts
 * - src/lib/ai/deepseek-client.ts
 * 
 * =============================================================================
 */

import * as gemini from './gemini-client';
import * as deepseek from './deepseek-client';

// ============================================================================
// TASK TYPES
// ============================================================================

type AITask = 
  | { type: 'narrative'; subtype: 'decade' | 'accident' | 'reform'; data: unknown }
  | { type: 'analysis'; subtype: 'patterns' | 'correlation' | 'prediction'; data: unknown }
  | { type: 'code'; subtype: 'component' | 'query' | 'test' | 'types'; data: unknown }
  | { type: 'validation'; data: unknown }
  | { type: 'simulation'; subtype: 'investigation' | 'reform'; data: unknown };

interface AITaskResult {
  success: boolean;
  data: unknown;
  model: 'gemini' | 'deepseek';
  tokensUsed: number;
  latency: number;
}

// ============================================================================
// MODEL SELECTION
// ============================================================================

/**
 * Determine which AI model should handle a given task
 * 
 * Gemini: Narratives, analysis, data validation, simulation evaluation
 * DeepSeek: Code generation, SQL optimization, test generation
 */
function selectModel(task: AITask): 'gemini' | 'deepseek' {
  switch (task.type) {
    case 'narrative':
    case 'analysis':
    case 'validation':
    case 'simulation':
      return 'gemini';
    
    case 'code':
      return 'deepseek';
    
    default:
      return 'gemini'; // Default to Gemini for unknown tasks
  }
}

// ============================================================================
// ORCHESTRATION
// ============================================================================

/**
 * Route a task to the appropriate AI model and return the result
 */
export async function processTask(task: AITask): Promise<AITaskResult> {
  const startTime = Date.now();
  const model = selectModel(task);

  try {
    let result: unknown;
    let tokensUsed = 0;

    if (model === 'gemini') {
      result = await processGeminiTask(task);
    } else {
      result = await processDeepSeekTask(task);
    }

    return {
      success: true,
      data: result,
      model,
      tokensUsed,
      latency: Date.now() - startTime,
    };

  } catch (error) {
    console.error(`AI task failed (${model}):`, error);
    
    return {
      success: false,
      data: error instanceof Error ? error.message : 'Task failed',
      model,
      tokensUsed: 0,
      latency: Date.now() - startTime,
    };
  }
}

/**
 * Process tasks using Gemini
 */
async function processGeminiTask(task: AITask): Promise<unknown> {
  switch (task.subtype) {
    case 'decade':
      return gemini.generateDecadeNarrative(
        (task.data as { decade: number }).decade,
        (task.data as { accidents: unknown }).accidents,
        (task.data as { reforms: unknown }).reforms
      );

    case 'accident':
      return gemini.generateAccidentStory(task.data);

    case 'reform':
      return gemini.generateReformImpact(
        (task.data as { name: string }).name,
        (task.data as { stats: unknown }).stats
      );

    case 'patterns':
      return gemini.analyzePatterns(task.data);

    case 'validation':
      return gemini.validateDataWithAI(task.data);

    case 'investigation':
      return gemini.evaluateInvestigation(
        (task.data as { accidentId: string }).accidentId,
        (task.data as { evidence: string[] }).evidence,
        (task.data as { hypotheses: string[] }).hypotheses
      );

    default:
      throw new Error(`Unknown Gemini task subtype: ${task.subtype}`);
  }
}

/**
 * Process tasks using DeepSeek
 */
async function processDeepSeekTask(task: AITask): Promise<unknown> {
  switch (task.subtype) {
    case 'component':
      return deepseek.generateComponent(
        (task.data as { name: string }).name,
        (task.data as { requirements: string }).requirements,
        (task.data as { types: string }).types
      );

    case 'query':
      return deepseek.optimizeQuery(
        (task.data as { query: string }).query,
        (task.data as { schemas: string }).schemas
      );

    case 'test':
      return deepseek.generateTests(
        (task.data as { path: string }).path,
        (task.data as { code: string }).code
      );

    case 'types':
      return deepseek.generateTypes(
        (task.data as { json: string }).json
      );

    default:
      throw new Error(`Unknown DeepSeek task subtype: ${task.subtype}`);
  }
}

// ============================================================================
// CONVENIENCE FUNCTIONS
// ============================================================================

/**
 * Generate a safety narrative for a specific decade
 */
export async function narrateDecade(
  decade: number,
  accidents: unknown,
  reforms: unknown
): Promise<string> {
  const result = await processTask({
    type: 'narrative',
    subtype: 'decade',
    data: { decade, accidents, reforms },
  });

  return result.data as string;
}

/**
 * Generate code for a React component
 */
export async function generateReactComponent(
  name: string,
  requirements: string,
  types: string
): Promise<string> {
  const result = await processTask({
    type: 'code',
    subtype: 'component',
    data: { name, requirements, types },
  });

  return result.data as string;
}

/**
 * Optimize a database query
 */
export async function optimizeDatabaseQuery(
  query: string,
  schemas: string
): Promise<{ optimized: string; explanation: string }> {
  const result = await processTask({
    type: 'code',
    subtype: 'query',
    data: { query, schemas },
  });

  return result.data as { optimized: string; explanation: string };
}

/**
 * Check availability of all AI services
 */
export async function checkAllServices(): Promise<{
  gemini: boolean;
  deepseek: boolean;
}> {
  const [geminiAvailable, deepseekAvailable] = await Promise.all([
    gemini.checkAvailability(),
    deepseek.checkAvailability(),
  ]);

  return {
    gemini: geminiAvailable,
    deepseek: deepseekAvailable,
  };
}