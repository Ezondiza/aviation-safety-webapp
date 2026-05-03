/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Reforms API Route
 * =============================================================================
 * 
 * FILE PATH:    src/app/api/reforms/route.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * API route handler for safety reform data queries. Returns reform lists,
 * impact statistics, and reform-to-accident relationships.
 * 
 * DEPENDENCIES:
 * - src/lib/database/queries/reform-queries.ts
 * 
 * =============================================================================
 */

import { NextRequest, NextResponse } from 'next/server';
import { 
  getReforms, 
  getReformById, 
  getMostImpactfulReforms,
  getTotalLivesSaved,
  getReformsByCategory,
  getReformTimeline,
  analyzeReformImpact
} from '@/lib/database/queries/reform-queries';
import { ApiResponse, SafetyReform } from '@/lib/data-processing/types';

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    const { searchParams } = new URL(request.url);
    const queryType = searchParams.get('type') || 'list';
    
    switch (queryType) {
      
      // ─── List reforms ──────────────────────────────────
      case 'list': {
        const params = {
          category: searchParams.get('category') || undefined,
          yearImplementedAfter: searchParams.get('after') 
            ? parseInt(searchParams.get('after')!, 10) 
            : undefined,
          yearImplementedBefore: searchParams.get('before') 
            ? parseInt(searchParams.get('before')!, 10) 
            : undefined,
          search: searchParams.get('search') || undefined,
          page: searchParams.get('page') ? parseInt(searchParams.get('page')!, 10) : 1,
          pageSize: searchParams.get('pageSize') ? parseInt(searchParams.get('pageSize')!, 10) : 20,
        };
        
        const result = await getReforms(params);
        
        return NextResponse.json({
          success: true,
          data: result.data,
          metadata: {
            total: result.count,
            page: result.page,
            pageSize: result.pageSize,
            queryTime: `${Date.now() - startTime}ms`,
          },
        } as ApiResponse<SafetyReform[]>);
      }
      
      // ─── Get single reform ─────────────────────────────
      case 'detail': {
        const reformId = searchParams.get('id');
        if (!reformId) {
          return NextResponse.json(
            { success: false, error: 'Reform ID required' } as ApiResponse<never>,
            { status: 400 }
          );
        }
        
        const reform = await getReformById(reformId);
        
        if (!reform) {
          return NextResponse.json(
            { success: false, error: 'Reform not found' } as ApiResponse<never>,
            { status: 404 }
          );
        }
        
        return NextResponse.json({
          success: true,
          data: reform,
        });
      }
      
      // ─── Most impactful reforms ────────────────────────
      case 'impactful': {
        const limit = parseInt(searchParams.get('limit') || '10', 10);
        const reforms = await getMostImpactfulReforms(limit);
        
        return NextResponse.json({
          success: true,
          data: reforms,
          metadata: {
            total: reforms.length,
            queryTime: `${Date.now() - startTime}ms`,
          },
        } as ApiResponse<SafetyReform[]>);
      }
      
      // ─── Total lives saved ─────────────────────────────
      case 'lives-saved': {
        const total = await getTotalLivesSaved();
        
        return NextResponse.json({
          success: true,
          data: { totalLivesSaved: total },
        });
      }
      
      // ─── Reforms by category ───────────────────────────
      case 'by-category': {
        const categoryStats = await getReformsByCategory();
        
        return NextResponse.json({
          success: true,
          data: categoryStats,
        });
      }
      
      // ─── Reform timeline ───────────────────────────────
      case 'timeline': {
        const timeline = await getReformTimeline();
        
        return NextResponse.json({
          success: true,
          data: timeline,
          metadata: {
            total: timeline.length,
            queryTime: `${Date.now() - startTime}ms`,
          },
        });
      }
      
      // ─── Impact analysis ───────────────────────────────
      case 'impact': {
        const category = searchParams.get('category');
        if (!category) {
          return NextResponse.json(
            { success: false, error: 'Category parameter required' } as ApiResponse<never>,
            { status: 400 }
          );
        }
        
        const impact = await analyzeReformImpact(category);
        
        return NextResponse.json({
          success: true,
          data: impact,
        });
      }
      
      default:
        return NextResponse.json(
          { success: false, error: `Unknown query type: ${queryType}` } as ApiResponse<never>,
          { status: 400 }
        );
    }
    
  } catch (error) {
    console.error('Reforms API error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      } as ApiResponse<never>,
      { status: 500 }
    );
  }
}