/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Base calida (papel / crema)
        cream: '#FFFCF5',
        sand:  '#FBF3E4',
        paper: '#FFFDF8',
        // Tinta para textos (nunca negro puro: mas suave y humano)
        ink:   { DEFAULT: '#27313F', soft: '#4B5563', mute: '#7B8494' },
        // Azul cielo (confianza medica)
        sky: {
          50:'#F0F9FF',100:'#E0F2FE',200:'#BAE6FD',300:'#7DD3FC',
          400:'#38BDF8',500:'#0EA5E9',600:'#0284C7',700:'#0369A1'
        },
        // Verde menta (esperanza / crecimiento)
        mint: {
          50:'#ECFDF5',100:'#D1FAE5',200:'#A7F3D0',300:'#6EE7B7',
          400:'#34D399',500:'#10B981',600:'#059669'
        },
        // Coral / rosa (caldidez, cari0)
        coral: {
          50:'#FFF1F2',100:'#FFE4E6',200:'#FECDD3',300:'#FDA4AF',
          400:'#FB7185',500:'#F43F5E'
        },
        // Amarillo pastel (alegria, estrellas)
        sun: {
          50:'#FFFBEB',100:'#FEF3C7',200:'#FDE68A',300:'#FCD34D',
          400:'#FBBF24',500:'#F59E0B'
        },
        // Uva suave (toque Memphis / divers0)
        grape: {
          50:'#F5F3FF',100:'#EDE9FE',200:'#DDD6FE',300:'#C4B5FD',
          400:'#A78BFA',500:'#8B5CF6'
        }
      },
      fontFamily: {
        display: ['Fredoka', 'system-ui', 'sans-serif'],     // titulos grandes infantiles
        heading: ['Nunito', 'system-ui', 'sans-serif'],       // encabezados
        body:    ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] // lectura medica
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.75rem',
        '6xl': '3.5rem',
        'blob': '42% 58% 60% 40% / 45% 45% 55% 55%'
      },
      boxShadow: {
        // Claymorphism: luz arriba-izq, sombra abajo-der (efecto plastilina)
        'clay':      '10px 10px 24px rgba(140,150,170,0.28), -8px -8px 20px rgba(255,255,255,0.95)',
        'clay-lg':   '16px 16px 40px rgba(140,150,170,0.32), -12px -12px 28px rgba(255,255,255,1)',
        'clay-sm':   '5px 5px 12px rgba(140,150,170,0.22), -4px -4px 10px rgba(255,255,255,0.9)',
        'clay-inset':'inset 6px 6px 12px rgba(140,150,170,0.22), inset -6px -6px 12px rgba(255,255,255,0.9)',
        // Glassmorphism
        'glass':     '0 8px 32px rgba(31,45,61,0.10), inset 0 1px 0 rgba(255,255,255,0.6)',
        // Brillos suaves por color (Glow UI ligero)
        'glow-sky':  '0 12px 40px -8px rgba(14,165,233,0.45)',
        'glow-mint': '0 12px 40px -8px rgba(16,185,129,0.45)',
        'glow-coral':'0 12px 40px -8px rgba(251,113,133,0.45)',
        'glow-sun':  '0 12px 40px -8px rgba(251,191,36,0.45)'
      },
      backgroundImage: {
        // Aurora / Mesh gradient suave (fondo vivo)
        'aurora':
          'radial-gradient(at 12% 18%, rgba(56,189,248,0.30) 0px, transparent 50%),' +
          'radial-gradient(at 88% 12%, rgba(167,139,250,0.24) 0px, transparent 50%),' +
          'radial-gradient(at 78% 82%, rgba(52,211,153,0.26) 0px, transparent 50%),' +
          'radial-gradient(at 18% 88%, rgba(251,191,36,0.22) 0px, transparent 50%),' +
          'radial-gradient(at 50% 50%, rgba(251,113,133,0.14) 0px, transparent 55%)',
        // Patron de puntos Memphis
        'memphis-dots':
          'radial-gradient(rgba(39,49,63,0.10) 1.6px, transparent 1.6px)',
        // Rejilla suave tipo cuaderno
        'grid-soft':
          'linear-gradient(rgba(39,49,63,0.05) 1px, transparent 1px),' +
          'linear-gradient(90deg, rgba(39,49,63,0.05) 1px, transparent 1px)'
      },
      backgroundSize: {
        'dots': '26px 26px',
        'grid': '34px 34px'
      },
      keyframes: {
        float:     { '0%,100%':{ transform:'translateY(0)' },        '50%':{ transform:'translateY(-16px)' } },
        floatX:    { '0%,100%':{ transform:'translateX(0)' },        '50%':{ transform:'translateX(14px)' } },
        drift:     { '0%':{ transform:'translate(0,0) scale(1)' },   '33%':{ transform:'translate(24px,-18px) scale(1.06)' }, '66%':{ transform:'translate(-18px,16px) scale(0.96)' }, '100%':{ transform:'translate(0,0) scale(1)' } },
        wiggle:    { '0%,100%':{ transform:'rotate(-3deg)' },        '50%':{ transform:'rotate(3deg)' } },
        blob:      { '0%,100%':{ borderRadius:'42% 58% 60% 40% / 45% 45% 55% 55%' }, '50%':{ borderRadius:'58% 42% 40% 60% / 55% 55% 45% 45%' } },
        pop:       { '0%':{ transform:'scale(0.85)', opacity:'0' },  '60%':{ transform:'scale(1.04)' }, '100%':{ transform:'scale(1)', opacity:'1' } },
        marquee:   { '0%':{ transform:'translateX(0)' },             '100%':{ transform:'translateX(-50%)' } },
        shimmer:   { '0%':{ backgroundPosition:'-200% 0' },         '100%':{ backgroundPosition:'200% 0' } },
        spinSlow:  { 'to':{ transform:'rotate(360deg)' } },
        bounceSoft:{ '0%,100%':{ transform:'translateY(0)' },       '50%':{ transform:'translateY(-8px)' } },
        pulseRing: { '0%':{ transform:'scale(0.9)', opacity:'0.7' },'100%':{ transform:'scale(1.6)', opacity:'0' } }
      },
      animation: {
        float:      'float 6s ease-in-out infinite',
        'float-slow':'float 9s ease-in-out infinite',
        floatX:     'floatX 7s ease-in-out infinite',
        drift:      'drift 18s ease-in-out infinite',
        wiggle:     'wiggle 2.4s ease-in-out infinite',
        blob:       'blob 12s ease-in-out infinite',
        pop:        'pop 0.5s cubic-bezier(0.34,1.56,0.64,1) both',
        marquee:    'marquee 28s linear infinite',
        shimmer:    'shimmer 2.6s linear infinite',
        'spin-slow':'spinSlow 16s linear infinite',
        'bounce-soft':'bounceSoft 2.2s ease-in-out infinite',
        'pulse-ring':'pulseRing 2.4s ease-out infinite'
      }
    }
  },
  plugins: []
}