import React, { useMemo } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';

import { useTheme } from '@app/providers/ThemeProvider';
import { Screen } from '@shared/components/Screens';
import { useStore } from '@features/home/store';
import { useSelfRegistrationStore } from '../store';
import type { MerchantQRSuccessProps } from '@app/navigation/types';

export function MerchantQRSuccessScreen({ route, navigation }: MerchantQRSuccessProps) {
  const { msisdn } = route.params;
  const theme = useTheme();
  const isLoggedIn = useStore((s) => s.isLoggedIn);
  const reset = useSelfRegistrationStore((s) => s.reset);
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.iconCircle}>
          <Text style={styles.iconText}>✓</Text>
        </View>

        <Text style={styles.title}>Merchant QR Scanned Successfully!</Text>
        <Text style={styles.subtitle}>
          The merchant store has been linked to your registration for mobile number{' '}
          <Text style={styles.msisdn}>{msisdn}</Text>.
        </Text>

        <View style={styles.actions}>
          <Pressable
            style={styles.primaryBtn}
            onPress={() => { reset(); navigation.popToTop(); }}
          >
            <Text style={styles.primaryBtnText}>Register Another SIM</Text>
          </Pressable>

          {isLoggedIn ? (
            <Pressable style={styles.textBtn} onPress={() => navigation.popToTop()}>
              <Text style={styles.textBtnText}>Return to Home</Text>
            </Pressable>
          ) : (
            <Pressable style={styles.textBtn} onPress={() => navigation.popToTop()}>
              <Text style={styles.textBtnText}>Return to Login Page</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

function makeStyles(t: ReturnType<typeof useTheme>) {
  return StyleSheet.create({
    container: { padding: t.spacing.xl, alignItems: 'center' },
    iconCircle: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: t.colors.success,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: t.spacing.lg,
      marginTop: t.spacing.xxl,
    },
    iconText: { color: '#fff', fontSize: 38, fontWeight: '700' },
    title: {
      fontSize: t.typography.fontSize.xl,
      fontWeight: t.typography.fontWeight.bold as 'bold',
      color: t.colors.text,
      marginBottom: t.spacing.md,
      textAlign: 'center',
    },
    subtitle: {
      fontSize: t.typography.fontSize.sm,
      color: t.colors.mutedText,
      textAlign: 'center',
      lineHeight: t.typography.lineHeight.lg,
      marginBottom: t.spacing.xl,
    },
    actions: { width: '100%', gap: t.spacing.sm },
    primaryBtn: {
      backgroundColor: t.colors.primary,
      borderRadius: t.radius.md,
      padding: t.spacing.md,
      alignItems: 'center',
    },
    primaryBtnText: {
      color: t.colors.primaryText,
      fontWeight: t.typography.fontWeight.semibold as 'bold',
      fontSize: t.typography.fontSize.md,
    },
    textBtn: { padding: t.spacing.md, alignItems: 'center' },
    textBtnText: { color: t.colors.primary, fontSize: t.typography.fontSize.md },
    msisdn: { color: t.colors.primary, fontWeight: t.typography.fontWeight.semibold as 'bold' },
  });
}
