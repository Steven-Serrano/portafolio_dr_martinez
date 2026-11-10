import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, Tag, ArrowRight, ArrowUpRight, Sparkles, Video, GalleryVerticalEnd, FileText as FileIcon } from 'lucide-react';
import { SectionTitle } from './ui/SectionTitle';
import { getPosts } from '../services/postService';
import { formatDate } from '../utils/format';
import { cn } from '../utils/cn';

const TIPO_ICON = { articulo: FileIcon, video: Video, galeria: GalleryVerticalEnd };

export const BlogSection = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    (async () => { const res = await getPosts({}); if (alive && res.success) setPosts(res.data.slice(0, 3)); setLoading(false); })();
    return () => { alive = false; };
  }, []);

  return (
    <section id="blog" className="relative bg-gradient-to-b from-cream to-paper py-20 md:py-28 overflow-hidden grain">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <SectionTitle align="left" eyebrow="Últimos consejos" eyebrowTone="coral" title="Lo más nuevo para" highlight="tus pequeños" />
          <Link to="/blog" className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-ink border-2 border-sky-100 font-heading font-bold shadow-clay-sm hover:shadow-clay hover:text-sky-600 transition-all shrink-0">
            Ver todo el blog <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {loading ? [0,1,2].map((i) => <div key={i} className="clay rounded-3xl h-80 animate-pulse border-2 border-white" />) :
            posts.map((post, i) => {
              const Icon = TIPO_ICON[post.tipo] || FileIcon;
              return (
                <motion.article key={post.id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                  transition={{ delay: i * 0.08, type: 'spring', stiffness: 160, damping: 20 }} whileHover={{ y: -8 }}
                  className="group clay rounded-3xl overflow-hidden border-2 border-white shadow-clay hover:shadow-clay-lg flex flex-col">
                  <Link to={'/blog/' + post.slug} className="relative block h-48 overflow-hidden">
                    <img src={post.imagen} alt={post.titulo} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
                    {post.tipo === 'video' && <span className="absolute inset-0 grid place-items-center"><span className="w-14 h-14 rounded-full bg-white/90 grid place-items-center shadow-clay"><Video className="w-6 h-6 text-sky-600" /></span></span>}
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur text-sky-700 text-xs font-heading font-bold"><Icon className="w-3.5 h-3.5" /> {post.categoria}</span>
                  </Link>
                  <div className="p-6 flex flex-col flex-grow">
                    <div className="flex items-center gap-2 mb-2 text-xs font-body text-ink-mute"><Clock className="w-3.5 h-3.5" /> {formatDate(post.publicadoEn)}</div>
                    <h3 className="font-display font-bold text-lg text-ink leading-snug mb-2 group-hover:text-sky-600 transition-colors line-clamp-2">{post.titulo}</h3>
                    <p className="font-body text-sm text-ink-soft leading-relaxed mb-4 flex-grow line-clamp-2">{post.resumen}</p>
                    <Link to={'/blog/' + post.slug} className="inline-flex items-center gap-1.5 text-sm font-heading font-bold text-sky-600 group-hover:gap-2.5 transition-all">
                      {post.tipo === 'video' ? 'Ver video' : post.tipo === 'galeria' ? 'Ver galería' : 'Leer'} <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </motion.article>
              );
            })}
        </div>
      </div>
    </section>
  );
};
export default BlogSection;