import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, PenLine, FileText, LogOut, Home, Plus, Trash2, Edit3, Save, X,
  Loader2, Image as ImageIcon, Video, GalleryVerticalEnd, FileText as FileIcon, Sparkles,
  AlertCircle, CheckCircle2, Eye, Tag, Cake,
} from 'lucide-react';
import { getPosts, createPost, updatePost, deletePost } from '../services/postService';
import { useAuth } from '../context/AuthContext';
import { BLOG_CATEGORIES, AGE_RANGES } from '../utils/constants';
import { formatDate } from '../utils/format';
import { cn } from '../utils/cn';

const TIPOS = [
  { id: 'articulo', label: 'Artículo', icon: <FileIcon className="w-4 h-4" /> },
  { id: 'video', label: 'Video', icon: <Video className="w-4 h-4" /> },
  { id: 'galeria', label: 'Galería', icon: <GalleryVerticalEnd className="w-4 h-4" /> },
];
const catOptions = BLOG_CATEGORIES.filter((c) => c !== 'Todas');

const blank = {
  tipo: 'articulo', titulo: '', resumen: '', categoria: catOptions[0], edadRango: AGE_RANGES[1],
  imagen: '', destacado: false, contenido: '',
  videoProveedor: 'youtube', videoUrl: '', duracion: 3, galeria: [''],
};

