import React, { useCallback, useRef } from 'react';
import { useViewportProfile } from '../hooks/useSpatialMotion.js';

export default function FloatingCard3D({
  children,
  className = '',
  floatDelay = 0,
  maxTilt = 4.5,
  style = {},
  id,
}) {
  const cardRef = useRef(null);
  const { device, reducedMotion } = useViewportProfile();

  const tiltEnabled = !reducedMotion && device !== 'mobile';
  const effectiveTilt = device === 'tablet' ? maxTilt * 0.45 : maxTilt;

  const handlePointerMove = useCallback(
    (e) => {
      if (!tiltEnabled || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;

      const rotateY = (x - 0.5) * effectiveTilt * 2;
      const rotateX = (0.5 - y) * effectiveTilt * 2;

      cardRef.current.style.setProperty('--tilt-rx', `${rotateX.toFixed(2)}deg`);
      cardRef.current.style.setProperty('--tilt-ry', `${rotateY.toFixed(2)}deg`);
      cardRef.current.style.setProperty('--glow-x', `${(x * 100).toFixed(1)}%`);
      cardRef.current.style.setProperty('--glow-y', `${(y * 100).toFixed(1)}%`);
    },
    [tiltEnabled, effectiveTilt]
  );

  const handlePointerLeave = useCallback(() => {
    if (!cardRef.current) return;
    cardRef.current.style.setProperty('--tilt-rx', '0deg');
    cardRef.current.style.setProperty('--tilt-ry', '0deg');
    cardRef.current.style.setProperty('--glow-x', '50%');
    cardRef.current.style.setProperty('--glow-y', '20%');
  }, []);

  return (
    <div
      id={id}
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`gf-float-panel ${!reducedMotion && device === 'desktop' ? 'gf-levitate' : ''} ${className}`}
      style={{
        '--float-delay': `${floatDelay}s`,
        ...style,
      }}
    >
      <div className="gf-panel-sheen" aria-hidden="true" />
      <div className="gf-panel-content">{children}</div>
    </div>
  );
}
