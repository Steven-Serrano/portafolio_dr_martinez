import { motion, useTransform } from 'framer-motion';
import { CalendarDays, ArrowRight, ShieldCheck, GraduationCap, HeartPulse } from 'lucide-react';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { Star as MStar, Cross, Cloud, Squiggle } from './decor/Memphis';
import { useMouseParallax } from '../hooks/useMouseParallax';
import { DOCTOR } from '../data/doctor';
import { SOCIALS } from '../utils/constants';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } } };
const word = {
  hidden: { opacity: 0, y: 24, rotate: -3 },
  show: { opacity: 1, y: 0, rotate: 0, transition: { type: 'spring', stiffness: 220, damping: 18 } },
};

export const Hero = () => {
  const { x, y } = useMouseParallax(26);
  // >>> FIX: transforms declarados aqui, NO dentro del JSX <<<
  const xSoft = useTransform(x, (v) => v * 0.5);
  const ySoft = useTransform(y, (v) => v * 0.5);
  const xHard = useTransform(x, (v) => v * 1.4);
  const yHard = useTransform(y, (v) => v * 1.4);
  const xNeg  = useTransform(x, (v) => -v);
  const yNeg  = useTransform(y, (v) => -v);

  const line1 = 'Pequenos pasos,';
  const line2 = 'grandes suenos.';
  const ciudad = DOCTOR.contacto?.ciudad?.split(',')[0] || 'Barranquilla';

  return (
    <section id="inicio" className="relative aurora grain min-h-[92vh] flex items-center pt-28 pb-20 overflow-hidden">
      <motion.div style={{ x: xSoft, y: ySoft }} className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <Cloud className="absolute top-24 left-[6%] w-28 h-16 animate-float-slow opacity-80" />
        <MStar className="absolute top-32 right-[12%] w-10 h-10 animate-wiggle" fill="#FCD34D" />
        <Cross className="absolute bottom-32 left-[10%] w-8 h-8 animate-float" fill="#6EE7B7" />
        <Squiggle className="absolute bottom-24 right-[8%] w-28 animate-float-slow" stroke="#FDA4AF" />
      </motion.div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left">
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 mb-6 flex-wrap justify-center lg:justify-start">
              <Badge tone="mint" icon={<span className="w-2 h-2 rounded-full bg-mint-500 animate-pulse" />}>Agenda abierta - {ciudad}</Badge>
              <Badge tone="sun" icon={<ShieldCheck className="w-3.5 h-3.5" />}>{DOCTOR.perfil.aniosExperiencia}+ anos</Badge>
            </motion.div>

            <motion.h1 variants={container} initial="hidden" animate="show"
              className="font-display font-bold text-5xl md:text-7xl leading-[1.02] text-ink">
              <span className="block">
                {line1.split(' ').map((wv, i) => (<motion.span key={i} variants={word} className="inline-block mr-[0.25em]">{wv}</motion.span>))}
              </span>
              <span className="block relative inline-block mt-1">
                {line2.split(' ').map((wv, i) => (<motion.span key={i} variants={word} className="inline-block mr-[0.25em] text-sky-500">{wv}</motion.span>))}
                <motion.svg className="absolute -bottom-2 left-0 w-full h-5" viewBox="0 0 320 20" preserveAspectRatio="none" aria-hidden="true">
                  <motion.path d="M5 13C70 4 150 4 200 9C250 14 290 6 315 11" fill="none" stroke="#FCD34D" strokeWidth="7" strokeLinecap="round"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, delay: 0.9, ease: [0.16,1,0.3,1] }} />
                </motion.svg>
              </span>
            </motion.h1>

            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
              className="mt-7 text-lg md:text-xl text-ink-soft max-w-xl mx-auto lg:mx-0 text-pretty leading-relaxed">
              {DOCTOR.perfil.resumenCorto}
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }}
              className="mt-9 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button href={SOCIALS.whatsapp} target="_blank" rel="noopener" variant="clay" size="lg" iconLeft={<CalendarDays className="w-5 h-5" />}>Agendar valoracion</Button>
              <Button href="#especialidades" variant="soft" size="lg" iconRight={<ArrowRight className="w-5 h-5" />}>Ver especialidades</Button>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.85 }}
              className="mt-10 flex flex-wrap gap-x-6 gap-y-3 justify-center lg:justify-start text-sm font-body text-ink-mute">
              <span className="inline-flex items-center gap-2"><GraduationCap className="w-4 h-4 text-sky-500" /> UFRJ - Brasil</span>
              <span className="inline-flex items-center gap-2"><HeartPulse className="w-4 h-4 text-coral-400" /> Metodo Ponseti</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-mint-500" /> AO Faculty</span>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 120, damping: 16 }}
            className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="absolute inset-0 bg-gradient-to-tr from-sky-300/40 to-mint-300/40 rounded-[3rem] blur-3xl" aria-hidden="true" />
            <motion.div style={{ x: xSoft, y: ySoft }} className="relative clay p-3 rounded-[2.5rem] border-4 border-white">
              <img src="https://images.unsplash.com/photo-1631815588090-d4bfec5b1ccb?auto=format&fit=crop&q=80&w=900"
                alt="Doctor ortopedista infantil con un pequeno paciente" className="w-full rounded-[2rem] object-cover aspect-[4/3]" loading="eager" />
              <motion.div style={{ x: xHard, y: yHard }} className="absolute -top-5 -right-4 clay px-4 py-3 rounded-2xl flex items-center gap-2 animate-float">
                <span className="grid place-items-center w-9 h-9 rounded-xl bg-sun-400 text-ink"><MStar className="w-5 h-5" fill="#27313F" /></span>
                <div className="leading-none">
                  <p className="font-display font-bold text-ink text-sm">+{DOCTOR.perfil.aniosExperiencia} anos</p>
                  <p className="font-body text-[10px] text-ink-mute">de experiencia</p>
                </div>
              </motion.div>
              <motion.div style={{ x: xNeg, y: yNeg }} className="absolute -bottom-5 -left-4 clay px-4 py-3 rounded-2xl flex items-center gap-2 animate-float-slow">
                <span className="grid place-items-center w-9 h-9 rounded-xl bg-mint-400 text-white"><HeartPulse className="w-5 h-5" /></span>
                <div className="leading-none">
                  <p className="font-display font-bold text-ink text-sm">Ponseti</p>
                  <p className="font-body text-[10px] text-ink-mute">correccion sin cirugia</p>
                </div>
              </motion.div>
            </motion.div>
            <motion.div style={{ x: xHard, y: yHard }} className="absolute -top-8 -left-6 w-20 h-20 hidden md:block animate-wiggle" aria-hidden="true">
              <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[4px_6px_8px_rgba(140,150,170,0.4)]">
                <circle cx="60" cy="60" r="56" fill="#0EA5E9" />
                <circle cx="40" cy="40" r="9" fill="#fff" /><circle cx="80" cy="40" r="9" fill="#fff" />
                <circle cx="60" cy="56" r="22" fill="#fff" />
                <ellipse cx="60" cy="64" rx="9" ry="6" fill="#E0F2FE" />
                <circle cx="52" cy="52" r="2.6" fill="#27313F" /><circle cx="68" cy="52" r="2.6" fill="#27313F" />
                <path d="M54 66 q6 4 12 0" stroke="#27313F" strokeWidth="2" fill="none" strokeLinecap="round" />
              </svg>
            </motion.div>
          </motion.div>
        </div>
      </div>

      <div className="absolute bottom-0 inset-x-0 z-10" aria-hidden="true">
        <svg viewBox="0 0 1440 120" className="w-full h-auto" preserveAspectRatio="none">
          <path d="M0,64L80,69.3C160,75,320,85,480,80C640,75,800,53,960,48C1120,43,1280,53,1360,58.7L1440,64L1440,120L0,120Z" fill="#FFFCF5" />
        </svg>
      </div>
    </section>
  );
};
export default Hero;