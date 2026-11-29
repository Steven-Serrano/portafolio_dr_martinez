import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { PublicLayout } from './components/PublicLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Home } from './pages/Home';
import { Logo } from './components/Logo';
import { Button } from './components/ui/Button';
import { ToastProvider } from './components/ui/Toast';
import { GoogleOAuthProvider } from '@react-oauth/google';

const BlogPage       = lazy(function () { return import('./components/BlogPage'); });
const PostDetail     = lazy(function () { return import('./pages/PostDetail'); });
const Profile  = lazy(function () { return import('./pages/Profile'); });
const Login          = lazy(function () { return import('./pages/Login'); });
const ForgotPassword   = lazy(function () { return import('./pages/ForgotPassword'); });
const ResetPassword    = lazy(function () { return import('./pages/ResetPassword'); });
const VerificarEmail   = lazy(function () { return import('./pages/VerificarEmail'); });
const AdminDashboard = lazy(function () { return import('./pages/AdminDashboard'); });
const PrivacyPage    = lazy(function () { return import('./pages/PrivacyPage'); });
const TerminosPage     = lazy(function () { return import('./pages/Terminos'); });
const SobreMiPage    = lazy(function () { return import('./pages/SobreMiPage'); });
const TestimoniosPage= lazy(function () { return import('./pages/TestimoniosPage'); });
const PreguntasPage  = lazy(function () { return import('./pages/PreguntasPage'); });
const ContactoPage   = lazy(function () { return import('./pages/ContactoPage'); });

const Loader = function () {
  return (
    <div className="min-h-screen grid place-items-center bg-cream">
      <div className="flex flex-col items-center gap-3">
        <div className="w-12 h-12 rounded-full border-4 border-sky-200 border-t-sky-500 animate-spin" />
        <p className="font-heading font-bold text-ink-mute text-sm">Cargando...</p>
      </div>
    </div>
  );
};

const NotFound = function () {
  return (
    <div className="aurora grain min-h-screen flex items-center justify-center p-6">
      <motion.div initial={{ opacity: 0, y: 20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 16 }} className="clay w-full max-w-md p-10 text-center">
        <span className="grid place-items-center w-16 h-16 mx-auto rounded-3xl bg-sky-500 text-white shadow-glow-sky mb-6 animate-bounce-soft"><Sparkles className="w-8 h-8" /></span>
        <Logo className="justify-center mb-6" showText={false} size="md" />
        <h1 className="font-display text-3xl font-bold text-ink">Pagina no encontrada</h1>
        <p className="mt-3 text-ink-soft font-body">El enlace puede estar roto o la pagina se movio.</p>
        <div className="mt-8"><Button href="/" variant="soft">Volver al inicio</Button></div>
      </motion.div>
    </div>
  );
};

export default function App() {
  return (
    <ToastProvider>
      <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <BrowserRouter>
        <Suspense fallback={<Loader />}>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<PostDetail />} />
              <Route path="/privacidad" element={<PrivacyPage />} />`n              <Route path="/terminos" element={<TerminosPage />} />
              <Route path="/sobre-mi" element={<SobreMiPage />} />
              <Route path="/testimonios" element={<TestimoniosPage />} />
              <Route path="/preguntas" element={<PreguntasPage />} />
              <Route path="/contacto" element={<ContactoPage />} />
              <Route path="/mi-cuenta" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            </Route>
            <Route path="/login" element={<Login />} />`n            <Route path="/forgot-password" element={<ForgotPassword />} />`n            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/verificar" element={<VerificarEmail />} />
            <Route path="/admin" element={<ProtectedRoute roles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
      </GoogleOAuthProvider>
    </ToastProvider>
  );
}