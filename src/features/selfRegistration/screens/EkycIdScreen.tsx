/**
 * EkycIdScreen  — Step 2: ID Document Capture
 *
 * Calls OkayCam captureDocument() (Innov8tif SDK) to photograph the user's
 * physical identity document. On success the result is stored in the self-
 * registration store and the flow advances to EkycFaceScreen (step 3).
 *
 * SRS §3.1 Steps 13–16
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
import { captureDocument } from 'react-native-okaycam';

import { useTheme } from '@app/providers/ThemeProvider';
import { Screen } from '@shared/components/Screens';
import { StepIndicator } from '../components/StepIndicator';
import { useSelfRegistrationStore } from '../store';
import type { EkycIdProps } from '@app/navigation/types';

const STEPS = ['SIM Verification', 'ID Verification', 'Facial Recognition'];

export function EkycIdScreen({ route, navigation }: EkycIdProps) {
    const { msisdn, scanQRRequired } = route.params;
    const theme = useTheme();
    const { okaycamLicenseKey, setEkycIdResult } = useSelfRegistrationStore();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const styles = useMemo(() => makeStyles(theme), [theme]);

    const startCapture = useCallback(async () => {
        // setLoading(true);
        setError(null);
        try {
            const result = await captureDocument(
                okaycamLicenseKey ?? '',
        /* base64 */ true,
                {
                    topLabel: {
                        text: "Align your card within the frame",
                        color: "#4287f5",
                        size: 20
                    },
                    bottomLabel: {
                        text: "Tap to Focus",
                        color: "#4287f5",
                        size: 20
                    },
                    frame: {
                        size: {
                            width: 1000,
                            height: 300,
                        },
                        color: "#4287f5",
                        content: require('../../../assets/images/id_front_sample.png')
                    },
                    showOverlay: false,
                    timer: {
                        backgroundColor: "#4287f5",
                        textColor: "#ffffff"
                    },
                    torchBtnEnabled: true,
                    confirmBtnConfig: {
                        backgroundColor: "#4287f5",
                        contentColor: "#000000"
                    },
                    retakeBtnConfig: {
                        backgroundColor: "#4287f5",
                        contentColor: "#000000"
                    },
                    captureBtnColor: "#4287f5",
                    // firstPhotoConfig: {
                    //     delay: 0,
                    //     onFlash: false,
                    //     // outputPath: null
                    // },
                    // secondPhotoConfig: {
                    //     delay: 5,
                    //     onFlash: true,
                    //     // outputPath: null
                    // },
                    crop: true,
                    width: 2000,
                    imageQuality: 1.0,
                    // preview: {
                    //     title: { text: 'testing', color: '#000000', size: 25 },
                    //     refImage: require('../../../assets/images/id_front_sample.png'),
                    //     instruction1: { text: 'instr1', color: '#000000', size: 14 },
                    //     instruction2: { text: 'instr2', color: '#000000', size: 14 },
                    //     instruction3: { text: 'instr3', color: '#000000', size: 14 },
                    //     backgroundColor: '#374fff',
                    // },
                    // instruction: {
                    //     title: { text: 'instr1', color: '#ffffff', size: 14 },
                    //     refImage1: {
                    //         title: { text: 'ref1', color: '#ffffff', size: 14 },
                    //         img: require('../../../assets/images/id_front_sample.png'),
                    //     },
                    //     refImage2: {
                    //         title: { text: 'ref2', color: '#ffffff', size: 14 },
                    //         img: require('../../../assets/images/id_front_sample.png'),
                    //     },
                    // },
                    showPreviewInstruction: false,
                    autoCapture: true
                }
            );
            // Persist eKYC result for submission (SRS §3.1 Step 16)
            setEkycIdResult(result as Record<string, unknown>);
            navigation.navigate('EkycFace', { msisdn, scanQRRequired });
            console.log('================= result', result);

        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : String(err);
            console.log('================= msg', msg);
            if (msg?.toLowerCase().includes('cancel')) {
                setError('ID capture was cancelled. Please try again.');
            } else {
                setError('ID capture failed. Please ensure good lighting and try again.');
            }
        } finally {
            setLoading(false);
        }
    }, [okaycamLicenseKey, msisdn, scanQRRequired, navigation, setEkycIdResult]);

    return (
        <Screen>
            <ScrollView
                contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled"
            >
                <StepIndicator steps={STEPS} currentStep={2} />

                <Text style={styles.title}>ID Document Verification</Text>
                <Text style={styles.subtitle}>
                    We need to verify your identity. Please have your MyKad (or passport) ready.
                </Text>

                {/* Instruction illustration */}
                <View style={styles.illustrationBox}>
                    <View style={styles.idCard}>
                        <View style={styles.idStripe} />
                        <View style={styles.idLines}>
                            <View style={[styles.idLine, styles.idLineLong]} />
                            <View style={[styles.idLine, styles.idLineShort]} />
                        </View>
                        <View style={styles.idPhoto} />
                    </View>
                    <Text style={styles.illustrationCaption}>MyKad / Passport</Text>
                </View>

                {/* Instructions */}
                <View style={styles.instructionsList}>
                    {[
                        'Place your ID on a flat, well-lit surface',
                        'Ensure all 4 corners of the card are visible',
                        'Remove any protective sleeve or casing',
                        'Avoid glare and shadows across the card',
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
                            <Text style={styles.primaryBtnText}>📷  Scan ID Document</Text>
                        )}
                    </Pressable>

                    {/* DEV-only bypass: skip straight to EkycFace */}
                    {__DEV__ && !loading && (
                        <Pressable
                            style={styles.devBtn}
                            onPress={() => {
                                setEkycIdResult({ dev: true, frontImage: 'mock_front.jpg' });
                                navigation.navigate('EkycFace', { msisdn, scanQRRequired });
                            }}
                        >
                            <Text style={styles.devBtnText}>[DEV] Skip ID Capture → Face</Text>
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
        idCard: {
            width: 220,
            height: 140,
            backgroundColor: '#e8f4fd',
            borderRadius: t.radius.md,
            borderWidth: 2,
            borderColor: t.colors.primary,
            flexDirection: 'row',
            overflow: 'hidden',
        },
        idStripe: {
            width: 6,
            backgroundColor: t.colors.primary,
        },
        idLines: {
            flex: 1,
            justifyContent: 'center',
            paddingHorizontal: t.spacing.sm,
            gap: t.spacing.xs,
        },
        idLine: {
            height: 8,
            backgroundColor: '#b0d4ef',
            borderRadius: 4,
        },
        idLineLong: { width: '60%' as const },
        idLineShort: { width: '40%' as const },
        idPhoto: {
            width: 56,
            height: '100%',
            backgroundColor: '#c8dfe8',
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
