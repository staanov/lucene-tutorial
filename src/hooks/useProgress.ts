import { useCallback, useEffect, useState } from 'react';
import type { AnswerResult, ProgressState } from '../types';

const STORAGE_KEY = 'lucene-tutorial:progress:v1';

const emptyState: ProgressState = {
  completedTopics: [],
  answers: {},
  lastResults: {},
};

const readState = (): ProgressState => {
  if (typeof window === 'undefined') return emptyState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      completedTopics: parsed.completedTopics ?? [],
      answers: parsed.answers ?? {},
      lastResults: parsed.lastResults ?? {},
    };
  } catch {
    return emptyState;
  }
};

const writeState = (state: ProgressState): void => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage недоступен — молча игнорируем
  }
};

export function useProgress() {
  const [state, setState] = useState<ProgressState>(() => readState());

  useEffect(() => {
    writeState(state);
  }, [state]);

  const setAnswer = useCallback((topicSlug: string, questionId: string, optionIndex: number) => {
    setState((prev) => {
      const topicAnswers = { ...(prev.answers[topicSlug] ?? {}), [questionId]: optionIndex };
      const topicResults = { ...(prev.lastResults[topicSlug] ?? {}) };
      delete topicResults[questionId];
      return {
        ...prev,
        answers: { ...prev.answers, [topicSlug]: topicAnswers },
        lastResults: { ...prev.lastResults, [topicSlug]: topicResults },
      };
    });
  }, []);

  const recordCheck = useCallback(
    (
      topicSlug: string,
      results: Record<string, AnswerResult>,
      allCorrect: boolean,
    ) => {
      setState((prev) => {
        const completed = new Set(prev.completedTopics);
        if (allCorrect) {
          completed.add(topicSlug);
        }
        return {
          ...prev,
          completedTopics: Array.from(completed),
          lastResults: { ...prev.lastResults, [topicSlug]: results },
        };
      });
    },
    [],
  );

  const isCompleted = useCallback(
    (topicSlug: string) => state.completedTopics.includes(topicSlug),
    [state.completedTopics],
  );

  const getAnswers = useCallback(
    (topicSlug: string): Record<string, number> => state.answers[topicSlug] ?? {},
    [state.answers],
  );

  const getResults = useCallback(
    (topicSlug: string): Record<string, AnswerResult> => state.lastResults[topicSlug] ?? {},
    [state.lastResults],
  );

  return {
    state,
    setAnswer,
    recordCheck,
    isCompleted,
    getAnswers,
    getResults,
  };
}
