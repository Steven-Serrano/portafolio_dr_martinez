import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldX, ShieldCheck, Trash2, AlertTriangle, Loader2, UserX, Send } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { getUsuarios, setBan, addInfraccion, deleteUsuario } from '../../services/adminService';
import { useToast } from '../ui/Toast';
import { formatDate } from '../../utils/format';
import { cn } from '../../utils/cn';

export const AdminPacientesTab = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [infraccionFor, setInfraccionFor] = useState(null);
  const [motivo, setMotivo] = useState('');
  const [busyId, setBusyId] = useState(null);
  const { push } = useToast();

  const load = useCallback(async function () {
    setLoading(true);
    const r = await getUsuarios();
    if (r.success) setUsuarios(r.data.filter(function (u) { return u.rol !== 'admin'; }));
    setLoading(false);
  }, []);
  useEffect(function () { load(); }, [load]);

  const onBan = async function (u) {
    setBusyId(u._id);
    const r = await setBan(u._id, !u.baneado);
    setBusyId(null);
    if (r.success) { push(u.baneado ? 'Suspension levantada.' : 'Usuario suspendido (baneado).', u.baneado ? 'ok' : 'info'); load(); }
    else push(r.error, 'error');
  };

  const onInfraccion = async function (u) {
    if (!motivo.trim()) { push('Escribe el motivo de la infraccion.', 'error'); return; }
    setBusyId(u._id);
    const r = await addInfraccion(u._id, motivo.trim());
    setBusyId(null);
    if (r.success) { push('Infraccion registrada.', 'ok'); setMotivo(''); setInfraccionFor(null); load(); }
    else push(r.error, 'error');
  };

  const onDelete = async function (u) {
    if (!window.confirm('Eliminar definitivamente a ' + u.nombre + ' ' + u.apellido + '? Se borraran tambien sus comentarios y likes.')) return;
    setBusyId(u._id);
    const r = await deleteUsuario(u._id);
    setBusyId(null);
    if (r.success) { push('Usuario eliminado.', 'ok'); load(); }
    else push(r.error, 'error');
  };

  if (loading) return <div className="grid place-items-center py-16"><Loader2 className="w-9 h-9 animate-spin text-sky-500" /></div>;

  return (
    <div>
      <h1 className="font-display text-2xl md:text-3xl font-bold text-ink mb-2">Pacientes y usuarios registrados</h1>
      <p className="font-body text-sm text-ink-mute mb-6">Puedes suspender (banear), registrar infracciones o eliminar cuentas que maltraten la comunidad.</p>

      {usuarios.length === 0 ? (
        <div className="clay rounded-3xl p-12 text-center border-2 border-white">
          <UserX className="w-9 h-9 text-ink-mute mx-auto mb-3" />
          <p className="font-heading font-bold text-ink">Aun no hay usuarios registrados</p>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence initial={false}>
            {usuarios.map(function (u) {
              return (
                <motion.div key={u._id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }}
                  className={cn('clay rounded-3xl p-5 border-2 transition-colors', u.baneado ? 'border-coral-300 bg-coral-50/40' : 'border-white')}>
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <Avatar name={(u.nombre || '') + ' ' + (u.apellido || '')} role="parent" size="md" image={u.avatar} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-heading font-bold text-ink">{u.nombre} {u.apellido}</p>
                        {u.baneado && <span className="px-2.5 py-0.5 rounded-full bg-coral-400 text-white text-[10px] font-heading font-bold inline-flex items-center gap-1"><ShieldX className="w-3 h-3" /> SUSPENDIDO</span>}
                        {(u.infracciones || []).length > 0 && (
                          <span className="px-2.5 py-0.5 rounded-full bg-sun-100 text-sun-600 text-[10px] font-heading font-bold inline-flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> {u.infracciones.length} infraccion(es)</span>
                        )}
                      </div>
                      <p className="font-body text-sm text-ink-soft break-all">{u.email}</p>
                      <p className="font-body text-xs text-ink-mute mt-0.5">Registrado: {formatDate(u.createdAt || u.fechaRegistro)}</p>
                      {(u.infracciones || []).length > 0 && (
                        <ul className="mt-2 space-y-1">
                          {u.infracciones.map(function (inf, i) {
                            return <li key={i} className="text-xs font-body text-sun-600">• {inf.motivo} ({formatDate(inf.fecha)})</li>;
                          })}
                        </ul>
                      )}
                    </div>
                    <div className="flex md:flex-col gap-2 shrink-0">
                      <button onClick={function () { onBan(u); }} disabled={busyId === u._id}
                        className={cn('inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-heading font-bold text-xs transition-all', u.baneado ? 'bg-mint-100 text-mint-600 hover:bg-mint-200' : 'bg-sun-100 text-sun-600 hover:bg-sun-200')}>
                        {u.baneado ? <ShieldCheck className="w-4 h-4" /> : <ShieldX className="w-4 h-4" />} {u.baneado ? 'Desbanear' : 'Banear'}
                      </button>
                      <button onClick={function () { setInfraccionFor(infraccionFor === u._id ? null : u._id); setMotivo(''); }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-50 text-sky-600 font-heading font-bold text-xs hover:bg-sky-100 transition-all">
                        <AlertTriangle className="w-4 h-4" /> Infraccion
                      </button>
                      <button onClick={function () { onDelete(u); }} disabled={busyId === u._id}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-coral-50 text-coral-500 font-heading font-bold text-xs hover:bg-coral-100 transition-all">
                        <Trash2 className="w-4 h-4" /> Eliminar
                      </button>
                    </div>
                  </div>

                  <AnimatePresence>
                    {infraccionFor === u._id && (
                      <motion.form layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                        onSubmit={function (e) { e.preventDefault(); onInfraccion(u); }} className="mt-4 flex gap-2">
                        <input value={motivo} onChange={function (e) { setMotivo(e.target.value); }} placeholder="Motivo de la infraccion (ej: comentarios ofensivos)"
                          className="flex-1 px-4 py-2.5 bg-cream border-2 border-sky-100 rounded-xl font-body text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" />
                        <button type="submit" className="grid place-items-center w-11 h-11 rounded-xl bg-sky-500 text-white shadow-clay-sm hover:shadow-clay"><Send className="w-4 h-4" /></button>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
export default AdminPacientesTab;