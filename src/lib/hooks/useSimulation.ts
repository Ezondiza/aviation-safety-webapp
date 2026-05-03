/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - useSimulation Hook
 * =============================================================================
 * 
 * FILE PATH:    src/lib/hooks/useSimulation.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * React hook for managing the accident investigator and reform architect
 * simulation game states. Handles scoring, evidence collection, hypothesis
 * generation, and AI feedback integration.
 * 
 * DEPENDENCIES:
 * - src/lib/data-processing/types.ts
 * - src/lib/ai/gemini-client.ts
 * 
 * =============================================================================
 */

'use client';

import { useState, useCallback } from 'react';
import { 
  ProcessedAccident, 
  InvestigatorSimState, 
  ReformArchitectState,
  SafetyReform 
} from '../data-processing/types';

// ============================================================================
// INVESTIGATOR SIMULATION
// ============================================================================

interface UseInvestigatorSimReturn {
  state: InvestigatorSimState;
  startInvestigation: (accident: ProcessedAccident) => void;
  collectEvidence: (evidence: string) => void;
  formHypothesis: (hypothesis: string) => void;
  submitReport: () => Promise<void>;
  requestHint: () => Promise<string>;
  resetSimulation: () => void;
}

const INITIAL_INVESTIGATOR_STATE: InvestigatorSimState = {
  currentAccidentId: '',
  phase: 'briefing',
  evidenceCollected: [],
  hypotheses: [],
  score: 0,
  timeElapsed: 0,
};

export function useInvestigatorSim(): UseInvestigatorSimReturn {
  const [state, setState] = useState<InvestigatorSimState>(INITIAL_INVESTIGATOR_STATE);

  const startInvestigation = useCallback((accident: ProcessedAccident) => {
    setState({
      currentAccidentId: accident.id,
      phase: 'briefing',
      evidenceCollected: [],
      hypotheses: [],
      score: 0,
      timeElapsed: 0,
    });
  }, []);

  const collectEvidence = useCallback((evidence: string) => {
    setState(prev => ({
      ...prev,
      phase: 'investigation',
      evidenceCollected: [...prev.evidenceCollected, evidence],
      score: prev.score + 10,
      timeElapsed: prev.timeElapsed + 15,
    }));
  }, []);

  const formHypothesis = useCallback((hypothesis: string) => {
    setState(prev => ({
      ...prev,
      phase: 'analysis',
      hypotheses: [...prev.hypotheses, hypothesis],
      score: prev.score + 25,
      timeElapsed: prev.timeElapsed + 30,
    }));
  }, []);

  const submitReport = useCallback(async () => {
    setState(prev => ({
      ...prev,
      phase: 'report',
      isLoading: true,
    }));

    try {
      // Send investigation to Gemini for evaluation
      const response = await fetch('/api/ai/analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'evaluate_investigation',
          accidentId: state.currentAccidentId,
          evidence: state.evidenceCollected,
          hypotheses: state.hypotheses,
          timeElapsed: state.timeElapsed,
        }),
      });

      const result = await response.json();

      setState(prev => ({
        ...prev,
        phase: 'complete',
        score: prev.score + (result.data?.bonusScore || 0),
        aiFeedback: result.data?.feedback,
        isLoading: false,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        phase: 'complete',
        aiFeedback: 'Unable to evaluate investigation. Please try again.',
        isLoading: false,
      }));
    }
  }, [state.currentAccidentId, state.evidenceCollected, state.hypotheses, state.timeElapsed]);

  const requestHint = useCallback(async (): Promise<string> => {
    try {
      const response = await fetch('/api/ai/commentary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'investigation_hint',
          accidentId: state.currentAccidentId,
          evidenceCollected: state.evidenceCollected,
        }),
      });

      const result = await response.json();
      return result.data || 'Consider reviewing the primary factors involved.';
    } catch {
      return 'Hint system unavailable. Try reviewing the accident description.';
    }
  }, [state.currentAccidentId, state.evidenceCollected]);

  const resetSimulation = useCallback(() => {
    setState(INITIAL_INVESTIGATOR_STATE);
  }, []);

  return {
    state,
    startInvestigation,
    collectEvidence,
    formHypothesis,
    submitReport,
    requestHint,
    resetSimulation,
  };
}

// ============================================================================
// REFORM ARCHITECT SIMULATION
// ============================================================================

interface UseReformArchitectReturn {
  state: ReformArchitectState;
  setScenario: (scenario: string) => void;
  proposeReform: (reform: Omit<SafetyReform, 'reformId'>) => void;
  removeReform: (name: string) => void;
  evaluateReforms: () => Promise<void>;
  resetArchitect: () => void;
}

const INITIAL_ARCHITECT_STATE: ReformArchitectState = {
  scenario: '',
  proposedReforms: [],
  budget: 500000000, // $500M budget
  score: 0,
};

export function useReformArchitect(): UseReformArchitectReturn {
  const [state, setState] = useState<ReformArchitectState>(INITIAL_ARCHITECT_STATE);

  const setScenario = useCallback((scenario: string) => {
    setState(prev => ({ ...prev, scenario }));
  }, []);

  const proposeReform = useCallback((reform: Omit<SafetyReform, 'reformId'>) => {
    setState(prev => {
      const totalCost = prev.proposedReforms.reduce((sum, r) => sum + r.estimatedCost, 0) + reform.estimatedCost;
      
      if (totalCost > prev.budget) {
        return prev; // Over budget - reject
      }

      return {
        ...prev,
        proposedReforms: [
          ...prev.proposedReforms,
          { ...reform, reformId: `user-reform-${Date.now()}` },
        ],
        score: prev.score + Math.round(reform.estimatedLivesSaved / 100),
      };
    });
  }, []);

  const removeReform = useCallback((name: string) => {
    setState(prev => ({
      ...prev,
      proposedReforms: prev.proposedReforms.filter(r => r.name !== name),
    }));
  }, []);

  const evaluateReforms = useCallback(async () => {
    try {
      const response = await fetch('/api/ai/analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'evaluate_reforms',
          scenario: state.scenario,
          proposedReforms: state.proposedReforms,
          budget: state.budget,
        }),
      });

      const result = await response.json();

      setState(prev => ({
        ...prev,
        aiEvaluation: result.data?.evaluation,
        score: prev.score + (result.data?.bonusScore || 0),
      }));
    } catch (error) {
      console.error('Error evaluating reforms:', error);
    }
  }, [state.scenario, state.proposedReforms, state.budget]);

  const resetArchitect = useCallback(() => {
    setState(INITIAL_ARCHITECT_STATE);
  }, []);

  return {
    state,
    setScenario,
    proposeReform,
    removeReform,
    evaluateReforms,
    resetArchitect,
  };
}