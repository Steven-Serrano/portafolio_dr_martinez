import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, Quote, MessageCircleHeart } from 'lucide-react';
import { SectionTitle } from './ui/SectionTitle';
import { Button } from './ui/Button';
import { SOCIALS } from '../utils/constants';
import { getTestimoniosPublicos } from '../services/testimoniosService';
import { cn } from '../utils/cn';
import { useContacto } from '../context/ConfigContext';

export const TestimoniosSection = () => {
  const ct = useContacto();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { let a = true; getTestimoniosPublicos().then((r) => { if (a && r.success) setItems(r.data); if (a) setLoading(false); }); return () => { a = false; }; }, []);
  return (
    <section id="testimonios" className="relative bg-gradient-to-b from-paper to-cream py-20 md:py-28 overflow-hidden grain">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle eyebrow="Experiencias reales" eyebrowTone="mint" title="Lo que dicen" highlight="cuidadores" subtitle="Experiencias compartidas con consentimiento explicito de cada usuario. Sin filtros ni promesas." />
        {loading ? <div className="mt-12 grid md:grid-cols-3 gap-6">{[0,1,2].map((i) => <div key={i} className="clay rounded-3xl h-56 shimmer" />)}</div> :
          items.length === 0 ? (
            <div className="mt-12 clay rounded-3xl p-10 border-2 border-white text-center max-w-2xl mx-auto">
              <span className="grid place-items-center w-14 h-14 mx-auto rounded-2xl bg-mint-100 text-mint-600 mb-4"><MessageCircleHeart className="w-7 h-7" /></span>
              <h3 className="font-display font-bold text-ink text-xl mb-2">Aun no hay testimonios publicados</h3>
              <p className="font-body text-sm text-ink-soft mb-6">Cuando un usuario quiera compartir su experiencia y nos de su consentimiento, la publicaremos aqui. Mientras tanto, puedes escribirnos con confianza.</p>
              <Button href={ct.waUrl} target="_blank" rel="noopener" variant="clay">Compartir mi experiencia</Button>
            </div>
          ) : (
            <div className="mt-12 grid md:grid-cols-3 gap-6">{items.map((t, i) => (
              <motion.article key={t._id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="clay rounded-3xl p-6 border-2 border-white shadow-clay-sm hover:shadow-clay transition-shadow flex flex-col">
                <Quote className="w-7 h-7 text-sky-300 mb-3" />
                <div className="flex gap-1 mb-3">{[1,2,3,4,5].map((n) => <Star key={n} className={cn('w-4 h-4', n <= t.estrellas ? 'text-sun-500 fill-current' : 'text-sand')} />)}</div>
                <p className="font-body text-ink-soft leading-relaxed flex-grow text-pretty">{t.texto}</p>
                <div className="mt-5 pt-4 border-t border-sand"><p className="font-heading font-bold text-ink text-sm">{t.nombre}</p>{t.ciudad && <p className="font-body text-xs text-ink-mute">{t.ciudad}</p>}</div>
              </motion.article>
            ))}</div>
          )}
      </div>
    </section>
  );
};
export default TestimoniosSection;