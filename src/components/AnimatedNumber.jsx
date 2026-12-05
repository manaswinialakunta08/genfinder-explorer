import React, { useEffect, useRef, useState } from 'react';

export default function AnimatedNumber({ value, duration = 650, format = true }) {
  const [displayValue, setDisplayValue] = useState(value);
  const hasAnimatedOnce = useRef(false);
  const prevTargetRef = useRef(value);

  useEffect(() => {
    const startVal = hasAnimatedOnce.current ? prevTargetRef.current : 0;
    const endVal = value;
    prevTargetRef.current = endVal;

    // For 1-second live ticks after initial reveal, jump smoothly without lagging behind
    if (hasAnimatedOnce.current && Math.abs(endVal - startVal) <= 5) {
      setDisplayValue(endVal);
      return undefined;
    }

    hasAnimatedOnce.current = true;
    const startTime = performance.now();
    let rafId = null;

    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + (endVal - startVal) * eased);
      setDisplayValue(current);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [value, duration]);

  return <>{format ? displayValue.toLocaleString('en-US') : displayValue}</>;
}
