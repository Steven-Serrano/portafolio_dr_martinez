import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, ArrowLeft, Loader2, CheckCircle, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { resetPassword } from '../services/authService';

export const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [invalidToken, setInvalidToken] = useState(false);

  useEffect(() => {
    if (!token) setInvalidToken(true);
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    setLoading(true);
    const res = await resetPassword(token, password);
    setLoading(false);
    if (res.success) {
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } else {
      if (res.error && res.error.toLowerCase().includes('token')) {
        setInvalidToken(true);
      } else {
        setError(res.error || 'Error al restablecer.');
      }
    }
  };

  if (invalidToken) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-cream to-mint-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="clay rounded-[2.5rem] p-8 md:p-10 border-4 border-white max-w-md w-full shadow-clay-lg text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-coral-100 text-coral-500 mb-4">
            <AlertCircle className="w-10 h-10" />
          </div>
          <h1 className="font-display text-2xl font-bold text-ink mb-2">Enlace inválido o expirado</h1>
          <p className="text-ink-mute font-body text-sm mb-6">
            Este enlace ya no es válido. Solicita uno nuevo.
          </p>
          <Link to="/forgot-password" className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-sky-500 text-white font-heading font-bold shadow-clay">
            Solicitar nuevo enlace
          </Link>
        </motion.div>
      </div>
    );
  }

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
            className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-mint-400 to-mint-600 text-white mb-4 shadow-glow-mint">
            <Lock className="w-10 h-10" />
          </motion.div>
          <h1 className="font-display text-3xl font-bold text-ink mb-2">Nueva contraseña</h1>
          <p className="text-ink-mute font-body text-sm">
            Crea una contraseña segura para tu cuenta.
          </p>
        </div>

        {success ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-mint-100 text-mint-600">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h2 className="font-display text-xl font-bold text-ink">¡Contraseña actualizada!</h2>
            <p className="text-ink-mute font-body text-sm">
              Redirigiendo al login...
            </p>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-11 py-3.5 bg-cream border-2 border-sky-100 rounded-2xl font-body text-ink placeholder:text-ink-mute focus:outline-none focus:ring-2 focus:ring-sky-400"
                placeholder="Nueva contraseña (mín. 6 caracteres)"
                required
                autoComplete="new-password"
              />
              <button type="button" onClick={() => setShowPass((s) => !s)} aria-label="Mostrar contraseña"
                className="absolute right-3 top-1/2 -translate-y-1/2 grid place-items-center w-8 h-8 rounded-xl hover:bg-sand text-ink-mute">
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type={showPass ? 'text' : 'password'}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-cream border-2 border-sky-100 rounded-2xl font-body text-ink placeholder:text-ink-mute focus:outline-none focus:ring-2 focus:ring-sky-400"
                placeholder="Repite la contraseña"
                required
                autoComplete="new-password"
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
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-mint-500 to-mint-600 text-white font-heading font-bold text-lg shadow-clay hover:shadow-glow-mint disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Guardar nueva contraseña'}
            </motion.button>
          </form>
        )}
      </motion.div>
    </div>
  );
};
export default ResetPassword;