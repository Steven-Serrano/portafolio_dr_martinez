import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Clock, Tag, Cake, ArrowRight, AlertCircle, RefreshCw, BookOpen, Sparkles, Video, GalleryVerticalEnd, FileText as FileIcon, ArrowLeft } from 'lucide-react';
import { SectionTitle } from './ui/SectionTitle';
import { Badge } from './ui/Badge';
import { FloatingDecor } from './decor/Memphis';
import { getPosts } from '../services/postService';
import { BLOG_CATEGORIES, AGE_RANGES } from '../utils/constants';
import { formatDate } from '../utils/format';
import { cn } from '../utils/cn';

const TIPO_ICON = { articulo: FileIcon, video: Video, galeria: GalleryVerticalEnd };

function SkeletonCard() {
  return (
    <div className="clay rounded-3xl overflow-hidden border-2 border-white">
      <div className="h-52 shimmer" />
      <div className="p-6 space-y-3">
        <div className="h-4 w-24 rounded-full shimmer" /><div className="h-6 w-3/4 rounded-lg shimmer" />
        <div className="h-4 w-full rounded shimmer" /><div className="h-4 w-5/6 rounded shimmer" />
        <div className="h-10 w-full rounded-2xl shimmer mt-2" />
      </div>
    </div>
  );
}

