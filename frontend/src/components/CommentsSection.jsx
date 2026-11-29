import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Send, Heart, CornerDownRight, Loader2, AlertCircle, RefreshCw, LogIn, ShieldCheck } from 'lucide-react';
import { Avatar } from './ui/Avatar';
import { formatDate, pluralize } from '../utils/format';
import { cn } from '../utils/cn';

function timeAgo(iso) {
  const d = new Date(iso); const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return 'hace un momento';
  const m = Math.floor(s / 60); if (m < 60) return 'hace ' + m + ' min';
  const h = Math.floor(m / 60); if (h < 24) return 'hace ' + h + ' h';
  const days = Math.floor(h / 24); if (days < 30) return 'hace ' + days + ' d';
  return formatDate(iso);
}

function CommentNode({ node, depth, onReply, onLike, submitting }) {
  const [replying, setReplying] = useState(false);
  const [text, setText] = useState('');
  const isStaff = node.role === 'admin';
  return (
    <motion.div layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      className={cn('flex gap-3', depth > 0 && 'ml-5 md:ml-9 pl-4 border-l-2 border-sky-100')}>
      <Avatar name={node.author} role={node.role} size={depth > 0 ? 'sm' : 'md'} image={node.avatar || node.usuario?.avatar} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-heading font-bold text-ink text-sm truncate max-w-[16rem]">{node.author}</span>
          {isStaff && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-ink text-white text-[10px] font-heading font-bold">
              <ShieldCheck className="w-3 h-3" /> Equipo medico
            </span>
          )}
          <span className="text-[11px] font-body text-ink-mute">{timeAgo(node.createdAt)}</span>
        </div>
        <div className={cn('mt-1.5 rounded-2xl px-4 py-3 font-body text-sm leading-relaxed shadow-clay-sm',
          isStaff ? 'bg-sky-50 border border-sky-100 text-ink' : 'bg-paper border border-sand text-ink-soft')}>
          {node.body}
        </div>
        <div className="mt-2 flex items-center gap-4">
          <button onClick={() => onLike(node.id)} disabled={submitting}
            className={cn('inline-flex items-center gap-1.5 text-xs font-heading font-bold transition-colors',
              node.myLiked ? 'text-coral-500' : 'text-ink-mute hover:text-coral-500')}>
            <Heart className={cn('w-4 h-4', node.myLiked && 'fill-current')} /> {node.likes || 0}
          </button>
          {!isStaff && depth < 1 && (
            <button onClick={() => setReplying((r) => !r)} className="inline-flex items-center gap-1.5 text-xs font-heading font-bold text-ink-mute hover:text-sky-600 transition-colors">
              <CornerDownRight className="w-4 h-4" /> Responder
            </button>
          )}
        </div>
        <AnimatePresence>
          {replying && (
            <motion.form layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; onReply(text.trim(), node.id); setText(''); setReplying(false); }}
              className="mt-3 flex gap-2">
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Escribe una respuesta..."
                className="flex-1 px-3 py-2 bg-cream border-2 border-sky-100 rounded-xl font-body text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" />
              <button type="submit" disabled={submitting} className="grid place-items-center w-10 h-10 rounded-xl bg-sky-500 text-white shadow-clay-sm hover:shadow-clay disabled:opacity-60">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
        {node.replies && node.replies.length > 0 && (
          <div className="mt-4 space-y-4">
            {node.replies.map((r) => (<CommentNode key={r.id} node={r} depth={depth + 1} onReply={onReply} onLike={onLike} submitting={submitting} />))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export const CommentsSection = ({ comments, loading, error, submitting, currentUser, onSubmit, onLike, onRequireAuth, reload }) => {
  const [text, setText] = useState('');
  const [submitError, setSubmitError] = useState('');
  const count = comments.reduce((acc, c) => acc + 1 + (c.replies ? c.replies.length : 0), 0);

  const submit = async (e) => {
    e.preventDefault();
    if (!currentUser) { onRequireAuth('comment'); return; }
    const t = text.trim();
    if (!t) return;
    setSubmitError('');
    // onSubmit retorna { ok, error } desde useCommunity
    const res = await onSubmit(t, null);
    if (res && !res.ok && res.error) {
      setSubmitError(res.error);
    } else {
      setText('');
    }
  };

  return (
    <section className="mt-12">
      <div className="flex items-center gap-3 mb-6">
        <span className="grid place-items-center w-11 h-11 rounded-2xl bg-sky-100 text-sky-600 shadow-clay-inset"><MessageCircle className="w-5 h-5" /></span>
        <div>
          <h2 className="font-display font-bold text-ink text-xl leading-none">Comentarios</h2>
          <p className="font-body text-xs text-ink-mute mt-1">{loading ? 'cargando...' : count + ' ' + pluralize(count, 'participacion', 'participaciones') + ' de la comunidad'}</p>
        </div>
      </div>

      {currentUser ? (
        <>
          {submitError && (
            <div className="clay rounded-2xl p-4 border-2 border-coral-200 bg-coral-50 mb-4">
              <p className="font-body text-sm text-coral-700 font-bold">⚠️ {submitError}</p>
            </div>
          )}
          <form onSubmit={submit} className="clay rounded-3xl p-4 border-2 border-white mb-8 flex gap-3">
            <Avatar name={currentUser.name} role={currentUser.role} size="md" image={currentUser.avatar} />
            <div className="flex-1">
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={1000}
                placeholder={'Comparte tu experiencia o pregunta, ' + ((currentUser.name || 'usuario').split(' ')[0]) + '...'}
                className="w-full px-4 py-3 bg-cream border-2 border-sky-100 rounded-2xl font-body text-sm resize-none focus:outline-none focus:ring-2 focus:ring-sky-400" />
              <div className="mt-2 flex items-center justify-between">
                <span className="text-[11px] font-body text-ink-mute">{text.length}/1000</span>
                <motion.button type="submit" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} disabled={submitting || !text.trim()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-sky-500 text-white font-heading font-bold text-sm shadow-clay-sm hover:shadow-clay disabled:opacity-60">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4" /> Publicar</>}
                </motion.button>
              </div>
            </div>
          </form>
        </>
      ) : (
        <div className="clay rounded-3xl p-6 border-2 border-white mb-8 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <span className="grid place-items-center w-12 h-12 rounded-2xl bg-mint-100 text-mint-600 shrink-0"><MessageCircle className="w-6 h-6" /></span>
          <div className="flex-1">
            <p className="font-heading font-bold text-ink">¿Tienes una duda o experiencia?</p>
            <p className="font-body text-sm text-ink-soft">Inicia sesion para unirte a la conversación.</p>
          </div>
          <button onClick={() => onRequireAuth('comment')} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-sky-500 text-white font-heading font-bold text-sm shadow-clay-sm hover:shadow-clay shrink-0"><LogIn className="w-4 h-4" /> Entrar</button>
        </div>
      )}

      {loading ? (
        <div className="space-y-5">
          {[0,1,2].map((i) => (
            <div key={i} className="flex gap-3"><div className="w-11 h-11 rounded-full shimmer shrink-0" /><div className="flex-1 space-y-2"><div className="h-4 w-40 rounded shimmer" /><div className="h-16 w-full rounded-2xl shimmer" /></div></div>
          ))}
        </div>
      ) : error ? (
        <div className="clay rounded-3xl p-8 text-center border-2 border-coral-200">
          <AlertCircle className="w-8 h-8 text-coral-500 mx-auto mb-3" />
          <p className="font-body text-sm text-ink-soft mb-4">{error}</p>
          <button onClick={reload} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500 text-white font-heading font-bold text-sm shadow-clay-sm hover:shadow-clay"><RefreshCw className="w-4 h-4" /> Reintentar</button>
        </div>
      ) : comments.length === 0 ? (
        <div className="clay rounded-3xl p-10 text-center border-2 border-white">
          <MessageCircle className="w-9 h-9 text-ink-mute mx-auto mb-3" />
          <p className="font-heading font-bold text-ink">Se el primero en comentar</p>
          <p className="font-body text-sm text-ink-mute mt-1">Tu experiencia puede ayudar a otra persona.</p>
        </div>
      ) : (
        <div className="space-y-6">
          <AnimatePresence initial={false}>
            {comments.map((c) => (<CommentNode key={c.id} node={c} depth={0} onReply={(body, pid) => onSubmit(body, pid)} onLike={onLike} submitting={submitting} />))}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
};
export default CommentsSection;