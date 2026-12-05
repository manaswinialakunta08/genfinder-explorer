import { useEffect, useState } from 'react';

export function useViewportProfile() {
  const [profile, setProfile] = useState(() => {
    if (typeof window === 'undefined') {
      return { device: 'desktop', reducedMotion: false };
    }
    const width = window.innerWidth;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const device = width <= 768 ? 'mobile' : width <= 1024 ? 'tablet' : 'desktop';
    return { device, reducedMotion };
  });

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const computeProfile = () => {
      const width = window.innerWidth;
      const device = width <= 768 ? 'mobile' : width <= 1024 ? 'tablet' : 'desktop';
      setProfile({ device, reducedMotion: motionQuery.matches });
    };

    computeProfile();
    window.addEventListener('resize', computeProfile, { passive: true });
    motionQuery.addEventListener?.('change', computeProfile);

    return () => {
      window.removeEventListener('resize', computeProfile);
      motionQuery.removeEventListener?.('change', computeProfile);
    };
  }, []);

  return profile;
}

/**
 * Tracks mouse pointer smoothly onto CSS custom properties (--gf-mx, --gf-my)
 * without causing React re-renders. Active only on desktop with motion enabled.
 */
export function useGlobalPointerParallax(enabled) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') {
      document.documentElement.style.setProperty('--gf-mx', '0');
      document.documentElement.style.setProperty('--gf-my', '0');
      return undefined;
    }

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    const onPointerMove = (e) => {
      targetX = (e.clientX / window.innerWidth) * 2 - 1;
      targetY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      document.documentElement.style.setProperty('--gf-mx', currentX.toFixed(4));
      document.documentElement.style.setProperty('--gf-my', currentY.toFixed(4));
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [enabled]);
}
