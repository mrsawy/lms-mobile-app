import { useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, AppStateStatus } from 'react-native';

interface QuizTimerState {
  startTime: number;
  durationInMinutes: number;
}

export function useQuizTimer(quizId: string, durationInMinutes: number) {
  const [timeRemaining, setTimeRemaining] = useState<number>(durationInMinutes * 60);
  const [hasStarted, setHasStarted] = useState(false);
  const [isExpired, setIsExpired] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const storageKey = `quiz_timer_${quizId}`;
  // AsyncStorage.removeItem(storageKey);
  const appState = useRef(AppState.currentState);

  // Load timer state from AsyncStorage
  const loadTimerState = useCallback(async (): Promise<QuizTimerState | null> => {
    try {
      const saved = await AsyncStorage.getItem(storageKey);
      if (!saved) return null;
      return JSON.parse(saved) as QuizTimerState;
    } catch (error) {
      console.error('Failed to load timer state:', error);
      return null;
    }
  }, [storageKey]);

  // Save timer state to AsyncStorage
  const saveTimerState = useCallback(
    async (state: QuizTimerState) => {
      try {
        await AsyncStorage.setItem(storageKey, JSON.stringify(state));
      } catch (error) {
        console.error('Failed to save timer state:', error);
      }
    },
    [storageKey]
  );

  // Clear timer from AsyncStorage
  const clearTimer = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(storageKey);
    } catch (error) {
      console.error('Failed to clear timer:', error);
    }
  }, [storageKey]);

  // Calculate elapsed seconds since start
  const getElapsedSeconds = useCallback(async (): Promise<number> => {
    const state = await loadTimerState();
    if (!state) return 0;

    const now = Date.now();
    const elapsed = Math.floor((now - state.startTime) / 1000);
    return Math.min(elapsed, state.durationInMinutes * 60);
  }, [loadTimerState]);

  // Start the timer
  const startTimer = useCallback(async () => {
    if (durationInMinutes <= 0) return;

    let state = await loadTimerState();

    // If no saved state or saved state is from different quiz, create new state
    if (!state || state.durationInMinutes !== durationInMinutes) {
      state = {
        startTime: Date.now(),
        durationInMinutes,
      };
      await saveTimerState(state);
    }

    setHasStarted(true);

    // Calculate initial time remaining
    const elapsed = await getElapsedSeconds();
    const remaining = Math.max(0, durationInMinutes * 60 - elapsed);
    setTimeRemaining(remaining);

    if (remaining <= 0) {
      setIsExpired(true);
    }
  }, [durationInMinutes, loadTimerState, saveTimerState, getElapsedSeconds]);

  // Update timer every second
  useEffect(() => {
    if (!hasStarted || durationInMinutes <= 0 || isExpired) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(async () => {
      const elapsed = await getElapsedSeconds();
      const remaining = Math.max(0, durationInMinutes * 60 - elapsed);

      setTimeRemaining(remaining);

      if (remaining <= 0) {
        setIsExpired(true);
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      }
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [hasStarted, durationInMinutes, isExpired, getElapsedSeconds]);

  // Handle app state changes (background/foreground)
  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      async (nextAppState: AppStateStatus) => {
        if (
          appState.current.match(/inactive|background/) &&
          nextAppState === 'active' &&
          hasStarted &&
          !isExpired
        ) {
          // Recalculate time when app comes to foreground
          const elapsed = await getElapsedSeconds();
          const remaining = Math.max(0, durationInMinutes * 60 - elapsed);
          setTimeRemaining(remaining);

          if (remaining <= 0) {
            setIsExpired(true);
          }
        }
        appState.current = nextAppState;
      }
    );

    return () => {
      subscription.remove();
    };
  }, [hasStarted, isExpired, durationInMinutes, getElapsedSeconds]);

  return {
    timeRemaining,
    hasStarted,
    isExpired,
    startTimer,
    getElapsedSeconds,
    clearTimer,
  };
}
