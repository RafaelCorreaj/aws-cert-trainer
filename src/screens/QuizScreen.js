import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { getQuestionsByCertification, getQuestionsByDomain } from '../data/questions';
import { useProgress } from '../context/ProgressContext';
import { colors, spacing, typography } from '../theme';

// Embaralha e corta para o tamanho pedido (Fisher-Yates simplificado)
function pickQuestions(pool, size) {
  const arr = [...pool];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, Math.min(size, arr.length));
}

export default function QuizScreen({ route, navigation }) {
  const { certification, domain, size, mode, overridePool } = route.params;
  const { recordAnswer, recordSession } = useProgress();

  const questions = useMemo(() => {
    if (overridePool) {
      // Modo revisão de erros: usa exatamente a fila informada, sem embaralhar o corte.
      return overridePool
        .map((id) => getQuestionsByCertification(certification.id).find((q) => q.id === id))
        .filter(Boolean);
    }
    const pool = domain
      ? getQuestionsByDomain(certification.id, domain.id)
      : getQuestionsByCertification(certification.id);
    return pickQuestions(pool, size);
  }, [certification.id, domain, size, overridePool]);

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  if (questions.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyText}>
          Não há questões suficientes cadastradas para esse modo ainda.
        </Text>
      </View>
    );
  }

  const question = questions[index];
  const isLast = index === questions.length - 1;

  function handleSelect(key) {
    if (revealed) return;
    setSelected(key);
    setRevealed(true);
    const isCorrect = key === question.correct_answer;
    if (isCorrect) setCorrectCount((c) => c + 1);
    recordAnswer(question, isCorrect);
  }

  function handleNext() {
    if (isLast) {
      recordSession({
        certification: certification.id,
        mode,
        domain: domain ? domain.id : 'all',
        total: questions.length,
        correct: correctCount,
      });
      navigation.replace('Result', {
        certification,
        total: questions.length,
        correct: correctCount,
      });
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setRevealed(false);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={styles.progressLabel}>
        Questão {index + 1} de {questions.length}
      </Text>
      <View style={styles.progressBarTrack}>
        <View
          style={[
            styles.progressBarFill,
            { width: `${((index + 1) / questions.length) * 100}%` },
          ]}
        />
      </View>

      <Text style={styles.meta}>
        {question.topic} · {question.aws_service} · {labelDifficulty(question.difficulty)}
      </Text>
      <Text style={styles.question}>{question.question}</Text>

      <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
        {question.alternatives.map((alt) => {
          const isSelected = selected === alt.key;
          const isCorrectAlt = alt.key === question.correct_answer;
          let variant = styles.altDefault;
          if (revealed && isCorrectAlt) variant = styles.altCorrect;
          else if (revealed && isSelected && !isCorrectAlt) variant = styles.altWrong;
          else if (isSelected) variant = styles.altSelected;

          return (
            <Pressable key={alt.key} style={[styles.alt, variant]} onPress={() => handleSelect(alt.key)}>
              <Text style={styles.altKey}>{alt.key}</Text>
              <Text style={styles.altText}>{alt.text}</Text>
            </Pressable>
          );
        })}
      </View>

      {revealed && (
        <View style={styles.explanationBox}>
          <Text style={styles.explanationTitle}>
            {selected === question.correct_answer ? '✅ Correto' : '❌ Vamos revisar'}
          </Text>
          <Text style={styles.explanationText}>{question.explanation}</Text>
          {question.official_reference ? (
            <Text style={styles.reference}>Referência: {question.official_reference}</Text>
          ) : null}
        </View>
      )}

      <Pressable
        style={[styles.nextButton, !revealed && styles.nextButtonDisabled]}
        disabled={!revealed}
        onPress={handleNext}
      >
        <Text style={styles.nextButtonText}>{isLast ? 'Ver resultado' : 'Próxima questão'}</Text>
      </Pressable>
    </ScrollView>
  );
}

function labelDifficulty(d) {
  if (d === 'easy') return 'fácil';
  if (d === 'medium') return 'médio';
  if (d === 'hard') return 'difícil';
  return d;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  emptyText: { ...typography.body, color: colors.textMuted, padding: spacing.lg },
  progressLabel: { ...typography.caption, color: colors.textMuted },
  progressBarTrack: {
    height: 6,
    backgroundColor: colors.surface,
    borderRadius: 3,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', backgroundColor: colors.accent },
  meta: { ...typography.caption, color: colors.textMuted, marginBottom: spacing.xs },
  question: { ...typography.h3, color: colors.text, lineHeight: 24 },
  alt: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
  },
  altDefault: { backgroundColor: colors.surface, borderColor: colors.border },
  altSelected: { backgroundColor: colors.surfaceAlt, borderColor: colors.accent },
  altCorrect: { backgroundColor: '#14351F', borderColor: colors.success },
  altWrong: { backgroundColor: '#3A1618', borderColor: colors.error },
  altKey: { ...typography.h3, color: colors.textMuted, width: 20 },
  altText: { ...typography.body, color: colors.text, flex: 1, lineHeight: 20 },
  explanationBox: {
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  explanationTitle: { ...typography.h3, color: colors.text, marginBottom: spacing.xs },
  explanationText: { ...typography.body, color: colors.textMuted, lineHeight: 20 },
  reference: { ...typography.caption, color: colors.textMuted, marginTop: spacing.sm, fontStyle: 'italic' },
  nextButton: {
    marginTop: spacing.lg,
    backgroundColor: colors.accent,
    borderRadius: 14,
    padding: spacing.md,
    alignItems: 'center',
  },
  nextButtonDisabled: { opacity: 0.3 },
  nextButtonText: { ...typography.h3, color: '#111' },
});
