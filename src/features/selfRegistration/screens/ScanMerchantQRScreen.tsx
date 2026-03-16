import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import {
  DCVBarcodeReader,
  DynamsoftCameraView,
  type BarcodeResult,
} from 'dynamsoft-capture-vision-react-native';

import { useTheme } from '@app/providers/ThemeProvider';
import { useApi } from '@app/providers/ApiProvider';
import { Screen } from '@shared/components/Screens';
import { submitStoreQR } from '../api/selfRegistrationApi';
import { useSelfRegistrationStore } from '../store';
import { useStore } from '@features/home/store';
import { useCameraPermission } from '@shared/hooks/useCameraPermission';
import type { ScanMerchantQRProps } from '@app/navigation/types';

const MAX_QR_RETRIES = 3;

export function ScanMerchantQRScreen({ route, navigation }: ScanMerchantQRProps) {
  const { msisdn } = route.params;
  const theme = useTheme();
  const { http } = useApi();
  const isLoggedIn = useStore((s) => s.isLoggedIn);
  const { iccid, merchantQRRetries, incrementMerchantQRRetries, reset, dynamsoftLicenseKey } =
    useSelfRegistrationStore();
  const { status: camStatus, requestPermission } = useCameraPermission();

  const readerRef = useRef<DCVBarcodeReader | null>(null);
  const hasScannedRef = useRef(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const styles = useMemo(() => makeStyles(theme), [theme]);

  // Request camera permission on mount
  useEffect(() => {
    if (camStatus === 'undetermined') {
      requestPermission().then((granted) => {
        if (granted) setCameraReady(true);
      });
    } else if (camStatus === 'granted') {
      setCameraReady(true);
    }
  }, [camStatus, requestPermission]);

  const scan = useCallback(async (qrData: string) => {
    if (loading) return;
    setLoading(true);
    setError(null);
    readerRef.current?.stopScanning();
    try {
      const result = await submitStoreQR(http, iccid ?? '', qrData);

      if (!result.success) {
        incrementMerchantQRRetries();
        const remaining = MAX_QR_RETRIES - (merchantQRRetries + 1);
        if (remaining <= 0) {
          Alert.alert(
            'Maximum Retries Exceeded',
            'You have exceeded the maximum number of retries.',
            [{ text: 'OK', onPress: () => navigation.navigate('MerchantQRSuccess', { msisdn }) }],
          );
        } else {
          setError(
            `QR is invalid. Please try again. (${remaining} ${remaining === 1 ? 'retry' : 'retries'} left)`,
          );
          // Resume scanning for retry
          hasScannedRef.current = false;
          readerRef.current?.startScanning();
        }
      } else {
        navigation.navigate('MerchantQRSuccess', { msisdn });
      }
    } catch {
      setError('Something went wrong. Please try again.');
      hasScannedRef.current = false;
      readerRef.current?.startScanning();
    } finally {
      setLoading(false);
    }
  }, [loading, http, iccid, msisdn, merchantQRRetries, incrementMerchantQRRetries, navigation]);

  // Initialise Dynamsoft QR reader once camera is ready
  useEffect(() => {
    if (!cameraReady) return;
    let mounted = true;

    (async () => {
      try {
        await DCVBarcodeReader.initLicense(dynamsoftLicenseKey ?? '');
        const reader = await DCVBarcodeReader.createInstance();
        if (!mounted) { reader.stopScanning(); return; }

        readerRef.current = reader;
        await reader.enableDuplicateFilter(true);

        reader.addResultListener((results: BarcodeResult[]) => {
          if (results.length > 0 && !hasScannedRef.current) {
            hasScannedRef.current = true;
            scan(results[0].barcodeText);
          }
        });

        await reader.startScanning();
      } catch {
        if (mounted) setError('Failed to initialise QR scanner. Please try again.');
      }
    })();

    return () => {
      mounted = false;
      readerRef.current?.stopScanning();
      readerRef.current?.removeAllResultListeners();
      readerRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraReady, dynamsoftLicenseKey]);

  const canRetry = merchantQRRetries < MAX_QR_RETRIES;

  return (
    <Screen>
      <View style={styles.container}>
        <Text style={styles.title}>Scan Merchant QR</Text>
        <Text style={styles.subtitle}>
          Scan the QR code at the merchant store to link your purchase channel.
        </Text>

        {/* Dynamsoft DynamsoftCameraView — live QR scanning */}
        <View style={styles.cameraWrapper}>
          {cameraReady ? (
            <DynamsoftCameraView
              style={styles.camera}
              overlayVisible={true}
              scanRegionVisible={true}
            />
          ) : (
            <View style={styles.cameraPlaceholder}>
              <ActivityIndicator color={theme.colors.primary} />
              <Text style={styles.cameraPlaceholderText}>Requesting camera access…</Text>
            </View>
          )}
          {loading && (
            <View style={styles.cameraOverlay}>
              <ActivityIndicator color="#fff" size="large" />
              <Text style={styles.cameraOverlayText}>Verifying QR…</Text>
            </View>
          )}
        </View>

        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {!loading && (
          <View style={styles.actions}>
            {/* DEV-only simulation controls */}
            {__DEV__ && canRetry && (
              <>
                <Pressable
                  style={styles.devBtn}
                  onPress={() => { hasScannedRef.current = true; scan('VALID_QR_CODE'); }}
                >
                  <Text style={styles.devBtnText}>[DEV] Valid QR</Text>
                </Pressable>
                <Pressable
                  style={styles.devBtn}
                  onPress={() => { hasScannedRef.current = true; scan('INVALID_QR'); }}
                >
                  <Text style={styles.devBtnText}>[DEV] Invalid QR</Text>
                </Pressable>
              </>
            )}
            <Pressable
              style={styles.textBtn}
              onPress={() => { reset(); navigation.popToTop(); }}
            >
              <Text style={styles.textBtnText}>Register Another SIM</Text>
            </Pressable>
            <Pressable style={styles.textBtn} onPress={() => navigation.popToTop()}>
              <Text style={[styles.textBtnText, styles.mutedBtnText]}>
                {isLoggedIn ? 'Return to Home' : 'Return to Login'}
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </Screen>
  );
}

function makeStyles(t: ReturnType<typeof useTheme>) {
  return StyleSheet.create({
    container: { flex: 1, padding: t.spacing.lg },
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
    cameraWrapper: {
      height: 240,
      borderRadius: t.radius.lg,
      overflow: 'hidden',
      marginBottom: t.spacing.lg,
      backgroundColor: '#000',
    },
    camera: { flex: 1 },
    cameraPlaceholder: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: t.spacing.sm,
    },
    cameraPlaceholderText: {
      color: 'rgba(255,255,255,0.6)',
      fontSize: t.typography.fontSize.sm,
    },
    cameraOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0,0,0,0.65)',
      alignItems: 'center',
      justifyContent: 'center',
      gap: t.spacing.sm,
    },
    cameraOverlayText: { color: '#fff', fontSize: t.typography.fontSize.sm },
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
    actions: { gap: t.spacing.sm },
    textBtn: { padding: t.spacing.md, alignItems: 'center' },
    textBtnText: {
      color: t.colors.primary,
      fontSize: t.typography.fontSize.md,
      fontWeight: t.typography.fontWeight.medium as 'bold',
    },
    mutedBtnText: { color: t.colors.mutedText },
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
