import { cn } from '../../utils/cn';
const tones = {
  sky: "bg-sky-100 text-sky-700", mint: "bg-mint-100 text-mint-600", coral: "bg-coral-100 text-coral-500",
  sun: "bg-sun-100 text-sun-600", grape: "bg-grape-100 text-grape-500", paper: "bg-paper text-ink-soft border border-sand",
};
export const Badge = ({ tone = "sky", className, children, icon }) => (
  <span className={cn("inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-heading font-bold text-xs shadow-clay-sm", tones[tone], className)}>
    {icon}{children}
  </span>
);
export default Badge;