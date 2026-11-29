import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Star, Plus, Save, X, Trash2, Edit3, CheckCircle2, EyeOff, Loader2, ShieldCheck } from 'lucide-react';
import { getTestimoniosAdmin, createTestimonio, updateTestimonio, toggleAprobarTestimonio, deleteTestimonio } from '../../services/testimoniosService';
import { useToast } from '../ui/Toast';
import { formatDate } from '../../utils/format';
import { cn } from '../../utils/cn';

const blank = { nombre: '', ciudad: '', texto: '', estrellas: 5, consentimiento: false, aprobado: false };
export const AdminTestimoniosTab = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(blank);
  const [editId, setEditId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const { push } = useToast();
  const load = useCallback(async () => { setLoading(true); const r = await getTestimoniosAdmin(); if (r.success) setItems(r.data); setLoading(false); }, []);
  useEffect(() => { load(); }, [load]);
  const set = (k) => (e) => { const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value; setForm((f) => Object.assign({}, f, { [k]: v })); };
  const submit = async (e) => {
    e.preventDefault();
    if (!form.nombre.trim() || !form.texto.trim()) { push('Nombre y texto son obligatorios.', 'error'); return; }
    if (!form.consentimiento) { push('Debes marcar el consentimiento del usuario.', 'error'); return; }
    setBusy(true);
    const payload = Object.assign({}, form, { estrellas: Number(form.estrellas) });
    const r = editId ? await updateTestimonio(editId, payload) : await createTestimonio(payload);
    setBusy(false);
    if (r.success) { push(editId ? 'Testimonio actualizado.' : 'Testimonio guardado.', 'ok'); setForm(blank); setEditId(null); load(); } else push(r.error, 'error');
  };
  const startEdit = (t) => { setEditId(t._id); setForm({ nombre: t.nombre, ciudad: t.ciudad || '', texto: t.texto, estrellas: t.estrellas, consentimiento: !!t.consentimiento, aprobado: !!t.aprobado }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const toggle = async (t) => { if (busyId) return; setBusyId(t._id); const r = await toggleAprobarTestimonio(t._id); setBusyId(null); if (r.success) { push(t.aprobado ? 'Testimonio ocultado.' : 'Testimonio publicado.', 'ok'); load(); } else push(r.error, 'error'); };
  const remove = async (t) => { if (!window.confirm('Eliminar este testimonio?')) return; const r = await deleteTestimonio(t._id); if (r.success) { push('Eliminado.', 'ok'); load(); } else push(r.error, 'error'); };
  const field = 'w-full px-4 py-3 bg-cream border-2 border-sky-100 rounded-2xl font-body text-ink focus:outline-none focus:ring-2 focus:ring-sky-400';
  return (
    <div>
      <h1 className="font-display text-2xl md:text-3xl font-bold text-ink mb-2">Testimonios de la comunidad</h1>
      <p className="font-body text-sm text-ink-mute mb-6">Solo se publican los que tienen consentimiento marcado y estan aprobados. Nunca inventes testimonios: carga solo experiencias reales que los usuarios te enviaron.</p>
      <form onSubmit={submit} className="clay rounded-3xl p-6 border-2 border-white space-y-4 max-w-2xl mb-8">
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="block text-sm font-bold text-ink mb-1.5 font-heading">Nombre (ej: Marta P.)</label><input value={form.nombre} onChange={set('nombre')} className={field} /></div>
          <div><label className="block text-sm font-bold text-ink mb-1.5 font-heading">Ciudad</label><input value={form.ciudad} onChange={set('ciudad')} className={field} /></div>
        </div>
        <div><label className="block text-sm font-bold text-ink mb-1.5 font-heading">Testimonio</label><textarea rows={4} value={form.texto} onChange={set('texto')} className={cn(field, 'resize-none')} /></div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="block text-sm font-bold text-ink mb-1.5 font-heading">Estrellas</label><select value={form.estrellas} onChange={set('estrellas')} className={field}>{[5,4,3,2,1].map((n) => <option key={n} value={n}>{n} estrellas</option>)}</select></div>
          <div className="flex flex-col justify-end gap-2">
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.consentimiento} onChange={set('consentimiento')} className="w-5 h-5 rounded text-mint-500" /><span className="font-heading font-bold text-ink text-sm">El usuario dio consentimiento</span></label>
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.aprobado} onChange={set('aprobado')} className="w-5 h-5 rounded text-sky-500" /><span className="font-heading font-bold text-ink text-sm">Publicar ahora</span></label>
          </div>
        </div>
        <div className="flex gap-3"><motion.button type="submit" whileHover={{ scale: 1.02 }} disabled={busy} className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-sky-500 text-white font-heading font-bold shadow-clay disabled:opacity-70">{busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5" /> {editId ? 'Guardar' : 'Agregar testimonio'}</>}</motion.button>{editId && <button type="button" onClick={() => { setEditId(null); setForm(blank); }} className="px-5 py-3 rounded-2xl bg-white border-2 border-sky-100 font-heading font-bold text-ink-soft"><X className="w-4 h-4" /></button>}</div>
      </form>
      {loading ? <div className="grid place-items-center py-12"><Loader2 className="w-9 h-9 animate-spin text-sky-500" /></div> :
        items.length === 0 ? <div className="clay rounded-3xl p-12 text-center border-2 border-white"><p className="font-heading font-bold text-ink">Aun no hay testimonios cargados</p><p className="font-body text-sm text-ink-mute mt-1">Agrega el primero con consentimiento real.</p></div> :
        <div className="grid md:grid-cols-2 gap-4">{items.map((t) => (
          <div key={t._id} className={cn('clay rounded-3xl p-5 border-2', t.aprobado && t.consentimiento ? 'border-mint-200' : 'border-white opacity-80')}>
            <div className="flex items-start justify-between gap-2"><div><p className="font-heading font-bold text-ink">{t.nombre}</p><p className="font-body text-xs text-ink-mute">{t.ciudad} · {formatDate(t.createdAt)}</p></div><div className="flex gap-0.5">{[1,2,3,4,5].map((n) => <Star key={n} className={cn('w-3.5 h-3.5', n <= t.estrellas ? 'text-sun-500 fill-current' : 'text-sand')} />)}</div></div>
            <p className="mt-3 font-body text-sm text-ink-soft">{t.texto}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-[10px] font-heading font-bold">
              <span className={cn('px-2 py-0.5 rounded-full inline-flex items-center gap-1', t.consentimiento ? 'bg-mint-100 text-mint-600' : 'bg-coral-100 text-coral-500')}><ShieldCheck className="w-3 h-3" /> {t.consentimiento ? 'Con consentimiento' : 'SIN consentimiento'}</span>
              <span className={cn('px-2 py-0.5 rounded-full', t.aprobado ? 'bg-sky-100 text-sky-600' : 'bg-sand text-ink-mute')}>{t.aprobado ? 'Publicado' : 'Oculto'}</span>
            </div>
            <div className="mt-4 flex gap-2">
              <button disabled={busyId === t._id} onClick={() => toggle(t)} className={cn('inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-heading font-bold text-xs', t.aprobado ? 'bg-sand text-ink-mute' : 'bg-mint-100 text-mint-600')}>{t.aprobado ? <EyeOff className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />} {t.aprobado ? 'Ocultar' : 'Publicar'}</button>
              <button onClick={() => startEdit(t)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-50 text-sky-600 font-heading font-bold text-xs"><Edit3 className="w-4 h-4" /> Editar</button>
              <button onClick={() => remove(t)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-coral-50 text-coral-500 font-heading font-bold text-xs"><Trash2 className="w-4 h-4" /> Eliminar</button>
            </div>
          </div>
        ))}</div>}
    </div>
  );
};
export default AdminTestimoniosTab;