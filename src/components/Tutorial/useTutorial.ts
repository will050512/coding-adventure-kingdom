/**
 * 教學系統 Hook
 */

import { useState, useCallback } from 'react';
import type { TutorialSequence } from './tutorialData';

/**
 * 教學管理 Hook
 */
export function useTutorial(sequence: TutorialSequence) {
  const [isActive, setIsActive] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isCompleted, setIsCompleted] = useState(sequence.isCompleted ?? false);

  const currentStep = sequence.steps[currentStepIndex];

  const start = useCallback(() => {
    setIsActive(true);
    setCurrentStepIndex(0);
  }, []);

  const next = useCallback(() => {
    if (currentStepIndex < sequence.steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      setIsActive(false);
      setIsCompleted(true);
    }
  }, [currentStepIndex, sequence.steps.length]);

  const previous = useCallback(() => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  }, [currentStepIndex]);

  const skip = useCallback(() => {
    setIsActive(false);
    setIsCompleted(true);
  }, []);

  const close = useCallback(() => {
    setIsActive(false);
  }, []);

  return {
    isActive,
    isCompleted,
    currentStep,
    currentStepIndex,
    totalSteps: sequence.steps.length,
    start,
    next,
    previous,
    skip,
    close,
  };
}
