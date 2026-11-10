export const Star = ({ className = "", fill = "#FCD34D" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M12 2.5l2.6 5.7 6.2.7-4.6 4.2 1.2 6.1L12 16.9 6.6 19.2l1.2-6.1L3.2 8.9l6.2-.7z"
      fill={fill} stroke="#27313F" strokeWidth="1.1" strokeLinejoin="round" />
  </svg>
);
export const Cloud = ({ className = "" }) => (
  <svg viewBox="0 0 64 40" className={className} aria-hidden="true">
    <path d="M14 30a9 9 0 011-17 12 12 0 0123-2 8 8 0 016 19z"
      fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);
export const Zigzag = ({ className = "", stroke = "#FB7185" }) => (
  <svg viewBox="0 0 80 20" className={className} aria-hidden="true">
    <path d="M2 16L12 4 22 16 32 4 42 16 52 4 62 16 72 4"
      fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const Cross = ({ className = "", fill = "#34D399" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" fill={fill} stroke="#27313F" strokeWidth="1.1" strokeLinejoin="round" />
  </svg>
);
export const Squiggle = ({ className = "", stroke = "#A78BFA" }) => (
  <svg viewBox="0 0 90 24" className={className} aria-hidden="true">
    <path d="M3 12c8-12 16 12 24 0s16 12 24 0 16 12 24 0"
      fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
  </svg>
);
export const Blob = ({ className = "", fill = "#BAE6FD" }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    <path d="M50 8c14 0 30 6 36 22s-2 34-16 44-36 12-48 0-14-34-6-50S36 8 50 8z" fill={fill} />
  </svg>
);
export const Dots = ({ className = "", fill = "#27313F" }) => (
  <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
    {[6,20,34].flatMap((y) => [6,20,34].map((x) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r="2.4" fill={fill} opacity="0.5" />
    )))}
  </svg>
);
export const FloatingDecor = ({ variant = "hero" }) => {
  if (variant === "soft") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <Star className="absolute top-10 left-[6%] w-7 h-7 animate-wiggle" fill="#FDE68A" />
        <Cross className="absolute bottom-12 left-[12%] w-6 h-6 animate-float-slow" fill="#6EE7B7" />
        <Cloud className="absolute top-16 right-[8%] w-20 h-12 animate-float" />
        <Zigzag className="absolute bottom-10 right-[14%] w-16 animate-float-slow" stroke="#FDA4AF" />
      </div>
    );
  }
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <Blob className="absolute -top-10 -left-10 w-48 h-48 opacity-40 animate-drift" fill="#7DD3FC" />
      <Blob className="absolute -bottom-12 -right-8 w-56 h-56 opacity-35 animate-drift" fill="#6EE7B7" />
      <Star className="absolute top-24 right-[18%] w-9 h-9 animate-wiggle" fill="#FCD34D" />
      <Star className="absolute bottom-28 left-[14%] w-6 h-6 animate-float" fill="#FDA4AF" />
      <Cloud className="absolute top-1/3 left-[8%] w-24 h-14 animate-float-slow opacity-80" />
      <Cross className="absolute top-1/2 right-[10%] w-7 h-7 animate-float" fill="#A78BFA" />
      <Squiggle className="absolute bottom-16 right-[26%] w-24 animate-float-slow" stroke="#FCD34D" />
      <Dots className="absolute top-12 left-[40%] w-12 opacity-50" />
    </div>
  );
};