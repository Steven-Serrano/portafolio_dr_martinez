import { motion } from 'framer-motion';
import { cn } from '../utils/cn';
import doctorImages from '../assets/doctorImages';
import { Footprints, Bone, Shield, Activity, HeartPulse, Stethoscope, Dumbbell, Sparkles } from 'lucide-react';
import { TiltCard } from './ui/TiltCard';
import { SectionTitle } from './ui/SectionTitle';
import { DOCTOR } from '../data/doctor';

const ICONS = { footprints: Footprints, bone: Bone, shield: Shield, activity: Activity, 'heart-pulse': HeartPulse, stethoscope: Stethoscope, dumbbell: Dumbbell, sparkles: Sparkles };
const COL = { 1: '', 2: 'md:col-span-2', 3: 'md:col-span-3', 4: 'md:col-span-4' };
const ROW = { 1: '', 2: 'md:row-span-2' };
const TONE = {
  sky:   { box: 'bg-sky-100',   txt: 'text-sky-600' },
  mint:  { box: 'bg-mint-100',  txt: 'text-mint-600' },
  coral: { box: 'bg-coral-100', txt: 'text-coral-500' },
  sun:   { box: 'bg-sun-100',   txt: 'text-sun-600' },
  grape: { box: 'bg-grape-100', txt: 'text-grape-500' },
};

export const SpecialtiesBento = () => (
  <section id="especialidades" className="relative bg-cream py-20 md:py-28 overflow-hidden">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SectionTitle eyebrow="Nuestras especialidades" eyebrowTone="sky"
        title="Tratamientos para" highlight="cada etapa de su crecimiento"
        subtitle="Del pie zambo congenito a las fracturas del hueso que crece: criterio medico internacional aplicado con ternura pediatrica." />
      <div className="mt-14 grid grid-cols-1 md:grid-cols-4 gap-5 md:auto-rows-[210px]">
        {DOCTOR.especialidades.map((sp, i) => {
          const Icon = ICONS[sp.iconKey] || Sparkles;
          const tone = TONE[sp.color] || TONE.sky;
          const big = sp.cols >= 2 || sp.rows >= 2;
          return (
            <motion.div key={sp.id} initial={{ opacity: 0, y: 26, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: i * 0.06, type: 'spring', stiffness: 140, damping: 18 }}
              className={`${COL[sp.cols] || ''} ${ROW[sp.rows] || ''}`}>
              <TiltCard className="group h-full clay p-6 md:p-7 ring-2 ring-transparent transition-shadow duration-300 hover:shadow-clay-lg">
                <div className="flex h-full flex-col">
                  <div className="flex items-start justify-between">
                    <span className={`grid place-items-center ${big ? 'w-16 h-16' : 'w-14 h-14'} rounded-2xl ${tone.box} ${tone.txt} shadow-clay-inset transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6`}>
                      <Icon className={big ? 'w-8 h-8' : 'w-7 h-7'} />
                    </span>
                    {sp.destacado && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sun-100 text-sun-600 font-heading font-bold text-[11px] shadow-clay-sm">
                        <Sparkles className="w-3 h-3" /> Estandar mundial
                      </span>
                    )}
                  </div>
                  <h3 className={`mt-5 font-display font-bold text-ink ${big ? 'text-2xl' : 'text-xl'} leading-snug`}>{sp.titulo}</h3>
                  <p className={`mt-2 font-body text-ink-soft leading-relaxed ${big ? 'text-base flex-1' : 'text-sm'}`}>{sp.desc}</p>
                  {big && (
                    <div className="mt-auto pt-4 flex items-center gap-2 text-sm font-heading font-bold text-sky-600">
                      <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" /> Atencion prioritaria en la infancia
                    </div>
                  )}
                </div>
              </TiltCard>
            </motion.div>
          );
        })}
      </div>
    </div>
  </section>
);
export default SpecialtiesBento;