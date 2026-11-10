import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';
const toneBg = { sky:"bg-sky-100 text-sky-700", mint:"bg-mint-100 text-mint-600", coral:"bg-coral-100 text-coral-500", sun:"bg-sun-100 text-sun-600", grape:"bg-grape-100 text-grape-500" };
export const SectionTitle = ({ eyebrow, eyebrowTone = "sky", title, highlight, subtitle, align = "center", className }) => {
  const wrap = align === "center" ? "items-center text-center mx-auto" : "items-start text-left";
  return (
    <div className={cn("flex flex-col max-w-3xl", wrap, className)}>
      {eyebrow && (
        <motion.span initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className={cn("inline-flex items-center gap-2 px-4 py-1.5 rounded-full font-heading font-bold text-sm shadow-clay-sm mb-4", toneBg[eyebrowTone])}>
          {eyebrow}
        </motion.span>
      )}
      <motion.h2 initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 120, damping: 16 }}
        className="font-display text-3xl md:text-5xl font-bold leading-[1.1] text-ink text-balance">
        {title}{" "}
        {highlight && (
          <span className="relative inline-block whitespace-nowrap">
            <span className="relative z-10 text-sky-500">{highlight}</span>
            <svg className="absolute -bottom-1 left-0 w-full h-4 z-0" viewBox="0 0 300 16" preserveAspectRatio="none" aria-hidden="true">
              <motion.path d="M4 11C60 4 120 4 160 8C210 13 250 6 296 9" fill="none" stroke="#FCD34D" strokeWidth="6" strokeLinecap="round"
                initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }}
                transition={{ duration: 1.1, ease: [0.16,1,0.3,1], delay: 0.25 }} />
            </svg>
          </span>
        )}
      </motion.h2>
      {subtitle && (
        <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
          className="mt-4 text-lg text-ink-soft text-pretty">{subtitle}</motion.p>
      )}
    </div>
  );
};
export default SectionTitle;