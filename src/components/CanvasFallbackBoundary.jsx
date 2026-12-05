import React, { Component, Suspense, useMemo } from 'react';

function checkWebGLSupport() {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

class ThreeErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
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

  if (!webglAvailable) {
    return fallback;
  }

  return (
    <ThreeErrorBoundary fallback={fallback}>
      <Suspense fallback={<SceneLoadingFallback label={loadingLabel} />}>{children}</Suspense>
    </ThreeErrorBoundary>
  );
}
