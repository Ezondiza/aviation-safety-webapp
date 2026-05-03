/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Single Accident API Route
 * =============================================================================
 * 
 * FILE PATH:    src/app/api/accidents/[id]/route.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * API route handler for individual accident operations - fetch by ID,
 * get linked reforms, and update accident data.
 * 
 * =============================================================================
 */

import { NextRequest, NextResponse } from 'next/server';
import { getAccidentById } from '@/lib/database/queries/accident-queries';
import { getReformsForAccident } from '@/lib/database/queries/reform-queries';
import { ApiResponse, ProcessedAccident } from '@/lib/data-processing/types';

// ============================================================================
// GET /api/accidents/[id]
// ============================================================================

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  
  try {
    const accident = await getAccidentById(id);
    
    if (!accident) {
      return NextResponse.json(
        { success: false, error: 'Accident not found' } as ApiResponse<never>,
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: accident,
    } as ApiResponse<ProcessedAccident>);
    
  } catch (error) {
    console.error(`Error fetching accident ${id}:`, error);
    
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
// PUT /api/accidents/[id] - Update accident
// ============================================================================

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  
  try {
    const body = await request.json();
    
    // Validate update payload
    if (!body || Object.keys(body).length === 0) {
      return NextResponse.json(
        { success: false, error: 'Update payload required' } as ApiResponse<never>,
        { status: 400 }
      );
    }
    
    // TODO: Implement actual update logic with Supabase
    // const updated = await updateAccident(id, body);
    
    return NextResponse.json({
      success: true,
      data: { id, ...body, message: 'Update endpoint - implementation pending' },
    });
    
  } catch (error) {
    console.error(`Error updating accident ${id}:`, error);
    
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
// GET /api/accidents/[id]/reforms - Get linked reforms
// ============================================================================

export async function GET_reforms(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  
  try {
    const reforms = await getReformsForAccident(id);
    
    return NextResponse.json({
      success: true,
      data: reforms,
    });
    
  } catch (error) {
    console.error(`Error fetching reforms for accident ${id}:`, error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      } as ApiResponse<never>,
      { status: 500 }
    );
  }
}