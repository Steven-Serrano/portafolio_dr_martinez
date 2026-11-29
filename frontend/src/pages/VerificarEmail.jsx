import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, Loader2, RefreshCw, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { verificarCodigo as svcVerificar, reenviarCodigo as svcReenviar } from '../services/authService';

export const VerificarEmail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || '';
  const { login: authLogin } = useAuth();
  
  const [codigo, setCodigo] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    const res = await svcVerificar(email, codigo);
    setLoading(false);
    
    if (res.success) {
      authLogin(res.data.user);
      setSuccess('¡Cuenta verificada! Redirigiendo...');
      setTimeout(() => navigate('/mi-cuenta', { replace: true }), 1500);
    } else {
      setError(res.error || 'Codigo invalido o expirado.');
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError('');
    const res = await svcReenviar(email);
    setResending(false);
    if (res.success) {
      setSuccess('Nuevo codigo enviado. Revisa tu correo.');
      setTimeout(() => setSuccess(''), 3000);
    } else {
      setError(res.error || 'Error al reenviar.');
    }
  };

  if (!email) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <div className="clay rounded-3xl p-8 border-2 border-white max-w-md w-full text-center">
          <p className="text-ink-mute font-body mb-4">No se encontro el correo para verificar.</p>
          <button onClick={() => navigate('/login')} className="px-6 py-3 rounded-2xl bg-sky-500 text-white font-heading font-bold">
            Volver al login
          </button>
        </div>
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
        
        <div className="text-center mb-6">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring' }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-sky-400 to-sky-600 text-white mb-4 shadow-glow-sky">
            <ShieldCheck className="w-10 h-10" />
          </motion.div>
          <h1 className="font-display text-3xl font-bold text-ink mb-2">Verifica tu correo</h1>
          <p className="text-ink-mute font-body text-sm">
            Enviamos un codigo de 6 digitos a<br/>
            <strong className="text-ink break-all">{email}</strong>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <input
              type="text"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              className="w-full px-4 py-5 text-center text-3xl font-mono tracking-[0.5em] bg-cream border-2 border-sky-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition-all"
              maxLength={6}
              required
              autoFocus
            />
          </div>
          
          {error && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="px-4 py-3 rounded-2xl bg-coral-50 border border-coral-200 text-coral-500 text-sm font-body text-center">
              {error}
            </motion.div>
          )}
          
          {success && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="px-4 py-3 rounded-2xl bg-mint-50 border border-mint-200 text-mint-600 text-sm font-body text-center inline-flex items-center justify-center gap-2 w-full">
              <CheckCircle className="w-4 h-4" /> {success}
            </motion.div>
          )}

          <motion.button
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={loading || codigo.length !== 6}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-sky-500 to-sky-600 text-white font-heading font-bold text-lg shadow-clay hover:shadow-glow-sky disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verificar cuenta'}
          </motion.button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-xs text-ink-mute mb-3 font-body">¿No recibiste el codigo?</p>
          <button
            onClick={handleResend}
            disabled={resending}
            className="inline-flex items-center gap-2 text-sm font-heading font-bold text-sky-600 hover:text-sky-700 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${resending ? 'animate-spin' : ''}`} />
            {resending ? 'Enviando...' : 'Reenviar codigo'}
          </button>
        </div>

        <div className="mt-6 pt-6 border-t border-sky-100 text-center">
          <button onClick={() => navigate('/login')} className="text-xs text-ink-mute hover:text-sky-600 font-body transition-colors">
            ← Volver al login
          </button>
        </div>
      </motion.div>
    </div>
  );
};
export default VerificarEmail;