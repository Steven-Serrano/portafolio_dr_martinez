import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Clock, Tag, Cake, Calendar, User, Quote, AlertCircle, RefreshCw, Sparkles, BookOpen, Video, GalleryVerticalEnd, FileText as FileIcon, X } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { LikeButton } from '../components/ui/LikeButton';
import { LoginGateModal } from '../components/ui/LoginGateModal';
import { CommentsSection } from '../components/CommentsSection';
import { useCommunity } from '../hooks/useCommunity';
import { useAuth } from '../context/AuthContext';
import { getPosts, getPostBySlug } from '../services/postService';
import { formatDate } from '../utils/format';

function Progress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  return (
    <div className="sticky top-[72px] z-40 -mt-[72px] pt-[72px] pointer-events-none" aria-hidden="true">
      <motion.div style={{ scaleX }} className="h-1 origin-left bg-gradient-to-r from-sky-400 via-mint-400 to-grape-400 rounded-full" />
    </div>
  );
}
function embedUrl(post) {
  const u = post.videoUrl || '';
  if (post.videoProveedor === 'youtube') { const m = u.match(/(?:youtu\.be\/|watch\?v=|embed\/)([\w-]{11})/); return m ? `https://www.youtube.com/embed/${m[1]}` : u; }
  if (post.videoProveedor === 'vimeo') { const m = u.match(/vimeo\.com\/(\d+)/); return m ? `https://player.vimeo.com/video/${m[1]}` : u; }
  return u;
}

