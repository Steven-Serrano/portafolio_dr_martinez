import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { SOCIALS } from '../utils/constants';
import { useContacto } from '../context/ConfigContext';
import { useAuth } from '../context/AuthContext';

const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z';

export const WhatsAppFloat = function () {
  const [visible, setVisible] = useState(false);
  const [bubble, setBubble] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const ct = useContacto();
  const { user } = useAuth();

  useEffect(function () {
    const t1 = setTimeout(function () { setVisible(true); }, 1200);
    const t2 = setTimeout(function () { setBubble(true); }, 3500);
    return function () { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  // Opción A: no mostrar nada si no hay sesion (despues de todos los hooks)
  if (!user) return null;

  return (
    <AnimatePresence>
      {visible && (
        <div className="fixed bottom-5 right-5 z-[55] flex flex-col items-end gap-3">
          <AnimatePresence>
            {bubble && !dismissed && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                className="relative clay rounded-2xl rounded-br-sm px-4 py-3 border-2 border-white shadow-clay max-w-[240px]"
              >
                <button
                  onClick={function () { setDismissed(true); }}
                  aria-label="Cerrar mensaje"
                  className="absolute -top-2 -right-2 grid place-items-center w-6 h-6 rounded-full bg-sand text-ink-mute hover:bg-coral-100 hover:text-coral-500 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                <p className="font-heading font-bold text-ink text-sm leading-snug">Dudas sobre tu hijo o hija?</p>
                <p className="font-body text-xs text-ink-soft mt-1">Escribenos por WhatsApp y te respondemos en horario de atencion.</p>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.a
            href={ct.waUrl}
            target="_blank"
            rel="noopener"
            aria-label="Escribir por WhatsApp"
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            className="relative grid place-items-center w-14 h-14 rounded-full shadow-clay-lg"
            style={{ backgroundColor: '#25D366' }}
          >
            <span className="absolute inset-0 rounded-full animate-ping" style={{ backgroundColor: '#25D366', opacity: 0.25 }} aria-hidden="true" />
            <svg viewBox="0 0 24 24" className="relative w-7 h-7 fill-white" aria-hidden="true">
              <path d={WA_PATH} />
            </svg>
          </motion.a>
        </div>
      )}
    </AnimatePresence>
  );
};
export default WhatsAppFloat;