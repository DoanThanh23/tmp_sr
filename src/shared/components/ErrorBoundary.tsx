import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  children: React.ReactNode;
  /** Optional label shown above the error — useful in a multi-mini-app native host. */
  name?: string;
  /**
   * Called after an error is caught. Use this to notify the native host
   * (e.g. via bridge.onEvent) so it can log telemetry or unmount the mini app.
   */
  onError?: (error: Error, info: React.ErrorInfo) => void;
};

type State = { error: Error | null };

/**
 * Catches render / lifecycle errors in the mini app tree and shows a
 * recoverable fallback screen instead of a blank crash.
 *
 * Usage:
 *   <ErrorBoundary name="mini_app_base" onError={handleError}>
 *     <MiniAppRoot bridge={bridge} />
 *   </ErrorBoundary>
 */
export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Forward to telemetry in production.
    console.error('[MiniApp] Uncaught render error:', error, info.componentStack);
    this.props.onError?.(error, info);
  }

  private handleRetry = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    const { children, name } = this.props;

    if (!error) {
      return children;
    }

    return (
      <View style={s.container}>
        {name ? <Text style={s.label}>{name}</Text> : null}
        <Text style={s.title}>Something went wrong</Text>
        <Text style={s.message} numberOfLines={4}>{error.message}</Text>
        <Pressable onPress={this.handleRetry} style={s.button}>
          <Text style={s.buttonText}>Try again</Text>
        </Pressable>
      </View>
    );
  }
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  label:      { fontSize: 12, color: '#94a3b8', marginBottom: 8 },
  title:      { fontSize: 16, fontWeight: '600', color: '#0f172a', marginBottom: 8 },
  message:    { fontSize: 13, color: '#64748b', textAlign: 'center', marginBottom: 24 },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
  },
  buttonText: { color: '#0f172a', fontSize: 14 },
});
