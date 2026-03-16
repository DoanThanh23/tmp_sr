import React, { useEffect, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import type { MiniAppHostBridge } from './bridge/types';
import { validateBridge } from './bridge/validateBridge';

import { ErrorBoundary } from '@shared/components/ErrorBoundary';
import { ThemeProvider } from '@app/providers/ThemeProvider';
import { ApiProvider } from '@app/providers/ApiProvider';
import { AppNavigator } from '@app/navigation/AppNavigator';
import { useStore } from '@features/home/store';

const styles = StyleSheet.create({ root: { flex: 1 } });

export default function MiniAppRoot(props: { bridge: MiniAppHostBridge }) {
    // Memoised so Zod only parses once (or when the bridge reference changes)
    const bridge = useMemo(() => validateBridge(props.bridge), [props.bridge]);

    const setTheme = useStore((s) => s.setTheme);
    const setBootstrapped = useStore((s) => s.setBootstrapped);
    const setLoggedIn = useStore((s) => s.setLoggedIn);

    useEffect(() => {
        setTheme(bridge.theme);
        setBootstrapped(true);
        setLoggedIn(!!bridge.accessToken);
    }, [bridge.theme, bridge.accessToken, setTheme, setBootstrapped, setLoggedIn]);

    // Intercept global JS errors (async callbacks, SDK callbacks, unhandled
    // rejections) that live outside React's render cycle and therefore bypass
    // ErrorBoundary. We notify the host via onEvent so it can log / act, then
    // swallow fatal errors instead of letting them crash the host process.
    useEffect(() => {
        const eu = (globalThis as any).ErrorUtils as {
            setGlobalHandler: (h: (e: Error, isFatal?: boolean) => void) => void;
            getGlobalHandler: () => (e: Error, isFatal?: boolean) => void;
        } | undefined;

        if (!eu) return;

        const prevHandler = eu.getGlobalHandler();

        eu.setGlobalHandler((error: Error, isFatal?: boolean) => {
            bridge.onEvent?.('MINI_APP_ERROR', {
                message: error.message,
                isFatal: !!isFatal,
            });

            if (!isFatal || __DEV__) {
                // Non-fatal: always forward to the previous handler.
                // Fatal in DEV: forward so Metro shows the red error screen
                // instead of silently swallowing it (which leaves the bundle
                // loading overlay stuck at 100%).
                prevHandler(error, isFatal);
                return;
            }
            // Fatal in production: swallowed here so the host process stays alive.
        });

        return () => eu.setGlobalHandler(prevHandler);
    }, [bridge]);

    const handleRenderError = (error: Error) => {
        bridge.onEvent?.('MINI_APP_ERROR', { message: error.message, isFatal: false });
    };

    return (
        // Inner boundary: catches any render error from the provider tree,
        // navigation, and every screen. bridge is already validated here so we
        // can fire onEvent to notify the host before showing the fallback UI.
        <ErrorBoundary name="mini_app_base" onError={handleRenderError}>
            <GestureHandlerRootView style={styles.root}>
                <SafeAreaProvider>
                    <ThemeProvider theme={bridge.theme}>
                        <ApiProvider bridge={bridge}>
                            <NavigationContainer>
                                <AppNavigator />
                            </NavigationContainer>
                        </ApiProvider>
                    </ThemeProvider>
                </SafeAreaProvider>
            </GestureHandlerRootView>
        </ErrorBoundary>
    );
}