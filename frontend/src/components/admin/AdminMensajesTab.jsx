import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, MailOpen, Trash2, Loader2, Calendar, User, MessageSquare, Eye, X, Inbox } from 'lucide-react';
import { getMensajes, marcarLeido, deleteMensaje } from '../../services/mensajesService';
import { useToast } from '../ui/Toast';
import { formatDate } from '../../utils/format';

export const AdminMensajesTab = () => {
  const { push } = useToast();
  const [mensajes, setMensajes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const load = async () => {
    setLoading(true);
    const res = await getMensajes();
    if (res.success) setMensajes(res.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const onMarcarLeido = async (id) => {
    const res = await marcarLeido(id);
    if (res.success) {
      setMensajes(ms => ms.map(m => m._id === id ? { ...m, leido: true } : m));
      push('Marcado como leido', 'ok');
    }
  };

  const onEliminar = async (id) => {
    if (!window.confirm('Eliminar este mensaje? Esta accion no se puede deshacer.')) return;
    const res = await deleteMensaje(id);
    if (res.success) {
      setMensajes(ms => ms.filter(m => m._id !== id));
      if (selected && selected._id === id) setSelected(null);
      push('Mensaje eliminado', 'ok');
    } else {
      push(res.error || 'Error al eliminar', 'error');
    }
  };

  const noLeidos = mensajes.filter(m => !m.leido).length;

  if (loading) return <div className="p-12 grid place-items-center"><Loader2 className="w-9 h-9 animate-spin text-sky-500" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-ink">Mensajes de contacto</h1>
          <p className="text-ink-mute font-body">
            {noLeidos > 0 ? <span className="font-bold text-coral-500">{noLeidos} sin leer</span> : 'Todos los mensajes estan leidos'}
          </p>
        </div>
        <button onClick={load} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border-2 border-sky-100 font-heading font-bold text-sm text-ink-soft hover:text-sky-600">
          <Loader2 className="w-4 h-4" /> Recargar
        </button>
      </div>

      {mensajes.length === 0 ? (
        <div className="clay rounded-3xl p-12 border-2 border-white text-center">
          <Mail className="w-12 h-12 text-ink-mute mx-auto mb-4" />
          <p className="font-display font-bold text-ink text-lg">Aun no hay mensajes</p>
          <p className="font-body text-sm text-ink-mute mt-1">Los mensajes que lleguen por el formulario apareceran aqui.</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Lista de mensajes */}
          <div className="lg:col-span-1 space-y-3 max-h-[70vh] overflow-y-auto pr-2">
            {mensajes.map(m => (
              <motion.button
                key={m._id}
                onClick={() => setSelected(m)}
                whileHover={{ scale: 1.01 }}
                className={`w-full text-left clay rounded-2xl p-4 border-2 border-white transition-all ${
                  selected?._id === m._id ? 'ring-2 ring-sky-400' : ''
                } ${!m.leido ? 'bg-sky-50' : 'bg-white'}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      {!m.leido && <span className="w-2 h-2 rounded-full bg-sky-500 shrink-0" />}
                      <p className="font-heading font-bold text-ink text-sm truncate">{m.nombre}</p>
                    </div>
                    <p className="font-body text-xs text-ink-mute truncate mt-0.5">{m.asunto || '(sin asunto)'}</p>
                    <p className="font-body text-[10px] text-ink-mute mt-1 inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {formatDate(m.createdAt)}
                    </p>
                  </div>
                  {m.leido ? <MailOpen className="w-4 h-4 text-ink-mute shrink-0" /> : <Mail className="w-4 h-4 text-sky-500 shrink-0" />}
                </div>
              </motion.button>
            ))}
          </div>

          {/* Detalle del mensaje */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {selected ? (
                <motion.div
                  key={selected._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="clay rounded-3xl p-6 border-2 border-white sticky top-6"
                >
                  {/* AVISO: El correo ya fue enviado */}
                  <div className="mb-5 p-4 rounded-2xl bg-mint-50 border-2 border-mint-200 flex items-start gap-3">
                    <Inbox className="w-5 h-5 text-mint-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-heading font-bold text-ink text-sm">Correo enviado a tu bandeja de entrada</p>
                      <p className="font-body text-xs text-ink-soft mt-1">
                        Este mensaje ya fue enviado a tu correo. Para responderle al paciente, abre tu Gmail y dale al botón <strong>"Responder"</strong>. El correo del paciente aparecerá automáticamente.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h2 className="font-display font-bold text-ink text-xl">{selected.asunto || 'Sin asunto'}</h2>
                      <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-ink-mute">
                        <span className="inline-flex items-center gap-1"><User className="w-4 h-4" /> {selected.nombre}</span>
                        <span className="inline-flex items-center gap-1"><Mail className="w-4 h-4" /> {selected.email}</span>
                        {selected.telefono && <span className="inline-flex items-center gap-1"><MessageSquare className="w-4 h-4" /> {selected.telefono}</span>}
                      </div>
                      <p className="text-xs text-ink-mute mt-2 inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {formatDate(selected.createdAt)}
                      </p>
                    </div>
                    <button onClick={() => setSelected(null)} className="p-2 rounded-xl bg-sand hover:bg-coral-100 hover:text-coral-500">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="bg-cream rounded-2xl p-5 border border-sand">
                    <p className="font-body text-ink leading-relaxed whitespace-pre-wrap">{selected.mensaje}</p>
                  </div>

                  <div className="flex flex-wrap gap-3 mt-5">
                    {!selected.leido && (
                      <button onClick={() => onMarcarLeido(selected._id)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500 text-white font-heading font-bold text-sm shadow-clay-sm hover:shadow-clay">
                        <MailOpen className="w-4 h-4" /> Marcar como leido
                      </button>
                    )}
                    {selected.telefono && (
                      <a href={`https://wa.me/57${selected.telefono.replace(/\D/g, '')}`} target="_blank" rel="noopener" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-green-500 text-white font-heading font-bold text-sm shadow-clay-sm hover:shadow-clay">
                        <MessageSquare className="w-4 h-4" /> WhatsApp
                      </a>
                    )}
                    <button onClick={() => onEliminar(selected._id)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-coral-500 text-white font-heading font-bold text-sm shadow-clay-sm hover:shadow-clay ml-auto">
                      <Trash2 className="w-4 h-4" /> Eliminar
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="clay rounded-3xl p-12 border-2 border-white text-center h-full flex flex-col items-center justify-center"
                >
                  <Eye className="w-12 h-12 text-ink-mute mb-4" />
                  <p className="font-display font-bold text-ink text-lg">Selecciona un mensaje</p>
                  <p className="font-body text-sm text-ink-mute mt-1">Haz clic en un mensaje de la lista para ver su contenido.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminMensajesTab;