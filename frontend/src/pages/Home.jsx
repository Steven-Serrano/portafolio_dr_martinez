import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Hero } from '../components/Hero';
import { SpecialtiesBento } from '../components/SpecialtiesBento';
import { AboutSection } from '../components/AboutSection';
import { TimelineSection } from '../components/TimelineSection';
import { BlogSection } from '../components/BlogSection';
import { ContactSection } from '../components/ContactSection';
import { Marquee } from '../components/ui/Marquee';
import { DOCTOR } from '../data/doctor';

const marqueeItems = [
  'Método Ponseti',
  ...DOCTOR.sociedades.map((s) => s.siglas),
  'AO Foundation · Faculty',
  'Formado en la UFRJ · Brasil',
  'Magíster en Educación Médica',
  'Más de 15 años de experiencia',
];

export const Home = () => {
  const location = useLocation();
  useEffect(() => {
    const target = location.state?.scrollTo;
    if (target) {
      const el = document.getElementById(target);
      if (el) { const t = setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); return () => clearTimeout(t); }
    }
  }, [location.state]);
  return (
    <>
      <Hero />
      <div className="bg-cream border-y-2 border-dashed border-sky-200/70"><Marquee items={marqueeItems} /></div>
      <SpecialtiesBento />
      <AboutSection />
      <TimelineSection />
      <BlogSection />
      <ContactSection />
    </>
  );
};
export default Home;