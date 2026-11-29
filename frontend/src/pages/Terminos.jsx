import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft, Scale, Shield, Users, FileText, Mail, AlertTriangle, Phone, MapPin, Lock } from 'lucide-react';
import { Logo } from '../components/Logo';
import { useContacto } from '../context/ConfigContext';
import { useAuth } from '../context/AuthContext';

const secciones = [
  {
    id: 'aceptacion',
    icono: <FileText className="w-6 h-6" />,
    titulo: '1. Aceptación de los terminos',
    contenido: [
      'Al acceder y utilizar este sitio web, usted acepta estar sujeto a estos Terminos y Condiciones de Uso. Si no está de acuerdo con alguna parte de estos terminos, le rogamos no utilizar nuestros servicios.',
      'Estos terminos constituyen un acuerdo legal entre usted ("Usuario", "paciente" o "cuidador") y el consultorio del Dr. José Ignacio Martínez Suárez ("el Consultorio").',
    ],
  },
  {
    id: 'descripcion',
    icono: <Scale className="w-6 h-6" />,
    titulo: '2. Descripcion del servicio',
    contenido: [
      'Este sitio web es un portal informativo y comunitario del consultorio de Ortopedia Infantil del Dr. Martínez, ubicado en Barranquilla, Colombia.',
      'Los servicios incluyen: publicacion de artículos educativos sobre ortopedia infantil, sistema de comentarios y likes, agendamiento de citas (a través de nuestro formulario de contacto), y gestión de cuenta de usuario.',
    ],
  },
  {
    id: 'disclaimer',
    icono: <AlertTriangle className="w-6 h-6" />,
    titulo: '3. Aviso legal y responsabilidad medica',
    contenido: [
      'La informacion publicada en este sitio tiene fines exclusivamente educativos e informativos. NO sustituye la consulta medica profesional, el diagnostico ni el tratamiento.',
      'El Dr. Martínez y su equipo no se hacen responsables por decisiones tomadas con base en el contenido de este sitio sin la debida consulta presencial.',
      'Cada paciente es unico. Lo que aplica para un niño puede no aplicar para otro. Siempre consulte con su medico tratante antes de tomar decisiones sobre la salud de su hijo.',
      'En caso de emergencia medica, acuda inmediatamente a un servicio de urgencias o llame a la linea 123.',
    ],
  },
  {
    id: 'cuenta',
    icono: <Users className="w-6 h-6" />,
    titulo: '4. Registro y uso de la cuenta',
    contenido: [
      'Para participar en la comunidad (comentar, dar like, guardar favoritos) es necesario crear una cuenta gratuita.',
      'Usted es responsable de mantener la confidencialidad de su contraseña y de todas las actividades que ocurran bajo su cuenta.',
      'El Consultorio se reserva el derecho de suspender o eliminar cuentas que infrinjan estos terminos, que realicen comentarios ofensivos, spam, o que compartan informacion falsa.',
      'Al registrarse, usted declara que la informacion proporcionada es verídica y que es mayor de edad o cuenta con autorización de sus padres/tutores si es menor.',
    ],
  },
  {
    id: 'comunidad',
    icono: <Users className="w-6 h-6" />,
    titulo: '5. Normas de la comunidad',
    contenido: [
      'Al participar en comentarios o interacciones dentro del sitio, usted se compromete a:',
      '• Mantener un trato respetuoso con el medico, el personal y otros usuarios.',
      '• No publicar informacion medica personal de terceros sin su consentimiento.',
      '• No hacer spam, publicidad ni enlaces externos no autorizados.',
      '• No compartir contenido ofensivo, discriminatorio, violento o ilegal.',
      'El incumplimiento de estas normas puede resultar en la eliminacion del contenido y/o la suspensión de la cuenta.',
    ],
  },
  {
    id: 'datos',
    icono: <Shield className="w-6 h-6" />,
    titulo: '6. Tratamiento de datos personales',
    contenido: [
      'En cumplimiento de la Ley 1581 de 2012 y el Decreto 1377 de 2013 de Colombia, el Consultorio se compromete a proteger sus datos personales.',
      'Los datos recopilados (nombre, correo, historial de interacciones) se utilizan unicamente para: gestionar su cuenta, enviar informacion relevante sobre el consultorio, y mejorar nuestros servicios.',
      'No compartimos sus datos con terceros con fines comerciales. Puede consultar, actualizar o solicitar la eliminacion de sus datos escribiendo a nuestro correo de contacto.',
      'Para mas detalles, consulte nuestra Política de Tratamiento de Datos Personales.',
    ],
  },
  {
    id: 'cookies',
    icono: <FileText className="w-6 h-6" />,
    titulo: '7. Uso de cookies',
    contenido: [
      'Este sitio utiliza cookies y tecnologías similares para mejorar la experiencia del usuario, analizar el tráfico y personalizar contenido.',
      'Al continuar navegando, usted acepta el uso de cookies conforme a nuestra política de privacidad.',
    ],
  },
  {
    id: 'propiedad',
    icono: <Scale className="w-6 h-6" />,
    titulo: '8. Propiedad intelectual',
    contenido: [
      'Todo el contenido publicado en este sitio (textos, imagenes, videos, logotipos, diseño) es propiedad del Dr. José Ignacio Martínez Suárez o de sus respectivos autores, y está protegido por las leyes de propiedad intelectual de Colombia.',
      'Queda prohibida su reproducción, distribución o uso comercial sin autorización expresa y por escrito.',
    ],
  },
  {
    id: 'modificaciones',
    icono: <FileText className="w-6 h-6" />,
    titulo: '9. Modificaciones',
    contenido: [
      'El Consultorio se reserva el derecho de modificar estos Terminos y Condiciones en cualquier momento. Las modificaciones entrarán en vigor desde su publicacion en el sitio.',
      'Le recomendamos revisar periódicamente esta pagina para estar al tanto de los cambios.',
    ],
  },
];

