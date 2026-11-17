import { useState } from 'react';
import { EyeOff, Eye, Sparkles, Lock } from 'lucide-react';
import { cn } from '../../utils/cn';

export const SensitiveCover = function (props) {
  var sensible = !!props.sensible;
  var ia = !!props.generadoIA;
  var controlled = typeof props.revealed === 'boolean';
  var [internal, setInternal] = useState(false);
  var isRevealed = controlled ? props.revealed : internal;
  var blur = sensible && !isRevealed;

  var reveal = function (e) { if (e) { e.preventDefault(); e.stopPropagation(); } if (props.onReveal) props.onReveal(); else if (!controlled) setInternal(true); };
  var hide = function (e) { if (e) { e.preventDefault(); e.stopPropagation(); } if (props.onHide) props.onHide(); else if (!controlled) setInternal(false); };

  return (
    <div className={cn('relative w-full h-full overflow-hidden', props.className)}>
      <img src={props.src} alt={props.alt || ''} loading={props.loading || 'lazy'}
        className={cn('w-full h-full object-cover transition-all duration-500', blur ? 'blur-2xl scale-110 brightness-50' : '', props.imgClassName)} />
      {ia && <span className="absolute top-2 left-2 z-20 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-grape-500 text-white text-[10px] font-heading font-bold shadow-clay-sm"><Sparkles className="w-3 h-3" /> Generado con IA</span>}
      {blur && !props.locked && (
        <button type="button" onClick={reveal} className="absolute inset-0 z-10 grid place-items-center bg-ink/60 backdrop-blur-md">
          <span className="inline-flex flex-col items-center gap-2 px-5 py-4 rounded-2xl bg-white/95 text-ink shadow-clay max-w-[240px] text-center">
            <EyeOff className="w-7 h-7 text-coral-500" />
            <span className="font-heading font-bold text-sm">Contenido clinico sensible</span>
            <span className="font-body text-[11px] text-ink-mute inline-flex items-center gap-1"><Eye className="w-3 h-3" /> Acepto ver el material educativo</span>
          </span>
        </button>
      )}
      {blur && props.locked && (
        <div className="absolute inset-0 z-10 grid place-items-center bg-ink/60 backdrop-blur-md">
          <span className="inline-flex flex-col items-center gap-1.5 px-4 py-3 rounded-2xl bg-white/95 text-ink shadow-clay text-center">
            <Lock className="w-5 h-5 text-coral-500" />
            <span className="font-heading font-bold text-xs">Contenido sensible</span>
            <span className="font-body text-[10px] text-ink-mute">Abre la publicacion para verlo</span>
          </span>
        </div>
      )}
      {sensible && isRevealed && !props.locked && (
        <button type="button" onClick={hide} className="absolute bottom-2 right-2 z-20 px-2.5 py-1 rounded-full bg-ink/70 text-white text-[10px] font-heading font-bold">Ocultar de nuevo</button>
      )}
      {props.children}
    </div>
  );
};
export default SensitiveCover;