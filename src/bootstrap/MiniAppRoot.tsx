import React, { useEffect } from 'react';
import type { MiniAppHostBridge } from './bridge/types';
import { validateBridge } from './bridge/validateBridge';

import { ThemeProvider } from '../app/providers/ThemeProvider';
import { ApiProvider } from '../app/providers/ApiProvider';
import { HomeScreen } from '../features/home/screens/HomeScreen';
import { useStore } from '../features/home/store';

export default function MiniAppRoot(props: { bridge: MiniAppHostBridge }) {
    const bridge = validateBridge(props.bridge);
    const setTheme = useStore((s) => s.setTheme);

    useEffect(() => {
        setTheme(bridge.theme);
    }, [bridge.theme, setTheme]);

    return (
        <ThemeProvider theme={bridge.theme}>
            <ApiProvider bridge={bridge}>
                <HomeScreen />
            </ApiProvider>
        </ThemeProvider>
    );
}