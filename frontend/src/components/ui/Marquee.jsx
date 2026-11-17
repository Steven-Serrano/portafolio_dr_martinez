import { Star } from '../decor/Memphis';
import { cn } from '../../utils/cn';
export const Marquee = ({ items = [], className, reverse = false }) => {
  const row = [...items, ...items];
  return (
    <div className={cn("marquee-mask relative w-full overflow-hidden py-4", className)}>
      <div className="animate-marquee flex gap-8 whitespace-nowrap" style={reverse ? { animationDirection: "reverse" } : undefined}>
        {row.map((txt, i) => (
          <span key={i} className="inline-flex items-center gap-3 shrink-0 font-display font-semibold text-xl md:text-2xl text-ink/70">
            <Star className="w-5 h-5" fill="#FCD34D" />{txt}
          </span>
        ))}
      </div>
    </div>
  );
};
export default Marquee;