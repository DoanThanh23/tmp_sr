import React, { useMemo } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';

import { useTheme } from '@app/providers/ThemeProvider';
import { Screen } from '@shared/components/Screens';
import { useStore } from '@features/home/store';
import { useSelfRegistrationStore } from '../store';
import type { RegistrationSuccessProps } from '@app/navigation/types';

export function RegistrationSuccessScreen({ route, navigation }: RegistrationSuccessProps) {
  const { msisdn, scanQRRequired } = route.params;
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

        <Text style={styles.title}>Registration Successful!</Text>

        <View style={styles.msisdnBox}>
          <Text style={styles.msisdnLabel}>Your mobile number</Text>
          <Text style={styles.msisdn}>{msisdn}</Text>
        </View>

        <Text style={styles.note}>
          You have successfully submitted your SIM registration. Your mobile number{' '}
          <Text style={styles.inlineBold}>{msisdn}</Text> will be activated once you receive
          an SMS from U Mobile. Welcome to the world of UNLIMITED.
        </Text>

        <View style={styles.actions}>
          {scanQRRequired && (
            <Pressable
              style={styles.primaryBtn}
              onPress={() => navigation.navigate('ScanMerchantQR', { msisdn })}
            >
              <Text style={styles.primaryBtnText}>Scan Merchant QR</Text>
            </Pressable>
          )}

          <Pressable
            style={styles.outlineBtn}
            onPress={() => { reset(); navigation.popToTop(); }}
          >
            <Text style={styles.outlineBtnText}>Register Another SIM</Text>
          </Pressable>

          {isLoggedIn ? (
            <>
              <Pressable style={styles.textBtn} onPress={() => navigation.popToTop()}>
                <Text style={styles.textBtnText}>Return to Home</Text>
              </Pressable>
              <Pressable style={styles.textBtn} onPress={() => navigation.popToTop()}>
                <Text style={[styles.textBtnText, { color: theme.colors.mutedText }]}>
                  Login with New MSISDN
                </Text>
              </Pressable>
            </>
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
      fontSize: t.typography.fontSize.xxl,
      fontWeight: t.typography.fontWeight.bold as 'bold',
      color: t.colors.text,
      marginBottom: t.spacing.lg,
      textAlign: 'center',
    },
    msisdnBox: {
      backgroundColor: t.colors.surface,
      borderRadius: t.radius.md,
      paddingHorizontal: t.spacing.xl,
      paddingVertical: t.spacing.md,
      borderWidth: 1,
      borderColor: t.colors.border,
      alignItems: 'center',
      marginBottom: t.spacing.lg,
    },
    msisdnLabel: {
      fontSize: t.typography.fontSize.xs,
      color: t.colors.mutedText,
      marginBottom: t.spacing.xs,
    },
    msisdn: {
      fontSize: t.typography.fontSize.xl,
      fontWeight: t.typography.fontWeight.bold as 'bold',
      color: t.colors.primary,
      letterSpacing: 2,
    },
    note: {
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
    outlineBtn: {
      borderRadius: t.radius.md,
      padding: t.spacing.md,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: t.colors.border,
    },
    outlineBtnText: { color: t.colors.text, fontSize: t.typography.fontSize.md },
    textBtn: { padding: t.spacing.md, alignItems: 'center' },
    textBtnText: { color: t.colors.primary, fontSize: t.typography.fontSize.md },
    inlineBold: { fontWeight: '600' as const },
  });
}