export const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('dashboard');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [flash, setFlash] = useState(''); // {type,msg}
  const [preview, setPreview] = useState(false);

  const load = async () => {
    setLoading(true);
    const res = await getPosts();
    if (res.success) setPosts(res.data);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const stats = useMemo(() => ({
    total: posts.length,
    videos: posts.filter((p) => p.tipo === 'video').length,
    gal: posts.filter((p) => p.tipo === 'galeria').length,
    dest: posts.filter((p) => p.destacado).length,
  }), [posts]);

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };
  const setGal = (i) => (e) => setForm((f) => { const g = [...f.galeria]; g[i] = e.target.value; return { ...f, galeria: g }; });
  const addGal = () => setForm((f) => ({ ...f, galeria: [...f.galeria, ''] }));
  const rmGal = (i) => setForm((f) => ({ ...f, galeria: f.galeria.filter((_, idx) => idx !== i) }));

  const validate = () => {
    const er = {};
    if (!form.titulo.trim()) er.titulo = 'Falta el título.';
    if (!form.resumen.trim()) er.resumen = 'Falta el resumen.';
    if (!form.imagen.trim()) er.imagen = 'Pon una imagen de portada (URL).';
    if (form.tipo === 'articulo' && !form.contenido.trim()) er.contenido = 'El artículo necesita contenido.';
    if (form.tipo === 'video' && !form.videoUrl.trim()) er.videoUrl = 'Pega la URL del video.';
    if (form.tipo === 'galeria' && form.galeria.filter(Boolean).length < 1) er.galeria = 'Agrega al menos una imagen.';
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) { setFlash({ type: 'error', msg: 'Revisa los campos marcados en rojo.' }); return; }
    setBusy(true);
    const payload = {
      ...form,
      galeria: form.tipo === 'galeria' ? form.galeria.filter(Boolean) : undefined,
      contenido: form.tipo === 'articulo' ? form.contenido : (form.contenido || ''),
    };
    const res = editingId ? await updatePost(editingId, payload) : await createPost(payload);
    setBusy(false);
    if (res.success) {
      setFlash({ type: 'ok', msg: editingId ? 'Publicación actualizada.' : 'Publicación creada.' });
      setForm(blank); setEditingId(null); setTab('publicaciones'); load();
      setTimeout(() => setFlash(''), 2600);
    } else setFlash({ type: 'error', msg: res.error });
  };

  const startEdit = (p) => {
    setForm({
      ...blank, ...p,
      galeria: p.galeria && p.galeria.length ? p.galeria : [''],
    });
    setEditingId(p.id); setTab('crear'); setFlash('');
  };
  const cancelEdit = () => { setForm(blank); setEditingId(null); setErrors({}); };

  const remove = async (id) => {
    if (!window.confirm('¿Eliminar esta publicación? No se puede deshacer.')) return;
    const res = await deletePost(id);
    if (res.success) { setFlash({ type: 'ok', msg: 'Publicación eliminada.' }); load(); setTimeout(() => setFlash(''), 2200); }
    else setFlash({ type: 'error', msg: res.error });
  };

  const sidebar = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'crear', label: editingId ? 'Editando…' : 'Crear publicación', icon: <PenLine className="w-5 h-5" /> },
    { id: 'publicaciones', label: 'Mis publicaciones', icon: <FileText className="w-5 h-5" /> },
  ];
  const field = 'w-full px-4 py-3 bg-cream border-2 rounded-2xl font-body text-ink focus:outline-none focus:ring-2 focus:ring-sky-400 transition-all';
  const borderFor = (k) => (errors[k] ? 'border-coral-300' : 'border-sky-100');

  return (
    <div className="min-h-screen bg-cream flex">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 bg-ink flex-col p-6 sticky top-0 h-screen">
        <div className="flex items-center gap-3 mb-8">
          <span className="grid place-items-center w-10 h-10 rounded-xl bg-sky-500 text-white"><FileText className="w-5 h-5" /></span>
          <div className="leading-none">
            <p className="font-display font-bold text-white text-sm">Dr. Martínez</p>
            <p className="text-sky-300 text-xs font-body">Panel CMS</p>
          </div>
        </div>
        <nav className="space-y-2 flex-1">
          {sidebar.map((s) => (
            <button key={s.id} onClick={() => { setTab(s.id); if (s.id !== 'crear') cancelEdit(); }}
              className={cn('w-full flex items-center gap-3 px-4 py-3 rounded-xl font-heading font-semibold text-sm transition-all',
                tab === s.id ? 'bg-sky-500 text-white shadow-lg' : 'text-white/70 hover:bg-white/10')}>
              {s.icon}{s.label}
            </button>
          ))}
        </nav>
        <div className="space-y-2 pt-6 border-t border-white/10">
          <Link to="/" className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-heading font-semibold text-sm text-white/70 hover:bg-white/10"><Home className="w-5 h-5" /> Ver sitio</Link>
          <button onClick={() => { logout(); navigate('/'); }} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-heading font-semibold text-sm text-coral-300 hover:bg-white/10"><LogOut className="w-5 h-5" /> Cerrar sesión</button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-5 lg:p-10 min-w-0">
        {/* Topbar movil */}
        <div className="lg:hidden mb-6 flex items-center justify-between">
          <p className="font-display font-bold text-ink">Panel CMS</p>
          <button onClick={() => { logout(); navigate('/'); }} className="text-coral-500"><LogOut className="w-5 h-5" /></button>
        </div>
        <div className="lg:hidden flex gap-2 overflow-x-auto no-scrollbar mb-6">
          {sidebar.map((s) => (
            <button key={s.id} onClick={() => { setTab(s.id); if (s.id !== 'crear') cancelEdit(); }}
              className={cn('flex-shrink-0 px-4 py-2 rounded-xl font-heading font-bold text-sm', tab === s.id ? 'bg-sky-500 text-white' : 'bg-white text-ink-soft border border-sky-100')}>
              {s.label}
            </button>
          ))}
        </div>

        <AnimatePresence>
          {flash && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className={cn('mb-6 px-4 py-3 rounded-2xl flex items-center gap-3 font-body text-sm border',
                flash.type === 'ok' ? 'bg-mint-50 border-mint-200 text-mint-600' : 'bg-coral-50 border-coral-200 text-coral-500')}>
              {flash.type === 'ok' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />} {flash.msg}
            </motion.div>
          )}
        </AnimatePresence>

        {/* DASHBOARD */}
        {tab === 'dashboard' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1 className="font-display text-3xl font-bold text-ink mb-1">Hola, {user?.name?.split(' ').slice(0,2).join(' ') || 'Doctor'}</h1>
            <p className="text-ink-mute font-body mb-8">Gestiona artículos, videos y galerías para las familias.</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[{ n: stats.total, l: 'Publicaciones', i: <FileText className="w-5 h-5" />, t: 'sky' },
                { n: stats.videos, l: 'Videos', i: <Video className="w-5 h-5" />, t: 'coral' },
                { n: stats.gal, l: 'Galerías', i: <GalleryVerticalEnd className="w-5 h-5" />, t: 'grape' },
                { n: stats.dest, l: 'Destacadas', i: <Sparkles className="w-5 h-5" />, t: 'sun' }].map((c) => (
                <div key={c.l} className="clay rounded-3xl p-5 border-2 border-white">
                  <span className={cn('grid place-items-center w-10 h-10 rounded-xl mb-3',
                    { sky: 'bg-sky-100 text-sky-600', coral: 'bg-coral-100 text-coral-500', grape: 'bg-grape-100 text-grape-500', sun: 'bg-sun-100 text-sun-600' }[c.t])}>{c.i}</span>
                  <p className="font-display text-3xl font-bold text-ink leading-none">{c.n}</p>
                  <p className="font-body text-xs text-ink-mute mt-1">{c.l}</p>
                </div>
              ))}
            </div>
            <div className="clay rounded-3xl p-6 border-2 border-white">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-bold text-ink text-lg">Recientes</h2>
                <button onClick={() => setTab('crear')} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500 text-white font-heading font-bold text-sm shadow-clay-sm hover:shadow-clay"><Plus className="w-4 h-4" /> Nueva</button>
              </div>
              {loading ? <Loader2 className="w-7 h-7 animate-spin text-sky-500 mx-auto my-6" /> :
                posts.slice(0, 4).map((p) => (
                  <div key={p.id} className="flex items-center gap-3 py-3 border-b border-sand last:border-0">
                    <img src={p.imagen} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="font-heading font-bold text-ink text-sm truncate">{p.titulo}</p>
                      <p className="text-xs text-ink-mute font-body">{p.tipo} · {formatDate(p.publicadoEn)}</p>
                    </div>
                    <button onClick={() => startEdit(p)} className="p-2 text-ink-mute hover:text-sky-500 hover:bg-sky-50 rounded-xl"><Edit3 className="w-4 h-4" /></button>
                  </div>
                ))}
            </div>
          </motion.div>
        )}

        {/* CREAR / EDITAR */}
        {tab === 'crear' && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center justify-between mb-6">
              <h1 className="font-display text-2xl md:text-3xl font-bold text-ink">{editingId ? 'Editar publicación' : 'Nueva publicación'}</h1>
              {editingId && <button onClick={cancelEdit} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-sky-100 font-heading font-bold text-sm text-ink-soft"><X className="w-4 h-4" /> Cancelar</button>}
            </div>
            <form onSubmit={submit} className="clay rounded-3xl p-6 md:p-8 border-2 border-white space-y-5 max-w-3xl">
              {/* Selector de tipo */}
              <div>
                <label className="block text-sm font-bold text-ink mb-2 font-heading">Tipo de contenido</label>
                <div className="flex flex-wrap gap-2">
                  {TIPOS.map((t) => (
                    <button type="button" key={t.id} onClick={() => setForm((f) => ({ ...f, tipo: t.id }))}
                      className={cn('inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl font-heading font-bold text-sm transition-all shadow-clay-sm',
                        form.tipo === t.id ? 'bg-sky-500 text-white shadow-clay' : 'bg-white text-ink-soft border border-sky-100 hover:bg-sky-50')}>
                      {t.icon}{t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-ink mb-2 font-heading">Título *</label>
                <input value={form.titulo} onChange={set('titulo')} className={cn(field, borderFor('titulo'))} placeholder="Ej: Cómo cuidar el yeso Ponseti en casa" />
                {errors.titulo && <p className="text-xs text-coral-500 font-body mt-1">{errors.titulo}</p>}
              </div>

              <div>
                <label className="block text-sm font-bold text-ink mb-2 font-heading">Resumen *</label>
                <textarea rows={2} value={form.resumen} onChange={set('resumen')} className={cn(field, borderFor('resumen'), 'resize-none')} placeholder="Una frase que invite a leer o ver." />
                {errors.resumen && <p className="text-xs text-coral-500 font-body mt-1">{errors.resumen}</p>}
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-ink mb-2 font-heading">Categoría</label>
                  <select value={form.categoria} onChange={set('categoria')} className={cn(field, 'border-sky-100')}>
                    {catOptions.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-ink mb-2 font-heading">Rango de edad</label>
                  <select value={form.edadRango} onChange={set('edadRango')} className={cn(field, 'border-sky-100')}>
                    {AGE_RANGES.map((a) => <option key={a}>{a}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-ink mb-2 font-heading">Imagen de portada (URL) *</label>
                <div className="relative">
                  <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-mute" />
                  <input value={form.imagen} onChange={set('imagen')} className={cn(field, borderFor('imagen'), 'pl-12')} placeholder="https://…" />
                </div>
                {errors.imagen && <p className="text-xs text-coral-500 font-body mt-1">{errors.imagen}</p>}
              </div>

              {/* Campos dinamicos por tipo */}
              {form.tipo === 'articulo' && (
                <div>
                  <label className="block text-sm font-bold text-ink mb-2 font-heading">Contenido * <span className="text-ink-mute font-normal">(separa párrafos con línea en blanco; usa "> " para citas)</span></label>
                  <textarea rows={8} value={form.contenido} onChange={set('contenido')} className={cn(field, borderFor('contenido'))} placeholder="Escribe el artículo…" />
                  {errors.contenido && <p className="text-xs text-coral-500 font-body mt-1">{errors.contenido}</p>}
                </div>
              )}
              {form.tipo === 'video' && (
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-ink mb-2 font-heading">URL del video *</label>
                    <input value={form.videoUrl} onChange={set('videoUrl')} className={cn(field, borderFor('videoUrl'))} placeholder="https://youtube.com/watch?v=… o .mp4" />
                    {errors.videoUrl && <p className="text-xs text-coral-500 font-body mt-1">{errors.videoUrl}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-ink mb-2 font-heading">Proveedor</label>
                    <select value={form.videoProveedor} onChange={set('videoProveedor')} className={cn(field, 'border-sky-100')}>
                      <option value="youtube">YouTube</option><option value="vimeo">Vimeo</option><option value="mp4">MP4 directo</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-ink mb-2 font-heading">Duración (min)</label>
                    <input type="number" min="1" value={form.duracion} onChange={set('duracion')} className={cn(field, 'border-sky-100')} />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-ink mb-2 font-heading">Descripción de apoyo (opcional)</label>
                    <textarea rows={3} value={form.contenido} onChange={set('contenido')} className={cn(field, 'border-sky-100')} placeholder="Contexto para los padres…" />
                  </div>
                </div>
              )}
              {form.tipo === 'galeria' && (
                <div>
                  <label className="block text-sm font-bold text-ink mb-2 font-heading">Imágenes de la galería *</label>
                  <div className="space-y-2">
                    {form.galeria.map((g, i) => (
                      <div key={i} className="flex gap-2">
                        <input value={g} onChange={setGal(i)} className={cn(field, i === 0 && errors.galeria ? 'border-coral-300' : 'border-sky-100')} placeholder={`Imagen ${i + 1} (URL)`} />
                        <button type="button" onClick={() => rmGal(i)} disabled={form.galeria.length === 1}
                          className="px-3 rounded-xl bg-white border border-sky-100 text-ink-mute hover:text-coral-500 disabled:opacity-40"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                  {errors.galeria && <p className="text-xs text-coral-500 font-body mt-1">{errors.galeria}</p>}
                  <button type="button" onClick={addGal} className="mt-2 inline-flex items-center gap-2 text-sm font-heading font-bold text-sky-600"><Plus className="w-4 h-4" /> Agregar imagen</button>
                  <div className="mt-3">
                    <label className="block text-sm font-bold text-ink mb-2 font-heading">Pie / descripción (opcional)</label>
                    <textarea rows={2} value={form.contenido} onChange={set('contenido')} className={cn(field, 'border-sky-100')} />
                  </div>
                </div>
              )}

              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={form.destacado} onChange={set('destacado')} className="w-5 h-5 rounded border-sky-200 text-sky-500 focus:ring-sky-400" />
                <span className="font-heading font-bold text-ink text-sm inline-flex items-center gap-1"><Sparkles className="w-4 h-4 text-sun-500" /> Marcar como destacada</span>
              </label>

              <div className="flex flex-wrap gap-3 pt-2">
                <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled={busy}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-sky-500 text-white font-heading font-bold shadow-clay hover:shadow-glow-sky disabled:opacity-70">
                  {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5" /> {editingId ? 'Guardar cambios' : 'Publicar'}</>}
                </motion.button>
                <button type="button" onClick={() => setPreview(true)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-ink border-2 border-sky-100 font-heading font-bold shadow-clay-sm hover:shadow-clay">
                  <Eye className="w-5 h-5" /> Vista previa
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* PUBLICACIONES */}
        {tab === 'publicaciones' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-ink mb-6">Mis publicaciones</h1>
            <div className="clay rounded-3xl border-2 border-white overflow-hidden">
              {loading ? <div className="p-12 grid place-items-center"><Loader2 className="w-9 h-9 animate-spin text-sky-500" /></div> :
                posts.length === 0 ? <p className="p-12 text-center text-ink-mute font-body">Aún no hay publicaciones.</p> :
                <div className="divide-y divide-sand">
                  {posts.map((p) => (
                    <div key={p.id} className="p-5 flex flex-col md:flex-row gap-4 hover:bg-cream/60 transition-colors">
                      <div className="relative w-full md:w-32 h-24 shrink-0">
                        <img src={p.imagen} alt="" className="w-full h-full object-cover rounded-2xl" />
                        <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-ink/80 text-white text-[10px] font-heading font-bold">
                          {p.tipo === 'video' ? <Video className="w-3 h-3" /> : p.tipo === 'galeria' ? <GalleryVerticalEnd className="w-3 h-3" /> : <FileIcon className="w-3 h-3" />}
                          {p.tipo}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-600 text-xs font-heading font-bold inline-flex items-center gap-1"><Tag className="w-3 h-3" />{p.categoria}</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-sun-50 text-sun-600 text-xs font-heading font-bold inline-flex items-center gap-1"><Cake className="w-3 h-3" />{p.edadRango}</span>
                          {p.destacado && <span className="px-2.5 py-0.5 rounded-full bg-sun-400 text-ink text-xs font-heading font-bold inline-flex items-center gap-1"><Sparkles className="w-3 h-3" />Destacada</span>}
                          <span className="text-xs text-ink-mute font-body">{formatDate(p.publicadoEn)}</span>
                        </div>
                        <h3 className="font-heading font-bold text-ink truncate">{p.titulo}</h3>
                        <p className="text-sm text-ink-mute font-body line-clamp-2">{p.resumen}</p>
                      </div>
                      <div className="flex md:flex-col gap-2 justify-end">
                        <Link to={'/blog/' + p.slug} className="p-2 text-ink-mute hover:text-sky-500 hover:bg-sky-50 rounded-xl" title="Ver"><Eye className="w-5 h-5" /></Link>
                        <button onClick={() => startEdit(p)} className="p-2 text-ink-mute hover:text-sky-500 hover:bg-sky-50 rounded-xl" title="Editar"><Edit3 className="w-5 h-5" /></button>
                        <button onClick={() => remove(p.id)} className="p-2 text-ink-mute hover:text-coral-500 hover:bg-coral-50 rounded-xl" title="Eliminar"><Trash2 className="w-5 h-5" /></button>
                      </div>
                    </div>
                  ))}
                </div>}
            </div>
          </motion.div>
        )}
      </main>

      {/* Modal vista previa */}
      <AnimatePresence>
        {preview && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm" onClick={() => setPreview(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
              className="fixed z-50 inset-x-4 top-1/2 -translate-y-1/2 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-[420px] clay rounded-3xl overflow-hidden border-4 border-white shadow-clay-lg">
              <div className="flex items-center justify-between px-4 py-3 bg-cream border-b border-sand">
                <p className="font-heading font-bold text-ink text-sm inline-flex items-center gap-2"><Eye className="w-4 h-4 text-sky-500" /> Así se verá en el blog</p>
                <button onClick={() => setPreview(false)} className="p-1.5 rounded-lg hover:bg-sand text-ink-mute"><X className="w-4 h-4" /></button>
              </div>
              <div className="h-44 relative overflow-hidden">
                {form.imagen ? <img src={form.imagen} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full shimmer" />}
                {form.tipo === 'video' && <span className="absolute inset-0 grid place-items-center"><span className="w-14 h-14 rounded-full bg-white/90 grid place-items-center shadow-clay"><Video className="w-6 h-6 text-sky-600" /></span></span>}
                {form.tipo === 'galeria' && <span className="absolute top-3 right-3 px-2 py-1 rounded-full bg-ink/80 text-white text-xs font-heading font-bold">{(form.galeria || []).filter(Boolean).length} fotos</span>}
              </div>
              <div className="p-5">
                <div className="flex flex-wrap gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-600 text-xs font-heading font-bold">{form.categoria}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-sun-50 text-sun-600 text-xs font-heading font-bold">{form.edadRango}</span>
                </div>
                <h3 className="font-display font-bold text-ink text-lg leading-snug">{form.titulo || 'Título de tu publicación'}</h3>
                <p className="text-sm text-ink-soft font-body mt-1 line-clamp-3">{form.resumen || 'El resumen aparecerá aquí para invitar a leer o ver.'}</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
export default AdminDashboard;