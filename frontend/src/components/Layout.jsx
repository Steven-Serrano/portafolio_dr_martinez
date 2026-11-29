import { Outlet, Link, useLocation } from 'react-router-dom';
import { Logo } from './Logo';
import { Menu, X, LogIn, LogOut, Calendar } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

export const Layout = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();

  const navLinks = [
    { name: 'Inicio', path: '/' },
    { name: 'Especialidades', path: '/#especialidades' },
    { name: 'Sobre mi', path: '/#sobre-mi' },
    { name: 'Blog', path: '/#blog' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 bg-cream/90 backdrop-blur-md border-b border-sky-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <Link to="/">
              <Logo size="small" />
            </Link>

            <nav className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`font-heading font-semibold transition-colors ${
                    location.pathname === link.path ? 'text-sky-600' : 'text-slate-600 hover:text-sky-500'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              {user ? (
                <>
                  <Link to="/admin" className="font-heading font-semibold text-slate-600 hover:text-sky-500">
                    Dashboard
                  </Link>
                  <button
                    onClick={logout}
                    className="flex items-center gap-2 px-4 py-2 bg-coral-300 text-white rounded-2xl font-heading font-bold shadow-clay-sm hover:shadow-clay transition-all active:scale-95"
                  >
                    <LogOut className="w-4 h-4" />
                    Salir
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center gap-2 px-5 py-2.5 bg-sky-500 text-white rounded-2xl font-heading font-bold shadow-clay-sm hover:shadow-clay hover:bg-sky-600 transition-all active:scale-95"
                >
                  <LogIn className="w-4 h-4" />
                  Acceso Medico
                </Link>
              )}
            </nav>

            <button className="md:hidden p-2" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white border-t border-sky-100 px-4 py-4 space-y-3"
            >
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="block font-heading font-semibold text-slate-600 py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              {user ? (
                <>
                  <Link to="/admin" className="block font-heading font-semibold text-sky-500 py-2" onClick={() => setIsMenuOpen(false)}>Dashboard</Link>
                  <button onClick={() => { logout(); setIsMenuOpen(false); }} className="block font-heading font-semibold text-coral-400 py-2">Salir</button>
                </>
              ) : (
                <Link to="/login" className="block font-heading font-semibold text-sky-500 py-2" onClick={() => setIsMenuOpen(false)}>Acceso Medico</Link>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-grow">
        <Outlet />
      </main>

      <footer className="bg-gradient-to-br from-sky-50 to-cream pt-16 pb-8 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div>
              <Logo className="mb-4" />
              <p className="text-slate-600 font-body text-sm leading-relaxed">
                Cuidando el desarrollo y la movilidad de tus hijos con un enfoque humano, profesional y lleno de empatia.
              </p>
            </div>
            <div>
              <h4 className="font-heading font-bold text-slate-800 mb-4">Contacto</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>Barranquilla, Colombia</li>
                <li>Calle 34 # 11-14</li>
                <li>323 324 0233</li>
                <li>joseimartinezs1977@hotmail.com</li>
              </ul>
            </div>
            <div>
              <h4 className="font-heading font-bold text-slate-800 mb-4">Sociedades</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>SCCOT - Miembro Titular</li>
                <li>SOCOIN - Miembro Titular</li>
                <li>AO Foundation - Faculty</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-sky-100 pt-6 text-center">
            <p className="text-slate-500 font-body text-xs">
              &copy; {new Date().getFullYear()} Dr. Jose Ignacio Martinez Suarez. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
