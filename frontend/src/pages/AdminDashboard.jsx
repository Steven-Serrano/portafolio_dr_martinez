import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard, PenLine, FileText, LogOut, Home, Plus, Trash2, Edit3, Save, X,
    Loader2, Sparkles, AlertCircle, CheckCircle2, Eye, Tag, Cake, Users, MessageSquare,
    MapPin, Heart, Video, GalleryVerticalEnd, FileText as FileIcon, EyeOff, Star, Camera, Mail,
} from 'lucide-react';
import { getPosts, createPost, updatePost, deletePost } from '../services/postService';
import { useAuth } from '../context/AuthContext';
import { BLOG_CATEGORIES, AGE_RANGES } from '../utils/constants';
import { formatDate } from '../utils/format';
import { cn } from '../utils/cn';
import { FileUploader, GalleryUploader } from '../components/ui/FileUploader';
import { VideoTrimmer } from '../components/ui/VideoTrimmer';
import { AdminPacientesTab } from '../components/admin/AdminPacientesTab';
import { AdminComentariosTab } from '../components/admin/AdminComentariosTab';
import { AdminSedeTab } from '../components/admin/AdminSedeTab';
import { AdminTestimoniosTab } from '../components/admin/AdminTestimoniosTab';
import { AdminConfiguracionTab } from '../components/admin/AdminConfiguracionTab';
import { Settings } from 'lucide-react';
import { useToast } from '../components/ui/Toast';
import { AdminMensajesTab } from '../components/admin/AdminMensajesTab';

const TIPOS = [
    { id: 'articulo', label: 'Articulo', icon: <FileIcon className="w-4 h-4" /> },
    { id: 'video', label: 'Video', icon: <Video className="w-4 h-4" /> },
    { id: 'galeria', label: 'Galeria', icon: <GalleryVerticalEnd className="w-4 h-4" /> },
];
const catOptions = BLOG_CATEGORIES.filter(function (c) { return c !== 'Todas'; });

function fmtMMSS(s) { s = Math.max(0, Math.round(s || 0)); var m = Math.floor(s / 60); var ss = s % 60; return (m < 10 ? '0' : '') + m + ':' + (ss < 10 ? '0' : '') + ss; }
function parseMMSS(t) { t = (t || '').trim(); if (!t) return 0; var parts = t.split(':'); if (parts.length === 1) return parseInt(parts[0], 10) || 0; return (parseInt(parts[0], 10) || 0) * 60 + (parseInt(parts[1], 10) || 0); }

const blank = {
    tipo: 'articulo', titulo: '', resumen: '', categoria: catOptions[0], edadRango: AGE_RANGES[1],
    imagen: '', destacado: false, contenido: '',
    videoProveedor: 'mp4', videoUrl: '', videoInicio: 0, videoFin: 0,
    contenidoSensible: false, generadoIA: false, galeria: [],
};

