import React from 'react';

type State = { error: Error | null };

export default class ErrorBoundary extends React.Component<React.PropsWithChildren, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State { return { error }; }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[BEE LAB] React failed while rendering.', error, info.componentStack);
  }

  render() {
    if (this.state.error) return <main style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 680, margin: '12vh auto', padding: 24, color: '#172033' }}>
      <h1>BEE LAB could not start</h1>
      <p>An error occurred while displaying the app. Reload the page, or clear this site’s saved data if the problem continues.</p>
      <details><summary>Technical details</summary><pre style={{ whiteSpace: 'pre-wrap' }}>{this.state.error.message}</pre></details>
      <button onClick={() => window.location.reload()}>Reload</button>
    </main>;
    return this.props.children;
  }
}
