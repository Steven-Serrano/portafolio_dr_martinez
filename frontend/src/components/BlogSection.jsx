import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, Sparkles, EyeOff } from 'lucide-react';
import { SectionTitle } from './ui/SectionTitle';
import { SensitiveCover } from './ui/SensitiveCover';
import { getPosts } from '../services/postService';
import { formatDate } from '../utils/format';
import { cn } from '../utils/cn';

export const BlogSection = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { let a = true; getPosts({}).then((r) => { if (a && r.success) setPosts(r.data.slice(0, 3)); if (a) setLoading(false); }); return () => { a = false; }; }, []);
  return (
    <section id="blog" className="relative bg-cream py-20 md:py-28 overflow-hidden grain">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle eyebrow="Blog del consultorio" eyebrowTone="sky" title="Consejos que" highlight="cuidan a tus hijos" subtitle="Articulos, videos y galerias para cuidadores: criterio medico explicado con palabras sencillas." />
        <div className="mt-12 grid md:grid-cols-3 gap-8">
          {loading ? [0,1,2].map((i) => <div key={i} className="clay rounded-3xl overflow-hidden border-2 border-white"><div className="h-48 shimmer" /><div className="p-6 space-y-3"><div className="h-5 w-3/4 rounded shimmer" /><div className="h-4 w-full rounded shimmer" /></div></div>) :
            posts.map((p, i) => {
              const sens = !!p.contenidoSensible;
              return (
                <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="group clay rounded-3xl overflow-hidden border-2 border-white shadow-clay-sm hover:shadow-clay flex flex-col shine-effect">
                  <Link to={'/blog/' + p.slug} className="relative block h-48 overflow-hidden"><SensitiveCover src={p.imagen} alt={p.titulo} sensible={sens} generadoIA={p.generadoIA} locked className="h-48" imgClassName="transition-transform duration-700 group-hover:scale-110" /></Link>
                  <div className="p-6 flex flex-col flex-grow">
                    <div className="flex items-center gap-2 mb-2 text-xs font-body text-ink-mute"><Clock className="w-3.5 h-3.5" /> {p.lectura} {p.tipo === 'galeria' ? 'fotos' : 'min'} <span>·</span> {formatDate(p.publicadoEn)} {sens && <span className="inline-flex items-center gap-1 text-coral-500 font-heading font-bold"><EyeOff className="w-3 h-3" /> Sensible</span>}</div>
                    <h3 className={cn('font-display font-bold text-lg leading-snug mb-2 group-hover:text-sky-600', sens ? 'blur-sm select-none text-ink-soft' : 'text-ink')}>{p.titulo}</h3>
                    <p className={cn('font-body text-sm mb-4 flex-grow line-clamp-2', sens ? 'blur-sm select-none text-ink-mute' : 'text-ink-soft')}>{p.resumen}</p>
                    <Link to={'/blog/' + p.slug} className={cn('inline-flex items-center gap-2 font-heading font-bold text-sm', sens ? 'text-coral-600' : 'text-sky-600')}>{sens ? 'Ver con advertencia' : 'Leer mas'} <ArrowRight className="w-4 h-4" /></Link>
                  </div>
                </motion.div>
              );
            })}
        </div>
        <div className="mt-10 text-center"><Link to="/blog" className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-sky-500 text-white font-heading font-bold shadow-clay hover:shadow-glow-sky"><Sparkles className="w-5 h-5" /> Ver todo el blog <ArrowRight className="w-4 h-4" /></Link></div>
      </div>
    </section>
  );
};
export default BlogSection;