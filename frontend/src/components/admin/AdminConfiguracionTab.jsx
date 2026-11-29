import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Camera, Loader2, MessageCircle, Mail, AlertCircle, Clock, Phone, Plus, Trash2, HelpCircle, CalendarDays } from 'lucide-react';
import { getConfiguracion, updateConfiguracion } from '../../services/configuracionService';
import { useToast } from '../ui/Toast';
import { FileUploader } from '../ui/FileUploader';

export const AdminConfiguracionTab = () => {
  const { push } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fotos, setFotos] = useState({ hero: '', retrato: '' });
  const setFoto = (k) => (url) => setFotos((prev) => ({ ...prev, [k]: url }));
  const [faqs, setFaqs] = useState([]);
  const [form, setForm] = useState({
    whatsapp: '', emailContacto: '', emailEmergencias: '', horario: '', telefonoFijo: '', inicioCarrera: ''
  });

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    const res = await getConfiguracion();
    if (res.success) {
      setForm({
        whatsapp: res.data.whatsapp || '',
        emailContacto: res.data.emailContacto || '',
        emailEmergencias: res.data.emailEmergencias || '',
        horario: res.data.horario || '',
        telefonoFijo: res.data.telefonoFijo || '',
        inicioCarrera: res.data.inicioCarrera ? res.data.inicioCarrera.substring(0, 10) : ''
      });
      setFotos({
        hero: (res.data.fotos && res.data.fotos.hero) || '',
        retrato: (res.data.fotos && res.data.fotos.retrato) || ''
      });
      setFaqs(Array.isArray(res.data.faqs) ? res.data.faqs : []);
      console.log('[CONFIG] FAQs cargadas desde BD:', (res.data.faqs || []).length);
    } else {
      push('Error al cargar configuración', 'error');
    }
    setLoading(false);
  };

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const limpias = faqs.filter(f => (f.q || '').trim() && (f.a || '').trim());
    console.log('[CONFIG] Guardando. FAQs a enviar:', limpias.length, limpias);
    const res = await updateConfiguracion({ ...form, fotos, faqs: limpias });
    setSaving(false);
    if (res.success) {
      push('Configuración guardada: ' + limpias.length + ' pregunta(s) FAQ', 'ok');
      await load();
    } else {
      push(res.error || 'Error al guardar', 'error');
    }
  };

  const field = 'w-full px-4 py-3 bg-cream border-2 border-sky-100 rounded-2xl font-body text-ink focus:outline-none focus:ring-2 focus:ring-sky-400 transition-all';

  if (loading) return <div className="p-12 grid place-items-center"><Loader2 className="w-9 h-9 animate-spin text-sky-500" /></div>;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <h1 className="font-display text-2xl md:text-3xl font-bold text-ink mb-2">Configuracion de contacto</h1>
      <p className="text-ink-mute font-body mb-6">Estos datos se mostraran en el sitio publico (boton de WhatsApp, footer, formulario). Actualizalos aqui y se reflejaran al instante.</p>

      <form onSubmit={submit} className="clay rounded-3xl p-6 md:p-8 border-2 border-white space-y-5 max-w-2xl">
        <div>
          <label className="block text-sm font-bold text-ink mb-2 font-heading inline-flex items-center gap-2"><MessageCircle className="w-4 h-4 text-sky-500" /> Numero de WhatsApp *</label>
          <input value={form.whatsapp} onChange={set('whatsapp')} className={field} placeholder="Ej: 573001234567 (con codigo de pais, sin +)" />
          <p className="text-xs text-ink-mute mt-1">El numero al que llegaran los mensajes de los pacientes.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-ink mb-2 font-heading inline-flex items-center gap-2"><Mail className="w-4 h-4 text-sky-500" /> Correo de contacto</label>
            <input value={form.emailContacto} onChange={set('emailContacto')} className={field} placeholder="pacientes@drmartinez.com" type="email" />
          </div>
          <div>
            <label className="block text-sm font-bold text-ink mb-2 font-heading inline-flex items-center gap-2"><AlertCircle className="w-4 h-4 text-coral-500" /> Correo de emergencias</label>
            <input value={form.emailEmergencias} onChange={set('emailEmergencias')} className={field} placeholder="urgencias@drmartinez.com" type="email" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-ink mb-2 font-heading inline-flex items-center gap-2"><Clock className="w-4 h-4 text-sky-500" /> Horario de atencion</label>
          <input value={form.horario} onChange={set('horario')} className={field} placeholder="Ej: Lunes a Viernes 8:00 AM - 6:00 PM" />
        </div>

        <div>
          <label className="block text-sm font-bold text-ink mb-2 font-heading inline-flex items-center gap-2"><Phone className="w-4 h-4 text-sky-500" /> Telefono fijo (opcional)</label>
          <input value={form.telefonoFijo} onChange={set('telefonoFijo')} className={field} placeholder="Ej: 605 123 4567" />
        </div>

        <div className="mt-8 pt-6 border-t-2 border-sky-100">
          <h3 className="font-display font-bold text-ink text-lg mb-1 inline-flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-sky-500" /> Preguntas frecuentes (FAQ)
          </h3>
          <p className="font-body text-sm text-ink-mute mb-5">Agrega, edita o elimina las preguntas que aparecen en la seccion FAQ del sitio publico.</p>

          <div className="space-y-4">
            {faqs.length === 0 && (
              <div className="clay rounded-2xl p-6 border-2 border-dashed border-sky-200 bg-sky-50/30 text-center">
                <HelpCircle className="w-8 h-8 text-sky-300 mx-auto mb-2" />
                <p className="font-body text-sm text-ink-mute">Aun no hay preguntas. Haz clic en "Agregar pregunta" para crear la primera.</p>
              </div>
            )}
            {faqs.map((faq, i) => (
              <div key={i} className="clay rounded-2xl p-4 border-2 border-sky-100 bg-white/50">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="font-heading font-bold text-xs text-ink-mute">Pregunta {i + 1}</span>
                  <button type="button" onClick={() => setFaqs(faqs.filter((_, idx) => idx !== i))} className="p-1.5 rounded-lg bg-coral-50 text-coral-500 hover:bg-coral-100 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <input
                  value={faq.q}
                  onChange={(e) => { const copy = [...faqs]; copy[i] = { ...copy[i], q: e.target.value }; setFaqs(copy); }}
                  className="w-full px-3 py-2 bg-cream border-2 border-sky-100 rounded-xl font-body text-sm font-bold text-ink focus:outline-none focus:ring-2 focus:ring-sky-400 mb-2"
                  placeholder="Escribe la pregunta..."
                />
                <textarea
                  value={faq.a}
                  onChange={(e) => { const copy = [...faqs]; copy[i] = { ...copy[i], a: e.target.value }; setFaqs(copy); }}
                  rows={3}
                  className="w-full px-3 py-2 bg-cream border-2 border-sky-100 rounded-xl font-body text-sm text-ink-soft resize-none focus:outline-none focus:ring-2 focus:ring-sky-400"
                  placeholder="Escribe la respuesta..."
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setFaqs([...faqs, { q: '', a: '' }])}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-sky-50 text-sky-600 border-2 border-sky-200 font-heading font-bold text-sm hover:bg-sky-100 transition-colors"
          >
            <Plus className="w-4 h-4" /> Agregar pregunta
          </button>
        </div>

        <div className="mt-8 pt-6 border-t-2 border-sky-100">
          <h3 className="font-display font-bold text-ink text-lg mb-1 inline-flex items-center gap-2">
            <Camera className="w-5 h-5 text-sky-500" /> Fotos del sitio
          </h3>
          <p className="font-body text-sm text-ink-mute mb-5">Sube aqui tus fotos. Se muestran en la pagina al instante. Puedes cambiarlas cuando quieras.</p>
          <div className="grid md:grid-cols-2 gap-4">
            <FileUploader
              value={fotos.hero}
              onChange={setFoto('hero')}
              accept="image/*"
              label="Foto del Hero (inicio)"
              hint="La imagen grande de la pagina de inicio, junto al titulo."
            />
            <FileUploader
              value={fotos.retrato}
              onChange={setFoto('retrato')}
              accept="image/*"
              label="Retrato (Conoceme)"
              hint="La foto de la seccion 'Sobre mi' / Conoceme."
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-4">
          <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-sky-500 text-white font-heading font-bold shadow-clay hover:shadow-glow-sky disabled:opacity-70">
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5" /> Guardar cambios</>}
          </motion.button>
        </div>
      </form>
    </motion.div>
  );
};
export default AdminConfiguracionTab;