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
import { StepIndicator } from '../components/StepIndicator';
import { validateSimBarcode } from '../api/selfRegistrationApi';
import { useSelfRegistrationStore } from '../store';
import { useCameraPermission } from '@shared/hooks/useCameraPermission';
import type { ScanSimProps } from '@app/navigation/types';

const MAX_SIM_RETRIES = 3;
const STEPS = ['SIM Verification', 'ID Verification', 'Facial Recognition'];

export function ScanSimScreen({ navigation }: ScanSimProps) {
  const theme = useTheme();
  const { http } = useApi();
  const { setIccid, setMsisdn, setScanQRRequired, simRetries, incrementSimRetries, dynamsoftLicenseKey } =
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

  const scan = useCallback(async (iccid: string) => {
    if (loading) return;
    setLoading(true);
    setError(null);
    // Pause scanning while processing
    readerRef.current?.stopScanning();
    try {
      const result = await validateSimBarcode(http, iccid);

      if (!result.valid) {
        incrementSimRetries();
        const remaining = MAX_SIM_RETRIES - (simRetries + 1);
        if (remaining <= 0) {
          setError('You have exceeded the maximum number of retries. Please try again later.');
        } else {
          setError(
            `Your U Mobile SIM Serial number does not match. Please try again. (${remaining} ${remaining === 1 ? 'retry' : 'retries'} left)`,
          );
          // Resume scanning for retry
          hasScannedRef.current = false;
          readerRef.current?.startScanning();
        }
      } else {
        setIccid(iccid);
        setMsisdn(result.msisdn!);
        setScanQRRequired(result.scanQRRequired);
        // Proceed to eKYC: ID document scan → face recognition (SRS §3.1 Steps 13–19)
        navigation.navigate('EkycId', {
          msisdn: result.msisdn!,
          scanQRRequired: result.scanQRRequired,
        });
      }
    } catch {
      setError('Something went wrong. Please try again.');
      hasScannedRef.current = false;
      readerRef.current?.startScanning();
    } finally {
      setLoading(false);
    }
  }, [loading, http, simRetries, incrementSimRetries, setIccid, setMsisdn, setScanQRRequired, navigation]);

  // Initialise Dynamsoft Barcode Reader once camera is ready
  useEffect(() => {
    if (!cameraReady) return;
    let mounted = true;

    (async () => {
      try {
        // License must be initialised before createInstance (fetched from GET /v1/ekyc/guide)
        await DCVBarcodeReader.initLicense(dynamsoftLicenseKey ?? '');
        const reader = await DCVBarcodeReader.createInstance();
        if (!mounted) { reader.stopScanning(); return; }

        readerRef.current = reader;

        // Prevent duplicate scans of the same barcode
        await reader.enableDuplicateFilter(true);

        reader.addResultListener((results: BarcodeResult[]) => {
          if (results.length > 0 && !hasScannedRef.current) {
            hasScannedRef.current = true;
            scan(results[0].barcodeText);
          }
        });

        await reader.startScanning();
      } catch (e) {
        if (mounted) setError('Failed to initialise camera scanner. Please try again.');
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

  const canRetry = simRetries < MAX_SIM_RETRIES;

  return (
    <Screen>
      <View style={styles.container}>
        <StepIndicator steps={STEPS} currentStep={1} />
        <Text style={styles.title}>Scan your SIM barcode</Text>
        <Text style={styles.subtitle}>
          Point the camera at the barcode on the physical SIM pack you purchased.
        </Text>

        {/* Dynamsoft DCVCameraView — live barcode scanning */}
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
              <Text style={styles.cameraOverlayText}>Verifying SIM…</Text>
            </View>
          )}
        </View>

        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.actions}>
          <Pressable
            style={styles.textBtn}
            onPress={() =>
              Alert.alert('Store Locator', 'Redirecting to Store Locator. (UC: TBU)')
            }
          >
            <Text style={styles.textBtnText}>Find a Store</Text>
          </Pressable>

          {/* DEV-only simulation controls */}
          {__DEV__ && !loading && canRetry && (
            <>
              <Pressable style={styles.devBtn} onPress={() => { hasScannedRef.current = true; scan('VALID_ICCID'); }}>
                <Text style={styles.devBtnText}>[DEV] Valid SIM</Text>
              </Pressable>
              <Pressable style={styles.devBtn} onPress={() => { hasScannedRef.current = true; scan('VALID_ICCID_QR'); }}>
                <Text style={styles.devBtnText}>[DEV] Valid SIM + QR</Text>
              </Pressable>
              <Pressable style={styles.devBtn} onPress={() => { hasScannedRef.current = true; scan('INVALID'); }}>
                <Text style={styles.devBtnText}>[DEV] Invalid SIM</Text>
              </Pressable>
            </>
          )}
        </View>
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
      height: 220,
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
