/**
 * 吉祥物愛米的狀態管理 Hook
 */

import { useState, useCallback } from 'react';
import type { MascotMood, MascotDialog } from '@/types';
import { getRandomDialog } from './mascotData';

/**
 * Mascot Hook - 管理愛米的狀態
 */
export function useMascot() {
  const [mood, setMood] = useState<MascotMood>('happy');
  const [message, setMessage] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(true);

  const showMessage = useCallback((text: string, newMood?: MascotMood) => {
    if (newMood) setMood(newMood);
    setMessage(text);
  }, []);

  const hideMessage = useCallback(() => {
    setMessage(null);
  }, []);

  const triggerDialog = useCallback((trigger: MascotDialog['trigger']) => {
    const dialog = getRandomDialog(trigger);
    if (dialog) {
      setMood(dialog.mood);
      setMessage(dialog.text);
    }
  }, []);

  const show = useCallback(() => setIsVisible(true), []);
  const hide = useCallback(() => setIsVisible(false), []);

  return {
    mood,
    setMood,
    message,
    showMessage,
    hideMessage,
    triggerDialog,
    isVisible,
    show,
    hide,
  };
}
