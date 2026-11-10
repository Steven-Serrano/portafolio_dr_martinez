import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { PublicLayout } from './components/PublicLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Home } from './pages/Home';
import { BlogPage } from './components/BlogPage';
import { PostDetail } from './pages/PostDetail';
import { ParentProfile } from './pages/ParentProfile';
import { Login } from './pages/Login';
import { AdminDashboard } from './pages/AdminDashboard';
import { Logo } from './components/Logo';
import { Button } from './components/ui/Button';

const NotFound = () => (
  <div className="aurora grain min-h-screen flex items-center justify-center p-6">
    <motion.div initial={{ opacity: 0, y: 20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 120, damping: 16 }} className="clay w-full max-w-md p-10 text-center">
      <span className="grid place-items-center w-16 h-16 mx-auto rounded-3xl bg-sky-500 text-white shadow-glow-sky mb-6 animate-bounce-soft"><Sparkles className="w-8 h-8" /></span>
      <Logo className="justify-center mb-6" showText={false} size="md" />
      <h1 className="font-display text-3xl font-bold text-ink">Página no encontrada</h1>
      <p className="mt-3 text-ink-soft font-body">El enlace puede estar roto o la página se movió.</p>
      <div className="mt-8"><Button href="/" variant="soft">Volver al inicio</Button></div>
    </motion.div>
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<PostDetail />} />
          <Route path="/mi-cuenta" element={<ProtectedRoute roles={['parent', 'admin']}><ParentProfile /></ProtectedRoute>} />
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}