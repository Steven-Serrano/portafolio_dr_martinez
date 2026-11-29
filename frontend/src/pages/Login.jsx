import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Mail, User, AlertCircle, Loader2, Stethoscope, Heart, Eye, EyeOff, ArrowLeft, Sparkles } from 'lucide-react';
import { login, register, loginWithGoogle } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/Logo';
import { GoogleLogin } from '@react-oauth/google';
import { cn } from '../utils/cn';

const emptyLogin = { email: '', password: '' };
const emptyReg = { nombre: '', email: '', password: '', confirm: '' };

export const Login = () => {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState(emptyLogin);
  const [reg, setReg] = useState(emptyReg);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [busy, setBusy] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { login: authLogin, register: authRegister } = useAuth();
  const from = location.state?.from?.pathname || '/';

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setError(''); };
  const setR = (k) => (e) => { setReg((f) => ({ ...f, [k]: e.target.value })); setError(''); };

  const doLogin = async (e) => {
    e.preventDefault(); setError(''); setOk(''); setBusy(true);
    const res = await login(form);
    setBusy(false);
    if (res.success) {
      authLogin(res.data.user);
      navigate(res.data.user.role === 'admin' ? from : '/', { replace: true });
    } else {
      if (res.error && res.error.includes('GOOGLE_ACCOUNT')) {
        setError('Este correo ya está registrado con Google. Usa el boton "Continuar con Google".');
      } else {
        setError(res.error);
      }
    }
  };

  const doRegister = async (e) => {
    e.preventDefault(); setError(''); setOk(''); setBusy(true);
    const res = await register(reg);
    setBusy(false);
    if (res.success) {
      setOk('¡Cuenta creada! Revisa tu correo para verificarla.');
      setTimeout(() => navigate('/verificar', { state: { email: res.data.email || reg.email } }), 1400);
    } else {
      if (res.error && res.error.includes('GOOGLE_ACCOUNT')) {
        setError('Este correo ya está registrado con Google. Usa el boton "Continuar con Google".');
      } else {
        setError(res.error);
      }
    }
  };

  const doGoogle = async (credentialResponse) => {
    setError(''); setOk(''); setBusy(true);
    const res = await loginWithGoogle(credentialResponse.credential);
    setBusy(false);
    if (res.success) {
      const u = res.data.user;
      authLogin(u);
      navigate(u && u.role === 'admin' ? from : '/', { replace: true });
    } else setError(res.error);
  };

  const inputCls = 'w-full pl-12 pr-11 py-3.5 bg-cream border-2 border-sky-100 rounded-2xl font-body text-ink placeholder:text-ink-mute focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition-all';

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-cream to-mint-50 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-16 left-8 w-40 h-40 bg-sky-200 rounded-full opacity-30 blur-3xl animate-drift" aria-hidden="true" />
      <div className="absolute bottom-16 right-8 w-48 h-48 bg-mint-200 rounded-full opacity-30 blur-3xl animate-drift" aria-hidden="true" />

      <motion.div initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 16 }}
        className="relative w-full max-w-5xl bg-white rounded-[2.5rem] shadow-clay-lg border-4 border-white overflow-hidden grid md:grid-cols-2">

        {/* Panel izquierdo (marca) */}
        <div className="hidden md:flex bg-gradient-to-br from-sky-500 to-sky-700 p-10 flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full" aria-hidden="true" />
          <div className="absolute -bottom-20 -left-10 w-52 h-52 bg-white/10 rounded-full" aria-hidden="true" />
          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-2 text-sky-100 hover:text-white font-heading font-bold text-sm mb-8">
              <ArrowLeft className="w-4 h-4" /> Volver al sitio
            </Link>
            <div className="bg-white/15 backdrop-blur p-3 rounded-2xl inline-flex items-center gap-3 mb-6">
              <Stethoscope className="w-7 h-7 text-white" />
              <span className="font-display font-bold text-white text-lg">Portal del consultorio</span>
            </div>
            <h2 className="text-3xl font-extrabold text-white mb-3 font-display leading-tight">
              {mode === 'login' ? 'Bienvenido de nuevo' : 'Únete a la comunidad'}
            </h2>
            <p className="text-sky-100 font-body leading-relaxed">
              {mode === 'login'
                ? 'El doctor comparte consejos; pacientes y cuidadores leen, comentan y dan like a los consejos.'
                : 'Crea tu cuenta de paciente para guardar tus favoritos y, muy pronto, comentar y dar like a los artículos del Dr. Martínez.'}
            </p>
          </div>
          <div className="relative z-10 mt-8 flex items-center gap-3 bg-white/15 backdrop-blur rounded-3xl p-4">
            <span className="grid place-items-center w-12 h-12 rounded-2xl bg-white text-sky-600"><Heart className="w-6 h-6" /></span>
            <div>
              <p className="font-display font-bold text-white text-sm">Cuidado con metodo y calidez</p>
              <p className="text-sky-100 text-xs font-body">Ortopedia Infantil · Barranquilla</p>
            </div>
          </div>
        </div>

        {/* Panel derecho (formulario) */}
        <div className="p-7 md:p-10">
          <div className="md:hidden flex justify-center mb-6"><Logo /></div>

          {/* Tabs de rol */}
          <div className="flex gap-2 p-1.5 bg-cream rounded-2xl mb-6 border border-sky-100">
            {[{ id: 'login', label: 'Ingresar', icon: <Lock className="w-4 h-4" /> },
              { id: 'register', label: 'Crear cuenta', icon: <User className="w-4 h-4" /> }].map((t) => (
              <button key={t.id} onClick={() => { setMode(t.id); setError(''); setOk(''); }}
                className={cn('flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl font-heading font-bold text-sm transition-all',
                  mode === t.id ? 'bg-sky-500 text-white shadow-clay-sm' : 'text-ink-soft hover:text-sky-600')}>
                {t.icon}{t.label}
              </button>
            ))}
          </div>

          <h1 className="font-display text-2xl font-bold text-ink mb-1">
            {mode === 'login' ? 'Acceso para pacientes y cuidadores' : 'Crea tu cuenta'}
          </h1>

          <AnimatePresence mode="wait">
            {(error || ok) && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                className={cn('mb-5 px-4 py-3 rounded-2xl flex items-center gap-3 text-sm font-body border',
                  ok ? 'bg-mint-50 border-mint-200 text-mint-600' : 'bg-coral-50 border-coral-200 text-coral-500')}>
                {ok ? <Sparkles className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
                <span>{ok || error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {mode === 'login' ? (
            <form onSubmit={doLogin} className="space-y-4">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="email" value={form.email} onChange={set('email')} className={inputCls} placeholder="Correo electrónico" required autoComplete="email" />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type={showPass ? 'text' : 'password'} value={form.password} onChange={set('password')} className={inputCls} placeholder="Contraseña" required autoComplete="current-password" />
                <button type="button" onClick={() => setShowPass((s) => !s)} aria-label="Mostrar contraseña"
                  className="absolute right-3 top-1/2 -translate-y-1/2 grid place-items-center w-8 h-8 rounded-xl hover:bg-sand text-ink-mute">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled={busy}
                className="w-full py-4 bg-sky-500 text-white rounded-2xl font-heading font-bold text-lg shadow-clay hover:shadow-glow-sky disabled:opacity-70 flex items-center justify-center gap-2">
                {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Iniciar sesion'}
              </motion.button>
            </form>
          ) : (
            <form onSubmit={doRegister} className="space-y-4">
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="text" value={reg.nombre} onChange={setR('nombre')} className={inputCls} placeholder="Tu nombre completo" required />
              </div>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="email" value={reg.email} onChange={setR('email')} className={inputCls} placeholder="Correo electrónico" required autoComplete="email" />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type={showPass ? 'text' : 'password'} value={reg.password} onChange={setR('password')} className={inputCls} placeholder="Contraseña (mín. 6 caracteres)" required autoComplete="new-password" />
                <button type="button" onClick={() => setShowPass((s) => !s)} aria-label="Mostrar contraseña"
                  className="absolute right-3 top-1/2 -translate-y-1/2 grid place-items-center w-8 h-8 rounded-xl hover:bg-sand text-ink-mute">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type={showPass ? 'text' : 'password'} value={reg.confirm} onChange={setR('confirm')} className={inputCls} placeholder="Repite la contraseña" required autoComplete="new-password" />
              </div>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled={busy}
                className="w-full py-4 bg-mint-500 text-white rounded-2xl font-heading font-bold text-lg shadow-clay hover:shadow-glow-mint disabled:opacity-70 flex items-center justify-center gap-2">
                {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Crear mi cuenta'}
              </motion.button>
            </form>
          )}

          {/* Separador + Google */}
          <div className="mt-6">
            <div className="flex items-center gap-3 my-4">
              <span className="flex-1 h-px bg-sky-100" />
              <span className="text-xs text-ink-mute font-body">o continúa con</span>
              <span className="flex-1 h-px bg-sky-100" />
            </div>
            <div className="flex justify-center">
              <GoogleLogin
                onSuccess={doGoogle}
                onError={() => setError('No se pudo iniciar con Google.')}
                theme="outline"
                size="large"
                shape="pill"
                text="continue_with"
                locale="es"
              />
            </div>
            {mode === 'login' && (
              <p className="text-center mt-4">
                <Link to="/forgot-password" className="text-xs text-sky-600 font-heading font-bold hover:underline">
                  ¿Olvidaste tu contraseña?
                </Link>
              </p>
            )}
          </div>

          {/* Footer de cambio de modo */}
          <p className="text-center text-xs text-ink-mute mt-6 font-body">
            {mode === 'login' ? (
              <>¿No tienes cuenta? <button onClick={() => { setMode('register'); setError(''); }} className="text-sky-600 font-bold">Regístrate aqui</button></>
            ) : (
              <>¿Ya tienes cuenta? <button onClick={() => { setMode('login'); setError(''); }} className="text-sky-600 font-bold">Inicia sesion</button></>
            )}
          </p>

          <p className="text-center text-[11px] text-ink-mute mt-4 font-body leading-relaxed">
            Al continuar, aceptas nuestros <Link to="/terminos" className="text-sky-600 hover:underline">Terminos y Condiciones</Link> y la <Link to="/privacidad" className="text-sky-600 hover:underline">Política de Privacidad</Link>.
          </p>
        </div>
      </motion.div>
    </div>
  );
};
export default Login;