import { Hero } from '../components/Hero';
import { SpecialtiesBento } from '../components/SpecialtiesBento';
import { Marquee } from '../components/ui/Marquee';
import { DOCTOR } from '../data/doctor';

const marqueeItems = [
  'Metodo Ponseti',
  ...DOCTOR.sociedades.map((s) => s.siglas),
  'AO Foundation - Faculty',
  'Formado en la UFRJ - Brasil',
  'Magister en Educacion Medica',
  'Mas de 15 anos de experiencia',
];

export const Home = () => (
  <>
    <Hero />
    <div className="bg-cream border-y-2 border-dashed border-sky-200/70"><Marquee items={marqueeItems} /></div>
    <SpecialtiesBento />
  </>
);
export default Home;