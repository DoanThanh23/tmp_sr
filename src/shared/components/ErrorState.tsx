import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '../../app/providers/ThemeProvider';

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const theme = useTheme();

  return (
    <View style={{ padding: theme.spacing.lg }}>
      <Text style={{ color: theme.colors.text, marginBottom: theme.spacing.md }}>{message}</Text>

      {onRetry ? (
        <Pressable
          onPress={onRetry}
          style={{
            paddingVertical: theme.spacing.sm,
            paddingHorizontal: theme.spacing.md,
            borderWidth: 1,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.md,
            alignSelf: 'flex-start',
          }}
        >
          <Text style={{ color: theme.colors.text }}>Retry</Text>
        </Pressable>
      ) : null}
    </View>
  );
}