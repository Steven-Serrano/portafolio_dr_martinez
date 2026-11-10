import { useEffect } from 'react';
import { useMotionValue, useSpring } from 'framer-motion';

// Movimiento sutil que sigue al cursor. strength en px.
export function useMouseParallax(strength = 18) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 80, damping: 18, mass: 0.6 });
  const y = useSpring(my, { stiffness: 80, damping: 18, mass: 0.6 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onMove = (e) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      mx.set(((e.clientX - cx) / cx) * strength);
      my.set(((e.clientY - cy) / cy) * strength);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [mx, my, strength]);

  return { x, y };
}