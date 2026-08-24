import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colors, spacing, typography } from '../theme';

export default function ResultScreen({ route, navigation }) {
  const { certification, total, correct } = route.params;
  const pct = Math.round((correct / total) * 100);

  return (
    <View style={styles.container}>
      <Text style={styles.pct}>{pct}%</Text>
      <Text style={styles.summary}>
        {correct} de {total} questões corretas
      </Text>

      <Text style={styles.feedback}>{feedbackFor(pct)}</Text>

      <Pressable
        style={styles.primaryButton}
        onPress={() => navigation.navigate('Domains', { certification })}
      >
        <Text style={styles.primaryButtonText}>Voltar ao treino</Text>
      </Pressable>
      <Pressable
        style={styles.secondaryButton}
        onPress={() => navigation.navigate('Progress', { certification })}
      >
        <Text style={styles.secondaryButtonText}>Ver progresso por domínio</Text>
      </Pressable>
    </View>
  );
}

function feedbackFor(pct) {
  if (pct >= 85) return 'Ótimo desempenho. Continue revisando os domínios com menor peso.';
  if (pct >= 60) return 'Bom progresso. Vale reforçar os domínios com mais erros.';
  return 'Ainda há lacunas importantes. Use a revisão de erros antes do próximo simulado.';
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg, justifyContent: 'center' },
  pct: { fontSize: 56, fontWeight: '800', color: colors.accent, textAlign: 'center' },
  summary: { ...typography.h3, color: colors.text, textAlign: 'center', marginTop: spacing.sm },
  feedback: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
  primaryButton: {
    backgroundColor: colors.accent,
    borderRadius: 14,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  primaryButtonText: { ...typography.h3, color: '#111' },
  secondaryButton: { padding: spacing.md, alignItems: 'center' },
  secondaryButtonText: { ...typography.body, color: colors.textMuted },
});
