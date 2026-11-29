// ============================================================================
//  LOGO - OSITOS POLARES.  Para usar TU imagen:
//   1) public/images/logo-ositos.png  (o .svg, cuadrado, fondo transparente)
//   2) cambia USE_IMAGE de false a true  (linea de abajo)
// ============================================================================
const USE_IMAGE = false; // <-- CAMBIA A true cuando subas tu logo
const LOGO_SRC  = "/images/logo-ositos.png";

const sizes = { xs: "w-8 h-8", sm: "w-10 h-10", md: "w-14 h-14", lg: "w-20 h-20" };

export const Logo = ({ size = "md", showText = true, className = "" }) => {
  const box = sizes[size] || sizes.md;
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {USE_IMAGE ? (
        <img src={LOGO_SRC} alt="Dr. Martinez - Ortopedia Infantil"
          className={`${box} object-contain drop-shadow-[3px_4px_6px_rgba(140,150,170,0.35)]`} />
      ) : (
        <LogoBears className={box} />
      )}
      {showText && (
        <div className="flex flex-col leading-tight border-l-2 border-sky-300 pl-3 ml-1">
          <span className="font-display font-medium text-sm md:text-base text-ink/80">
            Dr. José Ignacio
          </span>
          <span className="font-display font-bold text-lg md:text-xl text-ink tracking-tight">
            Martínez Suárez
          </span>
          <span className="font-body text-[10px] md:text-xs font-bold text-sky-600 tracking-[0.15em] uppercase mt-0.5">
            Ortopedia Infantil
          </span>
        </div>
      )}
    </div>
  );
};

const LogoBears = ({ className = "" }) => (
  <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Ositos del consultorio">
    <defs>
      <linearGradient id="bgBear" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#38BDF8" /><stop offset="1" stopColor="#0284C7" />
      </linearGradient>
      <clipPath id="circleClip"><circle cx="60" cy="60" r="58" /></clipPath>
    </defs>
    <circle cx="60" cy="60" r="58" fill="url(#bgBear)" />
    <g clipPath="url(#circleClip)">
      <circle cx="60" cy="48" r="46" fill="#ffffff" opacity="0.08" />
      <g>
        <circle cx="34" cy="34" r="8" fill="#ffffff" /><circle cx="62" cy="34" r="8" fill="#ffffff" />
        <circle cx="34" cy="34" r="4" fill="#BAE6FD" /><circle cx="62" cy="34" r="4" fill="#BAE6FD" />
        <circle cx="48" cy="46" r="17" fill="#ffffff" />
        <ellipse cx="48" cy="52" rx="7" ry="5.5" fill="#E0F2FE" />
        <circle cx="48" cy="49.5" r="1.8" fill="#27313F" />
        <circle cx="42" cy="44" r="2.1" fill="#27313F" /><circle cx="54" cy="44" r="2.1" fill="#27313F" />
        <circle cx="42.7" cy="43.3" r="0.7" fill="#fff" /><circle cx="54.7" cy="43.3" r="0.7" fill="#fff" />
        <path d="M44 54 q4 3 8 0" stroke="#27313F" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <path d="M30 64 q18 -6 36 0 l4 30 q-22 8 -44 0 z" fill="#ffffff" />
        <path d="M48 66 l-4 5 4 14 4 -14 z" fill="#0369A1" />
        <path d="M44 66 h8 l-2 4 h-4 z" fill="#0EA5E9" />
        <path d="M40 64 l8 8 8 -8" stroke="#BAE6FD" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M40 70 q-3 12 4 18 q6 5 12 0" stroke="#27313F" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="56" cy="88" r="3.2" fill="#27313F" /><circle cx="56" cy="88" r="1.4" fill="#7DD3FC" />
      </g>
      <g>
        <circle cx="74" cy="50" r="6" fill="#ffffff" /><circle cx="94" cy="50" r="6" fill="#ffffff" />
        <circle cx="74" cy="50" r="3" fill="#FDE68A" /><circle cx="94" cy="50" r="3" fill="#FDE68A" />
        <circle cx="84" cy="60" r="13" fill="#ffffff" />
        <ellipse cx="84" cy="65" rx="5.5" ry="4" fill="#FEF3C7" />
        <circle cx="84" cy="63" r="1.4" fill="#27313F" />
        <path d="M78 58 q2 -2 4 0" stroke="#27313F" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <path d="M86 58 q2 -2 4 0" stroke="#27313F" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <path d="M81 67 q3 2.5 6 0" stroke="#27313F" strokeWidth="1.3" fill="none" strokeLinecap="round" />
        <path d="M72 74 q12 -4 24 0 l2 20 q-14 6 -28 0 z" fill="#ffffff" />
        <path d="M74 78 L92 78 L83 92 Z" fill="#7DD3FC" stroke="#0EA5E9" strokeWidth="1.2" strokeLinejoin="round" />
        <circle cx="96" cy="74" r="3.4" fill="#ffffff" stroke="#BAE6FD" strokeWidth="1" />
      </g>
    </g>
    <circle cx="60" cy="60" r="57" fill="none" stroke="#ffffff" strokeWidth="3" opacity="0.9" />
  </svg>
);
export default Logo;