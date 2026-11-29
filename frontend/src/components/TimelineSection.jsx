import { useMemo, useRef, useState } from 'react';
import doctorImages from '../assets/doctorImages';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import {
  GraduationCap, Microscope, Trophy, Users, Landmark, Stethoscope,
  Presentation, Newspaper, ExternalLink, Filter, Sparkles, MapPin, Calendar,
} from 'lucide-react';
import { SectionTitle } from './ui/SectionTitle';
import { Badge } from './ui/Badge';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { TRAYECTORIA, MOSTRAR_RETRACTADOS } from '../data/trayectoria';
import { cn } from '../utils/cn';

// Tono visual por categoria (mapeado a tokens de la Fase 1).
const TONE = {
  formacion:   { chip: 'bg-sky-100 text-sky-700',     wrap: 'bg-sky-100 text-sky-600',     dot: 'bg-sky-400',     line: 'from-sky-300' },
  experiencia: { chip: 'bg-mint-100 text-mint-600',   wrap: 'bg-mint-100 text-mint-600',   dot: 'bg-mint-400',    line: 'from-mint-300' },
  premios:     { chip: 'bg-sun-100 text-sun-600',     wrap: 'bg-sun-100 text-sun-600',     dot: 'bg-sun-400',     line: 'from-sun-300' },
  sociedades:  { chip: 'bg-grape-100 text-grape-500', wrap: 'bg-grape-100 text-grape-500', dot: 'bg-grape-400',   line: 'from-grape-300' },
  publicaciones:{chip: 'bg-coral-100 text-coral-500', wrap: 'bg-coral-100 text-coral-500', dot: 'bg-coral-400',   line: 'from-coral-300' },
  docencia:    { chip: 'bg-sand text-ink-soft',       wrap: 'bg-sand text-ink-soft',       dot: 'bg-ink/60',      line: 'from-ink/30' },
};
const ICON = {
  formacion: GraduationCap, experiencia: Stethoscope, premios: Trophy,
  sociedades: Users, publicaciones: Newspaper, docencia: Presentation,
};

const FILTERS = [
  { id: 'todas', label: 'Todos' },
  { id: 'formacion', label: 'Formacion' },
  { id: 'experiencia', label: 'Experiencia' },
  { id: 'premios', label: 'Premios' },
  { id: 'sociedades', label: 'Sociedades' },
  { id: 'publicaciones', label: 'Publicaciones' },
  { id: 'docencia', label: 'Docencia' },
];

// Construye la lista plana de hitos segn el filtro activo.
function buildHits(filter) {
  const hits = [];
  const push = (h) => hits.push(h);

  if (filter === 'todas' || filter === 'formacion') {
    TRAYECTORIA.formacion.forEach((f) => push({
      key: 'f-' + f.titulo, tipo: 'formacion', anio: f.periodo, titulo: f.titulo,
      sub: f.institucion, lugar: f.lugar, destacado: f.destacado, orden: f.orden,
    }));
    TRAYECTORIA.otrosEstudios.forEach((o) => push({
      key: 'o-' + o.titulo, tipo: 'formacion', anio: o.periodo, titulo: o.titulo,
      sub: o.institucion, lugar: o.lugar, etiqueta: 'Curso', orden: o.orden,
    }));
  }
  if (filter === 'todas' || filter === 'experiencia') {
    TRAYECTORIA.experiencia.forEach((e) => push({
      key: 'e-' + e.institucion + e.periodo, tipo: 'experiencia', anio: e.periodo, titulo: e.rol,
      sub: e.institucion, lugar: e.lugar, actual: e.actual, orden: e.orden,
    }));
  }
  if (filter === 'todas' || filter === 'premios') {
    TRAYECTORIA.premios.forEach((p) => push({
      key: 'p-' + p.titulo, tipo: 'premios', anio: p.periodo, titulo: p.titulo,
      sub: p.organismo, lugar: p.lugar, orden: p.orden,
    }));
  }
  if (filter === 'todas' || filter === 'sociedades') {
    TRAYECTORIA.sociedades.forEach((s) => push({
      key: 's-' + s.siglas, tipo: 'sociedades', anio: '', titulo: s.siglas + ' - ' + s.rol,
      sub: s.nombre, extra: s.extra, orden: s.orden,
    }));
    TRAYECTORIA.juntasDirectivas.forEach((j) => push({
      key: 'j-' + j.cargo, tipo: 'sociedades', anio: j.periodo, titulo: j.cargo,
      sub: j.organizacion, etiqueta: 'Junta directiva', iconOverride: Landmark, orden: j.orden,
    }));
  }
  if (filter === 'todas' || filter === 'publicaciones') {
    TRAYECTORIA.publicaciones
      .filter((p) => MOSTRAR_RETRACTADOS || p.estado !== 'retractado')
      .forEach((p) => push({
        key: 'pub-' + p.titulo, tipo: 'publicaciones', anio: String(p.anio), titulo: p.titulo,
        sub: p.fuente, etiqueta: p.tipo, doi: p.doi, url: p.url, retractado: p.estado === 'retractado', orden: p.orden,
      }));
  }
  if (filter === 'todas' || filter === 'docencia') {
    TRAYECTORIA.docencia.forEach((d) => push({
      key: 'd-' + d.institucion, tipo: 'docencia', anio: d.periodo, titulo: d.rol,
      sub: d.institucion, lugar: d.lugar, detalle: d.detalle, orden: d.orden,
    }));
  }

  hits.sort((a, b) => b.orden - a.orden); // lo mas vigente arriba
  return hits;
}

