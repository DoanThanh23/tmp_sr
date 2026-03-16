import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@app/providers/ThemeProvider';

type Props = {
  /** All step labels, e.g. ['SIM Verification', 'ID Verification', 'Facial Recognition'] */
  steps: string[];
  /** 1-indexed active step */
  currentStep: number;
};

export function StepIndicator({ steps, currentStep }: Props) {
  const theme = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrapper: { marginBottom: theme.spacing.lg },
        bars: { flexDirection: 'row', gap: theme.spacing.xs, marginBottom: theme.spacing.xs },
        bar: { flex: 1, height: 4, borderRadius: 2 },
        label: {
          fontSize: theme.typography.fontSize.xs,
          color: theme.colors.mutedText,
        },
      }),
    [theme],
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.bars}>
        {steps.map((_, i) => (
          <View
            key={i}
            style={[
              styles.bar,
              { backgroundColor: i + 1 <= currentStep ? theme.colors.primary : theme.colors.border },
            ]}
          />
        ))}
      </View>
      <Text style={styles.label}>
        Step {currentStep} of {steps.length}: {steps[currentStep - 1]}
      </Text>
    </View>
  );
}
