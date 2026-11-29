import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Mail, Phone, Lock } from 'lucide-react';
import { DOCTOR } from '../data/doctor';
import { useContacto } from '../context/ConfigContext';
import { useAuth } from '../context/AuthContext';

const Secciones = [
  {
    t: '1. Responsable del tratamiento',
    p: 'El consultorio del Dr. Jose Ignacio Martinez Suarez, ortopedista y traumatologo infantil con ejercicio profesional en Colombia, es el responsable del tratamiento de los datos personales que se recolectan a traves de este sitio web, conforme a la Ley 1581 de 2012 y el Decreto 1377 de 2013.',
  },
  {
    t: '2. Datos que recolectamos',
    p: 'A traves del formulario de contacto: nombre, correo electronico, telefono y el mensaje que nos envias. A traves del registro de la comunidad: nombre, correo y contrasena cifrada. A traves del panel medico: contenido clinico-educativo que el doctor publica. No recolectamos datos de salud sensibles a traves del sitio: la historia clinica se maneja unicamente en consultorio bajo secreto medico.',
  },
  {
    t: '3. Finalidad del tratamiento',
    p: 'Usamos tus datos para: responder tus consultas y agendar valoraciones; gestionar tu cuenta en la comunidad (comentarios y me gusta); enviarte informacion que solicites expresamente; y mejorar el contenido del sitio. Nunca vendemos ni compartimos tus datos con terceros con fines comerciales.',
  },
  {
    t: '4. Derechos del titular (habeas data)',
    p: 'Puedes conocer, actualizar, rectificar y suprimir tus datos, o revocar la autorizacion de tratamiento, escribiendo al correo de contacto del sitio. Atenderemos tu solicitud en un maximo de 15 dias habiles, conforme a la ley. Tambien puedes solicitar la eliminacion de tus comentarios o el cierre de tu cuenta en cualquier momento.',
  },
  {
    t: '5. Datos de menores de edad',
    p: 'Este sitio no recolecta directamente datos de niños. Los comentarios y registros los realizan padres, madres o acudientes. Cualquier informacion sobre un paciente menor se trata con consentimiento previo del representante legal y bajo confidencialidad medica reforzada.',
  },
  {
    t: '6. Cookies y analitica',
    p: 'Usamos cookies tecnicas necesarias para el funcionamiento del sitio (sesion, preferencias) y herramientas de analitica agregada para entender que contenido es util para los usuarios. Puedes bloquear cookies desde tu navegador sin que el sitio deje de funcionar.',
  },
  {
    t: '7. Seguridad de la informacion',
    p: 'Aplicamos medidas tecnicas y organizativas: contrasenas cifradas, conexiones HTTPS, control de acceso por roles y copias de respaldo. Ningun sistema es infalible; por eso no publiques en los comentarios datos clinicos detallados de tu hijo: para eso esta la consulta.',
  },
  {
    t: '8. Vigencia y cambios',
    p: 'Esta politica rige desde la fecha de publicacion del sitio. Si la actualizamos, lo anunciaremos en esta misma pagina con la fecha de la ultima revision. El uso continuado del sitio implica la aceptacion de la politica vigente.',
  },
];

export const PrivacyPage = function () {
  const ct = useContacto();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-cream pt-32 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <Link to="/" className="inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-2xl bg-white/70 backdrop-blur border border-white/60 font-heading font-bold text-sm text-ink-soft hover:text-sky-600 shadow-clay-sm">
          <ArrowLeft className="w-4 h-4" /> Volver al inicio
        </Link>

        <div className="clay rounded-[2rem] p-6 md:p-10 border-2 border-white">
          <span className="grid place-items-center w-14 h-14 rounded-2xl bg-sky-100 text-sky-600 mb-5">
            <ShieldCheck className="w-7 h-7" />
          </span>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-ink leading-tight mb-2">
            Politica de privacidad y tratamiento de datos
          </h1>
          <p className="font-body text-sm text-ink-mute mb-8">
            Ultima actualizacion: enero de 2026 - Conforme a la Ley 1581 de 2012 (Colombia).
          </p>

          <div className="space-y-7">
            {Secciones.map(function (s) {
              return (
                <section key={s.t}>
                  <h2 className="font-display font-bold text-ink text-lg mb-2">{s.t}</h2>
                  <p className="font-body text-ink-soft leading-relaxed text-pretty">{s.p}</p>
                </section>
              );
            })}
          </div>

          <div className="mt-10 clay rounded-2xl p-5 border-2 border-white bg-sand/40">
            <h2 className="font-display font-bold text-ink text-base mb-3">Contacto para ejercicio de derechos</h2>
            <ul className="space-y-2 font-body text-sm text-ink-soft">
              <li className="inline-flex items-center gap-2"><Mail className="w-4 h-4 text-sky-500" /> {ct.email}</li>
              {user ? (
                <li className="inline-flex items-center gap-2"><Phone className="w-4 h-4 text-sky-500" /> {ct.telefono}</li>
              ) : (
                <li className="inline-flex items-center gap-2 p-2 rounded-lg bg-sky-50 border border-sky-100">
                  <Lock className="w-4 h-4 text-sky-600" />
                  <span className="text-xs text-ink-soft">
                    <Link to="/login" className="text-sky-600 font-bold hover:underline">Inicia sesion</Link> para ver el telefono de contacto.
                  </span>
                </li>
              )}
              <li className="inline-flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-mint-500" /> {ct.direccion}, {ct.ciudad}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
export default PrivacyPage;