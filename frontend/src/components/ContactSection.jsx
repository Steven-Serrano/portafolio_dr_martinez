import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, MessageCircle, Phone, Mail, MapPin, Clock, AlertCircle, CheckCircle2, Loader2, ExternalLink, ChevronDown, Lock, CalendarDays } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionTitle } from './ui/SectionTitle';
import { Button } from './ui/Button';
import { FloatingDecor } from './decor/Memphis';
import { DOCTOR } from '../data/doctor';
import { useContacto } from '../context/ConfigContext';
import { useAuth } from '../context/AuthContext';
import { SOCIALS } from '../utils/constants';
import { isEmail, minLen } from '../utils/validate';
import { ENV } from '../config/env';
import api from '../services/api';
import { cn } from '../utils/cn';
import { getSedesPublicas } from '../services/adminService';
import { formatDate } from '../utils/format';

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
    data.telefono ? ('Telefono: ' + data.telefono) : null,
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
  const { user } = useAuth();
  const ct = useContacto();

  // Pre-llenar formulario si el usuario ya inició sesion
  useEffect(() => {
    if (user) {
      setForm(prev => ({
        ...prev,
        nombre: user.name || prev.nombre,
        email: user.email || prev.email
      }));
    }
  }, [user]);
  const [form, setForm] = useState({
    nombre: '',
    email: '',
    telefono: '',
    asunto: 'Consulta ortopedica infantil',
    mensaje: ''
  });
  const [aceptaPrivacidad, setAceptaPrivacidad] = useState(false);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [channel, setChannel] = useState('');
  const [serverMsg, setServerMsg] = useState('');
  const [sedes, setSedes] = useState([]);

  useEffect(() => {
    let alive = true;
    getSedesPublicas().then(function (r) { if (alive && r.success) setSedes(r.data || []); });
    return function () { alive = false; };
  }, []);

  function isCurrent(s) {
    if (!s || !s.activa || !s.fechaInicio || !s.fechaFin) return false;
    const now = Date.now();
    return new Date(s.fechaInicio).getTime() <= now && new Date(s.fechaFin).getTime() >= now;
  }
  function embedFor(s) {
    if (s && s.mapUrl) return s.mapUrl;
    const q = (s && s.direccion ? s.direccion + ', ' : '') + (s ? s.ciudad : ((ct.direccion || '') + ', ' + (ct.ciudad || ''))) + ', Colombia';
    return 'https://www.google.com/maps?q=' + encodeURIComponent(q) + '&output=embed';
  }
  function mapsLinkFor(s) {
    const q = (s && s.direccion ? s.direccion + ', ' : '') + (s ? s.ciudad : ((ct.direccion || '') + ', ' + (ct.ciudad || ''))) + ', Colombia';
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  }
  const sedeActual = sedes.find(isCurrent) || sedes[0] || null;
  const sedesVisibles = sedes.length ? sedes : [{ _id: 'default', ciudad: ct.ciudad || 'Barranquilla', direccion: ct.direccion || '', lugar: 'Consultorio principal', nota: '', fechaInicio: null, fechaFin: null, activa: true }];

  const ASUNTOS = [
  'Consulta de Ortopedia y Traumatología (Adultos)',
  'Consulta ortopedica infantil',
  'Pie equinovaro (Metodo Ponseti)',
  'Fracturas y traumatismos',
  'Segunda opinión medica',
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
    if (form.telefono && !/^[\d\s+\-().]{7,}$/.test(form.telefono)) er.telefono = 'Telefono no válido.';
    if (!minLen(form.mensaje, 10)) er.mensaje = 'Cuéntanos un poco mas (minimo 10 caracteres).';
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
    setForm({ nombre: '', email: '', telefono: '', asunto: 'Consulta ortopedica infantil', mensaje: '' });
    setSent(false);
    setChannel('');
    setServerMsg('');
    setErrors({});
  };

  const field = 'w-full px-4 py-3 bg-cream border-2 rounded-2xl font-body text-ink placeholder:text-ink-mute focus:outline-none focus:ring-2 focus:ring-sky-400 transition-all';
  const borderFor = (k) => (errors[k] ? 'border-coral-300' : 'border-sky-100');

  return (
    <section id="contacto" className="relative bg-gradient-to-b from-paper to-cream py-20 md:py-28 overflow-hidden grain">
      <FloatingDecor variant="soft" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle 
          eyebrow="Agenda una valoracion" 
          eyebrowTone="coral" 
          title="Estamos para" 
          highlight="cuidar a tus hijos" 
          subtitle="Escríbenos y te respondemos en menos de 24 horas hábiles. Tambien puedes agendar directo por WhatsApp."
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
                    <label className="block text-sm font-bold text-ink mb-1.5 font-heading">Telefono (opcional)</label>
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
                  
                  {user ? (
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
                  ) : (
                    <Link to="/login" className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-cream border-2 border-sky-200 text-sky-600 font-heading font-bold text-lg hover:bg-sky-50 transition-all text-center">
                      <Lock className="w-5 h-5" /> Inicia sesion para WhatsApp
                    </Link>
                  )}
                </div>
                
                <p className="text-[11px] font-body text-ink-mute text-center">
                  Al enviar aceptas que usemos tus datos solo para responder tu consulta.
                </p>
              </form>
            )}
          </motion.div>

          {/* Columna Lateral de Informacion */}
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
                {user ? (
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
                ) : (
                  <li className="flex items-start gap-3 p-3 rounded-xl bg-sky-50 border border-sky-100">
                    <span className="grid place-items-center w-10 h-10 rounded-xl bg-sky-100 text-sky-600 shrink-0">
                      <Lock className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="font-heading font-bold text-ink text-sm">Contacto directo</p>
                      <p className="font-body text-xs text-ink-soft">
                        <Link to="/login" className="text-sky-600 font-bold hover:underline">Inicia sesion</Link> para ver el numero de WhatsApp y contacto directo.
                      </p>
                    </div>
                  </li>
                )}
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
                      <p className="font-heading font-bold text-ink text-sm">Horario de atencion</p>
                      <p className="font-body text-sm text-ink-soft whitespace-pre-line">{ct.horario || 'Lun–Vie: 8:00 AM – 5:00 PM\nSáb: cita previa'}</p>
                    </div>
                  </div>
                </li>
              </ul>
            </div>

            <div className="clay rounded-[2rem] overflow-hidden border-2 border-white h-[260px]">
              <iframe 
                title={'Mapa: ' + (sedeActual ? sedeActual.ciudad : 'consultorio')} 
                src={embedFor(sedeActual)} 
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

        {/* Seccion: Sedes con mapas */}
        <div className="mt-16">
          <div className="flex items-center gap-3 mb-6">
            <span className="grid place-items-center w-11 h-11 rounded-2xl bg-coral-100 text-coral-500 shadow-clay-inset"><MapPin className="w-5 h-5" /></span>
            <div>
              <h3 className="font-display font-bold text-ink text-xl leading-none">Sedes donde atendemos</h3>
              <p className="font-body text-xs text-ink-mute mt-1">El doctor rota entre estas ciudades. Cada tarjeta tiene el mapa actualizado por el consultorio.</p>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {sedesVisibles.map(function (s) {
              return (
                <motion.div key={s._id} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                  className="clay rounded-3xl overflow-hidden border-2 border-white flex flex-col hover:shadow-clay transition-shadow">
                  <div className="relative h-36 shrink-0">
                    <iframe title={'Mapa de ' + s.ciudad} src={embedFor(s)} width="100%" height="100%" style={{ border: 0 }} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
                    {isCurrent(s) && (
                      <span className="absolute top-2 left-2 px-2.5 py-1 rounded-full bg-mint-400 text-white text-[10px] font-heading font-bold animate-pulse shadow-clay-sm">Aqui ESTA SEMANA</span>
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col gap-1">
                    <h4 className="font-display font-bold text-ink text-lg leading-none">{s.ciudad}</h4>
                    {s.lugar && <p className="font-body text-xs text-ink-soft">{s.lugar}</p>}
                    {s.direccion && <p className="font-body text-xs text-ink-mute">{s.direccion}</p>}
                    {s.fechaInicio && s.fechaFin && (
                      <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-heading font-bold text-ink-mute"><CalendarDays className="w-3.5 h-3.5" /> {formatDate(s.fechaInicio)} → {formatDate(s.fechaFin)}</p>
                    )}
                    {s.nota && <p className="font-body text-[11px] text-ink-mute italic">{s.nota}</p>}
                    <a href={mapsLinkFor(s)} target="_blank" rel="noopener" className="mt-auto pt-2 inline-flex items-center gap-1 text-xs font-heading font-bold text-sky-600 hover:underline">
                      <ExternalLink className="w-3 h-3" /> Abrir en Google Maps
                    </a>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;