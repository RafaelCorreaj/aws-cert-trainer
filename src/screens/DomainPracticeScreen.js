import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { getQuestionsByDomain, getQuestionsByCertification } from '../data/questions';
import { useProgress } from '../context/ProgressContext';
import { colors, spacing, typography } from '../theme';

function ModeButton({ label, description, onPress, disabled }) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.modeButton,
        pressed && !disabled && styles.modeButtonPressed,
        disabled && styles.modeButtonDisabled,
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={styles.modeLabel}>{label}</Text>
      <Text style={styles.modeDescription}>{description}</Text>
    </Pressable>
  );
}

export default function DomainPracticeScreen({ route, navigation }) {
  const { certification } = route.params;
  const { getDomainStats, state } = useProgress();
  const stats = getDomainStats(certification.id);
  const missedCount = state.missedQueue.length;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={styles.title}>{certification.name}</Text>

      <Text style={styles.sectionLabel}>Sessões rápidas</Text>
      <View style={styles.row}>
        <ModeButton
          label="Simulado 10"
          description="10 questões, todos os domínios"
          onPress={() =>
            navigation.navigate('Quiz', {
              certification,
              domain: null,
              size: 10,
              mode: 'quick',
            })
          }
        />
        <ModeButton
          label="Simulado 20"
          description="20 questões, todos os domínios"
          onPress={() =>
            navigation.navigate('Quiz', {
              certification,
              domain: null,
              size: 20,
              mode: 'quick',
            })
          }
        />
      </View>

      <ModeButton
        label="Simulado completo"
        description="Distribuição proporcional ao peso oficial dos domínios do exame"
        onPress={() =>
          navigation.navigate('Quiz', {
            certification,
            domain: null,
            size: getQuestionsByCertification(certification.id).length,
            mode: 'full',
          })
        }
      />

      <ModeButton
        label={`Revisão de erros (${missedCount})`}
        description="Questões que você errou anteriormente"
        disabled={missedCount === 0}
        onPress={() => navigation.navigate('Review', { certification })}
      />

      <Text style={styles.sectionLabel}>Treino por domínio</Text>
      {certification.domains.map((domain) => {
        const s = stats[domain.id];
        const pct = s && s.total > 0 ? Math.round((s.correct / s.total) * 100) : null;
        const available = getQuestionsByDomain(certification.id, domain.id).length;
        return (
          <Pressable
            key={domain.id}
            style={({ pressed }) => [styles.domainCard, pressed && styles.modeButtonPressed]}
            onPress={() =>
              navigation.navigate('Quiz', {
                certification,
                domain,
                size: available,
                mode: 'domain',
              })
            }
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.domainName}>{domain.name}</Text>
              <Text style={styles.domainMeta}>
                {available} questões · peso {Math.round(domain.weight * 100)}%
              </Text>
            </View>
            <Text style={[styles.domainPct, pct !== null && pct < 60 && styles.domainPctLow]}>
              {pct === null ? '—' : `${pct}%`}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: { ...typography.h2, color: colors.text, marginBottom: spacing.md },
  sectionLabel: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  row: { flexDirection: 'row', gap: spacing.sm },
  modeButton: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  modeButtonPressed: { opacity: 0.7 },
  modeButtonDisabled: { opacity: 0.4 },
  modeLabel: { ...typography.h3, color: colors.text },
  modeDescription: { ...typography.caption, color: colors.textMuted, marginTop: 4 },
  domainCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderRadius: 14,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  domainName: { ...typography.h3, color: colors.text },
  domainMeta: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  domainPct: { ...typography.h3, color: colors.success },
  domainPctLow: { color: colors.warning },
});
