import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Mail, AlertCircle, Loader2, Stethoscope } from 'lucide-react';
import { login } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/Logo';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const response = await login({ email, password });

    if (response.success) {
      authLogin(response.data.user, response.data.token);
      navigate('/admin', { replace: true });
    } else {
      setError(response.error);
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-cream to-mint-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decoraciones */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-sky-200 rounded-full opacity-30 blur-3xl"></div>
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-mint-200 rounded-full opacity-30 blur-3xl"></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-5xl bg-white rounded-[2.5rem] shadow-clay border-4 border-white overflow-hidden grid md:grid-cols-2"
      >
        {/* Panel izquierdo - Ilustracion */}
        <div className="hidden md:flex bg-gradient-to-br from-sky-400 to-sky-600 p-12 flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full -ml-24 -mb-24"></div>
          
          <div className="relative z-10">
            <div className="bg-white/20 backdrop-blur-sm p-4 rounded-2xl inline-flex items-center gap-3 mb-8">
              <Stethoscope className="w-8 h-8 text-white" />
              <span className="font-heading font-bold text-white text-lg">Panel Medico</span>
            </div>
            <h2 className="text-3xl font-extrabold text-white mb-4 font-heading">
              Bienvenido, Doctor
            </h2>
            <p className="text-sky-100 font-body leading-relaxed">
              Inicia sesion para gestionar tus publicaciones y compartir conocimiento con mas familias.
            </p>
          </div>

          <div className="relative z-10 mt-12">
            <div className="bg-white/20 backdrop-blur-sm rounded-3xl p-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-lg">
                  <Stethoscope className="w-8 h-8 text-sky-500" />
                </div>
                <div>
                  <p className="font-heading font-bold text-white">Dr. Martinez</p>
                  <p className="text-sky-100 text-sm font-body">Ortopedista Infantil</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Panel derecho - Formulario */}
        <div className="p-8 md:p-12">
          <div className="md:hidden flex justify-center mb-6">
            <Logo />
          </div>
          
          <h2 className="text-2xl font-bold text-center text-slate-800 mb-2 font-heading">Acceso Medico</h2>
          <p className="text-center text-slate-500 mb-8 font-body text-sm">Inicia sesion para gestionar tus publicaciones</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-coral-50 border border-coral-200 text-coral-600 px-4 py-3 rounded-2xl flex items-center gap-3 text-sm font-body"
              >
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                {error}
              </motion.div>
            )}

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2 font-heading">Correo electronico</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-cream border-2 border-sky-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent font-body transition-all"
                  placeholder="admin@drmartinez.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2 font-heading">Contrasena</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-cream border-2 border-sky-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent font-body transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-slate-600 font-body">
                <input type="checkbox" className="rounded border-slate-300" />
                Recordarme
              </label>
              <button type="button" className="text-sky-500 font-bold font-heading hover:text-sky-600">
                Olvidaste tu contrasena?
              </button>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={isLoading}
              className="w-full py-4 bg-sky-500 text-white rounded-2xl font-heading font-bold text-lg shadow-clay hover:shadow-clay-hover hover:bg-sky-600 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                'Iniciar sesion'
              )}
            </motion.button>
          </form>
          
          <p className="text-center text-xs text-slate-400 mt-6 font-body">
            Sistema seguro protegido por encriptacion de extremo a extremo.
          </p>
        </div>
      </motion.div>
    </div>
  );
};
