/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Semantic Search Edge Function
 * =============================================================================
 * 
 * FILE PATH:    supabase/functions/semantic-search/index.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Supabase Edge Function for AI-powered semantic search across accident
 * reports. Uses Gemini embeddings + pgvector to find conceptually similar
 * accidents, even when wording differs. Powers "Find Similar Accidents"
 * feature on the dashboard.
 * 
 * DEPLOYMENT:
 *   supabase functions deploy semantic-search
 * 
 * PREREQUISITES:
 *   - pgvector extension enabled in Supabase
 *   - embeddings column (vector(1536)) on accidents table
 *   - match_accidents Postgres function created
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

interface SearchRequest {
  query: string;
  searchType: 'natural_language' | 'accident_similarity' | 'category_search';
  accidentId?: string;        // For similarity search
  limit?: number;
  threshold?: number;         // Similarity threshold (0-1)
  includeEmbedding?: boolean; // Return embedding vector
}

interface SearchResult {
  accidentId: string;
  date: string;
  operator: string;
  flightNumber: string;
  description: string;
  category: string;
  fatalities: number;
  similarity: number;
  matchedOn: string;
}

// ============================================================================
// MAIN HANDLER
// ============================================================================

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { query, searchType, accidentId, limit, threshold, includeEmbedding } = 
      await req.json() as SearchRequest;

    if (!query && searchType !== 'accident_similarity') {
      return new Response(
        JSON.stringify({ success: false, error: 'Query required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    let results: SearchResult[];

    switch (searchType) {
      case 'natural_language':
        results = await naturalLanguageSearch(supabase, query, limit, threshold);
        break;
      
      case 'accident_similarity':
        if (!accidentId) {
          return new Response(
            JSON.stringify({ success: false, error: 'accidentId required for similarity search' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        results = await findSimilarAccidents(supabase, accidentId, limit, threshold);
        break;
      
      case 'category_search':
        results = await categorySemanticSearch(supabase, query, limit, threshold);
        break;
      
      default:
        throw new Error(`Unknown search type: ${searchType}`);
    }

    // ─── Generate AI summary of results ──────────────
    const summary = await generateSearchSummary(query, results);

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          query,
          searchType,
          results,
          resultCount: results.length,
          summary,
          searchedAt: new Date().toISOString(),
        },
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Semantic search error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Search failed',
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// ============================================================================
// NATURAL LANGUAGE SEARCH
// ============================================================================

async function naturalLanguageSearch(
  supabase: ReturnType<typeof createClient>,
  query: string,
  limit: number = 10,
  threshold: number = 0.7
): Promise<SearchResult[]> {
  
  // ─── Generate embedding for query ──────────────────
  const embedding = await generateEmbedding(query);
  
  if (!embedding) {
    // Fallback to text search
    return fallbackTextSearch(supabase, query, limit);
  }

  // ─── Search using pgvector ─────────────────────────
  const { data, error } = await supabase.rpc('match_accidents', {
    query_embedding: embedding,
    match_threshold: threshold,
    match_count: limit,
  });

  if (error) {
    console.error('Vector search error:', error);
    return fallbackTextSearch(supabase, query, limit);
  }

  return (data || []).map((row: Record<string, unknown>) => ({
    accidentId: row.id as string,
    date: row.date as string,
    operator: row.operator as string,
    flightNumber: row.flight_number as string,
    description: row.description as string,
    category: row.category as string,
    fatalities: row.total_fatalities as number,
    similarity: Math.round((row.similarity as number) * 1000) / 10,
    matchedOn: 'semantic',
  }));
}

// ============================================================================
// ACCIDENT SIMILARITY SEARCH
// ============================================================================

async function findSimilarAccidents(
  supabase: ReturnType<typeof createClient>,
  accidentId: string,
  limit: number = 10,
  threshold: number = 0.75
): Promise<SearchResult[]> {
  
  // ─── Get source accident ───────────────────────────
  const { data: accident, error: accidentError } = await supabase
    .from('accidents')
    .select('*')
    .eq('id', accidentId)
    .single();

  if (accidentError || !accident) {
    throw new Error('Source accident not found');
  }

  // ─── Check for existing embedding ──────────────────
  let embedding: number[] | null = null;

  if (accident.embedding) {
    embedding = accident.embedding as number[];
  } else {
    // Generate embedding from accident description
    const searchText = buildAccidentSearchText(accident);
    embedding = await generateEmbedding(searchText);

    // Store embedding for future use
    if (embedding) {
      await supabase
        .from('accidents')
        .update({ embedding })
        .eq('id', accidentId);
    }
  }

  if (!embedding) {
    return [];
  }

  // ─── Search similar accidents ──────────────────────
  const { data, error } = await supabase.rpc('match_accidents', {
    query_embedding: embedding,
    match_threshold: threshold,
    match_count: limit + 1, // +1 to account for the source accident
  });

  if (error) {
    throw new Error(`Similarity search failed: ${error.message}`);
  }

  // Filter out the source accident
  return (data || [])
    .filter((row: Record<string, unknown>) => row.id !== accidentId)
    .slice(0, limit)
    .map((row: Record<string, unknown>) => ({
      accidentId: row.id as string,
      date: row.date as string,
      operator: row.operator as string,
      flightNumber: row.flight_number as string,
      description: row.description as string,
      category: row.category as string,
      fatalities: row.total_fatalities as number,
      similarity: Math.round((row.similarity as number) * 1000) / 10,
      matchedOn: 'semantic',
    }));
}

// ============================================================================
// CATEGORY SEMANTIC SEARCH
// ============================================================================

async function categorySemanticSearch(
  supabase: ReturnType<typeof createClient>,
  query: string,
  limit: number = 10,
  threshold: number = 0.6
): Promise<SearchResult[]> {
  
  // Map natural language to accident categories
  const categoryMapping = await mapQueryToCategory(query);
  
  if (categoryMapping) {
    // Direct category match
    const { data } = await supabase
      .from('accidents')
      .select('*')
      .eq('category', categoryMapping)
      .order('total_fatalities', { ascending: false })
      .limit(limit);

    return (data || []).map((row: Record<string, unknown>) => ({
      accidentId: row.id as string,
      date: row.date as string,
      operator: row.operator as string,
      flightNumber: row.flight_number as string,
      description: row.description as string,
      category: row.category as string,
      fatalities: row.total_fatalities as number,
      similarity: 1.0,
      matchedOn: 'category',
    }));
  }

  // Fallback to semantic search
  return naturalLanguageSearch(supabase, query, limit, threshold);
}

// ============================================================================
// EMBEDDING GENERATION
// ============================================================================

async function generateEmbedding(text: string): Promise<number[] | null> {
  const apiKey = Deno.env.get('GEMINI_API_KEY');
  if (!apiKey) return null;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/embedding-001:embedContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'models/embedding-001',
          content: { parts: [{ text }] },
        }),
      }
    );

    const result = await response.json();
    return result.embedding?.values || null;

  } catch (error) {
    console.error('Embedding generation error:', error);
    return null;
  }
}

// ============================================================================
// AI SEARCH SUMMARY
// ============================================================================

async function generateSearchSummary(
  query: string,
  results: SearchResult[]
): Promise<string | null> {
  const apiKey = Deno.env.get('GEMINI_API_KEY');
  if (!apiKey || results.length === 0) return null;

  try {
    const prompt = `Summarize these aviation accident search results in 2-3 sentences.

Search query: "${query}"
Results: ${results.length} accidents found

Top matches:
${results.slice(0, 5).map(r => 
  `- ${r.date}: ${r.operator} ${r.flightNumber}, ${r.category}, ${r.fatalities} fatalities (${r.similarity}% match)`
).join('\n')}

Provide a brief summary highlighting patterns or common themes among the results.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.5, maxOutputTokens: 300 },
        }),
      }
    );

    const result = await response.json();
    return result.candidates?.[0]?.content?.parts?.[0]?.text || null;

  } catch (error) {
    console.error('Summary generation error:', error);
    return null;
  }
}

// ============================================================================
// FALLBACK TEXT SEARCH
// ============================================================================

async function fallbackTextSearch(
  supabase: ReturnType<typeof createClient>,
  query: string,
  limit: number
): Promise<SearchResult[]> {
  
  const { data, error } = await supabase
    .from('accidents')
    .select('*')
    .or(
      `description.ilike.%${query}%,` +
      `aircraft_type.ilike.%${query}%,` +
      `operator.ilike.%${query}%,` +
      `location_name.ilike.%${query}%`
    )
    .order('total_fatalities', { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Text search failed: ${error.message}`);
  }

  return (data || []).map((row: Record<string, unknown>) => ({
    accidentId: row.id as string,
    date: row.date as string,
    operator: row.operator as string,
    flightNumber: row.flight_number as string,
    description: row.description as string,
    category: row.category as string,
    fatalities: row.total_fatalities as number,
    similarity: 0.5,
    matchedOn: 'text',
  }));
}

// ============================================================================
// HELPERS
// ============================================================================

function buildAccidentSearchText(accident: Record<string, unknown>): string {
  return [
    accident.description,
    accident.category,
    accident.phase,
    accident.aircraft_type,
    accident.location_name,
    Array.isArray(accident.primary_factors) 
      ? (accident.primary_factors as string[]).join(' ') 
      : '',
  ].filter(Boolean).join(' ');
}

async function mapQueryToCategory(query: string): Promise<string | null> {
  const lowerQuery = query.toLowerCase();
  
  const mappings: Record<string, string> = {
    'mid air': 'midair',
    'mid-air': 'midair',
    'collision': 'midair',
    'cfit': 'CFIT',
    'terrain': 'CFIT',
    'mountain': 'CFIT',
    'mechanical': 'mechanical',
    'engine failure': 'mechanical',
    'structural': 'mechanical',
    'weather': 'weather',
    'storm': 'weather',
    'icing': 'weather',
    'pilot error': 'human_error',
    'human error': 'human_error',
    'fire': 'fire',
    'terrorism': 'terrorism',
    'hijack': 'terrorism',
    'shootdown': 'shootdown',
    'shot down': 'shootdown',
    'missile': 'shootdown',
  };

  for (const [key, value] of Object.entries(mappings)) {
    if (lowerQuery.includes(key)) {
      return value;
    }
  }

  return null;
}