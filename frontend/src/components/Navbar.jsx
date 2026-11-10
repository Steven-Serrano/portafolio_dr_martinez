import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, CalendarDays, LogIn, LayoutDashboard, User } from 'lucide-react';
import { Logo } from './Logo';
import { Button } from './ui/Button';
import { NAV_LINKS, SOCIALS } from '../utils/constants';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import { useAuth } from '../context/AuthContext';
import { cn } from '../utils/cn';

export const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('inicio');
  const { user, isAdmin, isParent, logout } = useAuth();
  const { progress } = useScrollProgress();
  const scrolled = progress > 0.015;
  const location = useLocation();
  useLockBodyScroll(open);

  useEffect(() => {
    const ids = NAV_LINKS.map((l) => l.href.replace('#', ''));
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!els.length) return;
    const obs = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [location.pathname]);

  const go = (e, href) => { e.preventDefault(); setOpen(false); const el = document.querySelector(href); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  return (
    <header className={cn('fixed top-0 inset-x-0 z-50 transition-all duration-300', scrolled ? 'py-2' : 'py-4')}>
      <div className="max-w-7xl mx-auto px-4">
        <nav className={cn('flex items-center justify-between rounded-3xl px-4 md:px-6 transition-all duration-300', scrolled ? 'glass py-2.5 shadow-clay' : 'bg-transparent py-3')}>
          <Link to="/" onClick={(e) => go(e, '#inicio')} aria-label="Ir al inicio"><Logo size="sm" /></Link>

          <ul className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((l) => {
              const id = l.href.replace('#', ''); const isActive = active === id;
              return (
                <li key={l.href}>
                  <a href={l.href} onClick={(e) => go(e, l.href)} className={cn('relative block px-4 py-2 rounded-xl font-heading font-semibold text-sm transition-colors', isActive ? 'text-sky-600' : 'text-ink-soft hover:text-ink')}>
                    {isActive && <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-xl bg-sky-100" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
                    {l.name}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="hidden lg:flex items-center gap-2">
            {user ? (
              <>
                {isAdmin && <Link to="/admin"><Button variant="ghost" size="sm" iconLeft={<LayoutDashboard className="w-4 h-4" />}>Dashboard</Button></Link>}
                {isParent && <Link to="/mi-cuenta"><Button variant="ghost" size="sm" iconLeft={<User className="w-4 h-4" />}>Mi cuenta</Button></Link>}
                <Button variant="coral" size="sm" onClick={logout} iconLeft={<LogIn className="w-4 h-4 rotate-180" />}>Salir</Button>
              </>
            ) : (
              <>
                <Button href={SOCIALS.whatsapp} target="_blank" rel="noopener" variant="clay" size="sm" iconLeft={<CalendarDays className="w-4 h-4" />}>Agendar cita</Button>
                <Link to="/login"><Button variant="ghost" size="sm" iconLeft={<LogIn className="w-4 h-4" />}>Acceso médico</Button></Link>
              </>
            )}
          </div>

          <button className="lg:hidden p-2 rounded-xl bg-paper shadow-clay-sm" onClick={() => setOpen(true)} aria-label="Abrir menú"><Menu className="w-6 h-6 text-ink" /></button>
        </nav>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} />
            <motion.aside initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 34 }}
              className="fixed top-0 right-0 z-50 h-full w-[78%] max-w-sm bg-paper shadow-clay-lg p-6 flex flex-col lg:hidden">
              <div className="flex items-center justify-between mb-8">
                <Logo size="sm" showText={false} />
                <button className="p-2 rounded-xl bg-sand" onClick={() => setOpen(false)} aria-label="Cerrar menú"><X className="w-6 h-6" /></button>
              </div>
              <ul className="flex flex-col gap-2 flex-1">
                {NAV_LINKS.map((l) => (
                  <li key={l.href}><a href={l.href} onClick={(e) => go(e, l.href)} className="block px-4 py-3 rounded-2xl font-heading font-bold text-lg text-ink hover:bg-sky-50 hover:text-sky-600 transition-colors">{l.name}</a></li>
                ))}
              </ul>
              <div className="flex flex-col gap-3 mt-6">
                {user ? (
                  <>
                    {isAdmin && <Link to="/admin" onClick={() => setOpen(false)}><Button variant="clay" size="md" className="w-full" iconLeft={<LayoutDashboard className="w-5 h-5" />}>Dashboard</Button></Link>}
                    {isParent && <Link to="/mi-cuenta" onClick={() => setOpen(false)}><Button variant="clay" size="md" className="w-full" iconLeft={<User className="w-5 h-5" />}>Mi cuenta</Button></Link>}
                    <Button variant="coral" size="md" className="w-full" onClick={() => { logout(); setOpen(false); }} iconLeft={<LogIn className="w-5 h-5 rotate-180" />}>Salir</Button>
                  </>
                ) : (
                  <>
                    <Button href={SOCIALS.whatsapp} target="_blank" rel="noopener" variant="clay" size="md" iconLeft={<CalendarDays className="w-5 h-5" />}>Agendar cita</Button>
                    <Link to="/login" onClick={() => setOpen(false)}><Button variant="soft" size="md" className="w-full" iconLeft={<LogIn className="w-5 h-5" />}>Acceso médico</Button></Link>
                  </>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};
export default Navbar;