import { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useMotionTemplate } from 'framer-motion';
import { cn } from '../../utils/cn';
export const TiltCard = ({ children, className, max = 10, glare = true }) => {
  const ref = useRef(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [max, -max]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(px, [0, 1], [-max, max]), { stiffness: 200, damping: 20 });
  const glareX = useTransform(px, (v) => `${v * 100}%`);
  const glareY = useTransform(py, (v) => `${v * 100}%`);
  const glareBg = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.55), transparent 55%)`;
  const onMove = (e) => {
    const r = ref.current?.getBoundingClientRect(); if (!r) return;
    px.set((e.clientX - r.left) / r.width); py.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => { px.set(0.5); py.set(0.5); };
  return (
    <div className="tilt-wrap h-full">
      <motion.div ref={ref} onMouseMove={onMove} onMouseLeave={onLeave}
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className={cn("tilt relative h-full rounded-4xl", className)}>
        {children}
        {glare && (
          <motion.div style={{ background: glareBg, transform: "translateZ(40px)" }}
            className="pointer-events-none absolute inset-0 rounded-4xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        )}
      </motion.div>
    </div>
  );
};
export default TiltCard;