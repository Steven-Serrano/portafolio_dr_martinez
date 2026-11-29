import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { forgotPassword } from '../services/authService';

export const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await forgotPassword(email);
    setLoading(false);
    if (res.success) {
      setSent(true);
    } else {
      setError(res.error || 'Error al procesar la solicitud.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-cream to-mint-50 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-16 left-8 w-40 h-40 bg-sky-200 rounded-full opacity-30 blur-3xl animate-drift" aria-hidden="true" />
      <div className="absolute bottom-16 right-8 w-48 h-48 bg-mint-200 rounded-full opacity-30 blur-3xl animate-drift" aria-hidden="true" />

      <motion.div initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 16 }}
        className="relative clay rounded-[2.5rem] p-8 md:p-10 border-4 border-white max-w-md w-full shadow-clay-lg">
        
        <Link to="/login" className="inline-flex items-center gap-2 text-sky-600 hover:text-sky-700 font-heading font-bold text-sm mb-6">
          <ArrowLeft className="w-4 h-4" /> Volver al login
        </Link>

        <div className="text-center mb-6">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring' }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-sky-400 to-sky-600 text-white mb-4 shadow-glow-sky">
            <Mail className="w-10 h-10" />
          </motion.div>
          <h1 className="font-display text-3xl font-bold text-ink mb-2">¿Olvidaste tu contraseña?</h1>
          <p className="text-ink-mute font-body text-sm">
            Ingresa tu correo y te enviaremos instrucciones para restablecerla.
          </p>
        </div>

        {sent ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-mint-100 text-mint-600">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h2 className="font-display text-xl font-bold text-ink">Revisa tu correo</h2>
            <p className="text-ink-mute font-body text-sm">
              Si <strong>{email}</strong> está registrado, recibirás un enlace para restablecer tu contraseña.
            </p>
            <p className="text-xs text-ink-mute font-body">
              El enlace expira en 15 minutos. Revisa tambien la carpeta de spam.
            </p>
            <button onClick={() => { setSent(false); setEmail(''); }} className="text-sm text-sky-600 font-heading font-bold hover:underline">
              Enviar a otro correo
            </button>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-cream border-2 border-sky-100 rounded-2xl font-body text-ink placeholder:text-ink-mute focus:outline-none focus:ring-2 focus:ring-sky-400"
                placeholder="Correo electrónico"
                required
                autoComplete="email"
              />
            </div>

            {error && (
              <div className="px-4 py-3 rounded-2xl bg-coral-50 border border-coral-200 text-coral-500 text-sm font-body inline-flex items-center gap-2">
                <AlertCircle className="w-4 h-4" /> {error}
              </div>
            )}

            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={loading}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-sky-500 to-sky-600 text-white font-heading font-bold text-lg shadow-clay hover:shadow-glow-sky disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Enviar instrucciones'}
            </motion.button>
          </form>
        )}
      </motion.div>
    </div>
  );
};
export default ForgotPassword;