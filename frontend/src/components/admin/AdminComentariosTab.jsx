import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, Trash2, Send, Loader2, ShieldCheck, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar } from '../ui/Avatar';
import { getComentariosAdmin, responderComentario, deleteComentario } from '../../services/adminService';
import { useToast } from '../ui/Toast';
import { formatDate } from '../../utils/format';

export const AdminComentariosTab = () => {
  const [comentarios, setComentarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyFor, setReplyFor] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [busyId, setBusyId] = useState(null);
  const { push } = useToast();

  const load = useCallback(async function () {
    setLoading(true);
    const r = await getComentariosAdmin();
    if (r.success) setComentarios(r.data);
    setLoading(false);
  }, []);
  useEffect(function () { load(); }, [load]);

  const totalLikes = comentarios.reduce(function (a, c) { return a + ((c.likes || []).length); }, 0);

  const onReply = async function (c) {
    if (!replyText.trim()) { push('Escribe tu respuesta.', 'error'); return; }
    setBusyId(c._id);
    const r = await responderComentario(c._id, replyText.trim());
    setBusyId(null);
    if (r.success) { push('Respuesta publicada. El usuario la vera en el hilo.', 'ok'); setReplyText(''); setReplyFor(null); load(); }
    else push(r.error, 'error');
  };

  const onDelete = async function (c) {
    if (!window.confirm('Eliminar este comentario?')) return;
    setBusyId(c._id);
    const r = await deleteComentario(c._id);
    setBusyId(null);
    if (r.success) { push('Comentario eliminado.', 'ok'); load(); }
    else push(r.error, 'error');
  };

  if (loading) return <div className="grid place-items-center py-16"><Loader2 className="w-9 h-9 animate-spin text-sky-500" /></div>;

  return (
    <div>
      <div className="flex items-end justify-between flex-wrap gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-ink mb-1">Comentarios de la comunidad</h1>
          <p className="font-body text-sm text-ink-mute">Revisa, responde y modera lo que escriben los usuarios.</p>
        </div>
        <div className="flex gap-3">
          <div className="clay rounded-2xl px-4 py-3 border-2 border-white flex items-center gap-3">
            <span className="grid place-items-center w-9 h-9 rounded-xl bg-coral-100 text-coral-500"><Heart className="w-4 h-4" /></span>
            <div><p className="font-display text-xl font-bold text-ink leading-none">{totalLikes}</p><p className="font-body text-[10px] text-ink-mute">likes recibidos</p></div>
          </div>
          <div className="clay rounded-2xl px-4 py-3 border-2 border-white flex items-center gap-3">
            <span className="grid place-items-center w-9 h-9 rounded-xl bg-sky-100 text-sky-600"><MessageCircle className="w-4 h-4" /></span>
            <div><p className="font-display text-xl font-bold text-ink leading-none">{comentarios.length}</p><p className="font-body text-[10px] text-ink-mute">comentarios</p></div>
          </div>
        </div>
      </div>

      {comentarios.length === 0 ? (
        <div className="clay rounded-3xl p-12 text-center border-2 border-white">
          <MessageCircle className="w-9 h-9 text-ink-mute mx-auto mb-3" />
          <p className="font-heading font-bold text-ink">Aun no hay comentarios</p>
          <p className="font-body text-sm text-ink-mute mt-1">Cuando los usuarios comenten, apareceran aqui para responderles.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence initial={false}>
            {comentarios.map(function (c) {
              const autor = c.usuario || {};
              const pub = c.publicacion || {};
              return (
                <motion.div key={c._id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }}
                  className="clay rounded-3xl p-5 border-2 border-white">
                  <div className="flex gap-3">
                    <Avatar name={(autor.nombre || 'Usuario') + ' ' + (autor.apellido || '')} role={autor.rol === 'admin' ? 'admin' : 'parent'} size="sm" image={autor.avatar} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-heading font-bold text-ink text-sm">{autor.nombre} {autor.apellido}</p>
                        {autor.rol === 'admin' && <span className="px-2 py-0.5 rounded-full bg-ink text-white text-[10px] font-heading font-bold inline-flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> Doctor</span>}
                        <span className="text-[11px] font-body text-ink-mute">{formatDate(c.createdAt)}</span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-heading font-bold text-coral-500"><Heart className="w-3 h-3 fill-current" /> {(c.likes || []).length}</span>
                      </div>
                      {pub.titulo && (
                        <Link to={'/blog/' + pub.slug} className="inline-flex items-center gap-1 text-[11px] font-heading font-bold text-sky-600 hover:underline mt-0.5">
                          <ExternalLink className="w-3 h-3" /> en: {pub.titulo}
                        </Link>
                      )}
                      <p className="mt-2 font-body text-sm text-ink-soft bg-paper border border-sand rounded-2xl px-4 py-3">{c.contenido}</p>

                      {c.respuesta && (
                        <div className="mt-3 ml-4 pl-4 border-l-2 border-sky-200">
                          <p className="text-[11px] font-heading font-bold text-sky-600 mb-1">Tu respuesta ({formatDate(c.fechaRespuesta)})</p>
                          <p className="font-body text-sm text-ink bg-sky-50 border border-sky-100 rounded-2xl px-4 py-3">{c.respuesta}</p>
                        </div>
                      )}

                      <div className="mt-3 flex gap-2">
                        {!c.respuesta && (
                          <button onClick={function () { setReplyFor(replyFor === c._id ? null : c._id); setReplyText(''); }}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-50 text-sky-600 font-heading font-bold text-xs hover:bg-sky-100 transition-all">
                            <MessageCircle className="w-4 h-4" /> Responder
                          </button>
                        )}
                        <button onClick={function () { onDelete(c); }} disabled={busyId === c._id}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-coral-50 text-coral-500 font-heading font-bold text-xs hover:bg-coral-100 transition-all">
                          <Trash2 className="w-4 h-4" /> Eliminar
                        </button>
                      </div>

                      <AnimatePresence>
                        {replyFor === c._id && (
                          <motion.form layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                            onSubmit={function (e) { e.preventDefault(); onReply(c); }} className="mt-3 flex gap-2">
                            <textarea rows={2} value={replyText} onChange={function (e) { setReplyText(e.target.value); }} placeholder="Escribe tu respuesta como doctor..."
                              className="flex-1 px-4 py-2.5 bg-cream border-2 border-sky-100 rounded-xl font-body text-sm resize-none focus:outline-none focus:ring-2 focus:ring-sky-400" />
                            <button type="submit" disabled={busyId === c._id} className="grid place-items-center w-11 h-11 rounded-xl bg-sky-500 text-white shadow-clay-sm hover:shadow-clay disabled:opacity-60">
                              {busyId === c._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                            </button>
                          </motion.form>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
export default AdminComentariosTab;