import { Outlet, Link } from 'react-router-dom';
import { PageTransition } from './ui/PageTransition';
import { Phone, Mail, MapPin, Lock } from 'lucide-react';
import { Navbar } from './Navbar';
import { Logo } from './Logo';
import { WhatsAppFloat } from './WhatsAppFloat';
import { DOCTOR } from '../data/doctor';
import { SOCIALS, NAV_LINKS, NAV_MORE } from '../utils/constants';
import { useContacto } from '../context/ConfigContext';
import { useAuth } from '../context/AuthContext';

export const PublicLayout = () => {
  const ct = useContacto();
  const { user } = useAuth();
  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Navbar />
      <main className="flex-1"><PageTransition><Outlet /></PageTransition></main>
      <WhatsAppFloat />
      <footer className="relative bg-ink text-white/80 overflow-hidden">
        <div className="absolute inset-0 opacity-[0.06]" aria-hidden="true"
          style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid md:grid-cols-3 gap-10">
            <div>
              <div className="mb-4 [&_span]:text-white [&_.text-ink]:text-white [&_.text-sky-600]:text-sky-300"><Logo size="md" /></div>
              <p className="text-sm leading-relaxed text-white/70 max-w-xs">{DOCTOR.perfil.tagline} {DOCTOR.perfil.resumenCorto}</p>
            </div>
            <div>
              <h4 className="font-display font-bold text-white mb-4">Contacto directo</h4>
              <ul className="space-y-3 text-sm">
                {user ? (
                  <li><a href={'tel:+' + ct.waNum} className="flex items-center gap-3 hover:text-sky-300 transition-colors"><Phone className="w-4 h-4 text-sky-300" /> {ct.telefono}</a></li>
                ) : (
                  <li className="flex items-start gap-3 p-2 rounded-lg bg-white/5 border border-white/10">
                    <Lock className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
                    <span className="text-white/60 text-xs">
                      <Link to="/login" className="text-sky-300 hover:underline font-bold">Inicia sesion</Link> para ver el contacto directo.
                    </span>
                  </li>
                )}
                <li><a href={ct.emailHref} className="flex items-center gap-3 hover:text-sky-300 transition-colors break-all"><Mail className="w-4 h-4 text-sky-300" /> {ct.email}</a></li>
                <li><a href={ct.maps} target="_blank" rel="noopener" className="flex items-center gap-3 hover:text-sky-300 transition-colors"><MapPin className="w-4 h-4 text-sky-300" /> {ct.direccion}, {ct.ciudad}</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-display font-bold text-white mb-4">Navegacion</h4>
              <ul className="grid grid-cols-2 gap-2 text-sm">
                {NAV_LINKS.concat(NAV_MORE).map((l) => (<li key={l.href}>{l.href.startsWith('/') ? <Link to={l.href} className="text-white/70 hover:text-sky-300 transition-colors">{l.name}</Link> : <Link to="/" state={{ scrollTo: l.href.slice(1) }} className="text-white/70 hover:text-sky-300 transition-colors">{l.name}</Link>}</li>))}
                <li><Link to="/login" className="text-white/70 hover:text-sky-300 transition-colors">Acceso medico</Link></li>
                <li><Link to="/privacidad" className="text-white/70 hover:text-sky-300 transition-colors">Privacidad</Link></li>
              </ul>
              <div className="flex gap-3 mt-6">
                {user && (
                  <a href={ct.waUrl} target="_blank" rel="noopener" aria-label="WhatsApp" className="grid place-items-center w-10 h-10 rounded-xl bg-white/10 hover:bg-mint-500 transition-colors"><Phone className="w-5 h-5" /></a>
                )}
                <a href={ct.emailHref} aria-label="Correo" className="grid place-items-center w-10 h-10 rounded-xl bg-white/10 hover:bg-sky-500 transition-colors"><Mail className="w-5 h-5" /></a>
              </div>
            </div>
          </div>
          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/50">
            <p>(c) {new Date().getFullYear()} {DOCTOR.perfil.nombre}. Todos los derechos reservados.</p>
            <p>Ortopedia y Traumatologia Infantil - {ct.ciudad}, {ct.pais}</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
export default PublicLayout;