import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, HelpCircle, MessageCircleQuestion } from 'lucide-react';
import { SectionTitle } from './ui/SectionTitle';
import { Button } from './ui/Button';
import { SOCIALS } from '../utils/constants';
import { useContacto } from '../context/ConfigContext';
import { cn } from '../utils/cn';

// Array FALLBACK: se usa solo si el doctor aún no ha configurado preguntas desde el CMS
const FAQS_FALLBACK = [
  {
    q: '¿A qué edad se puede empezar el tratamiento Ponseti?',
    a: 'Lo ideal es iniciar en las primeras semanas de vida, cuando los tejidos del bebe son mas flexibles. Mientras antes comience el yesado seriado, menores seran el numero de yesos y la probabilidad de necesitar cirugia. Incluso si tu hijo ya tiene meses o años, igual hay opciones de correccion: traiganlo a valoracion.',
  },
  {
    q: '¿El yeso le duele a mi bebé?',
    a: 'No. El yeso Ponseti no duele: corrige de forma gradual y respetuosa con las articulaciones. Lo normal es que el bebé continúe con su vida normal, coma y duerma bien. Si notas que el yeso aprieta demasiado, que los deditos se ponen morados o muy hinchados, consúltanos de inmediato.',
  },
  {
    q: '¿Mi hijo necesitará cirugía?',
    a: 'En la gran mayoría de los casos NO. El método Ponseti corrige el pie equinovaro solo con yesos seriados y, en algunos casos, una tenotomía percutánea del tendón de Aquiles, que es un procedimiento mínimo de pocos minutos. La cirugía extensa queda reservada para casos muy específicos o tardíos.',
  },
  {
    q: '¿Cuánto dura el tratamiento completo?',
    a: 'La fase de yesos suele tomar entre 5 y 7 semanas (un yeso por semana). Despues viene la fase de mantenimiento con ferula de abduccion: tiempo completo los primeros 3 meses y luego solo para dormir hasta los 4 o 5 años. Esa ferula es la que evita que el pie se devuelva: no abandonarla es la clave del exito.',
  },
  {
    q: '¿Qué hago si el yeso se moja, se afloja o se rompe?',
    a: 'Contáctanos el mismo día por WhatsApp o teléfono. Un yeso flojo o húmedo pierde su función correctiva y puede rozar la piel. No intenten ajustarlo en casa ni lo cubran con cintas: nosotros lo cambiamos en consultorio sin costo adicional dentro del plan de tratamiento.',
  },
  {
    q: 'Las fracturas de los niños sanan mas rapido que las de los adultos?',
    a: 'Sí. El hueso pediátrico tiene un periostio grueso y gran capacidad de remodelación, por eso consolida más rápido y tolera ciertas desviaciones que en un adulto serían inaceptables. Pero ojo: las lesiones de la placa de crecimiento (fisis) sí requieren vigilancia, porque pueden alterar el crecimiento futuro.',
  },
  {
    q: '¿Cuándo debo consultar por pie plano?',
    a: 'El pie plano es fisiologico (normal) hasta los 3 o 4 años por la grasa plantar y la laxitud ligamentaria. Debes consultar si despues de esa edad el pie sigue totalmente plano, si hay dolor, si el niño se cansa al caminar, si cae mucho o si el plano es rigido (no se forma el arco ni de puntillas).',
  },
  {
    q: '¿La mochila escolar puede causar escoliosis?',
    a: 'No. La mochila pesada no produce escoliosis estructural, que es una deformidad de origen propio de la columna. Lo que si causa es dolor muscular y malas posturas. Regla practica: que no supere el 10-15 por ciento del peso del niño, con las dos correas puestas y pegada a la espalda.',
  },
  {
    q: '¿Atienden por EPS, medicina prepagada o particular?',
    a: 'Atendemos pacientes particulares y por varias aseguradoras según la sede y la semana de atención. Escríbenos por WhatsApp indicando tu EPS o plan y la ciudad donde quieres la cita, y te confirmamos disponibilidad y requisitos de autorización.',
  },
  {
    q: '¿En qué ciudades atiende el doctor actualmente?',
    a: 'El doctor rota entre Barranquilla, Garzón (Huila), Montería y Santa Marta segun su agenda quirurgica y de consulta. En la parte superior del sitio siempre aparece la ciudad donde esta esta semana y hasta que fecha, para que agendes con confianza.',
  },
];

export const FAQSection = function () {
  const [open, setOpen] = useState(0);
  const ct = useContacto();
  const FAQS = (ct.faqs && ct.faqs.length > 0) ? ct.faqs : FAQS_FALLBACK;

  return (
    <section id="faq" className="relative bg-gradient-to-b from-cream to-paper py-20 md:py-28 overflow-hidden grain">
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Preguntas frecuentes"
          eyebrowTone="sun"
          title="Resolvemos las dudas"
          highlight="que mas nos consultan"
          subtitle="Respuestas claras del Dr. Martinez a las inquietudes que los cuidadores traen al consultorio. Si tu duda no esta aqui, escribenos por WhatsApp."
        />

        <div className="mt-12 space-y-3">
          {FAQS.map(function (item, i) {
            const isOpen = open === i;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ delay: i * 0.04 }}
                className={cn(
                  'clay rounded-3xl border-2 transition-colors overflow-hidden',
                  isOpen ? 'border-sky-200 bg-white' : 'border-white bg-white/70 hover:border-sky-100'
                )}
              >
                <button
                  type="button"
                  onClick={function () { setOpen(isOpen ? -1 : i); }}
                  aria-expanded={isOpen}
                  className="w-full flex items-center gap-4 px-5 md:px-6 py-4 text-left"
                >
                  <span className={cn(
                    'grid place-items-center w-10 h-10 rounded-xl shrink-0 transition-colors',
                    isOpen ? 'bg-sky-500 text-white' : 'bg-sky-100 text-sky-600'
                  )}>
                    <HelpCircle className="w-5 h-5" />
                  </span>
                  <span className="flex-1 font-heading font-bold text-ink text-base md:text-lg leading-snug">{item.q}</span>
                  <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.25 }}
                    className={cn('shrink-0', isOpen ? 'text-sky-500' : 'text-ink-mute')}>
                    <ChevronDown className="w-5 h-5" />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div className="px-5 md:px-6 pb-5 pl-[76px] md:pl-[84px]">
                        <p className="font-body text-ink-soft leading-relaxed text-base">{item.a}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-10 clay rounded-3xl p-6 md:p-8 border-2 border-white text-center"
        >
          <span className="grid place-items-center w-12 h-12 mx-auto rounded-2xl bg-mint-100 text-mint-600 mb-4">
            <MessageCircleQuestion className="w-6 h-6" />
          </span>
          <h3 className="font-display font-bold text-ink text-xl mb-2">Tu pregunta no esta aqui?</h3>
          <p className="font-body text-sm text-ink-soft mb-5 max-w-md mx-auto">
            Escribenos con confianza: cada persona es distinta y nos gusta responder caso por caso.
          </p>
          <Button href={SOCIALS.whatsapp} target="_blank" rel="noopener" variant="clay" size="md">
            Preguntar por WhatsApp
          </Button>
        </motion.div>
      </div>
    </section>
  );
};
export default FAQSection;