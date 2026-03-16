/**
 * EkycFaceScreen  — Step 3: Selfie / Facial Recognition
 *
 * Calls OkayCam captureSelfie() (Innov8tif SDK) to capture the user's face.
 * On success the result is stored and the flow advances to RegistrationSuccess
 * (or ScanMerchantQR when scanQRRequired is true).
 *
 * SRS §3.1 Steps 17–19
 */
import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { captureSelfie } from 'react-native-okaycam';

import { useTheme } from '@app/providers/ThemeProvider';
import { Screen } from '@shared/components/Screens';
import { StepIndicator } from '../components/StepIndicator';
import { useSelfRegistrationStore } from '../store';
import type { EkycFaceProps } from '@app/navigation/types';

const STEPS = ['SIM Verification', 'ID Verification', 'Facial Recognition'];

export function EkycFaceScreen({ route, navigation }: EkycFaceProps) {
  const { msisdn, scanQRRequired } = route.params;
  const theme = useTheme();
  const { okaycamLicenseKey, setEkycFaceResult } = useSelfRegistrationStore();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const startCapture = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await captureSelfie(
        okaycamLicenseKey ?? '',
        /* base64 */ false,
        {}
      );
      // Persist eKYC result for backend submission (SRS §3.1 Step 19)
      console.log('=================', result);
      
      setEkycFaceResult(result as Record<string, unknown>);

      // After successful facial recognition, proceed based on purchase channel
      if (scanQRRequired) {
        navigation.navigate('ScanMerchantQR', { msisdn });
      } else {
        navigation.navigate('RegistrationSuccess', { msisdn, scanQRRequired });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.log('=================. msg', err);

      if (msg?.toLowerCase().includes('cancel')) {
        setError('Selfie capture was cancelled. Please try again.');
      } else {
        setError('Selfie capture failed. Please ensure good lighting and try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [okaycamLicenseKey, msisdn, scanQRRequired, navigation, setEkycFaceResult]);

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <StepIndicator steps={STEPS} currentStep={3} />

        <Text style={styles.title}>Facial Recognition</Text>
        <Text style={styles.subtitle}>
          Please look directly at the camera and make sure your face is clearly visible.
        </Text>

        {/* Face illustration */}
        <View style={styles.illustrationBox}>
          <View style={styles.faceCircle}>
            {/* Simplified face outline using nested circles */}
            <View style={styles.faceOutline}>
              <View style={styles.eyeRow}>
                <View style={styles.eye} />
                <View style={styles.eye} />
              </View>
              <View style={styles.nose} />
              <View style={styles.mouth} />
            </View>
          </View>
          <Text style={styles.illustrationCaption}>Position your face in the oval</Text>
        </View>

        {/* Instructions */}
        <View style={styles.instructionsList}>
          {[
            'Look directly into the camera',
            'Ensure your face is evenly lit — avoid strong backlight',
            'Remove sunglasses or face coverings',
            'Keep your expression neutral and mouth closed',
          ].map((item, i) => (
            <View key={i} style={styles.instructionRow}>
              <View style={styles.bullet}>
                <Text style={styles.bulletText}>{i + 1}</Text>
              </View>
              <Text style={styles.instructionText}>{item}</Text>
            </View>
          ))}
        </View>

        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.actions}>
          <Pressable
            style={[styles.primaryBtn, loading && styles.disabledBtn]}
            onPress={startCapture}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={theme.colors.primaryText} />
            ) : (
              <Text style={styles.primaryBtnText}>🤳  Take Selfie</Text>
            )}
          </Pressable>

          {/* DEV-only bypass: skip straight to the next step */}
          {__DEV__ && !loading && (
            <Pressable
              style={styles.devBtn}
              onPress={() => {
                setEkycFaceResult({ dev: true, selfieImage: 'mock_selfie.jpg' });
                if (scanQRRequired) {
                  navigation.navigate('ScanMerchantQR', { msisdn });
                } else {
                  navigation.navigate('RegistrationSuccess', { msisdn, scanQRRequired });
                }
              }}
            >
              <Text style={styles.devBtnText}>[DEV] Skip Selfie → Next</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

function makeStyles(t: ReturnType<typeof useTheme>) {
  return StyleSheet.create({
    container: {
      flexGrow: 1,
      padding: t.spacing.lg,
    },
    title: {
      fontSize: t.typography.fontSize.lg,
      fontWeight: t.typography.fontWeight.bold as 'bold',
      color: t.colors.text,
      marginBottom: t.spacing.xs,
    },
    subtitle: {
      fontSize: t.typography.fontSize.sm,
      color: t.colors.mutedText,
      lineHeight: t.typography.lineHeight.md,
      marginBottom: t.spacing.lg,
    },
    // ── Illustration ──────────────────────────────────────────────────────────
    illustrationBox: {
      alignItems: 'center',
      marginBottom: t.spacing.lg,
    },
    faceCircle: {
      width: 140,
      height: 170,
      borderRadius: 70,
      borderWidth: 3,
      borderColor: t.colors.primary,
      backgroundColor: '#e8f4fd',
      alignItems: 'center',
      justifyContent: 'center',
    },
    faceOutline: {
      alignItems: 'center',
      gap: t.spacing.xs,
    },
    eyeRow: {
      flexDirection: 'row',
      gap: t.spacing.md,
    },
    eye: {
      width: 14,
      height: 14,
      borderRadius: 7,
      backgroundColor: t.colors.primary,
    },
    nose: {
      width: 8,
      height: 12,
      borderRadius: 4,
      backgroundColor: '#90bbe0',
    },
    mouth: {
      width: 30,
      height: 8,
      borderRadius: 4,
      backgroundColor: '#90bbe0',
    },
    illustrationCaption: {
      marginTop: t.spacing.sm,
      fontSize: t.typography.fontSize.xs,
      color: t.colors.mutedText,
    },
    // ── Instructions ──────────────────────────────────────────────────────────
    instructionsList: {
      gap: t.spacing.sm,
      marginBottom: t.spacing.lg,
    },
    instructionRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: t.spacing.sm,
    },
    bullet: {
      width: 22,
      height: 22,
      borderRadius: 11,
      backgroundColor: t.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 1,
      flexShrink: 0,
    },
    bulletText: {
      color: t.colors.primaryText,
      fontSize: t.typography.fontSize.xs,
      fontWeight: t.typography.fontWeight.bold as 'bold',
    },
    instructionText: {
      flex: 1,
      fontSize: t.typography.fontSize.sm,
      color: t.colors.text,
      lineHeight: t.typography.lineHeight.md,
    },
    // ── Error ─────────────────────────────────────────────────────────────────
    errorBox: {
      backgroundColor: '#FEE2E2',
      borderRadius: t.radius.md,
      padding: t.spacing.md,
      marginBottom: t.spacing.md,
      borderWidth: 1,
      borderColor: t.colors.danger,
    },
    errorText: {
      color: t.colors.danger,
      fontSize: t.typography.fontSize.sm,
      lineHeight: t.typography.lineHeight.md,
    },
    // ── Actions ───────────────────────────────────────────────────────────────
    actions: {
      gap: t.spacing.sm,
      marginTop: 'auto',
      paddingTop: t.spacing.md,
    },
    primaryBtn: {
      backgroundColor: t.colors.primary,
      borderRadius: t.radius.md,
      padding: t.spacing.md,
      alignItems: 'center',
    },
    disabledBtn: { opacity: 0.5 },
    primaryBtnText: {
      color: t.colors.primaryText,
      fontWeight: t.typography.fontWeight.semibold as 'bold',
      fontSize: t.typography.fontSize.md,
    },
    devBtn: {
      borderRadius: t.radius.md,
      padding: t.spacing.sm,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#888',
      borderStyle: 'dashed',
    },
    devBtnText: { color: '#888', fontSize: t.typography.fontSize.xs },
  });
}
