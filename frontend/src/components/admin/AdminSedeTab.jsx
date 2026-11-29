import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Plus, Save, Trash2, Edit3, Loader2, CalendarDays, X, ExternalLink } from 'lucide-react';
import { getSedes, createSede, updateSede, deleteSede } from '../../services/adminService';
import { useToast } from '../ui/Toast';
import { formatDate } from '../../utils/format';
import { cn } from '../../utils/cn';

const CIUDADES = ['Barranquilla', 'Garzón', 'Montería', 'Santa Marta', 'Bogotá', 'Medellín', 'Otra'];
const blank = { ciudad: 'Barranquilla', lugar: '', direccion: '', mapUrl: '', fechaInicio: '', fechaFin: '', nota: '', activa: true };

function toInputDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}
function isCurrent(s) {
  if (!s.activa) return false;
  const now = Date.now();
  return new Date(s.fechaInicio).getTime() <= now && new Date(s.fechaFin).getTime() >= now;
}
function embedFor(s) {
  if (s && s.mapUrl) return s.mapUrl;
  const q = (s && s.direccion ? s.direccion + ', ' : '') + (s ? s.ciudad : '') + ', Colombia';
  return 'https://www.google.com/maps?q=' + encodeURIComponent(q) + '&output=embed';
}

export const AdminSedeTab = () => {
  const [sedes, setSedes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(blank);
  const [editId, setEditId] = useState(null);
  const [busy, setBusy] = useState(false);
  const { push } = useToast();

  const load = useCallback(async function () {
    setLoading(true);
    const r = await getSedes();
    if (r.success) setSedes(r.data);
    setLoading(false);
  }, []);
  useEffect(function () { load(); }, [load]);

  const set = function (k) { return function (e) { const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value; setForm(function (f) { const n = Object.assign({}, f); n[k] = v; return n; }); }; };

  const submit = async function (e) {
    e.preventDefault();
    if (!form.fechaInicio || !form.fechaFin) { push('Indica fecha de inicio y fin.', 'error'); return; }
    if (new Date(form.fechaFin) < new Date(form.fechaInicio)) { push('La fecha fin no puede ser anterior al inicio.', 'error'); return; }
    setBusy(true);
    const payload = Object.assign({}, form, { fechaInicio: new Date(form.fechaInicio).toISOString(), fechaFin: new Date(form.fechaFin).toISOString() });
    const r = editId ? await updateSede(editId, payload) : await createSede(payload);
    setBusy(false);
    if (r.success) { push(editId ? 'Sede actualizada.' : 'Sede registrada. Ya aparece en el sitio público.', 'ok'); setForm(blank); setEditId(null); load(); }
    else push(r.error, 'error');
  };

  const startEdit = function (s) {
    setEditId(s._id);
    setForm({ ciudad: s.ciudad, lugar: s.lugar || '', direccion: s.direccion || '', mapUrl: s.mapUrl || '', fechaInicio: toInputDate(s.fechaInicio), fechaFin: toInputDate(s.fechaFin), nota: s.nota || '', activa: !!s.activa });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onDelete = async function (s) {
    if (!window.confirm('Eliminar la sede de ' + s.ciudad + '?')) return;
    const r = await deleteSede(s._id);
    if (r.success) { push('Sede eliminada.', 'ok'); load(); } else push(r.error, 'error');
  };

  const field = 'w-full px-4 py-3 bg-cream border-2 border-sky-100 rounded-2xl font-body text-ink focus:outline-none focus:ring-2 focus:ring-sky-400 transition-all';

  return (
    <div>
      <h1 className="font-display text-2xl md:text-3xl font-bold text-ink mb-2">Mi ubicacion y agenda</h1>
      <p className="font-body text-sm text-ink-mute mb-6">Define en que ciudad estas atendiendo, con que direccion y mapa. La sede vigente aparece en el navbar y cada sede activa tiene su propio mapa en el sitio publico.</p>

      <form onSubmit={submit} className="clay rounded-3xl p-6 border-2 border-white space-y-4 max-w-2xl mb-8">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-ink mb-1.5 font-heading">Ciudad *</label>
            <input list="ciudades" value={form.ciudad} onChange={set('ciudad')} className={field} placeholder="Barranquilla" />
            <datalist id="ciudades">{CIUDADES.map(function (c) { return <option key={c} value={c} />; })}</datalist>
          </div>
          <div>
            <label className="block text-sm font-bold text-ink mb-1.5 font-heading">Lugar / clinica (opcional)</label>
            <input value={form.lugar} onChange={set('lugar')} className={field} placeholder="Fundacion Clinica del Rio" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-bold text-ink mb-1.5 font-heading">Direccion del consultorio (opcional)</label>
          <input value={form.direccion} onChange={set('direccion')} className={field} placeholder="Ej: Calle 34 # 11-14, Barranquilla" />
          <p className="text-xs text-ink-mute mt-1">Si la dejas vacia, el mapa se genera solo con la ciudad.</p>
        </div>
        <div>
          <label className="block text-sm font-bold text-ink mb-1.5 font-heading">Link de Google Maps (opcional)</label>
          <input value={form.mapUrl} onChange={set('mapUrl')} className={field} placeholder="https://www.google.com/maps?q=...&output=embed" />
          <p className="text-xs text-ink-mute mt-1">Pega aqui un mapa personalizado (boton Compartir - Insertar mapa). Si lo dejas vacio usamos la direccion.</p>
        </div>
        {(form.ciudad || form.direccion || form.mapUrl) && (
          <div>
            <p className="text-sm font-bold text-ink mb-1.5 font-heading inline-flex items-center gap-2"><ExternalLink className="w-4 h-4 text-sky-500" /> Vista previa del mapa</p>
            <div className="rounded-2xl overflow-hidden border-2 border-sky-100 h-44">
              <iframe title="Vista previa del mapa" src={embedFor(form)} width="100%" height="100%" style={{ border: 0 }} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
          </div>
        )}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-ink mb-1.5 font-heading">Desde *</label>
            <input type="date" value={form.fechaInicio} onChange={set('fechaInicio')} className={field} />
          </div>
          <div>
            <label className="block text-sm font-bold text-ink mb-1.5 font-heading">Hasta *</label>
            <input type="date" value={form.fechaFin} onChange={set('fechaFin')} className={field} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-bold text-ink mb-1.5 font-heading">Nota (opcional)</label>
          <input value={form.nota} onChange={set('nota')} className={field} placeholder="Ej: cirugias programadas esa semana" />
        </div>
        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" checked={form.activa} onChange={set('activa')} className="w-5 h-5 rounded border-sky-200 text-sky-500 focus:ring-sky-400" />
          <span className="font-heading font-bold text-ink text-sm">Sede activa (visible en el sitio)</span>
        </label>
        <div className="flex gap-3 pt-1">
          <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} disabled={busy}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-sky-500 text-white font-heading font-bold shadow-clay hover:shadow-glow-sky disabled:opacity-70">
            {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5" /> {editId ? 'Guardar cambios' : 'Publicar sede'}</>}
          </motion.button>
          {editId && (
            <button type="button" onClick={function () { setEditId(null); setForm(blank); }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white border-2 border-sky-100 font-heading font-bold text-ink-soft">
              <X className="w-4 h-4" /> Cancelar
            </button>
          )}
        </div>
      </form>

      {loading ? <div className="grid place-items-center py-12"><Loader2 className="w-9 h-9 animate-spin text-sky-500" /></div> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sedes.map(function (s) {
            const current = isCurrent(s);
            return (
              <motion.div key={s._id} layout whileHover={{ y: -4 }}
                className={cn('clay rounded-3xl p-5 border-2 transition-colors', current ? 'border-mint-300 bg-mint-50/50' : 'border-white', !s.activa && 'opacity-60')}>
                <div className="flex items-start justify-between gap-2">
                  <span className={cn('grid place-items-center w-11 h-11 rounded-2xl', current ? 'bg-mint-400 text-white' : 'bg-sky-100 text-sky-600')}><MapPin className="w-5 h-5" /></span>
                  {current && <span className="px-2.5 py-1 rounded-full bg-mint-400 text-white text-[10px] font-heading font-bold animate-pulse">Aqui ESTOY HOY</span>}
                </div>
                <h3 className="mt-3 font-display font-bold text-ink text-lg">{s.ciudad}</h3>
                {s.lugar && <p className="font-body text-sm text-ink-soft">{s.lugar}</p>}
                {s.direccion && <p className="font-body text-xs text-ink-mute">{s.direccion}</p>}
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-heading font-bold text-ink-mute"><CalendarDays className="w-3.5 h-3.5" /> {formatDate(s.fechaInicio)} → {formatDate(s.fechaFin)}</p>
                {s.nota && <p className="mt-1 font-body text-xs text-ink-mute italic">{s.nota}</p>}
                <div className="mt-4 flex gap-2">
                  <button onClick={function () { startEdit(s); }} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-50 text-sky-600 font-heading font-bold text-xs hover:bg-sky-100"><Edit3 className="w-4 h-4" /> Editar</button>
                  <button onClick={function () { onDelete(s); }} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-coral-50 text-coral-500 font-heading font-bold text-xs hover:bg-coral-100"><Trash2 className="w-4 h-4" /> Eliminar</button>
                </div>
              </motion.div>
            );
          })}
          <button onClick={function () { setEditId(null); setForm(blank); }}
            className="clay rounded-3xl p-5 border-2 border-dashed border-sky-200 text-sky-500 font-heading font-bold flex flex-col items-center justify-center gap-2 min-h-[160px] hover:bg-sky-50 transition-colors">
            <Plus className="w-6 h-6" /> Agregar sede
          </button>
        </div>
      )}
    </div>
  );
};
export default AdminSedeTab;