function countFor(filter) {
  return buildHits(filter).length;
}

export const TimelineSection = () => {
  const [filter, setFilter] = useState('todas');
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start center', 'end center'],
  });
  const lineHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  const hits = useMemo(() => buildHits(filter), [filter]);

  return (
    <section id="trayectoria" ref={sectionRef} className="relative bg-gradient-to-b from-paper to-cream py-20 md:py-28 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Trayectoria"
          eyebrowTone="grape"
          title="Una carrera construida"
          highlight="con cada paciente"
          subtitle="Del pregrado en Barranquilla a la subespecialidad en Brasil, el fellowship en trauma en Bogotá y mas de 15 años de ejercicio pediatrico. Filtra por categoria para recorrer el camino."
        />

        {/* Filtros */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-ink-mute font-heading font-bold text-sm mr-1">
            <Filter className="w-4 h-4" /> Filtrar:
          </span>
          {FILTERS.map((f) => {
            const active = filter === f.id;
            const n = countFor(f.id);
            return (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={cn(
                  'relative px-4 py-2 rounded-full font-heading font-bold text-sm transition-all shadow-clay-sm',
                  active ? 'bg-sky-500 text-white shadow-clay' : 'bg-white text-ink-soft hover:bg-sky-50 border border-sky-100'
                )}
              >
                {f.label}
                <span className={cn('ml-1.5 inline-block text-[10px] px-1.5 py-0.5 rounded-full',
                  active ? 'bg-white/25 text-white' : 'bg-sand text-ink-mute')}>{n}</span>
              </button>
            );
          })}
        </div>

        {/* Timeline */}
        <div className="relative mt-14">
          {/* rieles: central en desktop, izquierdo en movil */}
          <div className={cn('absolute top-0 bottom-0 w-[3px] rounded-full bg-sand', isDesktop ? 'left-1/2 -translate-x-1/2' : 'left-4')} aria-hidden="true" />
          <motion.div
            style={{ height: lineHeight }}
            className={cn('absolute top-0 w-[3px] rounded-full bg-gradient-to-b', isDesktop ? 'left-1/2 -translate-x-1/2' : 'left-4', 'from-sky-400 via-mint-400 to-grape-400')}
            aria-hidden="true"
          />

          <ul className="space-y-8 md:space-y-10">
            <AnimatePresence mode="popLayout" initial={false}>
              {hits.map((h, i) => {
                const tone = TONE[h.tipo] || TONE.formacion;
                const IconComp = h.iconOverride || ICON[h.tipo] || Sparkles;
                const side = isDesktop ? (i % 2 === 0 ? 'left' : 'right') : 'right';
                return (
                  <motion.li
                    key={h.key}
                    layout
                    initial={{ opacity: 0, x: side === 'left' ? -40 : 40, y: 10 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    exit={{ opacity: 0, x: side === 'left' ? -30 : 30, scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 24 }}
                    className={cn('relative', isDesktop ? 'grid md:grid-cols-2 md:gap-x-12 items-center' : 'pl-12')}
                  >
                    {/* dot sobre el riel */}
                    <motion.span
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true, margin: '-40px' }}
                      transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.1 }}
                      className={cn('absolute top-6 z-10 w-5 h-5 rounded-full ring-4 ring-cream', tone.dot,
                        isDesktop ? 'left-1/2 -translate-x-1/2' : 'left-4 -translate-x-1/2')}
                      aria-hidden="true"
                    >
                      <span className={cn('absolute inset-0 rounded-full animate-pulse-ring', tone.dot)} />
                    </motion.span>

                    {/* tarjeta */}
                    <div className={cn(
                      isDesktop
                        ? (side === 'left' ? 'md:col-start-1 md:row-start-1 md:pr-4' : 'md:col-start-2 md:row-start-1 md:pl-4')
                        : ''
                    )}>
                      <motion.article
                        whileHover={{ y: -4 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                        className="clay rounded-3xl p-5 md:p-6 border-2 border-white shadow-clay hover:shadow-clay-lg"
                      >
                        <div className="flex items-start gap-3">
                          <span className={cn('grid place-items-center w-11 h-11 shrink-0 rounded-2xl shadow-clay-inset', tone.wrap)}>
                            <IconComp className="w-5 h-5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              {h.anio && <Badge tone={h.tipo === 'docencia' ? 'paper' : h.tipo}>{h.anio}</Badge>}
                              {h.etiqueta && <span className="text-[10px] font-heading font-bold text-ink-mute uppercase tracking-wide px-2 py-0.5 rounded-full bg-sand">{h.etiqueta}</span>}
                              {h.actual && <span className="inline-flex items-center gap-1 text-[10px] font-heading font-bold text-mint-600 px-2 py-0.5 rounded-full bg-mint-100"><span className="w-1.5 h-1.5 rounded-full bg-mint-500 animate-pulse" />Actual</span>}
                              {h.destacado && <Sparkles className="w-3.5 h-3.5 text-sun-500" />}
                            </div>
                            <h3 className={cn('font-display font-bold text-ink leading-snug', h.retractado ? 'line-through decoration-coral-400/70 opacity-70' : 'text-lg')}>
                              {h.titulo}
                            </h3>
                            <p className="mt-1 font-body text-sm text-ink-soft">{h.sub}</p>
                            {h.extra && <p className="mt-0.5 font-body text-xs text-ink-mute">{h.extra}</p>}
                            {h.detalle && <p className="mt-2 font-body text-xs text-ink-mute italic">{h.detalle}</p>}
                            {h.lugar && (
                              <p className="mt-2 inline-flex items-center gap-1 font-body text-xs text-ink-mute">
                                <MapPin className="w-3 h-3" /> {h.lugar}
                              </p>
                            )}
                            {(h.doi || h.url) && (
                              <a
                                href={h.url || ('https://doi.org/' + h.doi)}
                                target="_blank" rel="noopener"
                                className="mt-3 inline-flex items-center gap-1.5 text-xs font-heading font-bold text-sky-600 hover:text-sky-700 hover:underline"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                {h.doi ? 'DOI' : 'Ver publicacion'}
                              </a>
                            )}
                            {h.retractado && (
                              <p className="mt-2 text-[11px] font-body text-coral-500">Articulo retractado por la revista.</p>
                            )}
                          </div>
                        </div>
                      </motion.article>
                    </div>

                    {/* celda vacia en desktop para el otro lado */}
                    {isDesktop && (
                      <div className={cn(side === 'left' ? 'md:col-start-2 md:row-start-1' : 'md:col-start-1 md:row-start-1')} aria-hidden="true" />
                    )}
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>

          {hits.length === 0 && (
            <p className="text-center text-ink-mute font-body py-10">No hay hitos en esta categoria.</p>
          )}
        </div>
      </div>
    </section>
  );
};
export default TimelineSection;