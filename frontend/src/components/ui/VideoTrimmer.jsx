import { useRef, useState, useEffect } from 'react';
import { Play, Pause, Scissors, Flag } from 'lucide-react';

function fmt(s) {
  s = Math.max(0, Math.floor(s || 0));
  var m = Math.floor(s / 60);
  var ss = s % 60;
  return (m < 10 ? '0' : '') + m + ':' + (ss < 10 ? '0' : '') + ss;
}

export const VideoTrimmer = function (props) {
  var src = props.src;
  var inicio = props.inicio || 0;
  var fin = props.fin || 0;
  var onChange = props.onChange;
  var videoRef = useRef(null);
  var [dur, setDur] = useState(0);
  var [cur, setCur] = useState(0);
  var [playing, setPlaying] = useState(false);

  useEffect(function () { setPlaying(false); setCur(0); }, [src]);

  var onLoaded = function () { var v = videoRef.current; if (v) setDur(v.duration || 0); };
  var onTime = function () {
    var v = videoRef.current; if (!v) return;
    setCur(v.currentTime);
    if (fin > 0 && v.currentTime >= fin) { v.pause(); setPlaying(false); }
  };
  var toggle = function () {
    var v = videoRef.current; if (!v) return;
    if (v.paused) {
      if (fin > 0 && v.currentTime >= fin) v.currentTime = inicio;
      v.play(); setPlaying(true);
    } else { v.pause(); setPlaying(false); }
  };
  var markInicio = function () {
    var v = videoRef.current; if (!v) return;
    var i = v.currentTime;
    if (fin > 0 && i >= fin) i = Math.max(0, fin - 1);
    onChange(i, fin);
    v.currentTime = i;
  };
  var markFin = function () {
    var v = videoRef.current; if (!v) return;
    var f = v.currentTime;
    if (f <= inicio) f = Math.min(dur || f, inicio + 1);
    onChange(inicio, f);
  };
  var clear = function () {
    onChange(0, 0);
    var v = videoRef.current; if (v) v.currentTime = 0;
  };
  var seek = function (e) {
    var v = videoRef.current; if (!v || !dur) return;
    var r = e.currentTarget.getBoundingClientRect();
    var ratio = (e.clientX - r.left) / r.width;
    v.currentTime = ratio * dur;
    setCur(v.currentTime);
  };

  var pct = function (t) { return dur ? Math.min(100, Math.max(0, (t / dur) * 100)) : 0; };
  var left = pct(inicio);
  var width = fin > 0 ? Math.max(0, pct(fin) - left) : (dur ? 100 - left : 0);

  return (
    <div className="clay rounded-2xl p-4 border-2 border-white space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <p className="font-heading font-bold text-ink text-sm inline-flex items-center gap-2"><Scissors className="w-4 h-4 text-coral-500" /> Recortar video</p>
        <span className="font-body text-xs text-ink-mute">{fmt(inicio)} - {fin > 0 ? fmt(fin) : 'final'} - se mostraran {fin > 0 ? fmt(fin - inicio) : fmt(dur)}</span>
      </div>
      <video ref={videoRef} src={src} onLoadedMetadata={onLoaded} onTimeUpdate={onTime} onClick={toggle}
        className="w-full max-h-64 rounded-xl bg-ink object-contain cursor-pointer" preload="metadata" />
      <div className="relative h-3 rounded-full bg-sand cursor-pointer overflow-hidden" onClick={seek}>
        <div className="absolute inset-y-0 bg-sky-400/70 rounded-full" style={{ left: left + '%', width: width + '%' }} />
        <div className="absolute inset-y-0 w-0.5 bg-ink" style={{ left: pct(cur) + '%' }} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={toggle} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-ink text-white font-heading font-bold text-xs hover:bg-ink/80">
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />} {playing ? 'Pausar' : 'Reproducir'}
        </button>
        <button type="button" onClick={markInicio} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-100 text-sky-700 font-heading font-bold text-xs hover:bg-sky-200">
          <Flag className="w-4 h-4" /> Marcar inicio
        </button>
        <button type="button" onClick={markFin} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-coral-100 text-coral-500 font-heading font-bold text-xs hover:bg-coral-200">
          <Flag className="w-4 h-4" /> Marcar fin
        </button>
        {(inicio > 0 || fin > 0) && (
          <button type="button" onClick={clear} className="px-3 py-2 rounded-xl bg-white border border-sky-100 text-ink-mute font-heading font-bold text-xs hover:text-coral-500">
            Quitar recorte
          </button>
        )}
      </div>
      <p className="font-body text-[11px] text-ink-mute">Reproduce, pausa en el momento exacto y marca inicio y fin. En el sitio solo se vera ese fragmento.</p>
    </div>
  );
};
export default VideoTrimmer;