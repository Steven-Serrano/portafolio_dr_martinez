import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import doctorImages from '../assets/doctorImages';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, CalendarDays, LogIn, MapPin, LogOut, ChevronDown, MoreHorizontal, User } from 'lucide-react';
import { Logo } from './Logo';
import { Button } from './ui/Button';
import { Avatar } from './ui/Avatar';
import { NAV_LINKS, NAV_MORE, SOCIALS } from '../utils/constants';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import { useAuth } from '../context/AuthContext';
import { getSedeActual } from '../services/adminService';
import { formatDate } from '../utils/format';
import { cn } from '../utils/cn';
import { useContacto } from '../context/ConfigContext';

export const Navbar = () => {
  const ct = useContacto();
  const [open, setOpen] = useState(false);
  const [logoutModal, setLogoutModal] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [spy, setSpy] = useState('inicio');
  const [sede, setSede] = useState(null);
  const moreRef = useRef(null);
  const { user, isAdmin, logout } = useAuth();
  const { progress } = useScrollProgress();
  const scrolled = progress > 0.015;
  const location = useLocation();
  const navigate = useNavigate();
  useLockBodyScroll(open);
  useEffect(() => { let a = true; getSedeActual().then((r) => { if (a && r.success) setSede(r.data); }); return () => { a = false; }; }, []);
  useEffect(() => { setOpen(false); setMoreOpen(false); setLogoutModal(false); }, [location.pathname]);
  useEffect(() => {
    const ids = NAV_LINKS.filter((l) => l.href.startsWith('#')).map((l) => l.href.slice(1));
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!els.length) return;
    const obs = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) setSpy(e.target.id); }); }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [location.pathname]);
  useEffect(() => { const h = (e) => { if (moreRef.current && !moreRef.current.contains(e.target)) setMoreOpen(false); }; document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h); }, []);
  const isActive = (l) => l.href.startsWith('#') ? (location.pathname === '/' && spy === l.href.slice(1)) : (location.pathname === l.href);
  const moreActive = NAV_MORE.some((l) => location.pathname === l.href);
  const go = (e, href) => { e.preventDefault(); setOpen(false); const id = href.slice(1); const el = document.getElementById(id); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } else { navigate('/', { state: { scrollTo: id } }); } };
  const profilePath = '/mi-cuenta';
  const cls = (l, mobile) => cn(mobile ? 'block px-4 py-3 rounded-2xl font-heading font-bold text-lg' : 'block px-4 py-2 rounded-xl font-heading font-semibold text-sm transition-colors', isActive(l) ? (mobile ? 'bg-sky-50 text-sky-600' : 'text-sky-600') : (mobile ? 'text-ink hover:bg-sky-50' : 'text-ink-soft hover:text-ink'));
  const renderLink = (l, mobile) => l.href.startsWith('#')
    ? <a key={l.href} href={l.href} onClick={(e) => go(e, l.href)} className={cls(l, mobile)}>{l.name}</a>
    : <Link key={l.href} to={l.href} onClick={() => setOpen(false)} className={cls(l, mobile)}>{l.name}</Link>;
  return (
    <header className={cn('fixed top-0 inset-x-0 z-50 transition-all duration-300', scrolled ? 'py-2' : 'py-4')}>
      <div className="max-w-7xl mx-auto px-4">
        <nav className={cn('flex items-center justify-between rounded-3xl px-4 md:px-6 transition-all duration-300', scrolled ? 'glass py-2.5 shadow-clay' : 'bg-transparent py-3')}>
          <Link to="/" aria-label="Ir al inicio"><Logo size="sm" /></Link>
          <ul className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((l) => renderLink(l, false))}
            <li className="relative" ref={moreRef}>
              <button onClick={() => setMoreOpen((v) => !v)} className={cn('inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-heading font-semibold text-sm transition-colors', moreActive || moreOpen ? 'text-sky-600' : 'text-ink-soft hover:text-ink')}>
                <MoreHorizontal className="w-4 h-4" /> Mas <ChevronDown className={cn('w-3.5 h-3.5 transition-transform', moreOpen && 'rotate-180')} />
              </button>
              <AnimatePresence>{moreOpen && (
                <motion.div initial={{ opacity: 0, y: 8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.96 }} transition={{ duration: 0.16 }} className="absolute right-0 mt-2 w-48 clay rounded-2xl border-2 border-white shadow-clay-lg overflow-hidden py-2">
                  {NAV_MORE.map((l) => <Link key={l.href} to={l.href} onClick={() => setMoreOpen(false)} className={cn('block px-4 py-2.5 font-heading font-semibold text-sm transition-colors', isActive(l) ? 'bg-sky-50 text-sky-600' : 'text-ink-soft hover:bg-cream hover:text-ink')}>{l.name}</Link>)}
                </motion.div>
              )}</AnimatePresence>
            </li>
          </ul>
          <div className="hidden lg:flex items-center gap-2">
            {sede && <span className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-mint-100 text-mint-600 font-heading font-bold text-xs shadow-clay-sm"><MapPin className="w-3.5 h-3.5" /> {sede.ciudad} · hasta {formatDate(sede.fechaFin)}</span>}
            {user ? (
              <>
                <Link to={profilePath} className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-white border border-sky-100 shadow-clay-sm hover:shadow-clay transition-all"><Avatar name={user.name} role={user.role} size="xs" image={user.avatar || (isAdmin ? ct.fotos.perfil || doctorImages.avatar : undefined)} /><span className="font-heading font-bold text-sm text-ink max-w-[120px] truncate">{user.name}</span></Link>
                <Button variant="coral" size="sm" onClick={() => setLogoutModal(true)} iconLeft={<LogOut className="w-4 h-4" />}>Salir</Button>
              </>
            ) : (
              <>
                <Link to="/contacto"><Button variant="clay" size="sm" iconLeft={<CalendarDays className="w-4 h-4" />}>Agendar</Button></Link>
                <Link to="/login"><Button variant="ghost" size="sm" iconLeft={<LogIn className="w-4 h-4" />}>Acceso</Button></Link>
              </>
            )}
          </div>
          <button className="lg:hidden p-2 rounded-xl bg-paper shadow-clay-sm" onClick={() => setOpen(true)} aria-label="Abrir menu"><Menu className="w-6 h-6 text-ink" /></button>
        </nav>
      </div>
      <AnimatePresence>{open && (<div key="mobile-menu" className="contents">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} style={{ pointerEvents: 'auto' }} />
          <motion.aside initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 34 }} className="fixed top-0 right-0 z-50 h-full w-[80%] max-w-sm bg-paper shadow-clay-lg p-6 flex flex-col lg:hidden overflow-y-auto">
            <div className="flex items-center justify-between mb-6"><Logo size="sm" showText={false} /><button type="button" className="p-2 rounded-xl bg-sand" style={{ position: 'relative', zIndex: 60 }} onClick={() => setOpen(false)} aria-label="Cerrar"><X className="w-6 h-6" /></button></div>
            <ul className="flex flex-col gap-1 flex-1">
              {NAV_LINKS.map((l) => renderLink(l, true))}
              <p className="px-4 pt-3 pb-1 text-xs font-heading font-bold text-ink-mute uppercase">Mas</p>
              {NAV_MORE.map((l) => renderLink(l, true))}
            </ul>
            {sede && <p className="mb-3 inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-mint-100 text-mint-600 font-heading font-bold text-xs"><MapPin className="w-3.5 h-3.5" /> {sede.ciudad} · hasta {formatDate(sede.fechaFin)}</p>}
            <div className="flex flex-col gap-3 mt-2">
              {user ? (<><Link to={profilePath} onClick={() => setOpen(false)}><Button variant="clay" size="md" className="w-full" iconLeft={<Avatar name={user.name} role={user.role} size="xs" image={user.avatar || (isAdmin ? ct.fotos.perfil || doctorImages.avatar : undefined)} />}>{user.name}</Button></Link><Button variant="coral" size="md" className="w-full" onClick={() => { setLogoutModal(true); setOpen(false); }} iconLeft={<LogOut className="w-5 h-5" />}>Salir</Button></>)
                : (<><Link to="/contacto"><Button variant="clay" size="md" iconLeft={<CalendarDays className="w-5 h-5" />}>Agendar cita</Button></Link><Link to="/login" onClick={() => setOpen(false)}><Button variant="soft" size="md" className="w-full" iconLeft={<LogIn className="w-5 h-5" />}>Acceso medico</Button></Link></>)}
            </div>
          </motion.aside>
        </div>)}</AnimatePresence>
    
      {/* Modal de confirmacion de cierre de sesion (fuera del header via Portal) */}
      {createPortal(<AnimatePresence>
        {logoutModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-ink/40 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setLogoutModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 24 }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md clay rounded-[2rem] p-7 border-4 border-white shadow-clay-lg"
            >
              <button
                onClick={() => setLogoutModal(false)}
                aria-label="Cerrar"
                className="absolute top-4 right-4 grid place-items-center w-9 h-9 rounded-xl bg-sand hover:bg-coral-100 text-ink-mute hover:text-coral-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center">
                <span className="grid place-items-center w-16 h-16 mx-auto rounded-2xl bg-coral-100 text-coral-500 mb-4">
                  <LogOut className="w-8 h-8" />
                </span>
                <h2 className="font-display text-2xl font-bold text-ink mb-2">¿Seguro que quieres salir?</h2>
                <p className="font-body text-sm text-ink-soft mb-6">
                  Puedes volver a entrar cuando quieras. Si estabas editando tu perfil, guárdalo antes de salir.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <Link
                  to="/mi-cuenta"
                  onClick={() => setLogoutModal(false)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-sky-500 text-white font-heading font-bold shadow-clay hover:shadow-glow-sky transition-all"
                >
                  <User className="w-4 h-4" /> Ir a Mi cuenta
                </Link>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => { logout(); setLogoutModal(false); }}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-coral-500 text-white font-heading font-bold shadow-clay hover:shadow-glow-coral transition-all"
                >
                  <LogOut className="w-4 h-4" /> Sí, salir
                </motion.button>
                <button
                  onClick={() => setLogoutModal(false)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-cream text-ink font-heading font-bold border-2 border-sky-100 hover:bg-sky-50 transition-all"
                >
                  Cancelar
                </button>
              </div>

              <p className="text-center text-[11px] font-body text-ink-mute mt-5">
                Tu sesion se cerrará en este dispositivo.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>, document.body)}
    </header>
  );
};
export default Navbar;