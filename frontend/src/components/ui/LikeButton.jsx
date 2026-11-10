import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { cn } from '../../utils/cn';

export const LikeButton = ({ liked, count = 0, onToggle, loading, size = 'md', className }) => {
  const pad = size === 'sm' ? 'px-3.5 py-2 text-sm' : 'px-5 py-2.5 text-base';
  return (
    <motion.button
      type="button"
      onClick={onToggle}
      disabled={loading}
      whileTap={{ scale: 0.9 }}
      animate={liked ? { scale: [1, 1.18, 1] } : { scale: 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 18 }}
      className={cn(
        'inline-flex items-center gap-2 rounded-2xl font-heading font-bold shadow-clay-sm transition-all disabled:opacity-60',
        liked ? 'bg-coral-400 text-white shadow-clay hover:shadow-glow-coral' : 'bg-white border-2 border-coral-200 text-coral-500 hover:bg-coral-50 hover:shadow-clay',
        pad, className
      )}
      aria-pressed={liked}
      aria-label={liked ? 'Quitar me gusta' : 'Dar me gusta'}
    >
      <Heart className={cn('w-5 h-5 transition-transform', liked && 'fill-current')} />
      <span>{liked ? 'Te gusta' : 'Me gusta'}</span>
      <span className={cn('inline-grid place-items-center min-w-[1.6rem] h-6 px-1.5 rounded-full text-xs font-body',
        liked ? 'bg-white/25 text-white' : 'bg-coral-50 text-coral-500')}>
        {count}
      </span>
    </motion.button>
  );
};
export default LikeButton;