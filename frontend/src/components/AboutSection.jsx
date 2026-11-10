import { motion } from 'framer-motion';
import { Trophy, GraduationCap, Globe, Users, Newspaper, Stethoscope, ArrowDown, Quote } from 'lucide-react';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { SectionTitle } from './ui/SectionTitle';
import { FloatingDecor } from './decor/Memphis';
import { useCountUp } from '../hooks/useCountUp';
import { DOCTOR } from '../data/doctor';
import { TRAYECTORIA } from '../data/trayectoria';

// Contador animado reutilizable (numero grande + sufijo + etiqueta).
function StatCounter({ value, suffix = '', label, icon }) {
  const { ref, value: n } = useCountUp(value, { duration: 1.8 });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      className="clay-press rounded-3xl bg-sand/50 p-4 flex flex-col items-center text-center border border-white/70"
    >
      <span className="grid place-items-center w-9 h-9 rounded-xl bg-sky-100 text-sky-600 mb-2">{icon}</span>
      <p className="font-display font-bold text-3xl text-ink leading-none">
        {n}<span className="text-sky-500">{suffix}</span>
      </p>
      <p className="font-body text-xs text-ink-mute mt-1 leading-tight">{label}</p>
    </motion.div>
  );
}

export const AboutSection = () => {
  const pubsVisibles = TRAYECTORIA.publicaciones.filter((p) => p.estado !== 'retractado').length;

  // Stats derivados EN VIVO de los datos -> cuadran exactos con el timeline.
  const stats = [
    { value: DOCTOR.perfil.aniosExperiencia, suffix: '+', label: 'Anos de experiencia clinica', icon: <Stethoscope className="w-4 h-4" /> },
    { value: DOCTOR.perfil.aniosDocencia, suffix: '+', label: 'Anos formando medicos', icon: <GraduationCap className="w-4 h-4" /> },
    { value: TRAYECTORIA.sociedades.length, suffix: '', label: 'Sociedades cientificas', icon: <Users className="w-4 h-4" /> },
    { value: TRAYECTORIA.premios.length, suffix: '', label: 'Reconocimientos IOCIM', icon: <Trophy className="w-4 h-4" /> },
    { value: pubsVisibles, suffix: '', label: 'Publicaciones y ponencias', icon: <Newspaper className="w-4 h-4" /> },
    { value: 2, suffix: '', label: 'Paises de formacion', icon: <Globe className="w-4 h-4" /> },
  ];

  const formacionChips = ['Medicina - U. Libre', 'Especialidad - UERJ', 'Infantil - UFRJ', 'Trauma - Sta. Fe', 'Magister - U. Sabana'];

  const scrollToTrayectoria = () => {
    const el = document.getElementById('trayectoria');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="sobre-mi" className="relative bg-gradient-to-b from-cream to-paper py-20 md:py-28 overflow-hidden grain">
      <FloatingDecor variant="soft" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">

          {/* ---- Retrato polaroid (columna izquierda) ---- */}
          <motion.div
            initial={{ opacity: 0, x: -40, rotate: -4 }}
            whileInView={{ opacity: 1, x: 0, rotate: -2 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ type: 'spring', stiffness: 90, damping: 16 }}
            whileHover={{ rotate: 0, scale: 1.02 }}
            className="lg:col-span-5 relative mx-auto w-full max-w-sm"
          >
            <div className="clay p-4 pb-16 rounded-[2rem] shadow-clay-lg border-4 border-white">
              <img
                src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=700"
                alt="Retrato del Dr. Jose Ignacio Martinez Suarez"
                className="w-full rounded-[1.4rem] object-cover aspect-[4/5]"
                loading="lazy"
              />
              {/* cinta adhesiva skeuomorphic */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-28 h-7 bg-sun-200/80 rotate-[-4deg] rounded-sm shadow-clay-sm backdrop-blur-[1px] border border-sun-300/60" aria-hidden="true" />
              <p className="absolute bottom-4 left-0 right-0 text-center font-heading font-bold text-ink text-sm">
                Dr. Jose Ignacio Martinez S.
              </p>
            </div>

            {/* badge flotante superior */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-5 -right-3 clay px-3 py-2 rounded-2xl flex items-center gap-2 border-2 border-white"
            >
              <span className="grid place-items-center w-8 h-8 rounded-xl bg-sun-400 text-ink"><Trophy className="w-4 h-4" /></span>
              <div className="leading-none">
                <p className="font-display font-bold text-ink text-xs">+{DOCTOR.perfil.aniosExperiencia} anos</p>
                <p className="font-body text-[9px] text-ink-mute">de vocacion</p>
              </div>
            </motion.div>

            {/* badge flotante inferior */}
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
              className="absolute -bottom-4 -left-3 clay px-3 py-2 rounded-2xl flex items-center gap-2 border-2 border-white"
            >
              <span className="grid place-items-center w-8 h-8 rounded-xl bg-mint-400 text-white"><GraduationCap className="w-4 h-4" /></span>
              <div className="leading-none">
                <p className="font-display font-bold text-ink text-xs">UFRJ - Brasil</p>
                <p className="font-body text-[9px] text-ink-mute">subespecialidad</p>
              </div>
            </motion.div>
          </motion.div>

          {/* ---- Bio + stats (columna derecha) ---- */}
          <div className="lg:col-span-7">
            <SectionTitle
              align="left"
              eyebrow="Sobre mi"
              eyebrowTone="mint"
              title="El medico detras"
              highlight="de los ositos"
            />

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15 }}
              className="mt-6 space-y-4 text-ink-soft font-body leading-relaxed text-base md:text-lg text-pretty"
            >
              <p>{DOCTOR.perfil.resumen}</p>
              <p>
                Miembro titular de la <strong className="text-ink">SCCOT</strong>, la <strong className="text-ink">SOCOIN</strong> y la <strong className="text-ink">SOCOT</strong>, y <strong className="text-ink">Faculty de AO Trauma</strong>. Con experiencia editorial en revistas nacionales e internacionales de ortopedía, traumatología y educación médica.
              </p>
            </motion.div>

            {/* Pull quote hand-drawn */}
            <motion.blockquote
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.25, type: 'spring', stiffness: 120, damping: 16 }}
              className="relative mt-8 clay rounded-3xl p-6 pl-14 border-2 border-white"
            >
              <Quote className="absolute left-5 top-5 w-7 h-7 text-sky-300 -scale-x-100" aria-hidden="true" />
              <p className="font-display text-xl md:text-2xl font-bold text-ink leading-snug">
                Un nino no es un adulto pequeno.
              </p>
              <p className="mt-2 font-body text-sm text-ink-mute">
                Filosofia del consultorio - el hueso que crece se diagnostica, se trata y se cuida distinto.
              </p>
              <span className="hand-underline-mint inline-block mt-1 text-transparent select-none" aria-hidden="true">.</span>
            </motion.blockquote>

            {/* Chips de formacion relampago */}
            <div className="mt-8 flex flex-wrap gap-2">
              {formacionChips.map((c, i) => (
                <motion.span
                  key={c}
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + i * 0.05 }}
                >
                  <Badge tone={i % 2 ? 'sky' : 'grape'}>{c}</Badge>
                </motion.span>
              ))}
            </div>

            {/* Grid de contadores */}
            <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4">
              {stats.map((s, i) => (
                <StatCounter key={s.label} {...s} />
              ))}
            </div>

            <div className="mt-10">
              <Button variant="soft" size="md" onClick={scrollToTrayectoria} iconRight={<ArrowDown className="w-5 h-5" />}>
                Recorrer mi trayectoria
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
export default AboutSection;