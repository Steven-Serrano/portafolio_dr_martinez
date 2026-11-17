import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { X, LogIn, UserPlus, Heart, MessageCircle } from 'lucide-react';
import { Logo } from '../Logo';

export const LoginGateModal = function (props) {
    const open = props.open;
    const onClose = props.onClose;
    const reason = props.reason || 'like';
    const navigate = useNavigate();

    const go = function (mode) {
        onClose();
        navigate('/login', { state: { from: { pathname: window.location.pathname }, mode: mode } });
    };

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.92, y: 24 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.92, y: 24 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                        onClick={function (e) { e.stopPropagation(); }}
                        className="relative w-full max-w-[440px] clay rounded-[2rem] p-7 border-4 border-white shadow-clay-lg"
                    >
                        <button onClick={onClose} aria-label="Cerrar"
                            className="absolute top-4 right-4 grid place-items-center w-9 h-9 rounded-xl bg-sand hover:bg-coral-100 text-ink-mute hover:text-coral-500 transition-colors">
                            <X className="w-4 h-4" />
                        </button>
                        <div className="flex justify-center mb-5"><Logo showText={false} size="md" /></div>
                        <span className="grid place-items-center w-14 h-14 mx-auto rounded-2xl bg-coral-100 text-coral-500 mb-4">
                            {reason === 'comment' ? <MessageCircle className="w-7 h-7" /> : <Heart className="w-7 h-7" />}
                        </span>
                        <h2 className="font-display text-2xl font-bold text-ink text-center mb-2">
                            {reason === 'comment' ? 'Únete a la conversación' : 'Dale cariño a este consejo'}
                        </h2>
                        <p className="text-center font-body text-sm text-ink-soft mb-6">
                            Crea tu cuenta de papito o mama (es gratis) para dar like, comentar y guardar tus favoritos del Dr. Martínez.
                        </p>
                        <div className="grid grid-cols-2 gap-3">
                            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={function () { go('login'); }}
                                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-sky-500 text-white font-heading font-bold shadow-clay hover:shadow-glow-sky">
                                <LogIn className="w-4 h-4" /> Iniciar sesión
                            </motion.button>
                            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={function () { go('register'); }}
                                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-mint-500 text-white font-heading font-bold shadow-clay hover:shadow-glow-mint">
                                <UserPlus className="w-4 h-4" /> Crear cuenta
                            </motion.button>
                        </div>
                        <p className="text-center text-[11px] font-body text-ink-mute mt-5">Tus datos solo se usan para la comunidad.</p>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
export default LoginGateModal;