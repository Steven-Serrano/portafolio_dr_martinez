import { useEffect, useRef, useState } from 'react';
import { useInView, animate } from 'framer-motion';

// Anima de 0 -> target cuando el elemento entra en viewport.
export function useCountUp(target = 0, { duration = 1.6, decimals = 0 } = {}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-10% 0px' });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, target, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setValue(Number(v.toFixed(decimals))),
    });
    return () => controls.stop();
  }, [inView, target, duration, decimals]);

  return { ref, value };
}