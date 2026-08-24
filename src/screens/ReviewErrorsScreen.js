import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useProgress } from '../context/ProgressContext';
import { QUESTIONS } from '../data/questions';
import { colors, spacing, typography } from '../theme';

export default function ReviewErrorsScreen({ route, navigation }) {
  const { certification } = route.params;
  const { state } = useProgress();

  const missedQuestions = state.missedQueue
    .map((id) => QUESTIONS.find((q) => q.id === id))
    .filter((q) => q && q.certification === certification.id);

  if (missedQuestions.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyTitle}>Fila de revisão vazia 🎉</Text>
        <Text style={styles.emptyBody}>
          Você não tem questões pendentes de revisão nessa certificação no momento.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Revisão de erros</Text>
      <Text style={styles.subtitle}>
        {missedQuestions.length} questão(ões) para reforçar, agrupadas pelos conceitos que você errou.
      </Text>

      <Pressable
        style={styles.startButton}
        onPress={() =>
          navigation.navigate('Quiz', {
            certification,
            domain: null,
            size: missedQuestions.length,
            mode: 'review',
            overridePool: missedQuestions.map((q) => q.id),
          })
        }
      >
        <Text style={styles.startButtonText}>Iniciar revisão</Text>
      </Pressable>

      {missedQuestions.map((q) => (
        <View key={q.id} style={styles.item}>
          <Text style={styles.itemTopic}>{q.topic}</Text>
          <Text style={styles.itemQuestion} numberOfLines={2}>
            {q.question}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  title: { ...typography.h2, color: colors.text },
  subtitle: { ...typography.body, color: colors.textMuted, marginTop: spacing.xs, marginBottom: spacing.lg },
  emptyTitle: { ...typography.h2, color: colors.text, marginTop: spacing.xl, textAlign: 'center' },
  emptyBody: { ...typography.body, color: colors.textMuted, textAlign: 'center', marginTop: spacing.sm },
  startButton: {
    backgroundColor: colors.accent,
    borderRadius: 14,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  startButtonText: { ...typography.h3, color: '#111' },
  item: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  itemTopic: { ...typography.caption, color: colors.accent },
  itemQuestion: { ...typography.body, color: colors.text, marginTop: 4 },
});
