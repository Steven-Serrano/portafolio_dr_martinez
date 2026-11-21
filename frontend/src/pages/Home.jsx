import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, UserRound, MessageCircleHeart, HelpCircle, BookOpen, CalendarDays, MessageCircle } from 'lucide-react';
import { Hero } from '../components/Hero';
import { SpecialtiesBento } from '../components/SpecialtiesBento';
import { BlogSection } from '../components/BlogSection';
import { Marquee } from '../components/ui/Marquee';
import { Button } from '../components/ui/Button';
import { DOCTOR } from '../data/doctor';
import { SOCIALS } from '../utils/constants';
import { useContacto } from '../context/ConfigContext';
const marqueeItems = ['Metodo Ponseti', ...DOCTOR.sociedades.map((s) => s.siglas), 'AO Foundation - Faculty', 'Formado en la UFRJ - Brasil', 'Mas de 15 años de experiencia'];
const EXPLORA = [
  { to: '/sobre-mi', icon: UserRound, t: 'Conoce al doctor', d: 'Formacion, trayectoria y filosofia de cuidado.' },
  { to: '/testimonios', icon: MessageCircleHeart, t: 'Testimonios', d: 'Experiencias reales de familias.' },
  { to: '/preguntas', icon: HelpCircle, t: 'Preguntas', d: 'Las dudas que mas nos consultan.' },
  { to: '/blog', icon: BookOpen, t: 'Blog', d: 'Articulos, videos y galerias.' },
];
export const Home = () => {
  const ct = useContacto();
  const location = useLocation();
  useEffect(() => { const t = location.state?.scrollTo; if (t) { const el = document.getElementById(t); if (el) { const s = setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 80); return () => clearTimeout(s); } } }, [location.state]);
  return (
    <>
      <Hero />
      <div className="bg-cream border-y-2 border-dashed border-sky-200/70"><Marquee items={marqueeItems} /></div>
      <SpecialtiesBento />
      <section className="relative bg-gradient-to-b from-paper to-cream py-16 md:py-20 overflow-hidden grain">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="font-heading font-bold text-sky-600 text-sm uppercase tracking-wide mb-1">consultorio </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-ink mb-8">Explora el consultorio</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {EXPLORA.map((e, i) => (
              <motion.div key={e.to} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}>
                <Link to={e.to} className="group clay rounded-3xl p-6 border-2 border-white shadow-clay-sm hover:shadow-clay h-full flex flex-col transition-all hover:-translate-y-1">
                  <span className="grid place-items-center w-12 h-12 rounded-2xl bg-sky-100 text-sky-600 mb-4 group-hover:bg-sky-500 group-hover:text-white transition-colors"><e.icon className="w-6 h-6" /></span>
                  <h3 className="font-display font-bold text-ink text-lg mb-1">{e.t}</h3>
                  <p className="font-body text-sm text-ink-soft flex-grow">{e.d}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-heading font-bold text-sky-600">Entrar <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      <BlogSection />
      <section className="relative py-16 md:py-20 bg-gradient-to-br from-sky-500 via-sky-600 to-sky-700 overflow-hidden">
        <div className="absolute inset-0 opacity-10" aria-hidden="true" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-3">Listos para cuidar a tu hijo o hija</h2>
          <p className="font-body text-sky-100 mb-8 max-w-xl mx-auto">Agenda una valoracion o escribenos tus dudas. Respondemos en menos de 24 horas habiles.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button href={ct.waUrl} target="_blank" rel="noopener" variant="clay" size="lg" iconLeft={<CalendarDays className="w-5 h-5" />}>Agendar por WhatsApp</Button>
            <Link to="/contacto"><Button variant="ghost" size="lg" className="bg-white/10 text-white border-white/30 hover:bg-white/20" iconLeft={<MessageCircle className="w-5 h-5" />}>Ir a contacto</Button></Link>
          </div>
        </div>
      </section>
    </>
  );
};
export default Home;