export const BlogPage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [categoria, setCategoria] = useState('Todas');
  const [edadRango, setEdadRango] = useState('Todas las edades');
  const [tipo, setTipo] = useState('Todos');
  const [q, setQ] = useState('');
  const [qDebounced, setQDebounced] = useState('');

  useEffect(() => { const t = setTimeout(() => setQDebounced(q.trim()), 300); return () => clearTimeout(t); }, [q]);
  const load = useCallback(async () => {
    setLoading(true); setError('');
    const res = await getPosts({ categoria, edadRango, tipo, q: qDebounced });
    if (res.success) setPosts(res.data); else setError(res.error || 'No se pudieron cargar.');
    setLoading(false);
  }, [categoria, edadRango, tipo, qDebounced]);
  useEffect(() => { load(); }, [load]);

  const limpiar = () => { setCategoria('Todas'); setEdadRango('Todas las edades'); setTipo('Todos'); setQ(''); };
  const hayFiltros = categoria !== 'Todas' || edadRango !== 'Todas las edades' || tipo !== 'Todos' || q !== '';

  return (
    <div className="min-h-screen bg-cream pt-24 pb-20 relative overflow-hidden grain">
      <FloatingDecor variant="soft" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-2xl bg-white/70 backdrop-blur border border-white/60 font-heading font-bold text-sm text-ink-soft hover:text-sky-600 shadow-clay-sm"><ArrowLeft className="w-4 h-4" /> Volver al inicio</Link>

        <SectionTitle eyebrow="Blog del consultorio" eyebrowTone="coral" title="Consejos que" highlight="cuidan a tus hijos"
          subtitle="Artículos, videos y galerías del Dr. Martínez: criterio médico internacional explicado con palabras de padre y de madre. Filtra por tema, edad o tipo de contenido." />

        <div className="mt-10 clay rounded-3xl p-5 md:p-6 border-2 border-white">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-mute" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por título o tema (ej: pie plano, fractura, yeso)…"
              className="w-full pl-12 pr-12 py-3.5 bg-cream border-2 border-sky-100 rounded-2xl font-body text-ink placeholder:text-ink-mute focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition-all" aria-label="Buscar" />
            {q && <button onClick={() => setQ('')} aria-label="Limpiar" className="absolute right-3 top-1/2 -translate-y-1/2 grid place-items-center w-8 h-8 rounded-xl bg-sand hover:bg-coral-100 text-ink-mute hover:text-coral-500"><X className="w-4 h-4" /></button>}
          </div>
          <div className="mt-5 grid md:grid-cols-3 gap-4">
            <div><p className="flex items-center gap-1.5 text-xs font-heading font-bold text-ink-mute uppercase mb-2"><Tag className="w-3.5 h-3.5" /> Categoría</p>
              <div className="flex flex-wrap gap-2">{BLOG_CATEGORIES.map((c) => <button key={c} onClick={() => setCategoria(c)} className={cn('px-3 py-1.5 rounded-full font-heading font-bold text-sm transition-all shadow-clay-sm', categoria === c ? 'bg-sky-500 text-white' : 'bg-white text-ink-soft hover:bg-sky-50 border border-sky-100')}>{c}</button>)}</div></div>
            <div><p className="flex items-center gap-1.5 text-xs font-heading font-bold text-ink-mute uppercase mb-2"><Cake className="w-3.5 h-3.5" /> Edad</p>
              <div className="flex flex-wrap gap-2">{AGE_RANGES.map((e) => <button key={e} onClick={() => setEdadRango(e)} className={cn('px-3 py-1.5 rounded-full font-heading font-bold text-sm transition-all shadow-clay-sm', edadRango === e ? 'bg-mint-500 text-white' : 'bg-white text-ink-soft hover:bg-mint-50 border border-mint-200')}>{e}</button>)}</div></div>
            <div><p className="flex items-center gap-1.5 text-xs font-heading font-bold text-ink-mute uppercase mb-2"><FileIcon className="w-3.5 h-3.5" /> Tipo</p>
              <div className="flex flex-wrap gap-2">{['Todos','articulo','video','galeria'].map((t) => <button key={t} onClick={() => setTipo(t)} className={cn('px-3 py-1.5 rounded-full font-heading font-bold text-sm capitalize transition-all shadow-clay-sm', tipo === t ? 'bg-grape-500 text-white' : 'bg-white text-ink-soft hover:bg-grape-50 border border-grape-200')}>{t === 'articulo' ? 'Artículo' : t}</button>)}</div></div>
          </div>
          {hayFiltros && <div className="mt-4 flex items-center justify-between gap-3 flex-wrap"><p className="text-sm font-body text-ink-mute"><span className="font-bold text-ink">{posts.length}</span> resultado(s)</p><button onClick={limpiar} className="inline-flex items-center gap-1.5 text-sm font-heading font-bold text-coral-500 hover:text-coral-600"><X className="w-4 h-4" /> Limpiar filtros</button></div>}
        </div>

        <div className="mt-12">
          {loading ? <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">{[0,1,2,3,4,5].map((i) => <SkeletonCard key={i} />)}</div> :
            error ? <div className="clay rounded-3xl p-10 text-center border-2 border-coral-200 max-w-md mx-auto"><span className="grid place-items-center w-14 h-14 mx-auto rounded-2xl bg-coral-100 text-coral-500 mb-4"><AlertCircle className="w-7 h-7" /></span><p className="font-heading font-bold text-ink text-lg mb-1">No cargamos los artículos</p><p className="font-body text-sm text-ink-soft mb-5">{error}</p><button onClick={load} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-sky-500 text-white font-heading font-bold shadow-clay hover:shadow-glow-sky"><RefreshCw className="w-4 h-4" /> Reintentar</button></div> :
            posts.length === 0 ? <div className="clay rounded-3xl p-12 text-center max-w-md mx-auto border-2 border-white"><span className="grid place-items-center w-14 h-14 mx-auto rounded-2xl bg-sun-100 text-sun-600 mb-4"><BookOpen className="w-7 h-7" /></span><p className="font-heading font-bold text-ink text-lg mb-1">Sin resultados por aquí</p><p className="font-body text-sm text-ink-soft mb-5">Prueba otra categoría, edad o tipo de contenido.</p><button onClick={limpiar} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-paper text-ink border-2 border-sky-100 font-heading font-bold shadow-clay-sm hover:shadow-clay">Ver todos</button></div> :
            <motion.div layout className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              <AnimatePresence mode="popLayout">
                {posts.map((post, i) => {
                  const Icon = TIPO_ICON[post.tipo] || FileIcon;
                  return (
                    <motion.article key={post.id} layout initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: i * 0.05, type: 'spring', stiffness: 160, damping: 20 }} whileHover={{ y: -8 }}
                      className="group clay rounded-3xl overflow-hidden border-2 border-white shadow-clay hover:shadow-clay-lg flex flex-col">
                      <Link to={'/blog/' + post.slug} className="relative block h-52 overflow-hidden">
                        <img src={post.imagen} alt={post.titulo} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
                        {post.tipo === 'video' && <span className="absolute inset-0 grid place-items-center"><span className="w-16 h-16 rounded-full bg-white/90 grid place-items-center shadow-clay group-hover:scale-110 transition-transform"><Video className="w-7 h-7 text-sky-600" /></span></span>}
                        {post.tipo === 'galeria' && <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-ink/80 text-white text-xs font-heading font-bold inline-flex items-center gap-1"><GalleryVerticalEnd className="w-3.5 h-3.5" /> {(post.galeria || []).length}</span>}
                        <div className="absolute inset-x-3 bottom-3 glass rounded-2xl px-3 py-2 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-heading font-bold text-sky-700"><Icon className="w-3.5 h-3.5" /> {post.categoria}</span>
                          <span className="inline-flex items-center gap-1.5 text-xs font-heading font-bold text-mint-600"><Cake className="w-3.5 h-3.5" /> {post.edadRango}</span>
                        </div>
                        {post.destacado && <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sun-400 text-ink font-heading font-bold text-[11px] shadow-clay-sm"><Sparkles className="w-3 h-3" /> Destacado</span>}
                      </Link>
                      <div className="p-6 flex flex-col flex-grow">
                        <div className="flex items-center gap-3 mb-3 text-xs font-body text-ink-mute">
                          <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {post.tipo === 'video' ? post.lectura + ' min' : post.tipo === 'galeria' ? post.lectura + ' fotos' : post.lectura + ' min'}</span>
                          <span aria-hidden="true">·</span><span>{formatDate(post.publicadoEn)}</span>
                        </div>
                        <h3 className="font-display font-bold text-xl text-ink leading-snug mb-2 group-hover:text-sky-600 transition-colors">{post.titulo}</h3>
                        <p className="font-body text-sm text-ink-soft leading-relaxed mb-5 flex-grow line-clamp-3">{post.resumen}</p>
                        <Link to={'/blog/' + post.slug} className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-sky-50 text-sky-600 font-heading font-bold hover:bg-sky-100 transition-colors group/btn">
                          {post.tipo === 'video' ? 'Ver video' : post.tipo === 'galeria' ? 'Ver galería' : 'Leer artículo'}<ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                        </Link>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </motion.div>}
        </div>
      </div>
    </div>
  );
};
export default BlogPage;