/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Analytics API Route
 * =============================================================================
 * 
 * FILE PATH:    src/app/api/analytics/route.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * API route for dashboard analytics and usage tracking. Provides
 * aggregated statistics for the dashboard hero section and tracks
 * user interactions for improving the application.
 * 
 * =============================================================================
 */

import { NextRequest, NextResponse } from 'next/server';
import { getDashboardSummary } from '@/lib/database/queries/analytics-queries';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const queryType = searchParams.get('type') || 'summary';

    switch (queryType) {

      // ─── Dashboard summary ────────────────────────────
      case 'summary': {
        const summary = await getDashboardSummary();
        
        return NextResponse.json({
          success: true,
          data: summary,
        });
      }

      // ─── Health check ─────────────────────────────────
      case 'health': {
        return NextResponse.json({
          success: true,
          data: {
            status: 'healthy',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            environment: process.env.NODE_ENV || 'development',
          },
        });
      }

      default:
        return NextResponse.json(
          { success: false, error: `Unknown query type: ${queryType}` },
          { status: 400 }
        );
    }

  } catch (error) {
    console.error('Analytics API error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      },
      { status: 500 }
    );
  }
}

// Track user interaction for improving the application
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { event, data } = body;

    // Log interaction (in production, send to analytics service)
    console.log(`[Analytics] ${event}:`, data);

    return NextResponse.json({
      success: true,
      data: { recorded: true, event },
    });

  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to record event' },
      { status: 500 }
    );
  }
}