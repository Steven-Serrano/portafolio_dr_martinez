import { useState } from 'react';
import { useScroll, useMotionValueEvent } from 'framer-motion';

// Progreso 0..1 del scroll (de pagina o de un target ref).
export function useScrollProgress(target) {
  const { scrollYProgress } = useScroll(target ? { target, offset: ['start end', 'end start'] } : undefined);
  const [progress, setProgress] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => setProgress(v));
  return { scrollYProgress, progress };
}