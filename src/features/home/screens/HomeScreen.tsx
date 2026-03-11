import React, { useEffect, useMemo } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';

import { useApi } from '../../../app/providers/ApiProvider';
import { useTheme } from '../../../app/providers/ThemeProvider';
import { Loading } from '../../../shared/components/Loading';
import { ErrorState } from '../../../shared/components/ErrorState';
import { Screen } from '../../../shared/components/Screens';
import { useStore } from '../store';

export function HomeScreen() {
    const { http } = useApi();
    const theme = useTheme();

    const posts = useStore((s) => s.posts);
    const loading = useStore((s) => s.postsLoading);
    const errorMsg = useStore((s) => s.postsError);
    const loadPosts = useStore((s) => s.loadPosts);

    useEffect(() => {
        loadPosts(http);
    }, [http, loadPosts]);

    const contentStyle = useMemo(() => ({ padding: theme.spacing.lg }), [theme.spacing.lg]);

    if (loading) {
        return (
            <Screen>
                <Loading />
            </Screen>
        );
    }

    if (errorMsg) {
        return (
            <Screen>
                <ErrorState message={errorMsg} onRetry={() => loadPosts(http)} />
            </Screen>
        );
    }

    return (
        <Screen>
            <FlatList
                contentContainerStyle={contentStyle}
                data={posts}
                keyExtractor={(item) => String(item.id)}
                ItemSeparatorComponent={() => <View style={{ height: theme.spacing.sm }} />}
                renderItem={({ item }) => (
                    <Pressable
                        onPress={() => {
                            // Phase 7: navigation to detail
                        }}
                        style={{
                            padding: theme.spacing.md,
                            backgroundColor: theme.colors.surface,
                            borderRadius: theme.radius.md,
                            borderWidth: 1,
                            borderColor: theme.colors.border,
                        }}
                    >
                        <Text style={{ color: theme.colors.text, fontSize: theme.typography.fontSize.md, fontWeight: '600' }}>
                            {item.title}
                        </Text>
                        <Text style={{ marginTop: theme.spacing.xs, color: theme.colors.mutedText }} numberOfLines={2}>
                            {item.body}
                        </Text>
                    </Pressable>
                )}
            />
        </Screen>
    );
}