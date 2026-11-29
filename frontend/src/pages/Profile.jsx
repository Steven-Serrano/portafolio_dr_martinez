import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, MessageCircle, ArrowLeft, Loader2, BookOpen, Sparkles, LogIn, ShieldCheck, Pencil, X, Check, Camera } from 'lucide-react';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { getMyLikedIds, getMyComments } from '../services/communityService';
import { getPosts } from '../services/postService';
import { actualizarPerfil } from '../services/perfilService';
import { useAuth } from '../context/AuthContext';
import { updateAvatar, actualizarAvataresComentarios } from '../services/authService';
import { getCurrentUser } from '../services/authService';
import { formatDate } from '../utils/format';
import { cn } from '../utils/cn';
import { SensitiveCover } from '../components/ui/SensitiveCover';

export const Profile = () => {
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState('');
  const { user: ctxUser, logout } = useAuth();
  const [user, setUser] = useState(ctxUser);
  // Refrescar user al montar para asegurar esGoogle
  useEffect(() => {
    (async () => {
      const fresh = await getCurrentUser();
      if (fresh) setUser(fresh);
    })();
  }, []);
  const [likedIds, setLikedIds] = useState([]);
  const [myPosts, setMyPosts] = useState([]);
  const [myComments, setMyComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('likes');
  const [editOpen, setEditOpen] = useState(false);

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setAvatarError('Solo se permiten imágenes.'); return; }
    if (file.size > 5 * 1024 * 1024) { setAvatarError('La imagen no puede pesar más de 5MB.'); return; }
    setAvatarError('');
    setAvatarUploading(true);
    const res = await updateAvatar(file);
    setAvatarUploading(false);
    if (res.success) {
      setAvatarError('');
      // Actualizar avatares en comentarios viejos
      await actualizarAvataresComentarios();
      // Recargar para actualizar el avatar en el navbar
      setTimeout(() => window.location.reload(), 500);
    } else {
      setAvatarError(res.error || 'Error al subir la imagen.');
    }
  };

  const load = useCallback(async () => {
    setLoading(true);
    const [idsRes, postsRes, comRes] = await Promise.all([getMyLikedIds(), getPosts({}), getMyComments()]);
    if (idsRes.success && postsRes.success) {
      const set = new Set(idsRes.data);
      setLikedIds(idsRes.data);
      setMyPosts(postsRes.data.filter((p) => set.has(p.id)));
    }
    if (comRes.success) setMyComments(comRes.data);
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const isAdmin = user?.role === 'admin';

  return (
    <div className="min-h-screen bg-cream pt-24 pb-20 relative overflow-hidden grain">
      <div className="absolute top-10 right-10 w-40 h-40 bg-sky-200 rounded-full opacity-30 blur-3xl animate-drift" aria-hidden="true" />
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-2xl bg-white/70 backdrop-blur border border-white/60 font-heading font-bold text-sm text-ink-soft hover:text-sky-600 shadow-clay-sm">
          <ArrowLeft className="w-4 h-4" /> Volver al inicio
        </Link>

        <motion.header initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 16 }}
          className="clay rounded-[2rem] p-6 md:p-8 border-4 border-white shadow-clay flex flex-col md:flex-row items-center md:items-start gap-5">
          <div className="flex flex-col items-center gap-3">
            <div className="relative group">
              <Avatar name={user?.name} role={user?.role} size="lg" image={user?.avatar} />
              <label className="absolute inset-0 grid place-items-center rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                {avatarUploading ? <Loader2 className="w-5 h-5 text-white animate-spin" /> : <Camera className="w-5 h-5 text-white" />}
                <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
              </label>
            </div>
            {avatarError && <p className="text-xs text-coral-500 font-body">{avatarError}</p>}
            <p className="text-[11px] text-ink-mute font-body">Pasa el mouse para cambiar la foto</p>
          </div>
          <div className="flex-1 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 flex-wrap">
              <h1 className="font-display text-2xl md:text-3xl font-bold text-ink">{user?.name || 'Usuario'}</h1>
              {isAdmin && <Badge tone="ink" className="bg-ink text-white"><ShieldCheck className="w-3 h-3" /> Doctor</Badge>}
            </div>
            <p className="font-body text-sm text-ink-mute mt-1 break-all">{user?.email}</p>
            <p className="font-body text-sm text-ink-soft mt-3 max-w-xl">
              {isAdmin
                ? 'Estas viendo tu perfil como medico. Gestiona tus publicaciones desde el panel CMS.'
                : 'Gracias por ser parte de la comunidad del Dr. Martinez. Aqui ves lo que te gusto y lo que compartiste.'}
            </p>
          </div>
          <div className="flex flex-col gap-2 w-full md:w-auto">
            <button onClick={() => setEditOpen((v) => !v)} className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-white text-sky-600 border-2 border-sky-200 font-heading font-bold text-sm shadow-clay-sm hover:shadow-clay">
              {editOpen ? <><X className="w-4 h-4" /> Cerrar</> : <><Pencil className="w-4 h-4" /> Editar perfil</>}
            </button>
            {isAdmin && (
              <Link to="/admin" className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-sky-500 text-white font-heading font-bold text-sm shadow-clay-sm hover:shadow-clay">
                <BookOpen className="w-4 h-4" /> Ir al CMS
              </Link>
            )}
            <button onClick={logout} className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-white text-coral-500 border-2 border-coral-200 font-heading font-bold text-sm shadow-clay-sm hover:shadow-clay">
              <LogIn className="w-4 h-4 rotate-180" /> Cerrar sesion
            </button>
          </div>
        </motion.header>

        {editOpen && <EditProfileForm user={user} onDone={() => setEditOpen(false)} />}

        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="clay rounded-3xl p-5 border-2 border-white flex items-center gap-4">
            <span className="grid place-items-center w-12 h-12 rounded-2xl bg-coral-100 text-coral-500 shadow-clay-inset"><Heart className="w-6 h-6" /></span>
            <div><p className="font-display text-3xl font-bold text-ink leading-none">{loading ? '...' : likedIds.length}</p><p className="font-body text-xs text-ink-mute mt-1">Likes dados</p></div>
          </div>
          <div className="clay rounded-3xl p-5 border-2 border-white flex items-center gap-4">
            <span className="grid place-items-center w-12 h-12 rounded-2xl bg-sky-100 text-sky-600 shadow-clay-inset"><MessageCircle className="w-6 h-6" /></span>
            <div><p className="font-display text-3xl font-bold text-ink leading-none">{loading ? '...' : myComments.length}</p><p className="font-body text-xs text-ink-mute mt-1">Comentarios</p></div>
          </div>
        </div>

        <div className="flex gap-2 mt-8 mb-6">
          {[{ id: 'likes', label: 'Mis likes', icon: <Heart className="w-4 h-4" /> },
            { id: 'comentarios', label: 'Mis comentarios', icon: <MessageCircle className="w-4 h-4" /> }].map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={cn('inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl font-heading font-bold text-sm transition-all shadow-clay-sm',
                tab === t.id ? 'bg-sky-500 text-white shadow-clay' : 'bg-white text-ink-soft border border-sky-100 hover:bg-sky-50')}>
              {t.icon}{t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid place-items-center py-16"><Loader2 className="w-9 h-9 animate-spin text-sky-500" /></div>
        ) : tab === 'likes' ? (
          myPosts.length === 0 ? (
            <EmptyState icon={<Heart className="w-9 h-9" />} title="Aun no das like a nada" sub="Explora el blog y toca el corazon en los consejos que te sirvan." />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {myPosts.map((p, i) => (
                <motion.article key={p.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className="group clay rounded-3xl overflow-hidden border-2 border-white shadow-clay-sm hover:shadow-clay flex flex-col">
                  <Link to={'/blog/' + p.slug} className="relative block h-40 overflow-hidden">
                    <SensitiveCover src={p.imagen} alt={p.titulo} sensible={p.contenidoSensible} generadoIA={p.generadoIA} locked className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-coral-400 text-white text-[11px] font-heading font-bold"><Heart className="w-3 h-3 fill-current" /> Te gusta</span>
                  </Link>
                  <div className="p-5 flex flex-col flex-grow">
                    <h3 className="font-display font-bold text-ink leading-snug line-clamp-2 group-hover:text-sky-600 transition-colors">{p.titulo}</h3>
                    <p className="mt-2 font-body text-sm text-ink-soft line-clamp-2 flex-grow">{p.resumen}</p>
                    <Link to={'/blog/' + p.slug} className="mt-3 inline-flex items-center gap-1.5 text-sm font-heading font-bold text-sky-600">Ver {p.tipo === 'video' ? 'video' : p.tipo === 'galeria' ? 'galeria' : 'articulo'}</Link>
                  </div>
                </motion.article>
              ))}
            </div>
          )
        ) : (
          myComments.length === 0 ? (
            <EmptyState icon={<MessageCircle className="w-9 h-9" />} title="Aun no comentas" sub="Únete a la conversación en cualquier articulo del blog." />
          ) : (
            <div className="space-y-4">
              {myComments.map((c, i) => (
                <motion.div key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                  className="clay rounded-3xl p-5 border-2 border-white">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="text-[11px] font-heading font-bold text-ink-mute">{formatDate(c.createdAt)}</span>
                    {c.postTitulo && (
                      <Link to={'/blog/' + c.postSlug} className="inline-flex items-center gap-1 text-[11px] font-heading font-bold text-sky-600 hover:underline">
                        <Sparkles className="w-3 h-3" /> en: {c.postTitulo}
                      </Link>
                    )}
                  </div>
                  <p className="font-body text-sm text-ink-soft leading-relaxed">{c.body}</p>
                  {(c.likes || 0) > 0 && (
                    <p className="mt-2 inline-flex items-center gap-1 text-xs font-heading font-bold text-coral-500"><Heart className="w-3.5 h-3.5 fill-current" /> {c.likes} like(s)</p>
                  )}
                </motion.div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
};

function EditProfileForm({ user, onDone }) {
  const full = (user?.name || '').trim();
  const parts = full.split(' ');
  const [nombre, setNombre] = useState(parts[0] || '');
  const [apellido, setApellido] = useState(parts.slice(1).join(' ') || '');
  const [email, setEmail] = useState(user?.email || '');
  const [passActual, setPassActual] = useState('');
  const [passNueva, setPassNueva] = useState('');
  const [passConfirm, setPassConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setOk('');
    if (passNueva && passNueva !== passConfirm) { setErr('La confirmación de la nueva contraseña no coincide.'); return; }
    setSaving(true);
    const payload = { nombre, apellido, email };
    if (passNueva) { payload.passwordActual = passActual; payload.passwordNueva = passNueva; }
    const res = await actualizarPerfil(payload);
    setSaving(false);
    if (res.success) {
      setOk('Perfil guardado. Recargando...');
      setTimeout(() => window.location.reload(), 900);
    } else {
      setErr(res.error || 'No se pudo guardar.');
    }
  };

  const field = 'w-full px-4 py-3 bg-cream border-2 border-sky-100 rounded-2xl font-body text-ink focus:outline-none focus:ring-2 focus:ring-sky-400 transition-all';

  return (
    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="clay rounded-[2rem] p-6 md:p-8 border-2 border-white mt-6">
      <h2 className="font-display font-bold text-ink text-xl mb-1">Editar perfil</h2>
      <p className="font-body text-sm text-ink-mute mb-5">{user?.esGoogle ? "Cambia tus datos. Puedes establecer una contraseña para entrar tambien con correo." : "Cambia tus datos. Para cambiar la contraseña escribe primero la actual."}</p>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="block text-sm font-bold text-ink mb-1.5 font-heading">Nombre</label><input value={nombre} onChange={(e) => setNombre(e.target.value)} className={field} placeholder="Tu nombre" /></div>
          <div><label className="block text-sm font-bold text-ink mb-1.5 font-heading">Apellido</label><input value={apellido} onChange={(e) => setApellido(e.target.value)} className={field} placeholder="Tu apellido" /></div>
        </div>
        <div><label className="block text-sm font-bold text-ink mb-1.5 font-heading">Correo electronico</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} placeholder="tu@correo.com" /></div>

        <div className="rounded-2xl bg-sand/40 border border-white/70 p-4 space-y-3">
          <p className="font-heading font-bold text-ink text-sm">{user?.esGoogle ? "Establecer contraseña (opcional)" : "Cambiar contraseña (opcional)"}</p>
          {!user?.esGoogle && (<input type="password" value={passActual} onChange={(e) => setPassActual(e.target.value)} className={field} placeholder="Contraseña actual" />)}
          <div className="grid sm:grid-cols-2 gap-3">
            <input type="password" value={passNueva} onChange={(e) => setPassNueva(e.target.value)} className={field} placeholder="Nueva contraseña (min 6)" />
            <input type="password" value={passConfirm} onChange={(e) => setPassConfirm(e.target.value)} className={field} placeholder="Repite la nueva" />
          </div>
        </div>

        {err && <p className="text-sm font-body text-coral-500 inline-flex items-center gap-2"><X className="w-4 h-4" /> {err}</p>}
        {ok && <p className="text-sm font-body text-mint-600 inline-flex items-center gap-2"><Check className="w-4 h-4" /> {ok}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-sky-500 text-white font-heading font-bold shadow-clay hover:shadow-glow-sky disabled:opacity-70">
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Check className="w-5 h-5" /> Guardar cambios</>}
          </button>
          <button type="button" onClick={onDone} className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-ink border-2 border-sky-100 font-heading font-bold shadow-clay-sm">Cancelar</button>
        </div>
      </form>
    </motion.div>
  );
}

function EmptyState({ icon, title, sub }) {
  return (
    <div className="clay rounded-3xl p-12 text-center border-2 border-white max-w-md mx-auto">
      <span className="grid place-items-center w-14 h-14 mx-auto rounded-2xl bg-sun-100 text-sun-600 mb-4">{icon}</span>
      <p className="font-heading font-bold text-ink text-lg">{title}</p>
      <p className="font-body text-sm text-ink-mute mt-1">{sub}</p>
    </div>
  );
}
export default Profile;