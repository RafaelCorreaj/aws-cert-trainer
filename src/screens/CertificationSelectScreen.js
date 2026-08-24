import React from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { CERTIFICATIONS } from '../data/questions';
import { useProgress } from '../context/ProgressContext';
import { colors, spacing, typography } from '../theme';

export default function CertificationSelectScreen({ navigation }) {
  const { getReadinessScore } = useProgress();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>AWS Cert Trainer</Text>
      <Text style={styles.subtitle}>Escolha uma certificação para treinar</Text>

      <FlatList
        data={CERTIFICATIONS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: spacing.md, paddingTop: spacing.lg }}
        renderItem={({ item }) => {
          const readiness = getReadinessScore(item.id, item.domains);
          return (
            <Pressable
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
              onPress={() => navigation.navigate('Domains', { certification: item })}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text style={styles.cardCode}>{item.code}</Text>
              </View>
              <View style={styles.readinessBadge}>
                <Text style={styles.readinessValue}>
                  {readiness === null ? '—' : `${readiness}%`}
                </Text>
                <Text style={styles.readinessLabel}>readiness</Text>
              </View>
            </Pressable>
          );
        }}
      />

      <Text style={styles.disclaimer}>
        O readiness score é uma estimativa educacional baseada no seu histórico de
        respostas. Não é uma garantia de aprovação no exame oficial.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  title: { ...typography.h1, color: colors.text },
  subtitle: { ...typography.body, color: colors.textMuted, marginTop: spacing.xs },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardPressed: { opacity: 0.7 },
  cardTitle: { ...typography.h3, color: colors.text },
  cardCode: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  readinessBadge: { alignItems: 'center', minWidth: 64 },
  readinessValue: { ...typography.h3, color: colors.accent },
  readinessLabel: { ...typography.caption, color: colors.textMuted },
  disclaimer: { ...typography.caption, color: colors.textMuted, marginTop: spacing.lg },
});
