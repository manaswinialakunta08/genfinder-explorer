import React, { Component, Suspense, useMemo } from 'react';

function checkWebGLSupport() {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') ||
          canvas.getContext('webgl') ||
          canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

class ThreeErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected 3D scene rendering error.',
    };
  }

  componentDidCatch(error, info) {
    console.error('GenFinder 3D scene error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="gf-canvas-fallback" role="alert">
          <div style={{ fontWeight: 700, fontSize: '1rem', color: '#fecaca', marginBottom: '0.35rem' }}>
            3D Scene Error
          </div>
          <p style={{ color: '#cbd5e1', fontSize: '0.86rem', maxWidth: 340, margin: '0 0 0.75rem' }}>
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            className="gf-secondary-btn"
            onClick={() => this.setState({ hasError: false, errorMessage: '' })}
          >
            Retry 3D Scene
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function SceneLoadingFallback({ label = 'Loading interactive 3D scene...' }) {
  return (
    <div className="gf-canvas-fallback" role="status" aria-live="polite">
      <div className="gf-spinner" />
      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{label}</div>
    </div>
  );
}

export default function CanvasFallbackBoundary({ children, fallback, loadingLabel }) {
  const webglAvailable = useMemo(() => checkWebGLSupport(), []);

  // Only show the WebGL-unavailable fallback when WebGL genuinely cannot initialize
  if (!webglAvailable) {
    return fallback;
  }

  return (
    <ThreeErrorBoundary>
      <Suspense fallback={<SceneLoadingFallback label={loadingLabel} />}>{children}</Suspense>
    </ThreeErrorBoundary>
  );
}
