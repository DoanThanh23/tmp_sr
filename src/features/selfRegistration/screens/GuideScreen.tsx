import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';

import { useTheme } from '@app/providers/ThemeProvider';
import { useApi } from '@app/providers/ApiProvider';
import { Screen } from '@shared/components/Screens';
import { Loading } from '@shared/components/Loading';
import { TermsModal } from '../components/TermsModal';
import { fetchRegistrationGuide } from '../api/selfRegistrationApi';
import { useSelfRegistrationStore } from '../store';
import type { SelfRegistrationGuideProps } from '@app/navigation/types';

export function SelfRegistrationGuideScreen({ navigation }: SelfRegistrationGuideProps) {
  const theme = useTheme();
  const { http } = useApi();
  const reset = useSelfRegistrationStore((s) => s.reset);
  const tcAgreed = useSelfRegistrationStore((s) => s.tcAgreed);
  const setTcAgreed = useSelfRegistrationStore((s) => s.setTcAgreed);
  const setDynamsoftLicenseKey = useSelfRegistrationStore((s) => s.setDynamsoftLicenseKey);
  const setOkaycamLicenseKey = useSelfRegistrationStore((s) => s.setOkaycamLicenseKey);

  type Guide = Awaited<ReturnType<typeof fetchRegistrationGuide>>;
  const [guide, setGuide] = useState<Guide | null>(null);
  const [showTcModal, setShowTcModal] = useState(false);

  useEffect(() => {
    reset();
    fetchRegistrationGuide(http).then((data) => {
      setGuide(data);
      setDynamsoftLicenseKey(data.dynamsoftLicenseKey);
      setOkaycamLicenseKey(data.okaycamLicenseKey);
    });
  }, [http, reset, setDynamsoftLicenseKey, setOkaycamLicenseKey]);

  const styles = useMemo(() => makeStyles(theme), [theme]);

  if (!guide) {
    return (
      <Screen>
        <Loading />
      </Screen>
    );
  }

  const handleCheckbox = () => {
    if (!tcAgreed) {
      setShowTcModal(true);
    } else {
      setTcAgreed(false);
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.heading}>Register Your Prepaid SIM</Text>
        <Text style={styles.subheading}>
          Complete the following steps to activate your new SIM card
        </Text>

        {/* Step cards */}
        <View style={styles.stepsCard}>
          {guide.steps.map((step, i) => (
            <View
              key={i}
              style={[styles.stepRow, i < guide.steps.length - 1 && styles.stepRowBorder]}
            >
              <View style={styles.stepCircle}>
                <Text style={styles.stepNumber}>{i + 1}</Text>
              </View>
              <View style={styles.stepText}>
                <Text style={styles.stepMeta}>Step {i + 1}</Text>
                <Text style={styles.stepLabel}>{step}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* T&C checkbox */}
        <Pressable onPress={handleCheckbox} style={styles.checkboxRow}>
          <View
            style={[
              styles.checkbox,
              tcAgreed && {
                backgroundColor: theme.colors.primary,
                borderColor: theme.colors.primary,
              },
            ]}
          >
            {tcAgreed && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.checkboxLabel}>
            {'I have read and hereby agree to the '}
            <Text style={styles.link}>Terms & Conditions</Text>
            {' and '}
            <Text style={styles.link}>Privacy Notice</Text>
          </Text>
        </Pressable>

        <Pressable
          onPress={() => navigation.navigate('ScanSim')}
          disabled={!tcAgreed}
          style={[styles.nextBtn, !tcAgreed && styles.nextBtnDisabled]}
        >
          <Text style={[styles.nextBtnText, !tcAgreed && styles.nextBtnTextDisabled]}>
            Next
          </Text>
        </Pressable>
      </ScrollView>

      <TermsModal
        visible={showTcModal}
        content={guide.termsContent}
        onAgree={() => {
          setTcAgreed(true);
          setShowTcModal(false);
        }}
        onClose={() => setShowTcModal(false)}
      />
    </Screen>
  );
}

function makeStyles(t: ReturnType<typeof useTheme>) {
  return StyleSheet.create({
    container: { padding: t.spacing.lg, gap: t.spacing.md },
    heading: {
      fontSize: t.typography.fontSize.xl,
      fontWeight: t.typography.fontWeight.bold as 'bold',
      color: t.colors.text,
    },
    subheading: {
      fontSize: t.typography.fontSize.sm,
      color: t.colors.mutedText,
      lineHeight: t.typography.lineHeight.md,
    },
    stepsCard: {
      backgroundColor: t.colors.surface,
      borderRadius: t.radius.lg,
      borderWidth: 1,
      borderColor: t.colors.border,
      overflow: 'hidden',
    },
    stepRow: { flexDirection: 'row', alignItems: 'center', padding: t.spacing.md },
    stepRowBorder: { borderBottomWidth: 1, borderBottomColor: t.colors.border },
    stepCircle: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: t.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: t.spacing.md,
    },
    stepNumber: {
      color: t.colors.primaryText,
      fontWeight: t.typography.fontWeight.bold as 'bold',
      fontSize: t.typography.fontSize.md,
    },
    stepText: { flex: 1 },
    stepMeta: {
      fontSize: t.typography.fontSize.xs,
      color: t.colors.mutedText,
      marginBottom: 2,
    },
    stepLabel: {
      fontSize: t.typography.fontSize.md,
      fontWeight: t.typography.fontWeight.medium as 'bold',
      color: t.colors.text,
    },
    checkboxRow: { flexDirection: 'row', alignItems: 'flex-start', gap: t.spacing.sm },
    checkbox: {
      width: 22,
      height: 22,
      borderRadius: t.radius.sm,
      borderWidth: 2,
      borderColor: t.colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 2,
    },
    checkmark: {
      color: t.colors.primaryText,
      fontSize: 13,
      fontWeight: t.typography.fontWeight.bold as 'bold',
    },
    checkboxLabel: {
      flex: 1,
      fontSize: t.typography.fontSize.sm,
      color: t.colors.text,
      lineHeight: t.typography.lineHeight.md,
    },
    link: {
      color: t.colors.primary,
      fontWeight: t.typography.fontWeight.medium as 'bold',
    },
    nextBtn: {
      backgroundColor: t.colors.primary,
      borderRadius: t.radius.md,
      padding: t.spacing.md,
      alignItems: 'center',
      marginTop: t.spacing.sm,
    },
    nextBtnDisabled: { backgroundColor: t.colors.border },
    nextBtnText: {
      color: t.colors.primaryText,
      fontSize: t.typography.fontSize.md,
      fontWeight: t.typography.fontWeight.semibold as 'bold',
    },
    nextBtnTextDisabled: { color: t.colors.mutedText },
  });
}
