import { cn } from '../../utils/cn';

const PALETTE = [
  'bg-sky-500', 'bg-mint-500', 'bg-coral-400', 'bg-sun-400', 'bg-grape-500', 'bg-sky-600', 'bg-mint-600',
];
function hash(str = '') { let h = 0; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h; }
function initials(name = '') {
  const parts = name.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñ ]/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const Avatar = ({ name = '', role = 'parent', size = 'md', className, image }) => {
  const sz = { xs: 'w-7 h-7 text-[10px]', sm: 'w-9 h-9 text-xs', md: 'w-11 h-11 text-sm', lg: 'w-16 h-16 text-lg' }[size] || 'w-11 h-11 text-sm';
  const bg = role === 'admin' ? 'bg-ink' : PALETTE[hash(name) % PALETTE.length];

  // Si hay imagen, mostrarla; si no, mostrar iniciales
  if (image) {
    return (
      <span className={cn('grid place-items-center rounded-full overflow-hidden shadow-clay-sm shrink-0 ring-2 ring-white', sz, className)} aria-hidden="true">
        <img src={image} alt={name || 'Avatar'} className="w-full h-full object-cover" />
      </span>
    );
  }

  return (
    <span className={cn('grid place-items-center rounded-full font-heading font-bold text-white shadow-clay-sm shrink-0 ring-2 ring-white', sz, bg, className)} aria-hidden="true">
      {initials(name)}
    </span>
  );
};
export default Avatar;