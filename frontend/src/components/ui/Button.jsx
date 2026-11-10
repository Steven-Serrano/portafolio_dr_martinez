import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';
const base = "inline-flex items-center justify-center gap-2 font-heading font-bold rounded-2xl transition-shadow select-none";
const variants = {
  clay:  "bg-sky-500 text-white shadow-clay hover:shadow-glow-sky",
  mint:  "bg-mint-500 text-white shadow-clay hover:shadow-glow-mint",
  coral: "bg-coral-400 text-white shadow-clay hover:shadow-glow-coral",
  sun:   "bg-sun-400 text-ink shadow-clay hover:shadow-glow-sun",
  soft:  "bg-paper text-ink border-2 border-sky-100 shadow-clay-sm hover:shadow-clay",
  glass: "glass text-sky-700 hover:text-sky-800",
  ghost: "text-ink-soft hover:text-sky-600 hover:bg-sky-50",
};
const sizes = { sm: "px-4 py-2 text-sm", md: "px-6 py-3 text-base", lg: "px-8 py-4 text-lg" };
export const Button = ({ href, variant = "clay", size = "md", className, children, iconLeft, iconRight, target, rel, ...rest }) => {
  const Comp = href ? motion.a : motion.button;
  const props = href ? { href, target, rel } : rest;
  return (
    <Comp whileHover={{ scale: 1.045, y: -2 }} whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 400, damping: 18 }}
      className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {iconLeft}{children}{iconRight}
    </Comp>
  );
};
export default Button;