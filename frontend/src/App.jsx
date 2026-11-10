import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { PublicLayout } from './components/PublicLayout';
import { Home } from './pages/Home';
import { Logo } from './components/Logo';
import { Button } from './components/ui/Button';

const Placeholder = ({ title, phase }) => (
  <div className="aurora grain min-h-screen flex items-center justify-center p-6">
    <motion.div initial={{ opacity: 0, y: 20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 120, damping: 16 }} className="clay w-full max-w-md p-10 text-center">
      <span className="grid place-items-center w-16 h-16 mx-auto rounded-3xl bg-sky-500 text-white shadow-glow-sky mb-6 animate-bounce-soft"><Sparkles className="w-8 h-8" /></span>
      <Logo className="justify-center mb-6" showText={false} size="md" />
      <h1 className="font-display text-3xl font-bold text-ink">{title}</h1>
      <p className="mt-3 text-ink-soft font-body">Esta pantalla se construye en la <strong className="text-sky-600">{phase}</strong> del plan por fases.</p>
      <div className="mt-8"><Button href="/" variant="soft">Volver al inicio</Button></div>
    </motion.div>
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicLayout />}><Route index element={<Home />} /></Route>
        <Route path="/login" element={<Placeholder title="Acceso medico" phase="Fase 4" />} />
        <Route path="/admin" element={<Placeholder title="Panel de administracion" phase="Fase 6" />} />
        <Route path="*" element={<Placeholder title="Pagina no encontrada" phase="Fase 7" />} />
      </Routes>
    </BrowserRouter>
  );
}