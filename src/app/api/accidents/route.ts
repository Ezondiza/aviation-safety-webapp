/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Accidents API Route
 * =============================================================================
 * 
 * FILE PATH:    src/app/api/accidents/route.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Next.js API route handler for accident data queries. Supports filtering,
 * pagination, search, and returns properly typed API responses. Used by
 * the dashboard, timeline, and globe visualization components.
 * 
 * DEPENDENCIES:
 * - src/lib/database/queries/accident-queries.ts
 * - src/lib/data-processing/types.ts
 * 
 * =============================================================================
 */

import { NextRequest, NextResponse } from 'next/server';
import { 
  getAccidents, 
  getAccidentsByDecade, 
  getDeadliestAccidents,
  searchAccidents,
  getAccidentsInBounds,
  getDistinctValues 
} from '@/lib/database/queries/accident-queries';
import { AccidentQueryParams } from '@/lib/database/types';
import { ApiResponse, ProcessedAccident } from '@/lib/data-processing/types';

// ============================================================================
// GET /api/accidents
// ============================================================================

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    const { searchParams } = new URL(request.url);
    
    // ─── Parse query type ─────────────────────────────────
    const queryType = searchParams.get('type') || 'list';
    
    switch (queryType) {
      // ─── List accidents with filters ────────────────────
      case 'list': {
        const params = parseAccidentParams(searchParams);
        const result = await getAccidents(params);
        
        return NextResponse.json({
          success: true,
          data: result.data,
          metadata: {
            total: result.count,
            page: result.page,
            pageSize: result.pageSize,
            queryTime: `${Date.now() - startTime}ms`,
          },
        } as ApiResponse<ProcessedAccident[]>);
      }
      
      // ─── Get decade statistics ──────────────────────────
      case 'decades': {
        const decadeStats = await getAccidentsByDecade();
        
        return NextResponse.json({
          success: true,
          data: decadeStats,
          metadata: {
            total: decadeStats.length,
            page: 1,
            pageSize: decadeStats.length,
            queryTime: `${Date.now() - startTime}ms`,
          },
        });
      }
      
      // ─── Get deadliest accidents ────────────────────────
      case 'deadliest': {
        const limit = parseInt(searchParams.get('limit') || '10', 10);
        const deadliest = await getDeadliestAccidents(limit);
        
        return NextResponse.json({
          success: true,
          data: deadliest,
          metadata: {
            total: deadliest.length,
            page: 1,
            pageSize: limit,
            queryTime: `${Date.now() - startTime}ms`,
          },
        } as ApiResponse<ProcessedAccident[]>);
      }
      
      // ─── Search accidents ───────────────────────────────
      case 'search': {
        const searchTerm = searchParams.get('q');
        if (!searchTerm) {
          return NextResponse.json(
            { success: false, error: 'Search term required' } as ApiResponse<never>,
            { status: 400 }
          );
        }
        
        const results = await searchAccidents(searchTerm);
        
        return NextResponse.json({
          success: true,
          data: results,
          metadata: {
            total: results.length,
            page: 1,
            pageSize: results.length,
            queryTime: `${Date.now() - startTime}ms`,
          },
        } as ApiResponse<ProcessedAccident[]>);
      }
      
      // ─── Geospatial query ───────────────────────────────
      case 'bounds': {
        const north = parseFloat(searchParams.get('north') || '90');
        const south = parseFloat(searchParams.get('south') || '-90');
        const east = parseFloat(searchParams.get('east') || '180');
        const west = parseFloat(searchParams.get('west') || '-180');
        
        const results = await getAccidentsInBounds(north, south, east, west);
        
        return NextResponse.json({
          success: true,
          data: results,
          metadata: {
            total: results.length,
            page: 1,
            pageSize: results.length,
            queryTime: `${Date.now() - startTime}ms`,
          },
        } as ApiResponse<ProcessedAccident[]>);
      }
      
      // ─── Get distinct filter values ─────────────────────
      case 'filters': {
        const column = searchParams.get('column') as 'category' | 'region' | 'operator' | 'phase';
        if (!column) {
          return NextResponse.json(
            { success: false, error: 'Column parameter required' } as ApiResponse<never>,
            { status: 400 }
          );
        }
        
        const values = await getDistinctValues(column);
        
        return NextResponse.json({
          success: true,
          data: values,
          metadata: {
            total: values.length,
            page: 1,
            pageSize: values.length,
            queryTime: `${Date.now() - startTime}ms`,
          },
        });
      }
      
      default:
        return NextResponse.json(
          { success: false, error: `Unknown query type: ${queryType}` } as ApiResponse<never>,
          { status: 400 }
        );
    }
    
  } catch (error) {
    console.error('Accidents API error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      } as ApiResponse<never>,
      { status: 500 }
    );
  }
}

// ============================================================================
// QUERY PARAMETER PARSER
// ============================================================================

function parseAccidentParams(searchParams: URLSearchParams): AccidentQueryParams {
  const params: AccidentQueryParams = {};
  
  // Decade
  const decade = searchParams.get('decade');
  if (decade) params.decade = parseInt(decade, 10);
  
  // Decade range
  const decadeStart = searchParams.get('decadeStart');
  const decadeEnd = searchParams.get('decadeEnd');
  if (decadeStart && decadeEnd) {
    params.decadeRange = [parseInt(decadeStart, 10), parseInt(decadeEnd, 10)];
  }
  
  // Categories
  const categories = searchParams.get('categories');
  if (categories) params.categories = categories.split(',');
  
  // Regions
  const regions = searchParams.get('regions');
  if (regions) params.regions = regions.split(',');
  
  // Operators
  const operators = searchParams.get('operators');
  if (operators) params.operators = operators.split(',');
  
  // Fatality range
  const minFatalities = searchParams.get('minFatalities');
  if (minFatalities) params.minFatalities = parseInt(minFatalities, 10);
  
  const maxFatalities = searchParams.get('maxFatalities');
  if (maxFatalities) params.maxFatalities = parseInt(maxFatalities, 10);
  
  // Search
  const search = searchParams.get('search');
  if (search) params.search = search;
  
  // Sorting
  const sortBy = searchParams.get('sortBy');
  if (sortBy && ['date', 'fatalities', 'significance', 'created_at'].includes(sortBy)) {
    params.sortBy = sortBy as AccidentQueryParams['sortBy'];
  }
  
  const sortOrder = searchParams.get('sortOrder');
  if (sortOrder === 'asc' || sortOrder === 'desc') {
    params.sortOrder = sortOrder;
  }
  
  // Pagination
  const page = searchParams.get('page');
  if (page) params.page = parseInt(page, 10);
  
  const pageSize = searchParams.get('pageSize');
  if (pageSize) params.pageSize = parseInt(pageSize, 10);
  
  return params;
}