export const AdminDashboard = function () {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { push } = useToast();
    const [tab, setTab] = useState('dashboard');
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(blank);
    const [errors, setErrors] = useState({});
    const [preview, setPreview] = useState(false);

    const load = async function () {
        setLoading(true);
        const res = await getPosts();
        if (res.success) setPosts(res.data);
        setLoading(false);
    };
    useEffect(function () { load(); }, []);

    const stats = useMemo(function () {
        return {
            total: posts.length,
            videos: posts.filter(function (p) { return p.tipo === 'video'; }).length,
            gal: posts.filter(function (p) { return p.tipo === 'galeria'; }).length,
            dest: posts.filter(function (p) { return p.destacado; }).length,
        };
    }, [posts]);

    const set = function (k) {
        return function (vOrE) {
            const v = (vOrE && vOrE.target) ? (vOrE.target.type === 'checkbox' ? vOrE.target.checked : vOrE.target.value) : vOrE;
            setForm(function (f) { return Object.assign({}, f, { [k]: v }); });
            setErrors(function (er) { return Object.assign({}, er, { [k]: undefined }); });
        };
    };

    const validate = function () {
        const er = {};
        if (!form.titulo.trim()) er.titulo = 'Falta el titulo.';
        if (!form.resumen.trim()) er.resumen = 'Falta el resumen.';
        if (!form.imagen) er.imagen = 'Sube una imagen de portada.';
        if (form.tipo === 'articulo' && !form.contenido.trim()) er.contenido = 'El articulo necesita contenido.';
        if (form.tipo === 'video' && !form.videoUrl) er.videoUrl = 'Sube el video.';
        if (form.tipo === 'galeria' && form.galeria.length < 1) er.galeria = 'Agrega al menos una imagen.';
        setErrors(er);
        return Object.keys(er).length === 0;
    };

    const submit = async function (e) {
        e.preventDefault();
        if (!validate()) { push('Revisa los campos marcados en rojo.', 'error'); return; }
        setBusy(true);
        const payload = Object.assign({}, form, {
            galeria: form.tipo === 'galeria' ? form.galeria : undefined,
            contenido: form.tipo === 'articulo' ? form.contenido : (form.contenido || ''),
            estado: 'publicado',
        });
        const res = editingId ? await updatePost(editingId, payload) : await createPost(payload);
        setBusy(false);
        if (res.success) {
            push(editingId ? 'Publicacion actualizada.' : 'Publicacion creada con exito.', 'ok');
            setForm(blank); setEditingId(null); setTab('publicaciones'); load();
        } else {
            push(res.error || 'No se pudo guardar la publicacion.', 'error');
        }
    };

    const startEdit = function (p) {
        setForm(Object.assign({}, blank, p, {
            galeria: (p.galeria && p.galeria.length) ? p.galeria : [],
            videoProveedor: p.videoProveedor || 'mp4',
            videoInicio: p.videoInicio || 0,
            videoFin: p.videoFin || 0,
            contenidoSensible: !!p.contenidoSensible,
            generadoIA: !!p.generadoIA,
        }));
        setEditingId(p.id); setTab('crear');
    };
    const cancelEdit = function () { setForm(blank); setEditingId(null); setErrors({}); };

    const remove = async function (id) {
        if (!window.confirm('Eliminar esta publicacion?')) return;
        const res = await deletePost(id);
        if (res.success) { push('Publicacion eliminada.', 'ok'); load(); }
        else push(res.error, 'error');
    };

    const sidebar = [
        { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { id: 'crear', label: editingId ? 'Editando...' : 'Crear publicacion', icon: <PenLine className="w-5 h-5" /> },
        { id: 'publicaciones', label: 'Mis publicaciones', icon: <FileText className="w-5 h-5" /> },
        { id: 'pacientes', label: 'Pacientes', icon: <Users className="w-5 h-5" /> },
        { id: 'comentarios', label: 'Comentarios', icon: <MessageSquare className="w-5 h-5" /> },
        { id: 'sede', label: 'Mi ubicacion', icon: <MapPin className="w-5 h-5" /> },
        { id: 'testimonios', label: 'Testimonios', icon: <Star className="w-5 h-5" /> },
        { id: 'mensajes', label: 'Mensajes', icon: <Mail className="w-5 h-5" /> },
        { id: 'configuracion', label: 'Configuracion', icon: <Settings className="w-5 h-5" /> },
        ];

    const field = 'w-full px-4 py-3 bg-cream border-2 rounded-2xl font-body text-ink focus:outline-none focus:ring-2 focus:ring-sky-400 transition-all';
    const borderFor = function (k) { return errors[k] ? 'border-coral-300' : 'border-sky-100'; };

    return (
        <div className="min-h-screen bg-cream flex">
            <aside className="hidden lg:flex w-64 bg-ink flex-col p-6 sticky top-0 h-screen">
                <div className="flex items-center gap-3 mb-8">
                    <span className="grid place-items-center w-10 h-10 rounded-xl bg-sky-500 text-white"><FileText className="w-5 h-5" /></span>
                    <div className="leading-none">
                        <p className="font-display font-bold text-white text-sm">Dr. Martinez</p>
                        <p className="text-sky-300 text-xs font-body">Panel CMS</p>
                    </div>
                </div>
                <nav className="space-y-2 flex-1">
                    {sidebar.map(function (s) {
                        return (
                            <button key={s.id} onClick={function () { setTab(s.id); if (s.id !== 'crear') cancelEdit(); }}
                                className={cn('w-full flex items-center gap-3 px-4 py-3 rounded-xl font-heading font-semibold text-sm transition-all',
                                    tab === s.id ? 'bg-sky-500 text-white shadow-lg' : 'text-white/70 hover:bg-white/10')}>
                                {s.icon}{s.label}
                            </button>
                        );
                    })}
                </nav>
                <div className="space-y-2 pt-6 border-t border-white/10">
                    <Link to="/" className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-heading font-semibold text-sm text-white/70 hover:bg-white/10"><Home className="w-5 h-5" /> Ver sitio</Link>
                    <button onClick={function () { logout(); navigate('/'); }} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-heading font-semibold text-sm text-coral-300 hover:bg-white/10"><LogOut className="w-5 h-5" /> Cerrar sesion</button>
                </div>
            </aside>

            <main className="flex-1 p-5 lg:p-10 min-w-0">
                <div className="lg:hidden mb-6 flex items-center justify-between">
                    <p className="font-display font-bold text-ink">Panel CMS</p>
                    <button onClick={function () { logout(); navigate('/'); }} className="text-coral-500"><LogOut className="w-5 h-5" /></button>
                </div>
                <div className="lg:hidden flex gap-2 overflow-x-auto no-scrollbar mb-6">
                    {sidebar.map(function (s) {
                        return (
                            <button key={s.id} onClick={function () { setTab(s.id); if (s.id !== 'crear') cancelEdit(); }}
                                className={cn('flex-shrink-0 px-4 py-2 rounded-xl font-heading font-bold text-sm', tab === s.id ? 'bg-sky-500 text-white' : 'bg-white text-ink-soft border border-sky-100')}>
                                {s.label}
                            </button>
                        );
                    })}
                </div>

                {tab === 'dashboard' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <h1 className="font-display text-3xl font-bold text-ink mb-1">Hola, {(user && user.name ? user.name.split(' ').slice(0, 2).join(' ') : 'Doctor')}</h1>
                        <p className="text-ink-mute font-body mb-8">Gestiona articulos, videos, galerias, pacientes y tu ubicacion.</p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                            {[
                                { n: stats.total, l: 'Publicaciones', i: <FileText className="w-5 h-5" />, t: 'sky' },
                                { n: stats.videos, l: 'Videos', i: <Video className="w-5 h-5" />, t: 'coral' },
                                { n: stats.gal, l: 'Galerias', i: <GalleryVerticalEnd className="w-5 h-5" />, t: 'grape' },
                                { n: stats.dest, l: 'Destacadas', i: <Sparkles className="w-5 h-5" />, t: 'sun' },
                            ].map(function (c) {
                                return (
                                    <div key={c.l} className="clay rounded-3xl p-5 border-2 border-white">
                                        <span className={cn('grid place-items-center w-10 h-10 rounded-xl mb-3',
                                            { sky: 'bg-sky-100 text-sky-600', coral: 'bg-coral-100 text-coral-500', grape: 'bg-grape-100 text-grape-500', sun: 'bg-sun-100 text-sun-600' }[c.t])}>{c.i}</span>
                                        <p className="font-display text-3xl font-bold text-ink leading-none">{c.n}</p>
                                        <p className="font-body text-xs text-ink-mute mt-1">{c.l}</p>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="clay rounded-3xl p-6 border-2 border-white">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="font-display font-bold text-ink text-lg">Recientes</h2>
                                <button onClick={function () { setTab('crear'); }} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500 text-white font-heading font-bold text-sm shadow-clay-sm hover:shadow-clay"><Plus className="w-4 h-4" /> Nueva</button>
                            </div>
                            {loading ? <Loader2 className="w-7 h-7 animate-spin text-sky-500 mx-auto my-6" /> :
                                posts.slice(0, 4).map(function (p) {
                                    return (
                                        <div key={p.id} className="flex items-center gap-3 py-3 border-b border-sand last:border-0">
                                            <img src={p.imagen} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0 bg-paper" />
                                            <div className="min-w-0 flex-1">
                                                <p className="font-heading font-bold text-ink text-sm truncate">{p.titulo}</p>
                                                <p className="text-xs text-ink-mute font-body">{p.tipo} - {formatDate(p.publicadoEn)}</p>
                                            </div>
                                            <span className="inline-flex items-center gap-1 text-xs font-heading font-bold text-coral-500"><Heart className="w-3.5 h-3.5 fill-current" /> {p.likes || 0}</span>
                                            <button onClick={function () { startEdit(p); }} className="p-2 text-ink-mute hover:text-sky-500 hover:bg-sky-50 rounded-xl"><Edit3 className="w-4 h-4" /></button>
                                        </div>
                                    );
                                })}
                        </div>
                    </motion.div>
                )}

                {tab === 'crear' && (
                    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="flex items-center justify-between mb-6">
                            <h1 className="font-display text-2xl md:text-3xl font-bold text-ink">{editingId ? 'Editar publicacion' : 'Nueva publicacion'}</h1>
                            {editingId && <button onClick={cancelEdit} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-sky-100 font-heading font-bold text-sm text-ink-soft"><X className="w-4 h-4" /> Cancelar</button>}
                        </div>
                        <form onSubmit={submit} className="clay rounded-3xl p-6 md:p-8 border-2 border-white space-y-5 max-w-3xl">
                            <div>
                                <label className="block text-sm font-bold text-ink mb-2 font-heading">Tipo de contenido</label>
                                <div className="flex flex-wrap gap-2">
                                    {TIPOS.map(function (t) {
                                        return (
                                            <button type="button" key={t.id} onClick={function () { set('tipo')(t.id); }}
                                                className={cn('inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl font-heading font-bold text-sm transition-all shadow-clay-sm',
                                                    form.tipo === t.id ? 'bg-sky-500 text-white shadow-clay' : 'bg-white text-ink-soft border border-sky-100 hover:bg-sky-50')}>
                                                {t.icon}{t.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-ink mb-2 font-heading">Titulo *</label>
                                <input value={form.titulo} onChange={set('titulo')} className={cn(field, borderFor('titulo'))} placeholder="Ej: Como cuidar el yeso Ponseti en casa" />
                                {errors.titulo && <p className="text-xs text-coral-500 font-body mt-1">{errors.titulo}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-ink mb-2 font-heading">Resumen *</label>
                                <textarea rows={2} value={form.resumen} onChange={set('resumen')} className={cn(field, borderFor('resumen'), 'resize-none')} placeholder="Una frase que invite a leer o ver." />
                                {errors.resumen && <p className="text-xs text-coral-500 font-body mt-1">{errors.resumen}</p>}
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-ink mb-2 font-heading">Categoria</label>
                                    <select value={form.categoria} onChange={set('categoria')} className={cn(field, 'border-sky-100')}>
                                        {catOptions.map(function (c) { return <option key={c}>{c}</option>; })}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-ink mb-2 font-heading">Rango de edad</label>
                                    <select value={form.edadRango} onChange={set('edadRango')} className={cn(field, 'border-sky-100')}>
                                        {AGE_RANGES.map(function (a) { return <option key={a}>{a}</option>; })}
                                    </select>
                                </div>
                            </div>

                            <FileUploader
                                value={form.imagen}
                                onChange={set('imagen')}
                                accept="image/*"
                                label="Imagen de portada *"
                                hint="Sube la imagen principal desde tu dispositivo. Se guardara en el servidor."
                                error={errors.imagen}
                            />

                            {form.tipo === 'articulo' && (
                                <div>
                                    <label className="block text-sm font-bold text-ink mb-2 font-heading">Contenido *</label>
                                    <textarea rows={10} value={form.contenido} onChange={set('contenido')} className={cn(field, borderFor('contenido'))} placeholder="Escribe el articulo. Separa parrafos con una linea en blanco." />
                                    {errors.contenido && <p className="text-xs text-coral-500 font-body mt-1">{errors.contenido}</p>}
                                </div>
                            )}

                            {form.tipo === 'video' && (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-bold text-ink mb-2 font-heading">Proveedor del video</label>
                                        <div className="flex flex-wrap gap-2">
                                            {[{ id: 'mp4', l: 'MP4 (subir archivo)' }, { id: 'youtube', l: 'YouTube (URL)' }, { id: 'vimeo', l: 'Vimeo (URL)' }].map(function (t) {
                                                return (
                                                    <button type="button" key={t.id} onClick={function () { set('videoProveedor')(t.id); }}
                                                        className={cn('px-4 py-2.5 rounded-2xl font-heading font-bold text-sm transition-all shadow-clay-sm',
                                                            form.videoProveedor === t.id ? 'bg-sky-500 text-white shadow-clay' : 'bg-white text-ink-soft border border-sky-100 hover:bg-sky-50')}>
                                                        {t.l}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {form.videoProveedor === 'mp4' ? (
                                        <>
                                            <FileUploader
                                                value={form.videoUrl}
                                                onChange={set('videoUrl')}
                                                accept="video/*"
                                                label="Archivo de video *"
                                                hint="Sube el video desde tu dispositivo (MP4, WEBM, MOV). Max 2GB. Videos grandes pueden tardar varios minutos."
                                                error={errors.videoUrl}
                                            />
                                            {form.videoUrl && (
                                                <VideoTrimmer
                                                    src={form.videoUrl}
                                                    inicio={form.videoInicio}
                                                    fin={form.videoFin}
                                                    onChange={function (i, f) { setForm(function (f2) { return Object.assign({}, f2, { videoInicio: i, videoFin: f }); }); }}
                                                />
                                            )}
                                        </>
                                    ) : (
                                        <>
                                            <div>
                                                <label className="block text-sm font-bold text-ink mb-2 font-heading">URL del video ({form.videoProveedor}) *</label>
                                                <input value={form.videoUrl} onChange={set('videoUrl')} className={cn(field, borderFor('videoUrl'))}
                                                    placeholder={form.videoProveedor === 'youtube' ? 'https://www.youtube.com/watch?v=...' : 'https://vimeo.com/123456789'} />
                                                {errors.videoUrl && <p className="text-xs text-coral-500 font-body mt-1">{errors.videoUrl}</p>}
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-sm font-bold text-ink mb-2 font-heading">Inicio del recorte (mm:ss)</label>
                                                    <input value={fmtMMSS(form.videoInicio)} onChange={function (e) { set('videoInicio')(parseMMSS(e.target.value)); }} className={cn(field, 'border-sky-100')} placeholder="00:00" />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-ink mb-2 font-heading">Fin del recorte (mm:ss)</label>
                                                    <input value={form.videoFin > 0 ? fmtMMSS(form.videoFin) : ''} onChange={function (e) { set('videoFin')(parseMMSS(e.target.value)); }} className={cn(field, 'border-sky-100')} placeholder="final del video" />
                                                </div>
                                            </div>
                                        </>
                                    )}

                                    <div>
                                        <label className="block text-sm font-bold text-ink mb-2 font-heading">Descripcion de apoyo (opcional)</label>
                                        <textarea rows={3} value={form.contenido} onChange={set('contenido')} className={cn(field, 'border-sky-100')} placeholder="Contexto para los padres..." />
                                    </div>
                                </div>
                            )}

                            {form.tipo === 'galeria' && (
                                <div className="space-y-4">
                                    <GalleryUploader
                                        value={form.galeria}
                                        onChange={set('galeria')}
                                    />
                                    {errors.galeria && <p className="text-xs text-coral-500 font-body mt-1">{errors.galeria}</p>}
                                    <div>
                                        <label className="block text-sm font-bold text-ink mb-2 font-heading">Pie / descripcion (opcional)</label>
                                        <textarea rows={2} value={form.contenido} onChange={set('contenido')} className={cn(field, 'border-sky-100')} />
                                    </div>
                                </div>
                            )}

                            <label className="flex items-center gap-3 cursor-pointer">
                                <input type="checkbox" checked={form.destacado} onChange={set('destacado')} className="w-5 h-5 rounded border-sky-200 text-sky-500 focus:ring-sky-400" />
                                <span className="font-heading font-bold text-ink text-sm inline-flex items-center gap-1"><Sparkles className="w-4 h-4 text-sun-500" /> Marcar como destacada</span>
                            </label>

                            <div className="grid sm:grid-cols-2 gap-3">
                                <label className="flex items-start gap-3 cursor-pointer rounded-2xl bg-sand/50 p-4 border border-white/70 shadow-clay-inset">
                                    <input type="checkbox" checked={form.contenidoSensible} onChange={set('contenidoSensible')} className="mt-1 w-5 h-5 rounded border-coral-200 text-coral-500 focus:ring-coral-400" />
                                    <span>
                                        <span className="font-heading font-bold text-ink text-sm inline-flex items-center gap-1"><EyeOff className="w-4 h-4 text-coral-500" /> Contenido sensible</span>
                                        <span className="block font-body text-xs text-ink-mute mt-0.5">La portada se vera borrosa con aviso de "toca para mostrar" en el sitio.</span>
                                    </span>
                                </label>
                                <label className="flex items-start gap-3 cursor-pointer rounded-2xl bg-sand/50 p-4 border border-white/70 shadow-clay-inset">
                                    <input type="checkbox" checked={form.generadoIA} onChange={set('generadoIA')} className="mt-1 w-5 h-5 rounded border-grape-200 text-grape-500 focus:ring-grape-400" />
                                    <span>
                                        <span className="font-heading font-bold text-ink text-sm inline-flex items-center gap-1"><Sparkles className="w-4 h-4 text-grape-500" /> Generado con IA</span>
                                        <span className="block font-body text-xs text-ink-mute mt-0.5">Mostrara un badge morado de transparencia en todas las vistas.</span>
                                    </span>
                                </label>
                            </div>

                            <div className="flex flex-wrap gap-3 pt-2">
                                <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled={busy}
                                    className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-sky-500 text-white font-heading font-bold shadow-clay hover:shadow-glow-sky disabled:opacity-70">
                                    {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5" /> {editingId ? 'Guardar cambios' : 'Publicar'}</>}
                                </motion.button>
                                <button type="button" onClick={function () { setPreview(true); }}
                                    className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-ink border-2 border-sky-100 font-heading font-bold shadow-clay-sm hover:shadow-clay">
                                    <Eye className="w-5 h-5" /> Vista previa
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}

                {tab === 'publicaciones' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <h1 className="font-display text-2xl md:text-3xl font-bold text-ink mb-6">Mis publicaciones</h1>
                        <div className="clay rounded-3xl border-2 border-white overflow-hidden">
                            {loading ? <div className="p-12 grid place-items-center"><Loader2 className="w-9 h-9 animate-spin text-sky-500" /></div> :
                                posts.length === 0 ? <p className="p-12 text-center text-ink-mute font-body">Aun no hay publicaciones.</p> :
                                <div className="divide-y divide-sand">
                                    {posts.map(function (p) {
                                        return (
                                            <div key={p.id} className="p-5 flex flex-col md:flex-row gap-4 hover:bg-cream/60 transition-colors">
                                                <div className="relative w-full md:w-32 h-24 shrink-0">
                                                    <img src={p.imagen} alt="" className="w-full h-full object-cover rounded-2xl bg-paper" />
                                                    <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-ink/80 text-white text-[10px] font-heading font-bold">
                                                        {p.tipo === 'video' ? <Video className="w-3 h-3" /> : p.tipo === 'galeria' ? <GalleryVerticalEnd className="w-3 h-3" /> : <FileIcon className="w-3 h-3" />}
                                                        {p.tipo}
                                                    </span>
                                                    {p.generadoIA && <span className="absolute top-2 right-2 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-grape-500 text-white text-[9px] font-heading font-bold"><Sparkles className="w-2.5 h-2.5" />IA</span>}
                                                    {p.contenidoSensible && <span className="absolute bottom-2 right-2 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-coral-500 text-white text-[9px] font-heading font-bold"><EyeOff className="w-2.5 h-2.5" />SENS</span>}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2 mb-1">
                                                        <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-600 text-xs font-heading font-bold inline-flex items-center gap-1"><Tag className="w-3 h-3" />{p.categoria}</span>
                                                        <span className="px-2.5 py-0.5 rounded-full bg-coral-50 text-coral-500 text-xs font-heading font-bold inline-flex items-center gap-1"><Heart className="w-3 h-3 fill-current" />{p.likes || 0}</span>
                                                        {p.destacado && <span className="px-2.5 py-0.5 rounded-full bg-sun-400 text-ink text-xs font-heading font-bold inline-flex items-center gap-1"><Sparkles className="w-3 h-3" />Destacada</span>}
                                                        <span className="text-xs text-ink-mute font-body">{formatDate(p.publicadoEn)}</span>
                                                    </div>
                                                    <h3 className="font-heading font-bold text-ink truncate">{p.titulo}</h3>
                                                    <p className="text-sm text-ink-mute font-body line-clamp-2">{p.resumen}</p>
                                                </div>
                                                <div className="flex md:flex-col gap-2 justify-end">
                                                    <Link to={'/blog/' + p.slug} className="p-2 text-ink-mute hover:text-sky-500 hover:bg-sky-50 rounded-xl" title="Ver"><Eye className="w-5 h-5" /></Link>
                                                    <button onClick={function () { startEdit(p); }} className="p-2 text-ink-mute hover:text-sky-500 hover:bg-sky-50 rounded-xl" title="Editar"><Edit3 className="w-5 h-5" /></button>
                                                    <button onClick={function () { remove(p.id); }} className="p-2 text-ink-mute hover:text-coral-500 hover:bg-coral-50 rounded-xl" title="Eliminar"><Trash2 className="w-5 h-5" /></button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>}
                        </div>
                    </motion.div>
                )}

                {tab === 'pacientes' && <AdminPacientesTab />}
                {tab === 'comentarios' && <AdminComentariosTab />}
                {tab === 'sede' && <AdminSedeTab />}
                {tab === 'testimonios' && <AdminTestimoniosTab />}
                {tab === 'mensajes' && <AdminMensajesTab />}
                {tab === 'configuracion' && <AdminConfiguracionTab />}
                </main>

            <AnimatePresence>
                {preview && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={function () { setPreview(false); }}>
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                            onClick={function (e) { e.stopPropagation(); }}
                            className="w-full max-w-md clay rounded-3xl overflow-hidden border-4 border-white shadow-clay-lg">
                            <div className="flex items-center justify-between px-4 py-3 bg-cream border-b border-sand">
                                <p className="font-heading font-bold text-ink text-sm inline-flex items-center gap-2"><Eye className="w-4 h-4 text-sky-500" /> Vista previa</p>
                                <button onClick={function () { setPreview(false); }} className="p-1.5 rounded-lg hover:bg-sand text-ink-mute"><X className="w-4 h-4" /></button>
                            </div>
                            <div className="h-44 relative overflow-hidden bg-paper">
                                {form.imagen ? <img src={form.imagen} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full shimmer" />}
                            </div>
                            <div className="p-5">
                                <div className="flex flex-wrap gap-2 mb-2">
                                    <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-600 text-xs font-heading font-bold">{form.categoria}</span>
                                    <span className="px-2.5 py-0.5 rounded-full bg-sun-50 text-sun-600 text-xs font-heading font-bold">{form.edadRango}</span>
                                    {form.generadoIA && <span className="px-2.5 py-0.5 rounded-full bg-grape-500 text-white text-xs font-heading font-bold inline-flex items-center gap-1"><Sparkles className="w-3 h-3" />IA</span>}
                                    {form.contenidoSensible && <span className="px-2.5 py-0.5 rounded-full bg-coral-500 text-white text-xs font-heading font-bold inline-flex items-center gap-1"><EyeOff className="w-3 h-3" />Sensible</span>}
                                </div>
                                <h3 className="font-display font-bold text-ink text-lg leading-snug">{form.titulo || 'Titulo de tu publicacion'}</h3>
                                <p className="text-sm text-ink-soft font-body mt-1 line-clamp-3">{form.resumen || 'El resumen aparecera aqui.'}</p>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
export default AdminDashboard;