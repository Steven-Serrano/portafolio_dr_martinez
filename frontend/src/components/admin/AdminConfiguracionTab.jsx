import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Camera, Loader2, MessageCircle, Mail, AlertCircle, Clock, Phone } from 'lucide-react';
import { getConfiguracion, updateConfiguracion } from '../../services/configuracionService';
import { useToast } from '../ui/Toast';
import { FileUploader } from '../ui/FileUploader';

export const AdminConfiguracionTab = () => {
  const { push } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // 1. Estado para las fotos
  const [fotos, setFotos] = useState({ hero: '', retrato: '' });
  const setFoto = (k) => (url) => setFotos((prev) => ({ ...prev, [k]: url }));
  
  const [form, setForm] = useState({
    whatsapp: '', emailContacto: '', emailEmergencias: '', horario: '', telefonoFijo: ''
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
        telefonoFijo: res.data.telefonoFijo || ''
      });
      // 2. FIX: Cargar las fotos existentes desde la BD
      setFotos({
        hero: (res.data.fotos && res.data.fotos.hero) || '',
        retrato: (res.data.fotos && res.data.fotos.retrato) || ''
      });
    } else {
      push('Error al cargar configuracion', 'error');
    }
    setLoading(false);
  };

  const set = (k) => (e) => {
    setForm(f => ({ ...f, [k]: e.target.value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    // 3. FIX: Enviar tanto el formulario como las fotos juntas
    const res = await updateConfiguracion({ ...form, fotos });
    setSaving(false);
    if (res.success) {
      push('Configuracion guardada con exito', 'ok');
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

        {/* 4. FIX: Sección visual de Fotos del sitio agregada antes del botón */}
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