import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@aws_cert_trainer/progress_v1';
const ProgressContext = createContext(null);

// Estrutura persistida:
// {
//   answersByQuestion: { [questionId]: { correct: bool, attempts: number, lastAnsweredAt: string } },
//   sessionHistory: [{ id, certification, mode, total, correct, finishedAt }],
//   missedQueue: [questionId, ...]  // fila de revisão de erros
// }

const DEFAULT_STATE = {
  answersByQuestion: {},
  sessionHistory: [],
  missedQueue: [],
};

export function ProgressProvider({ children }) {
  const [state, setState] = useState(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setState(JSON.parse(raw));
      } catch (e) {
        console.warn('Falha ao carregar progresso local', e);
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  const persist = useCallback(async (nextState) => {
    setState(nextState);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (e) {
      console.warn('Falha ao salvar progresso local', e);
    }
  }, []);

  const recordAnswer = useCallback(
    (question, isCorrect) => {
      const prev = state.answersByQuestion[question.id] || { correct: false, attempts: 0 };
      const nextAnswers = {
        ...state.answersByQuestion,
        [question.id]: {
          correct: isCorrect,
          attempts: prev.attempts + 1,
          lastAnsweredAt: new Date().toISOString(),
          exam_domain: question.exam_domain,
          certification: question.certification,
        },
      };

      let nextMissed = state.missedQueue.filter((id) => id !== question.id);
      if (!isCorrect) nextMissed = [...nextMissed, question.id];

      persist({ ...state, answersByQuestion: nextAnswers, missedQueue: nextMissed });
    },
    [state, persist]
  );

  const recordSession = useCallback(
    (session) => {
      const nextHistory = [...state.sessionHistory, { ...session, finishedAt: new Date().toISOString() }];
      persist({ ...state, sessionHistory: nextHistory });
    },
    [state, persist]
  );

  const resetProgress = useCallback(() => {
    persist(DEFAULT_STATE);
  }, [persist]);

  // Percentual de acerto por domínio, considerando a última tentativa de cada questão.
  const getDomainStats = useCallback(
    (certificationId) => {
      const stats = {};
      Object.values(state.answersByQuestion).forEach((a) => {
        if (a.certification !== certificationId) return;
        if (!stats[a.exam_domain]) stats[a.exam_domain] = { correct: 0, total: 0 };
        stats[a.exam_domain].total += 1;
        if (a.correct) stats[a.exam_domain].correct += 1;
      });
      return stats;
    },
    [state]
  );

  // Readiness score simples e determinístico (Fase 1): média ponderada de acerto
  // por domínio, apresentado como estimativa educacional — nunca como garantia.
  const getReadinessScore = useCallback(
    (certificationId, domains) => {
      const stats = getDomainStats(certificationId);
      let weightedSum = 0;
      let weightCovered = 0;
      domains.forEach((d) => {
        const s = stats[d.id];
        if (s && s.total > 0) {
          weightedSum += (s.correct / s.total) * d.weight;
          weightCovered += d.weight;
        }
      });
      if (weightCovered === 0) return null; // ainda sem dados suficientes
      // Normaliza pela cobertura respondida, mas penaliza levemente domínios não estudados
      const coverage = weightCovered;
      const rawScore = weightedSum / weightCovered;
      return Math.round(rawScore * coverage * 100 + rawScore * (1 - coverage) * 60);
    },
    [getDomainStats]
  );

  const value = {
    loaded,
    state,
    recordAnswer,
    recordSession,
    resetProgress,
    getDomainStats,
    getReadinessScore,
  };

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress precisa estar dentro de ProgressProvider');
  return ctx;
}
