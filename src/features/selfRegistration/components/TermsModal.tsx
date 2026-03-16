import React from 'react';
import { Modal, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '@app/providers/ThemeProvider';

type Props = {
  visible: boolean;
  content: string;
  onAgree: () => void;
  onClose: () => void;
};

export function TermsModal({ visible, content, onAgree, onClose }: Props) {
  const theme = useTheme();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      {/* Tapping outside the sheet closes the modal */}
      <Pressable style={styles.backdrop} onPress={onClose}>
        {/* Inner press blocker so tapping the sheet itself doesn't close it */}
        <Pressable
          style={[
            styles.sheet,
            { backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg },
          ]}
          onPress={() => undefined}
        >
          <Text
            style={[
              styles.title,
              {
                color: theme.colors.text,
                fontSize: theme.typography.fontSize.lg,
                fontWeight: theme.typography.fontWeight.bold as 'bold',
                marginBottom: theme.spacing.md,
              },
            ]}
          >
            U Mobile Terms & Conditions
          </Text>

          <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
            <Text
              style={{
                color: theme.colors.text,
                fontSize: theme.typography.fontSize.sm,
                lineHeight: theme.typography.lineHeight.lg,
              }}
            >
              {content}
            </Text>
          </ScrollView>

          <Pressable
            onPress={onAgree}
            style={[
              styles.agreeBtn,
              {
                backgroundColor: theme.colors.primary,
                borderRadius: theme.radius.md,
                marginTop: theme.spacing.lg,
              },
            ]}
          >
            <Text
              style={{
                color: theme.colors.primaryText,
                fontSize: theme.typography.fontSize.md,
                fontWeight: theme.typography.fontWeight.semibold as 'bold',
              }}
            >
              Agree
            </Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    padding: 24,
    maxHeight: '78%',
  },
  scroll: {
    flexGrow: 0,
  },
  title: {},
  agreeBtn: {
    padding: 16,
    alignItems: 'center',
  },
});
