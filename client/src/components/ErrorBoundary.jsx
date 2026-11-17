import React from 'react';
import { AlertTriangle, RefreshCw, Home, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  returnHome = () => {
    const base = import.meta.env.BASE_URL || '/feeProject/';
    window.location.href = base;
  };

  handleClearSessionAndHome = () => {
    try {
      localStorage.removeItem('queless_customer');
      localStorage.removeItem('queless_customer_token');
      localStorage.removeItem('queless_staff');
      localStorage.removeItem('queless_staff_token');
      localStorage.removeItem('queless_service_cart_v1');
      sessionStorage.clear();
    } catch (e) {
      console.warn('Could not clear storage:', e);
    }
    const base = import.meta.env.BASE_URL || '/feeProject/';
    window.location.href = base;
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '70vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '30px',
          textAlign: 'center'
        }}>
          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--line)',
            borderRadius: '16px',
            padding: '36px',
            maxWidth: '560px',
            width: '100%',
            boxShadow: 'var(--shadow)'
          }}>
            <AlertTriangle size={48} color="var(--brand-2)" style={{ marginBottom: '14px' }} />
            <h2 style={{ margin: '0 0 8px' }}>Something went wrong</h2>
            <p style={{ color: 'var(--muted)', lineHeight: 1.6, marginBottom: '20px' }}>
              An unexpected interface error occurred. You can retry, return to the homepage, or clear cached session state.
            </p>

            {this.state.error && (
              <details style={{
                textAlign: 'left',
                margin: '0 auto 20px',
                background: 'rgba(0,0,0,0.3)',
                padding: '10px 14px',
                borderRadius: '8px',
                fontSize: '12px',
                color: '#ff8a80',
                border: '1px solid rgba(255, 100, 100, 0.2)'
              }}>
                <summary style={{ cursor: 'pointer', fontWeight: 600, color: 'var(--text)' }}>
                  Error Details: {this.state.error.message || 'Unknown error'}
                </summary>
                <pre style={{
                  margin: '8px 0 0',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-all',
                  fontFamily: 'monospace',
                  maxHeight: '160px',
                  overflowY: 'auto'
                }}>
                  {this.state.error.stack || this.state.error.message}
                </pre>
              </details>
            )}

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="button" onClick={this.handleReset}>
                <RefreshCw size={16} /> Try Again
              </button>
              <button className="button secondary" onClick={this.returnHome}>
                <Home size={16} /> Return Home
              </button>
              <button className="button ghost small" onClick={this.handleClearSessionAndHome} title="Clear saved user/token cookies and return to home">
                <RotateCcw size={14} /> Clear Cache & Reset
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
