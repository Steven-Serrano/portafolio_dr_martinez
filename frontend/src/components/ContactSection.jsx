import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, MessageCircle, Phone, Mail, MapPin, Clock, AlertCircle, CheckCircle2, Loader2, ExternalLink, ChevronDown } from 'lucide-react';
import { SectionTitle } from './ui/SectionTitle';
import { Button } from './ui/Button';
import { FloatingDecor } from './decor/Memphis';
import { DOCTOR } from '../data/doctor';
import { useContacto } from '../context/ConfigContext';
import { SOCIALS } from '../utils/constants';
import { isEmail, minLen } from '../utils/validate';
import { ENV } from '../config/env';
import api from '../services/api';
import { cn } from '../utils/cn';

async function submitContact(data, wa) {
  if (!ENV.USE_MOCK) {
    try {
      const res = await api.post('/contacto', data);
      return { success: true, channel: 'backend', message: res.data?.message };
    } catch (err) {
      throw new Error(err.response?.data?.message || err.message);
    }
  }
  
  // Fallback a WhatsApp si estamos en modo mock
  const msgArray = [
    'Hola Dr. Martínez,',
    '',
    'Nombre: ' + data.nombre,
    'Correo: ' + data.email,
    data.telefono ? ('Teléfono: ' + data.telefono) : null,
    'Asunto: ' + data.asunto,
    '',
    'Mensaje:',
    data.mensaje
  ].filter(Boolean);
  
  const msg = msgArray.join('\n');
  window.open('https://wa.me/' + wa + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  return { success: true, channel: 'whatsapp' };
}

export const ContactSection = () => {
  const [form, setForm] = useState({
    nombre: '',
    email: '',
    telefono: '',
    asunto: 'Consulta ortopédica infantil',
    mensaje: ''
  });
  const [aceptaPrivacidad, setAceptaPrivacidad] = useState(false);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [channel, setChannel] = useState('');
  const [serverMsg, setServerMsg] = useState('');

  const ASUNTOS = [
  'Consulta de Ortopedia y Traumatología (Adultos)',
  'Consulta ortopédica infantil',
  'Pie equinovaro (Método Ponseti)',
  'Fracturas y traumatismos',
  'Segunda opinión médica',
  'Docencia e investigación',
  'Otro tema'
];

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const validate = () => {
    const er = {};
    if (!minLen(form.nombre, 2)) er.nombre = 'Escribe tu nombre completo.';
    if (!isEmail(form.email)) er.email = 'El correo no es válido.';
    if (form.telefono && !/^[\d\s+\-().]{7,}$/.test(form.telefono)) er.telefono = 'Teléfono no válido.';
    if (!minLen(form.mensaje, 10)) er.mensaje = 'Cuéntanos un poco más (mínimo 10 caracteres).';
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    setSending(true);
    try {
      const res = await submitContact(form, ct.waNum);
      if (res.success) {
        setSent(true);
        setChannel(res.channel);
        setServerMsg(res.message || '');
      }
    } catch (err) {
      setErrors({ general: err.message || 'No se pudo enviar. Intenta de nuevo.' });
    } finally {
      setSending(false);
    }
  };

  const reset = () => {
    setForm({ nombre: '', email: '', telefono: '', asunto: 'Consulta ortopédica infantil', mensaje: '' });
    setSent(false);
    setChannel('');
    setServerMsg('');
    setErrors({});
  };

  const field = 'w-full px-4 py-3 bg-cream border-2 rounded-2xl font-body text-ink placeholder:text-ink-mute focus:outline-none focus:ring-2 focus:ring-sky-400 transition-all';
  const borderFor = (k) => (errors[k] ? 'border-coral-300' : 'border-sky-100');
  const ct = useContacto();

  return (
    <section id="contacto" className="relative bg-gradient-to-b from-paper to-cream py-20 md:py-28 overflow-hidden grain">
      <FloatingDecor variant="soft" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle 
          eyebrow="Agenda una valoración" 
          eyebrowTone="coral" 
          title="Estamos para" 
          highlight="cuidar a tus hijos" 
          subtitle="Escríbenos y te respondemos en menos de 24 horas hábiles. También puedes agendar directo por WhatsApp."
        />
        
        <div className="mt-14 grid lg:grid-cols-5 gap-10">
          {/* Columna del Formulario */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }} 
            whileInView={{ opacity: 1, x: 0 }} 
            viewport={{ once: true }} 
            transition={{ type: 'spring', stiffness: 120, damping: 16 }} 
            className="lg:col-span-3"
          >
            {sent ? (
              <div className="clay rounded-[2rem] p-8 md:p-10 border-2 border-white text-center">
                <span className="grid place-items-center w-16 h-16 mx-auto rounded-2xl bg-mint-100 text-mint-600 mb-5">
                  <CheckCircle2 className="w-8 h-8" />
                </span>
                <h3 className="font-display text-2xl font-bold text-ink mb-2">¡Mensaje enviado!</h3>
                <p className="font-body text-ink-soft mb-2">
                  {serverMsg || (channel === 'whatsapp' 
                    ? 'Se abrió WhatsApp con tu mensaje pre-llenado. Solo presiona enviar allí.' 
                    : 'Recibimos tu consulta. Te contactaremos pronto.')}
                </p>
                <p className="font-body text-sm text-ink-mute mb-6">Respuesta estimada: menos de 24 horas hábiles.</p>
                <Button variant="soft" onClick={reset}>Enviar otro mensaje</Button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="clay rounded-[2rem] p-6 md:p-8 border-2 border-white space-y-5">
                {errors.general && (
                  <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-coral-50 border border-coral-200 text-coral-500 text-sm font-body">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {errors.general}
                  </div>
                )}
                
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5 font-heading">Nombre completo *</label>
                    <input 
                      value={form.nombre} 
                      onChange={set('nombre')} 
                      className={cn(field, borderFor('nombre'))} 
                      placeholder="Marta Pérez" 
                    />
                    {errors.nombre && <p className="text-xs text-coral-500 font-body mt-1">{errors.nombre}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5 font-heading">Correo electrónico *</label>
                    <input 
                      type="email" 
                      value={form.email} 
                      onChange={set('email')} 
                      className={cn(field, borderFor('email'))} 
                      placeholder="marta@correo.com" 
                    />
                    {errors.email && <p className="text-xs text-coral-500 font-body mt-1">{errors.email}</p>}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5 font-heading">Teléfono (opcional)</label>
                    <input 
                      type="tel" 
                      value={form.telefono} 
                      onChange={set('telefono')} 
                      className={cn(field, borderFor('telefono'))} 
                      placeholder="+57 300 123 4567" 
                    />
                    {errors.telefono && <p className="text-xs text-coral-500 font-body mt-1">{errors.telefono}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5 font-heading">Asunto *</label>
                    <select 
                      value={form.asunto} 
                      onChange={set('asunto')} 
                      className={cn(field, 'border-sky-100 appearance-none')}
                    >
                      {ASUNTOS.map((a) => <option key={a}>{a}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5 font-heading">Mensaje *</label>
                  <textarea 
                    rows={5} 
                    value={form.mensaje} 
                    onChange={set('mensaje')} 
                    className={cn(field, borderFor('mensaje'), 'resize-none')} 
                    placeholder="Cuéntanos sobre tu hijo/a: edad, síntoma, desde cuándo..." 
                  />
                  {errors.mensaje && <p className="text-xs text-coral-500 font-body mt-1">{errors.mensaje}</p>}
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <motion.button 
                    type="submit" 
                    whileHover={{ scale: 1.02 }} 
                    whileTap={{ scale: 0.97 }} 
                    disabled={sending} 
                    className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-sky-500 text-white font-heading font-bold text-lg shadow-clay hover:shadow-glow-sky disabled:opacity-70"
                  >
                    {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Send className="w-5 h-5" /> Enviar mensaje</>}
                  </motion.button>
                  
                  <Button 
                    href={ct.waUrl} 
                    target="_blank" 
                    rel="noopener" 
                    variant="mint" 
                    size="lg" 
                    iconLeft={<MessageCircle className="w-5 h-5" />} 
                    className="sm:w-auto"
                  >
                    WhatsApp directo
                  </Button>
                </div>
                
                <p className="text-[11px] font-body text-ink-mute text-center">
                  Al enviar aceptas que usemos tus datos solo para responder tu consulta.
                </p>
              </form>
            )}
          </motion.div>

          {/* Columna Lateral de Información */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }} 
            whileInView={{ opacity: 1, x: 0 }} 
            viewport={{ once: true }} 
            transition={{ type: 'spring', stiffness: 120, damping: 16, delay: 0.1 }} 
            className="lg:col-span-2 space-y-6"
          >
            <div className="clay rounded-[2rem] p-6 border-2 border-white">
              <h3 className="font-display font-bold text-ink text-xl mb-4">Datos de contacto</h3>
              <ul className="space-y-4">
                <li>
                  <a href={'tel:+' + ct.waNum} className="flex items-start gap-3 group">
                    <span className="grid place-items-center w-10 h-10 rounded-xl bg-sky-100 text-sky-600 shrink-0 group-hover:bg-sky-500 group-hover:text-white transition-colors">
                      <Phone className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="font-heading font-bold text-ink text-sm">Celular / WhatsApp</p>
                      <p className="font-body text-sm text-ink-soft">{ct.telefono}</p>
                    </div>
                  </a>
                </li>
                <li>
                  <a href={ct.emailHref} className="flex items-start gap-3 group">
                    <span className="grid place-items-center w-10 h-10 rounded-xl bg-mint-100 text-mint-600 shrink-0 group-hover:bg-mint-500 group-hover:text-white transition-colors">
                      <Mail className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="font-heading font-bold text-ink text-sm">Correo</p>
                      <p className="font-body text-sm text-ink-soft break-all">{ct.email}</p>
                    </div>
                  </a>
                </li>
                <li>
                  <a href={ct.maps} target="_blank" rel="noopener" className="flex items-start gap-3 group">
                    <span className="grid place-items-center w-10 h-10 rounded-xl bg-coral-100 text-coral-500 shrink-0 group-hover:bg-coral-400 group-hover:text-white transition-colors">
                      <MapPin className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="font-heading font-bold text-ink text-sm">Dirección</p>
                      <p className="font-body text-sm text-ink-soft">{ct.direccion}, {ct.ciudad}</p>
                      <p className="inline-flex items-center gap-1 text-xs font-heading font-bold text-sky-600 mt-1 group-hover:underline">
                        <ExternalLink className="w-3 h-3" /> Ver en Google Maps
                      </p>
                    </div>
                  </a>
                </li>
                <li>
                  <div className="flex items-start gap-3">
                    <span className="grid place-items-center w-10 h-10 rounded-xl bg-sun-100 text-sun-600 shrink-0">
                      <Clock className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="font-heading font-bold text-ink text-sm">Horario de atención</p>
                      <p className="font-body text-sm text-ink-soft whitespace-pre-line">{ct.horario || 'Lun–Vie: 8:00 AM – 5:00 PM\nSáb: cita previa'}</p>
                    </div>
                  </div>
                </li>
              </ul>
            </div>

            <div className="clay rounded-[2rem] overflow-hidden border-2 border-white h-[260px]">
              <iframe 
                title="Ubicación del consultorio del Dr. Martínez" 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3929.348!2d-73.997!3d10.964!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8e4f2b0a0a0a0a0a%3A0x0!2zQ2FsbGUgMzQgIzExLTE0LCBCYXJyYW5xdWlsbGE!5e0!3m2!1ses!2sco!4v1" 
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <div className="clay rounded-3xl p-5 border-2 border-white flex items-center gap-4">
              <span className="grid place-items-center w-12 h-12 rounded-2xl bg-coral-100 text-coral-500 shrink-0">
                <MessageCircle className="w-6 h-6" />
              </span>
              <div>
                <p className="font-heading font-bold text-ink text-sm">¿Es una urgencia?</p>
                <p className="font-body text-xs text-ink-mute">
                  Llama directo al {ct.telefono}. Respondemos de inmediato en horario laboral.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;