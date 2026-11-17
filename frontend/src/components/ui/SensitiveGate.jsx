import { motion } from 'framer-motion';
import { EyeOff, Eye, ArrowLeft, ShieldAlert } from 'lucide-react';

export const SensitiveGate = function (props) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      className="relative clay rounded-[2rem] border-2 border-coral-200 overflow-hidden my-8">
      <div aria-hidden="true" className="p-8 space-y-4 blur-md select-none pointer-events-none opacity-50">
        <div className="h-40 rounded-2xl bg-sand" />
        <div className="h-4 w-3/4 rounded bg-sand" />
        <div className="h-4 w-full rounded bg-sand" />
        <div className="h-4 w-5/6 rounded bg-sand" />
        <div className="grid grid-cols-3 gap-3"><div className="h-24 rounded-xl bg-sand" /><div className="h-24 rounded-xl bg-sand" /><div className="h-24 rounded-xl bg-sand" /></div>
      </div>
      <div className="absolute inset-0 grid place-items-center bg-white/80 backdrop-blur-sm p-6">
        <div className="text-center max-w-md">
          <span className="grid place-items-center w-16 h-16 mx-auto rounded-2xl bg-coral-100 text-coral-500 mb-4"><ShieldAlert className="w-8 h-8" /></span>
          <h2 className="font-display text-2xl font-bold text-ink mb-2">Contenido clinico sensible</h2>
          <p className="font-body text-sm text-ink-soft leading-relaxed mb-1">
            Esta publicacion incluye material clinico educativo (imagenes o video de procedimientos) que puede impresionar. Se comparte con fines formativos para familias y profesionales.
          </p>
          <p className="font-body text-xs text-ink-mute mb-6">Al continuar, confirmas que deseas ver este material.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={props.onReveal}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-sky-500 text-white font-heading font-bold shadow-clay hover:shadow-glow-sky">
              <Eye className="w-5 h-5" /> Ver contenido completo
            </motion.button>
            <button onClick={props.onBack} className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-white text-ink border-2 border-sky-100 font-heading font-bold shadow-clay-sm hover:shadow-clay">
              <ArrowLeft className="w-5 h-5" /> Prefiero no verlo
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
export default SensitiveGate;