export const PostDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [relacionados, setRelacionados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lightbox, setLightbox] = useState(null);
  const [gate, setGate] = useState({ open: false, reason: 'like' });
  const topRef = useRef(null);

  // id numerico estable para comunidad: usamos el slug como clave (el service
  // mock indexa por id; mapeamos slug->id via el post cargado abajo).
  const community = useCommunity(post ? post.id : null);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true); setError('');
      const res = await getPostBySlug(slug);
      if (!alive) return;
      if (res.success) {
        setPost(res.data);
        const rel = await getPosts({ categoria: res.data.categoria });
        if (alive && rel.success) setRelacionados(rel.data.filter((p) => p.slug !== res.data.slug).slice(0, 2));
      } else { setPost(null); setError(res.error || 'No encontrado.'); }
      setLoading(false);
    })();
    return () => { alive = false; };
  }, [slug]);
  useEffect(() => { if (!loading && post && topRef.current) topRef.current.scrollIntoView({ block: 'start' }); }, [loading, post]);

  // Gate: si el hook pide autenticacion, abrimos el modal con el motivo.
  useEffect(() => { if (community.authRequired) { setGate({ open: true, reason: community._lastReason || 'like' }); } }, [community.authRequired]);

  const openGate = (reason) => { community.clearAuthRequired(); setGate({ open: true, reason }); };
  const closeGate = () => { setGate((g) => ({ ...g, open: false })); community.clearAuthRequired(); };

  const volver = () => navigate('/blog');

  if (loading) return (
    <div className="min-h-screen bg-cream pt-28 pb-20"><div className="max-w-3xl mx-auto px-4 space-y-6">
      <div className="h-8 w-40 rounded-full shimmer" /><div className="h-72 rounded-[2rem] shimmer" /><div className="h-10 w-3/4 rounded-lg shimmer" />
      <div className="h-4 w-full rounded shimmer" /><div className="h-4 w-full rounded shimmer" /><div className="h-4 w-5/6 rounded shimmer" /></div></div>
  );
  if (error || !post) return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-6"><div className="clay rounded-3xl p-10 text-center max-w-md border-2 border-coral-200">
      <span className="grid place-items-center w-16 h-16 mx-auto rounded-2xl bg-coral-100 text-coral-500 mb-5"><AlertCircle className="w-8 h-8" /></span>
      <h1 className="font-display text-2xl font-bold text-ink mb-2">No encontramos este contenido</h1>
      <p className="font-body text-sm text-ink-soft mb-6">{error || 'Puede haber sido movido o eliminado.'}</p>
      <div className="flex gap-3 justify-center">
        <button onClick={volver} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-sky-500 text-white font-heading font-bold shadow-clay hover:shadow-glow-sky"><ArrowLeft className="w-4 h-4" /> Volver al blog</button>
        <button onClick={() => window.location.reload()} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-paper text-ink border-2 border-sky-100 font-heading font-bold shadow-clay-sm hover:shadow-clay"><RefreshCw className="w-4 h-4" /> Reintentar</button>
      </div></div></div>
  );

  const parrafos = (post.contenido || '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const [lead, ...resto] = parrafos;
  const Icon = post.tipo === 'video' ? Video : post.tipo === 'galeria' ? GalleryVerticalEnd : FileIcon;
  const meta = { slug: post.slug, titulo: post.titulo };

  return (
    <article ref={topRef} className="min-h-screen bg-cream pb-20">
      <Progress />
      <LoginGateModal open={gate.open} onClose={closeGate} reason={gate.reason} />

      <header className="relative pt-24 md:pt-28 px-4">
        <div className="max-w-4xl mx-auto">
          <button onClick={volver} className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-2xl bg-white/70 backdrop-blur border border-white/60 font-heading font-bold text-sm text-ink-soft hover:text-sky-600 shadow-clay-sm"><ArrowLeft className="w-4 h-4" /> Volver al blog</button>
          <div className="relative rounded-[2.5rem] overflow-hidden shadow-clay-lg border-4 border-white">
            <img src={post.imagen} alt={post.titulo} className="w-full h-[320px] md:h-[440px] object-cover" />
            <div className="absolute inset-x-4 bottom-4 glass rounded-3xl px-5 py-4 flex flex-wrap items-center gap-3">
              <Badge tone="sky" icon={<Icon className="w-3.5 h-3.5" />}>{post.tipo}</Badge>
              <Badge tone="mint" icon={<Cake className="w-3.5 h-3.5" />}>{post.edadRango}</Badge>
              <span className="inline-flex items-center gap-1.5 text-xs font-heading font-bold text-ink-soft"><Calendar className="w-3.5 h-3.5" /> {formatDate(post.publicadoEn)}</span>
              <span className="inline-flex items-center gap-1.5 text-xs font-heading font-bold text-ink-soft"><Clock className="w-3.5 h-3.5" /> {post.tipo === 'galeria' ? post.lectura + ' fotos' : post.lectura + ' min'}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 mt-10">
        <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 16 }}
          className="font-display font-bold text-3xl md:text-5xl leading-[1.1] text-ink text-balance">{post.titulo}</motion.h1>
        <div className="mt-4 flex items-center gap-3 text-sm font-body text-ink-mute">
          <span className="inline-flex items-center gap-2"><span className="grid place-items-center w-8 h-8 rounded-full bg-sky-100 text-sky-600"><User className="w-4 h-4" /></span>{post.autor}</span>
        </div>

        {post.tipo === 'video' && (
          <div className="mt-8">
            <div className="relative rounded-[2rem] overflow-hidden shadow-clay border-4 border-white aspect-video bg-ink">
              {post.videoProveedor === 'mp4'
                ? <video src={post.videoUrl} controls poster={post.imagen} className="w-full h-full object-cover" />
                : <iframe title={post.titulo} src={embedUrl(post)} className="w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />}
            </div>
            {lead && <p className="mt-6 font-body text-lg leading-relaxed text-ink-soft">{lead}</p>}
          </div>
        )}
        {post.tipo === 'galeria' && (
          <div className="mt-8">
            {lead && <p className="mb-6 font-body text-lg leading-relaxed text-ink-soft">{lead}</p>}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {(post.galeria || []).map((g, i) => (
                <motion.button key={i} onClick={() => setLightbox(g)} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  className="relative rounded-2xl overflow-hidden shadow-clay-sm border-2 border-white aspect-square">
                  <img src={g} alt={`Foto ${i + 1}`} className="w-full h-full object-cover" loading="lazy" />
                </motion.button>
              ))}
            </div>
          </div>
        )}
        {post.tipo === 'articulo' && (
          <>
            {lead && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
              className="mt-8 font-body text-xl md:text-2xl leading-relaxed text-ink-soft first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-display first-letter:text-7xl first-letter:font-bold first-letter:leading-[0.78] first-letter:text-sky-500">{lead}</motion.p>}
            <div className="mt-6 space-y-6 font-body text-lg leading-[1.85] text-ink-soft text-pretty">
              {resto.map((p, i) => p.startsWith('> ') ? (
                <motion.blockquote key={i} initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                  className="relative my-8 clay rounded-3xl p-6 pl-14 border-2 border-white">
                  <Quote className="absolute left-5 top-6 w-7 h-7 text-sky-300 -scale-x-100" aria-hidden="true" />
                  <p className="font-display text-xl md:text-2xl font-bold text-ink leading-snug">{p.replace(/^>\s*/, '')}</p>
                </motion.blockquote>
              ) : (
                <motion.p key={i} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-30px' }} transition={{ delay: i * 0.03 }}>{p}</motion.p>
              ))}
            </div>
          </>
        )}

        {/* ---- ACCIONES DE COMUNIDAD (reales) ---- */}
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <LikeButton liked={community.liked} count={community.likeCount} loading={community.loading}
            onToggle={() => { if (!user) { openGate('like'); return; } community.onToggleLike(); }} />
          <Link to="#comentarios" onClick={(e) => { e.preventDefault(); document.getElementById('comentarios')?.scrollIntoView({ behavior: 'smooth' }); }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white border-2 border-sky-200 text-sky-600 font-heading font-bold shadow-clay-sm hover:shadow-clay hover:bg-sky-50 transition-all">
            <BookOpen className="w-5 h-5" /> {community.comments.length ? `${community.comments.reduce((a,c)=>a+1+(c.replies?c.replies.length:0),0)} comentarios` : 'Comentar'}
          </Link>
        </div>

        <div className="mt-8 clay rounded-3xl p-6 flex items-center gap-4 border-2 border-white">
          <span className="grid place-items-center w-12 h-12 rounded-2xl bg-mint-100 text-mint-600 shrink-0"><BookOpen className="w-6 h-6" /></span>
          <div><p className="font-heading font-bold text-ink">Escrito por el {post.autor}</p><p className="font-body text-sm text-ink-mute">Ortopedista y Traumatólogo · Especialista en Ortopedia Infantil · Barranquilla, Colombia</p></div>
        </div>

        {/* ---- HILO DE COMENTARIOS ---- */}
        <div id="comentarios" className="scroll-mt-28">
          <CommentsSection
            comments={community.comments} loading={community.loading} error={community.error} submitting={community.submitting}
            currentUser={user}
            onSubmit={(body, parentId) => community.onSubmitComment(body, parentId, meta)}
            onLike={(cid) => { if (!user) { openGate('comment'); return; } community.onToggleCommentLike(cid); }}
            onRequireAuth={(reason) => openGate(reason)}
            reload={community.reload}
          />
        </div>

        {relacionados.length > 0 && (
          <div className="mt-16">
            <h2 className="flex items-center gap-2 font-display font-bold text-2xl text-ink mb-6"><Sparkles className="w-6 h-6 text-sun-500" /> Siguen leyendo</h2>
            <div className="grid sm:grid-cols-2 gap-6">
              {relacionados.map((r) => (
                <Link key={r.id} to={'/blog/' + r.slug} className="group clay rounded-3xl overflow-hidden border-2 border-white shadow-clay-sm hover:shadow-clay transition-all flex gap-4 p-3">
                  <img src={r.imagen} alt={r.titulo} className="w-24 h-24 rounded-2xl object-cover shrink-0 transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                  <div className="min-w-0 py-1">
                    <span className="inline-flex items-center gap-1 text-[11px] font-heading font-bold text-sky-600 mb-1"><Tag className="w-3 h-3" /> {r.categoria}</span>
                    <h3 className="font-heading font-bold text-ink leading-snug line-clamp-2 group-hover:text-sky-600 transition-colors">{r.titulo}</h3>
                    <p className="mt-1 text-xs font-body text-ink-mute inline-flex items-center gap-1"><Clock className="w-3 h-3" /> {r.lectura} min</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {lightbox && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-ink/80 backdrop-blur-sm" onClick={() => setLightbox(null)} />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              className="fixed z-50 inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:max-w-3xl md:w-full">
              <img src={lightbox} alt="Vista ampliada" className="w-full max-h-[80vh] object-contain rounded-3xl border-4 border-white shadow-clay-lg" />
              <button onClick={() => setLightbox(null)} className="absolute top-3 right-3 grid place-items-center w-10 h-10 rounded-xl bg-white/90 text-ink shadow-clay"><X className="w-5 h-5" /></button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </article>
  );
};
export default PostDetail;