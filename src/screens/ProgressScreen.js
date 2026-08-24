import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert } from 'react-native';
import { useProgress } from '../context/ProgressContext';
import { colors, spacing, typography } from '../theme';

export default function ProgressScreen({ route }) {
  const { certification } = route.params;
  const { getDomainStats, getReadinessScore, resetProgress, state } = useProgress();
  const stats = getDomainStats(certification.id);
  const readiness = getReadinessScore(certification.id, certification.domains);

  const sessions = state.sessionHistory
    .filter((s) => s.certification === certification.id)
    .slice(-5)
    .reverse();

  function confirmReset() {
    Alert.alert(
      'Reiniciar progresso',
      'Isso apaga todo o histórico de respostas e sessões salvos neste dispositivo. Deseja continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Reiniciar', style: 'destructive', onPress: resetProgress },
      ]
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={styles.title}>Seu progresso</Text>

      <View style={styles.readinessCard}>
        <Text style={styles.readinessValue}>{readiness === null ? '—' : `${readiness}%`}</Text>
        <Text style={styles.readinessLabel}>Readiness score</Text>
        <Text style={styles.readinessNote}>
          Estimativa educacional baseada no seu histórico. Não garante aprovação no exame oficial.
        </Text>
      </View>

      <Text style={styles.sectionLabel}>Por domínio</Text>
      {certification.domains.map((domain) => {
        const s = stats[domain.id];
        const pct = s && s.total > 0 ? Math.round((s.correct / s.total) * 100) : null;
        return (
          <View key={domain.id} style={styles.domainRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.domainName}>{domain.name}</Text>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${pct ?? 0}%` }]} />
              </View>
            </View>
            <Text style={styles.domainPct}>{pct === null ? '—' : `${pct}%`}</Text>
          </View>
        );
      })}

      <Text style={styles.sectionLabel}>Últimas sessões</Text>
      {sessions.length === 0 && (
        <Text style={styles.emptyText}>Nenhuma sessão registrada ainda.</Text>
      )}
      {sessions.map((s, i) => (
        <View key={i} style={styles.sessionRow}>
          <Text style={styles.sessionMode}>{modeLabel(s.mode)}</Text>
          <Text style={styles.sessionScore}>
            {s.correct}/{s.total}
          </Text>
        </View>
      ))}

      <Pressable style={styles.resetButton} onPress={confirmReset}>
        <Text style={styles.resetButtonText}>Reiniciar progresso local</Text>
      </Pressable>
    </ScrollView>
  );
}

function modeLabel(mode) {
  if (mode === 'quick') return 'Simulado rápido';
  if (mode === 'full') return 'Simulado completo';
  if (mode === 'domain') return 'Treino por domínio';
  if (mode === 'review') return 'Revisão de erros';
  return mode;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: { ...typography.h2, color: colors.text, marginBottom: spacing.md },
  readinessCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  readinessValue: { fontSize: 40, fontWeight: '800', color: colors.accent },
  readinessLabel: { ...typography.h3, color: colors.text, marginTop: spacing.xs },
  readinessNote: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  sectionLabel: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  domainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  domainName: { ...typography.body, color: colors.text, marginBottom: 4 },
  barTrack: { height: 6, backgroundColor: colors.surface, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: colors.accent },
  domainPct: { ...typography.h3, color: colors.text, width: 44, textAlign: 'right' },
  emptyText: { ...typography.body, color: colors.textMuted },
  sessionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: spacing.sm,
    marginBottom: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sessionMode: { ...typography.body, color: colors.text },
  sessionScore: { ...typography.body, color: colors.textMuted },
  resetButton: { marginTop: spacing.xl, marginBottom: spacing.xl, alignItems: 'center' },
  resetButtonText: { ...typography.caption, color: colors.error },
});