export const Terminos = () => {
  const ct = useContacto();
  const { user } = useAuth();
  const ultimaActualizacion = '26 de noviembre de 2026';

  return (
    <div className="min-h-screen bg-cream pt-32 pb-20 relative overflow-hidden grain">
      <div className="absolute top-10 right-10 w-40 h-40 bg-sky-200 rounded-full opacity-30 blur-3xl animate-drift" aria-hidden="true" />
      <div className="absolute bottom-16 left-10 w-48 h-48 bg-mint-200 rounded-full opacity-30 blur-3xl animate-drift" aria-hidden="true" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-2xl bg-white/70 backdrop-blur border border-white/60 font-heading font-bold text-sm text-ink-soft hover:text-sky-600 shadow-clay-sm">
          <ArrowLeft className="w-4 h-4" /> Volver al inicio
        </Link>

        <motion.header initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 16 }}
          className="clay rounded-[2rem] p-6 md:p-10 border-4 border-white shadow-clay mb-8">
          <div className="flex items-center gap-4 mb-4">
            <span className="grid place-items-center w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-400 to-sky-600 text-white shadow-glow-sky">
              <Scale className="w-8 h-8" />
            </span>
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-bold text-ink">Terminos y Condiciones</h1>
              <p className="font-body text-sm text-ink-mute mt-1">Ultima actualizacion: {ultimaActualizacion}</p>
            </div>
          </div>
          <p className="font-body text-ink-soft leading-relaxed">
            Bienvenido al portal del consultorio del Dr. José Ignacio Martínez Suárez. Al utilizar este sitio, usted acepta los terminos descritos a continuación. Le rogamos leerlos cuidadosamente.
          </p>
        </motion.header>

        <div className="space-y-6">
          {secciones.map((s, i) => (
            <motion.section key={s.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="clay rounded-3xl p-6 md:p-8 border-2 border-white shadow-clay-sm">
              <div className="flex items-start gap-4 mb-4">
                <span className="grid place-items-center w-12 h-12 rounded-2xl bg-sky-100 text-sky-600 shrink-0">
                  {s.icono}
                </span>
                <h2 className="font-display text-xl md:text-2xl font-bold text-ink pt-1">{s.titulo}</h2>
              </div>
              <div className="space-y-3 md:pl-16">
                {s.contenido.map((p, j) => (
                  <p key={j} className="font-body text-ink-soft leading-relaxed">{p}</p>
                ))}
              </div>
            </motion.section>
          ))}

          {/* Seccion 10: Contacto (renderizada dentro del componente para leer datos reales) */}
          <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
            className="clay rounded-3xl p-6 md:p-8 border-2 border-white shadow-clay-sm">
            <div className="flex items-start gap-4 mb-4">
              <span className="grid place-items-center w-12 h-12 rounded-2xl bg-sky-100 text-sky-600 shrink-0">
                <Mail className="w-6 h-6" />
              </span>
              <h2 className="font-display text-xl md:text-2xl font-bold text-ink pt-1">10. Contacto</h2>
            </div>
            <div className="space-y-3 md:pl-16">
              <p className="font-body text-ink-soft leading-relaxed">
                Si tiene preguntas sobre estos Terminos y Condiciones, puede contactarnos a través de:
              </p>
              <ul className="space-y-2 font-body text-ink-soft">
                {ct?.email && (
                  <li className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-sky-600 shrink-0" />
                    <span>Correo electrónico: <a href={ct.emailHref || ('mailto:' + ct.email)} className="text-sky-600 font-bold hover:underline break-all">{ct.email}</a></span>
                  </li>
                )}
                {user ? (
                  ct?.telefono && (
                    <li className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-sky-600 shrink-0" />
                      <span>Telefono: {ct.telefono}</span>
                    </li>
                  )
                ) : (
                  <li className="flex items-center gap-2 p-2 rounded-lg bg-sky-50 border border-sky-100">
                    <Lock className="w-4 h-4 text-sky-600 shrink-0" />
                    <span className="text-xs text-ink-soft">
                      <Link to="/login" className="text-sky-600 font-bold hover:underline">Inicia sesion</Link> para ver el telefono de contacto directo.
                    </span>
                  </li>
                )}
                {ct?.direccion && (
                  <li className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-sky-600 shrink-0" />
                    <span>Dirección: {ct.direccion}{ct.ciudad ? (', ' + ct.ciudad) : ''}</span>
                  </li>
                )}
              </ul>
            </div>
          </motion.section>
        </div>

        <motion.footer initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="mt-10 clay rounded-3xl p-6 md:p-8 border-2 border-white text-center">
          <div className="flex justify-center mb-4"><Logo showText={false} size="md" /></div>
          <p className="font-body text-sm text-ink-mute">
            Al continuar navegando en este sitio, usted confirma que ha leído, comprendido y aceptado estos Terminos y Condiciones.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/privacidad" className="px-5 py-2.5 rounded-2xl bg-white text-sky-600 border-2 border-sky-200 font-heading font-bold text-sm shadow-clay-sm hover:shadow-clay">
              Política de Privacidad
            </Link>
            <Link to="/" className="px-5 py-2.5 rounded-2xl bg-sky-500 text-white font-heading font-bold text-sm shadow-clay-sm hover:shadow-glow-sky">
              Volver al inicio
            </Link>
          </div>
        </motion.footer>
      </div>
    </div>
  );
};
export default Terminos;