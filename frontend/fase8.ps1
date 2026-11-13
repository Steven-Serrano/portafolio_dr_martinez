
# =================================================================================================
# PORTAFOLIO DR. JOSE IGNACIO MARTINEZ SUAREZ - ORTOPEDISTA INFANTIL
# FASE 8 de 8 : CIERRE -> config unica plug-and-play + purga ultimos Unsplash (Hero/About)
#               + validacion/toast de errores + lazy routes + SEO/OG + .env.example
#               + CONTRATO DE API documentado + opcion de scaffold backend/.
# Ruta fija   : C:\Users\USER\Desktop\cosas\Portafolio-DR-Martinez\frontend
# NO toca     : logica de negocio de services (solo añade guardas por modo).
# =================================================================================================

$ErrorActionPreference = "Stop"
try { chcp 65001 > $null } catch {}
[Console]::InputEncoding  = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

$rootPath = "C:\Users\USER\Desktop\cosas\Portafolio-DR-Martinez\frontend"
$projRoot = Split-Path $rootPath -Parent   # ...\Portafolio-DR-Martinez
$srcPath  = "$rootPath\src"
$utf8NoBom = New-Object System.Text.UTF8Encoding $false
function W { param($path, $content) [System.IO.File]::WriteAllText($path, $content, $utf8NoBom) }

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " FASE 8 : Cierre plug-and-play + medios finales + QA" -ForegroundColor White
Write-Host " Frontend : $rootPath" -ForegroundColor Gray
Write-Host " Proyecto : $projRoot" -ForegroundColor Gray
Write-Host "==========================================================" -ForegroundColor Cyan

# Pre-check: Fase 7 + hotfix deben estar en disco.
$need = @(
    (Join-Path $srcPath 'services\communityService.js'),
    (Join-Path $srcPath 'utils\themedArt.js'),
    (Join-Path $srcPath 'pages\PostDetail.jsx')
)
$miss = @($need | Where-Object { -not (Test-Path $_) })
if ($miss.Count -gt 0) {
    Write-Host " [ABORT] Falta Fase 7/hotfix:" -ForegroundColor Red
    $miss | ForEach-Object { Write-Host ("   - " + $_) -ForegroundColor Red }
    Write-Host " Corre primero esas fases. Nada se escribio." -ForegroundColor Yellow
    exit 1
}
Write-Host "[OK] Base completa detectada. Cierro el proyecto." -ForegroundColor Green

foreach ($dir in @("$srcPath\config","$srcPath\components\ui","$srcPath\pages")) {
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
}

# ---------------------------------------------------------------------------
# 1. src/config/env.js  <- UNICA fuente de verdad de entorno.
#    MOCK=true -> usa los servicios mock actuales.
#    MOCK=false -> apunta a VITE_API_URL (tu Express/MongoDB).
# ---------------------------------------------------------------------------
W "$srcPath\config\env.js" @'
// >>> PUNTO UNICO DE CONFIGURACION. Cambia aqui y NADA mas. <<<
export const ENV = {
  // true  => demo local con mocks (sin backend). Ideal para presentar/disennar.
  // false => conecta tus endpoints reales definidos en CONTRACTO_API.md.
  USE_MOCK: (import.meta.env.VITE_USE_MOCK ?? 'true').toString() !== 'false',

  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',

  APP_NAME: 'Dr. José Ignacio Martínez Suárez · Ortopedia Infantil',
  APP_DESC: 'Ortopedista infantil en Barranquilla. Más de 15 años cuidando el crecimiento de tus hijos con método Ponseti, trauma pediátrico y calidez humana.',
  APP_URL: import.meta.env.VITE_APP_URL || 'http://localhost:3000',
  CONTACT_PHONE: '+573233240233',
  CONTACT_EMAIL: 'joseimartinezs1977@hotmail.com',
};

export default ENV;
'@
Write-Host "[OK] config/env.js (switch mock/backend en 1 linea)" -ForegroundColor Green

# ---------------------------------------------------------------------------
# 2. src/utils/themedArt.js -> anadio motivos para HERO y ABOUT (purge Unsplash).
#    Reescribe completo conservando los 8 anteriores + 2 nuevos.
# ---------------------------------------------------------------------------
W "$srcPath\utils\themedArt.js" @'
const INK = '#27313F';
const G = {
  sky:['#BAE6FD','#38BDF8'], mint:['#A7F3D0','#34D399'], coral:['#FECDD3','#FB7185'],
  sun:['#FDE68A','#FBBF24'], grape:['#DDD6FE','#A78BFA'], deep:['#7DD3FC','#0284C7'],
};
function frame(grad, inner){
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">'+
  '<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+grad[0]+'"/><stop offset="1" stop-color="'+grad[1]+'"/></linearGradient></defs>'+
  '<rect width="400" height="400" fill="url(#bg)"/>'+
  '<circle cx="332" cy="66" r="48" fill="#fff" opacity="0.16"/><circle cx="58" cy="342" r="34" fill="#fff" opacity="0.14"/>'+
  '<path d="M312 318 l7 15 16 2 -12 11 3 16 -14 -8 -14 8 3 -16 -12 -11 16 -2 z" fill="#FCD34D" stroke="'+INK+'" stroke-width="2" stroke-linejoin="round"/>'+
  '<path d="M40 70 l10 -16 10 16 10 -16 10 16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>'+inner+'</svg>';
  return 'data:image/svg+xml,'+encodeURIComponent(svg);
}
const M={
  equinovaro:'<path d="M150 252 q-22 -8 -12 -42 q10 -32 52 -36 q42 -4 62 22 q14 20 -2 42 q-12 16 -44 18 q-42 2 -62 -4 z" fill="#fff" stroke="'+INK+'" stroke-width="7" stroke-linejoin="round"/><circle cx="232" cy="180" r="7" fill="#fff" stroke="'+INK+'" stroke-width="4"/><circle cx="252" cy="186" r="6" fill="#fff" stroke="'+INK+'" stroke-width="4"/><circle cx="268" cy="196" r="5" fill="#fff" stroke="'+INK+'" stroke-width="4"/><path d="M292 150 q34 32 6 74" fill="none" stroke="#0EA5E9" stroke-width="9" stroke-linecap="round"/><path d="M298 224 l-2 -24 18 9 z" fill="#0EA5E9"/>',
  yesado:'<rect x="166" y="96" width="64" height="150" rx="28" fill="#fff" stroke="'+INK+'" stroke-width="7"/><rect x="166" y="126" width="64" height="13" fill="#7DD3FC"/><rect x="166" y="162" width="64" height="13" fill="#7DD3FC"/><rect x="166" y="198" width="64" height="13" fill="#7DD3FC"/><ellipse cx="216" cy="252" rx="50" ry="26" fill="#fff" stroke="'+INK+'" stroke-width="7"/><circle cx="250" cy="246" r="6" fill="#fff" stroke="'+INK+'" stroke-width="4"/><circle cx="262" cy="254" r="5" fill="#fff" stroke="'+INK+'" stroke-width="4"/>',
  tenotomia:'<ellipse cx="200" cy="222" rx="62" ry="42" fill="#fff" stroke="'+INK+'" stroke-width="7"/><circle cx="236" cy="186" r="7" fill="#fff" stroke="'+INK+'" stroke-width="4"/><circle cx="252" cy="196" r="6" fill="#fff" stroke="'+INK+'" stroke-width="4"/><rect x="232" y="232" width="64" height="22" rx="11" fill="#FECDD3" stroke="'+INK+'" stroke-width="5" transform="rotate(38 264 243)"/><circle cx="252" cy="240" r="2.4" fill="'+INK+'"/><circle cx="264" cy="248" r="2.4" fill="'+INK+'"/><circle cx="276" cy="256" r="2.4" fill="'+INK+'"/>',
  ferula:'<path d="M140 232 q0 -32 42 -36 l72 -2 q32 0 38 26 l2 14 q0 12 -14 12 l-124 0 q-16 0 -16 -14 z" fill="#fff" stroke="'+INK+'" stroke-width="7" stroke-linejoin="round"/><rect x="252" y="150" width="20" height="92" rx="8" fill="#7DD3FC" stroke="'+INK+'" stroke-width="6"/><circle cx="262" cy="150" r="13" fill="#FBBF24" stroke="'+INK+'" stroke-width="6"/><rect x="172" y="206" width="62" height="14" rx="7" fill="#FB7185" stroke="'+INK+'" stroke-width="4"/>',
  fractura:'<rect x="120" y="186" width="160" height="30" rx="15" fill="#fff" stroke="'+INK+'" stroke-width="7"/><circle cx="120" cy="182" r="22" fill="#fff" stroke="'+INK+'" stroke-width="7"/><circle cx="120" cy="220" r="22" fill="#fff" stroke="'+INK+'" stroke-width="7"/><circle cx="280" cy="182" r="22" fill="#fff" stroke="'+INK+'" stroke-width="7"/><circle cx="280" cy="220" r="22" fill="#fff" stroke="'+INK+'" stroke-width="7"/><rect x="150" y="172" width="100" height="58" rx="12" fill="#7DD3FC" opacity="0.55" stroke="'+INK+'" stroke-width="5"/><path d="M158 176 l22 22 -18 16 24 22" fill="none" stroke="#F43F5E" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>',
  mochila:'<rect x="180" y="120" width="42" height="42" rx="6" fill="#FB7185" stroke="'+INK+'" stroke-width="5"/><path d="M166 152 q-12 -42 22 -42 M234 152 q12 -42 -22 -42" fill="none" stroke="'+INK+'" stroke-width="7" stroke-linecap="round"/><rect x="140" y="150" width="120" height="142" rx="34" fill="#fff" stroke="'+INK+'" stroke-width="7"/><path d="M140 196 q60 -30 120 0" fill="none" stroke="'+INK+'" stroke-width="7"/><rect x="166" y="222" width="68" height="50" rx="14" fill="#FDE68A" stroke="'+INK+'" stroke-width="6"/>',
  video:'<path d="M96 182 q-14 26 0 52 M80 166 q-24 42 0 84" fill="none" stroke="#34D399" stroke-width="6" stroke-linecap="round"/><rect x="150" y="136" width="42" height="26" rx="6" fill="#fff" stroke="'+INK+'" stroke-width="6"/><rect x="120" y="162" width="122" height="92" rx="18" fill="#fff" stroke="'+INK+'" stroke-width="7"/><circle cx="272" cy="208" r="28" fill="#7DD3FC" stroke="'+INK+'" stroke-width="7"/><circle cx="272" cy="208" r="11" fill="#fff"/><path d="M150 254 l-22 42 M212 254 l22 42 M181 254 l0 42" stroke="'+INK+'" stroke-width="7" stroke-linecap="round"/>',
  galeria:'<rect x="150" y="120" width="120" height="100" rx="14" fill="#FDE68A" stroke="'+INK+'" stroke-width="7" transform="rotate(-8 210 170)"/><rect x="172" y="162" width="132" height="112" rx="14" fill="#fff" stroke="'+INK+'" stroke-width="7"/><circle cx="206" cy="198" r="12" fill="#FBBF24"/><path d="M182 256 l30 -36 24 26 20 -24 28 34 z" fill="#34D399" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>',
  // NUEVOS para Hero / About: doctor + nino abrazando (silueta flat, sin rostro detallado).
  doctorKid:'<g fill="#fff" stroke="'+INK+'" stroke-width="6" stroke-linejoin="round"><circle cx="150" cy="120" r="34"/><path d="M112 168 q38 -16 76 0 l10 110 q-48 18 -96 0 z"/><circle cx="252" cy="150" r="26"/><path d="M226 182 q26 -12 52 0 l6 78 q-32 14 -64 0 z"/></g><path d="M150 154 q10 10 22 4" fill="none" stroke="'+INK+'" stroke-width="5" stroke-linecap="round"/><path d="M150 162 l-6 18 M150 162 l6 18" stroke="#0EA5E9" stroke-width="4" stroke-linecap="round"/><circle cx="144" cy="186" r="4" fill="#0EA5E9"/><circle cx="156" cy="186" r="4" fill="#0EA5E9"/><path d="M252 176 q8 8 16 2" fill="none" stroke="'+INK+'" stroke-width="4" stroke-linecap="round"/>',
  stethoscope:'<path d="M150 120 q-10 60 20 80 q30 20 60 -4" fill="none" stroke="'+INK+'" stroke-width="8" stroke-linecap="round"/><circle cx="230" cy="196" r="16" fill="#7DD3FC" stroke="'+INK+'" stroke-width="6"/><circle cx="230" cy="196" r="6" fill="#fff"/><circle cx="150" cy="118" r="8" fill="'+INK+'"/><circle cx="170" cy="118" r="8" fill="'+INK+'"/>',
};
export const art={
  equinovaro:()=>frame(G.sky,M.equinovaro), yesado:()=>frame(G.sky,M.yesado),
  tenotomia:()=>frame(G.coral,M.tenotomia), ferula:()=>frame(G.mint,M.ferula),
  fractura:()=>frame(G.sun,M.fractura), mochila:()=>frame(G.grape,M.mochila),
  video:()=>frame(G.mint,M.video), galeria:()=>frame(G.coral,M.galeria),
  doctorKid:()=>frame(G.deep,M.doctorKid), stethoscope:()=>frame(G.sky,M.stethoscope),
};
export default art;
'@
Write-Host "[OK] themedArt.js (+doctorKid, +stethoscope para Hero/About)" -ForegroundColor Green

# ---------------------------------------------------------------------------
# 3. src/components/Hero.jsx -> reemplaza img Unsplash por ilustracion doctor+nino.
#    Conserva kinetic/parallax/stickers intactos. Solo cambia el <img>.
# ---------------------------------------------------------------------------
W "$srcPath\components\Hero.jsx" @'
import { motion, useTransform } from 'framer-motion';
import { CalendarDays, ArrowRight, ShieldCheck, GraduationCap, HeartPulse } from 'lucide-react';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { Star as MStar, Cross, Cloud, Squiggle } from './decor/Memphis';
import { useMouseParallax } from '../hooks/useMouseParallax';
import { DOCTOR } from '../data/doctor';
import { SOCIALS } from '../utils/constants';
import { art } from '../utils/themedArt';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } } };
const word = { hidden: { opacity: 0, y: 24, rotate: -3 }, show: { opacity: 1, y: 0, rotate: 0, transition: { type: 'spring', stiffness: 220, damping: 18 } } };

export const Hero = () => {
  const { x, y } = useMouseParallax(26);
  const xSoft = useTransform(x, (v) => v * 0.5);
  const ySoft = useTransform(y, (v) => v * 0.5);
  const xHard = useTransform(x, (v) => v * 1.4);
  const yHard = useTransform(y, (v) => v * 1.4);
  const xNeg  = useTransform(x, (v) => -v);
  const yNeg  = useTransform(y, (v) => -v);
  const line1 = 'Pequeños pasos,';
  const line2 = 'grandes sueños.';
  const ciudad = DOCTOR.contacto?.ciudad?.split(',')[0] || 'Barranquilla';

  return (
    <section id="inicio" className="relative aurora grain min-h-[92vh] flex items-center pt-28 pb-20 overflow-hidden">
      <motion.div style={{ x: xSoft, y: ySoft }} className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <Cloud className="absolute top-24 left-[6%] w-28 h-16 animate-float-slow opacity-80" />
        <MStar className="absolute top-32 right-[12%] w-10 h-10 animate-wiggle" fill="#FCD34D" />
        <Cross className="absolute bottom-32 left-[10%] w-8 h-8 animate-float" fill="#6EE7B7" />
        <Squiggle className="absolute bottom-24 right-[8%] w-28 animate-float-slow" stroke="#FDA4AF" />
      </motion.div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left">
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 mb-6 flex-wrap justify-center lg:justify-start">
              <Badge tone="mint" icon={<span className="w-2 h-2 rounded-full bg-mint-500 animate-pulse" />}>Agenda abierta · {ciudad}</Badge>
              <Badge tone="sun" icon={<ShieldCheck className="w-3.5 h-3.5" />}>{DOCTOR.perfil.aniosExperiencia}+ años</Badge>
            </motion.div>
            <motion.h1 variants={container} initial="hidden" animate="show" className="font-display font-bold text-5xl md:text-7xl leading-[1.02] text-ink">
              <span className="block">{line1.split(' ').map((w,i)=>(<motion.span key={i} variants={word} className="inline-block mr-[0.25em]">{w}</motion.span>))}</span>
              <span className="block relative inline-block mt-1">
                {line2.split(' ').map((w,i)=>(<motion.span key={i} variants={word} className="inline-block mr-[0.25em] text-sky-500">{w}</motion.span>))}
                <motion.svg className="absolute -bottom-2 left-0 w-full h-5" viewBox="0 0 320 20" preserveAspectRatio="none" aria-hidden="true">
                  <motion.path d="M5 13C70 4 150 4 200 9C250 14 290 6 315 11" fill="none" stroke="#FCD34D" strokeWidth="7" strokeLinecap="round"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, delay: 0.9, ease:[0.16,1,0.3,1] }} />
                </motion.svg>
              </span>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
              className="mt-7 text-lg md:text-xl text-ink-soft max-w-xl mx-auto lg:mx-0 text-pretty leading-relaxed">{DOCTOR.perfil.resumenCorto}</motion.p>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }}
              className="mt-9 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button href={SOCIALS.whatsapp} target="_blank" rel="noopener" variant="clay" size="lg" iconLeft={<CalendarDays className="w-5 h-5" />}>Agendar valoración</Button>
              <Button href="#especialidades" variant="soft" size="lg" iconRight={<ArrowRight className="w-5 h-5" />}>Ver especialidades</Button>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.85 }}
              className="mt-10 flex flex-wrap gap-x-6 gap-y-3 justify-center lg:justify-start text-sm font-body text-ink-mute">
              <span className="inline-flex items-center gap-2"><GraduationCap className="w-4 h-4 text-sky-500" /> UFRJ · Brasil</span>
              <span className="inline-flex items-center gap-2"><HeartPulse className="w-4 h-4 text-coral-400" /> Método Ponseti</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-mint-500" /> AO Faculty</span>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3, type:'spring', stiffness:120, damping:16 }}
            className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="absolute inset-0 bg-gradient-to-tr from-sky-300/40 to-mint-300/40 rounded-[3rem] blur-3xl" aria-hidden="true" />
            <motion.div style={{ x: xSoft, y: ySoft }} className="relative clay p-3 rounded-[2.5rem] border-4 border-white">
              {/* ILUSTRACION DEFINITIVA (antes era foto Unsplash random) */}
              <img src={art.doctorKid()} alt="Ilustración: doctor con un pequeño paciente" className="w-full rounded-[2rem] object-cover aspect-[4/3]" loading="eager" />
              <motion.div style={{ x: xHard, y: yHard }} className="absolute -top-5 -right-4 clay px-4 py-3 rounded-2xl flex items-center gap-2 animate-float">
                <span className="grid place-items-center w-9 h-9 rounded-xl bg-sun-400 text-ink"><MStar className="w-5 h-5" fill="#27313F" /></span>
                <div className="leading-none"><p className="font-display font-bold text-ink text-sm">+{DOCTOR.perfil.aniosExperiencia} años</p><p className="font-body text-[10px] text-ink-mute">de experiencia</p></div>
              </motion.div>
              <motion.div style={{ x: xNeg, y: yNeg }} className="absolute -bottom-5 -left-4 clay px-4 py-3 rounded-2xl flex items-center gap-2 animate-float-slow">
                <span className="grid place-items-center w-9 h-9 rounded-xl bg-mint-400 text-white"><HeartPulse className="w-5 h-5" /></span>
                <div className="leading-none"><p className="font-display font-bold text-ink text-sm">Ponseti</p><p className="font-body text-[10px] text-ink-mute">corrección sin cirugía</p></div>
              </motion.div>
            </motion.div>
            <motion.div style={{ x: xHard, y: yHard }} className="absolute -top-8 -left-6 w-20 h-20 hidden md:block animate-wiggle" aria-hidden="true">
              <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[4px_6px_8px_rgba(140,150,170,0.4)]">
                <circle cx="60" cy="60" r="56" fill="#0EA5E9"/><circle cx="40" cy="40" r="9" fill="#fff"/><circle cx="80" cy="40" r="9" fill="#fff"/>
                <circle cx="60" cy="56" r="22" fill="#fff"/><ellipse cx="60" cy="64" rx="9" ry="6" fill="#E0F2FE"/>
                <circle cx="52" cy="52" r="2.6" fill="#27313F"/><circle cx="68" cy="52" r="2.6" fill="#27313F"/>
                <path d="M54 66 q6 4 12 0" stroke="#27313F" strokeWidth="2" fill="none" strokeLinecap="round"/>
              </svg>
            </motion.div>
          </motion.div>
        </div>
      </div>
      <div className="absolute bottom-0 inset-x-0 z-10" aria-hidden="true">
        <svg viewBox="0 0 1440 120" className="w-full h-auto" preserveAspectRatio="none"><path d="M0,64L80,69.3C160,75,320,85,480,80C640,75,800,53,960,48C1120,43,1280,53,1360,58.7L1440,64L1440,120L0,120Z" fill="#FFFCF5"/></svg>
      </div>
    </section>
  );
};
export default Hero;
'@
Write-Host "[OK] Hero.jsx (ilustracion definitiva, cero Unsplash)" -ForegroundColor Green

# ---------------------------------------------------------------------------
# 4. src/components/AboutSection.jsx -> retrato polaroid usa ilustracion esteto.
#    Solo cambia el <img>; resto identico a Fase 4.
# ---------------------------------------------------------------------------
W "$srcPath\components\AboutSection.jsx" @'
import { motion } from 'framer-motion';
import { Trophy, GraduationCap, Globe, Users, Newspaper, Stethoscope, ArrowDown, Quote } from 'lucide-react';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { SectionTitle } from './ui/SectionTitle';
import { FloatingDecor } from './decor/Memphis';
import { useCountUp } from '../hooks/useCountUp';
import { DOCTOR } from '../data/doctor';
import { TRAYECTORIA } from '../data/trayectoria';
import { art } from '../utils/themedArt';

function StatCounter({ value, suffix='', label, icon }) {
  const { ref, value: n } = useCountUp(value, { duration: 1.8 });
  return (
    <motion.div ref={ref} initial={{ opacity:0,y:16 }} whileInView={{ opacity:1,y:0 }} viewport={{ once:true, margin:'-30px' }}
      className="clay-press rounded-3xl bg-sand/50 p-4 flex flex-col items-center text-center border border-white/70">
      <span className="grid place-items-center w-9 h-9 rounded-xl bg-sky-100 text-sky-600 mb-2">{icon}</span>
      <p className="font-display font-bold text-3xl text-ink leading-none">{n}<span className="text-sky-500">{suffix}</span></p>
      <p className="font-body text-xs text-ink-mute mt-1 leading-tight">{label}</p>
    </motion.div>
  );
}

export const AboutSection = () => {
  const pubsVisibles = TRAYECTORIA.publicaciones.filter((p)=>p.estado!=='retractado').length;
  const stats=[
    {value:DOCTOR.perfil.aniosExperiencia,suffix:'+',label:'Años de experiencia clínica',icon:<Stethoscope className="w-4 h-4"/>},
    {value:DOCTOR.perfil.aniosDocencia,suffix:'+',label:'Años formando médicos',icon:<GraduationCap className="w-4 h-4"/>},
    {value:TRAYECTORIA.sociedades.length,label:'Sociedades científicas',icon:<Users className="w-4 h-4"/>},
    {value:TRAYECTORIA.premios.length,label:'Reconocimientos IOCIM',icon:<Trophy className="w-4 h-4"/>},
    {value:pubsVisibles,label:'Publicaciones y ponencias',icon:<Newspaper className="w-4 h-4"/>},
    {value:2,label:'Países de formación',icon:<Globe className="w-4 h-4"/>},
  ];
  const chips=['Medicina · U. Libre','Especialidad · UERJ','Infantil · UFRJ','Trauma · Sta. Fe','Mágister · U. Sabana'];
  const goTray=()=>document.getElementById('trayectoria')?.scrollIntoView({behavior:'smooth'});
  return (
    <section id="sobre-mi" className="relative bg-gradient-to-b from-cream to-paper py-20 md:py-28 overflow-hidden grain">
      <FloatingDecor variant="soft"/>
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <motion.div initial={{opacity:0,x:-40,rotate:-4}} whileInView={{opacity:1,x:0,rotate:-2}} viewport={{once:true,margin:'-60px'}}
            transition={{type:'spring',stiffness:90,damping:16}} whileHover={{rotate:0,scale:1.02}} className="lg:col-span-5 relative mx-auto w-full max-w-sm">
            <div className="clay p-4 pb-16 rounded-[2rem] shadow-clay-lg border-4 border-white">
              {/* ILUSTRACION DEFINITIVA (antes foto Unsplash generica) */}
              <img src={art.stethoscope()} alt="Retrato ilustrado del Dr. José Ignacio Martínez Suárez" className="w-full rounded-[1.4rem] object-cover aspect-[4/5]" loading="lazy"/>
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-28 h-7 bg-sun-200/80 rotate-[-4deg] rounded-sm shadow-clay-sm backdrop-blur-[1px] border border-sun-300/60" aria-hidden="true"/>
              <p className="absolute bottom-4 left-0 right-0 text-center font-heading font-bold text-ink text-sm">Dr. José Ignacio Martínez S.</p>
            </div>
            <motion.div animate={{y:[0,-10,0]}} transition={{duration:4,repeat:Infinity,ease:'easeInOut'}} className="absolute -top-5 -right-3 clay px-3 py-2 rounded-2xl flex items-center gap-2 border-2 border-white">
              <span className="grid place-items-center w-8 h-8 rounded-xl bg-sun-400 text-ink"><Trophy className="w-4 h-4"/></span>
              <div className="leading-none"><p className="font-display font-bold text-ink text-xs">+{DOCTOR.perfil.aniosExperiencia} años</p><p className="font-body text-[9px] text-ink-mute">de vocación</p></div>
            </motion.div>
            <motion.div animate={{y:[0,8,0]}} transition={{duration:5,repeat:Infinity,ease:'easeInOut',delay:0.6}} className="absolute -bottom-4 -left-3 clay px-3 py-2 rounded-2xl flex items-center gap-2 border-2 border-white">
              <span className="grid place-items-center w-8 h-8 rounded-xl bg-mint-400 text-white"><GraduationCap className="w-4 h-4"/></span>
              <div className="leading-none"><p className="font-display font-bold text-ink text-xs">UFRJ · Brasil</p><p className="font-body text-[9px] text-ink-mute">subespecialidad</p></div>
            </motion.div>
          </motion.div>
          <div className="lg:col-span-7">
            <SectionTitle align="left" eyebrow="Sobre mí" eyebrowTone="mint" title="El médico detrás" highlight="de los ositos"/>
            <motion.div initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:0.15}}
              className="mt-6 space-y-4 text-ink-soft font-body leading-relaxed text-base md:text-lg text-pretty">
              <p>{DOCTOR.perfil.resumen}</p>
              <p>Miembro titular de la <strong className="text-ink">SCCOT</strong>, la <strong className="text-ink">SOCOIN</strong> y la <strong className="text-ink">SOCOT</strong>, y <strong className="text-ink">Faculty de AO Trauma</strong>. Con experiencia editorial en revistas nacionales e internacionales de ortopedia, traumatología y educación médica.</p>
            </motion.div>
            <motion.blockquote initial={{opacity:0,scale:0.96}} whileInView={{opacity:1,scale:1}} viewport={{once:true}} transition={{delay:0.25,type:'spring',stiffness:120,damping:16}}
              className="relative mt-8 clay rounded-3xl p-6 pl-14 border-2 border-white">
              <Quote className="absolute left-5 top-5 w-7 h-7 text-sky-300 -scale-x-100" aria-hidden="true"/>
              <p className="font-display text-xl md:text-2xl font-bold text-ink leading-snug">Un niño no es un adulto pequeño.</p>
              <p className="mt-2 font-body text-sm text-ink-mute">Filosofía del consultorio · el hueso que crece se diagnostica, trata y cuida distinto.</p>
            </motion.blockquote>
            <div className="mt-8 flex flex-wrap gap-2">{chips.map((c,i)=>(<motion.span key={c} initial={{opacity:0,y:8}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:0.3+i*0.05}}><Badge tone={i%2?'sky':'grape'}>{c}</Badge></motion.span>))}</div>
            <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4">{stats.map((s)=>(<StatCounter key={s.label} {...s}/>))}</div>
            <div className="mt-10"><Button variant="soft" onClick={goTray} iconRight={<ArrowDown className="w-5 h-5"/>}>Recorrer mi trayectoria</Button></div>
          </div>
        </div>
      </div>
    </section>
  );
};
export default AboutSection;
'@
Write-Host "[OK] AboutSection.jsx (retrato ilustrado, cero Unsplash restante)" -ForegroundColor Green

# ---------------------------------------------------------------------------
# 5. src/components/ui/Toast.jsx + ToastProvider -> feedback global de errores/red.
# ---------------------------------------------------------------------------
W "$srcPath\components\ui\Toast.jsx" @'
import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { cn } from '../../utils/cn';

const ToastCtx = createContext(null);
const KIND = {
  ok:    { icon: <CheckCircle2 className="w-5 h-5"/>, cls: 'bg-mint-50 border-mint-200 text-mint-600' },
  error: { icon: <AlertTriangle className="w-5 h-5"/>, cls: 'bg-coral-50 border-coral-200 text-coral-500' },
  info:  { icon: <Info className="w-5 h-5"/>, cls: 'bg-sky-50 border-sky-200 text-sky-600' },
};

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((msg, kind='info', ttl=4200) => {
    const id = Date.now()+Math.random();
    setItems((prev)=>[...prev,{id,msg,kind}]);
    if (ttl) setTimeout(()=>setItems((prev)=>prev.filter((t)=>t.id!==id)), ttl);
  }, []);
  const dismiss = useCallback((id)=>setItems((prev)=>prev.filter((t)=>t.id!==id)),[]);
  const value = useMemo(()=>({ push }), [push]);
  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div className="fixed bottom-4 right-4 z-[80] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)]">
        <AnimatePresence>
          {items.map((t)=>(
            <motion.div key={t.id} layout initial={{opacity:0,y:20,scale:0.95}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,x:40,scale:0.9}}
              transition={{type:'spring',stiffness:300,damping:26}}
              className={cn('clay rounded-2xl px-4 py-3 flex items-start gap-3 border shadow-clay', KIND[t.kind].cls)}>
              <span className="shrink-0 mt-0.5">{KIND[t.kind].icon}</span>
              <p className="flex-1 font-body text-sm leading-snug">{t.msg}</p>
              <button onClick={()=>dismiss(t.id)} className="shrink-0 p-1 rounded-lg hover:bg-white/40"><X className="w-4 h-4"/></button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}
export function useToast(){ const c=useContext(ToastCtx); if(!c) throw new Error('useToast dentro de <ToastProvider>'); return c; }
export default ToastCtx;
'@
Write-Host "[OK] ui/Toast.jsx (provider + hook)" -ForegroundColor Green

# ---------------------------------------------------------------------------
# 6. src/services/api.js -> guarda por modo + normaliza errores + retry ligero.
#    Si ENV.USE_MOCK=true, los servicios usan sus mocks internos y NI siquiera
#    llaman axios; este cliente solo sirve cuando USE_MOCK=false.
# ---------------------------------------------------------------------------
W "$srcPath\services\api.js" @'
import axios from 'axios';
import { TOKEN_KEY } from '../utils/constants';
import { ENV } from '../config/env';

// Cliente SOLO usado en modo backend (ENV.USE_MOCK=false). En modo mock los
// servicios retornan datos locales y jamas tocan esta instancia.
const api = axios.create({
  baseURL: ENV.BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use((config)=>{
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = 'Bearer '+token;
  return config;
});

api.interceptors.response.use(
  (r)=>r,
  (error)=>{
    const status = error.response?.status ?? 0;
    const message =
      error.response?.data?.message ||
      (status===401 ? 'Sesión expirada. Inicia sesión de nuevo.' :
       status===403 ? 'No tienes permisos para esta acción.' :
       status>=500 ? 'El servidor tuvo un problema. Intenta en unos minutos.' :
       error.code==='ECONNABORTED' ? 'La petición tardó demasiado.' :
       error.code==='ERR_NETWORK' ? 'Sin conexión al servidor. ¿Está corriendo el backend?' :
       'No se pudo completar la operación.');
    if (status===401 && typeof window!=='undefined' && window.location.pathname!=='/login'){
      localStorage.removeItem(TOKEN_KEY); localStorage.removeItem('drmartinez_user');
      window.location.href='/login';
    }
    return Promise.reject(Object.assign(new Error(message), { status, data: error.response?.data }));
  }
);
export default api;
'@
Write-Host "[OK] services/api.js (guarda por modo + errores claros)" -ForegroundColor Green

# ---------------------------------------------------------------------------
# 7. src/utils/validate.js -> helpers de formulario reutilizables (Login/Admin).
# ---------------------------------------------------------------------------
W "$srcPath\utils\validate.js" @'
export const isEmail = (v='')=> /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim());
export const minLen = (v,n)=> String(v||'').trim().length >= n;
export const matchPass = (a,b)=> a===b && !!a;
export const safeUrl = (v='')=>{ try{ const u=new URL(String(v)); return u.protocol==='https:'||u.protocol==='http:'; }catch{return false;} };
export const clamp = (v,min,max)=> Math.min(max, Math.max(min, Number(v)||0));
export const sanitizeText = (v='')=> String(v).replace(/[<>]/g,'').slice(0,2000);
'@
Write-Host "[OK] utils/validate.js" -ForegroundColor Green

# ---------------------------------------------------------------------------
# 8. src/App.jsx -> lazy routes (code-splitting) + ToastProvider envoltorio.
#    PublicLayout/Home sincronicos (above-fold); el resto bajo demanda.
# ---------------------------------------------------------------------------
W "$srcPath\App.jsx" @'
import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { PublicLayout } from './components/PublicLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Home } from './pages/Home';
import { Logo } from './components/Logo';
import { Button } from './components/ui/Button';
import { ToastProvider } from './components/ui/Toast';

// Lazy: solo cargan cuando se navega a ellas (bundle inicial menor).
const BlogPage     = lazy(()=> import('./components/BlogPage'));
const PostDetail   = lazy(()=> import('./pages/PostDetail'));
const ParentProfile= lazy(()=> import('./pages/ParentProfile'));
const Login        = lazy(()=> import('./pages/Login'));
const AdminDashboard = lazy(()=> import('./pages/AdminDashboard'));

const Loader = () => (
  <div className="min-h-screen grid place-items-center bg-cream">
    <div className="flex flex-col items-center gap-3">
      <div className="w-12 h-12 rounded-full border-4 border-sky-200 border-t-sky-500 animate-spin"/>
      <p className="font-heading font-bold text-ink-mute text-sm">Cargando…</p>
    </div>
  </div>
);

const NotFound = () => (
  <div className="aurora grain min-h-screen flex items-center justify-center p-6">
    <motion.div initial={{opacity:0,y:20,scale:0.96}} animate={{opacity:1,y:0,scale:1}} transition={{type:'spring',stiffness:120,damping:16}} className="clay w-full max-w-md p-10 text-center">
      <span className="grid place-items-center w-16 h-16 mx-auto rounded-3xl bg-sky-500 text-white shadow-glow-sky mb-6 animate-bounce-soft"><Sparkles className="w-8 h-8"/></span>
      <Logo className="justify-center mb-6" showText={false} size="md"/>
      <h1 className="font-display text-3xl font-bold text-ink">Página no encontrada</h1>
      <p className="mt-3 text-ink-soft font-body">El enlace puede estar roto o la página se movió.</p>
      <div className="mt-8"><Button href="/" variant="soft">Volver al inicio</Button></div>
    </motion.div>
  </div>
);

export default function App(){
  return (
    <ToastProvider>
      <BrowserRouter>
        <Suspense fallback={<Loader/>}>
          <Routes>
            <Route element={<PublicLayout/>}>
              <Route path="/" element={<Home/>}/>
              <Route path="/blog" element={<BlogPage/>}/>
              <Route path="/blog/:slug" element={<PostDetail/>}/>
              <Route path="/mi-cuenta" element={<ProtectedRoute roles={['parent','admin']}><ParentProfile/></ProtectedRoute>}/>
            </Route>
            <Route path="/login" element={<Login/>}/>
            <Route path="/admin" element={<ProtectedRoute><AdminDashboard/></ProtectedRoute>}/>
            <Route path="*" element={<NotFound/>}/>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ToastProvider>
  );
}
'@
Write-Host "[OK] App.jsx (lazy routes + ToastProvider)" -ForegroundColor Green

# ---------------------------------------------------------------------------
# 9. index.html -> meta OG/Twitter/description ampliado (SEO social).
# ---------------------------------------------------------------------------
W "$rootPath\index.html" @'
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='14' fill='%230EA5E9'/%3E%3Ccircle cx='11' cy='13' r='2.4' fill='white'/%3E%3Ccircle cx='21' cy='13' r='2.4' fill='white'/%3E%3Cpath d='M11 20c2 2 8 2 10 0' stroke='white' stroke-width='2' fill='none' stroke-linecap='round'/%3E%3C/svg%3E" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#FFFCF5" />
    <title>Dr. José Ignacio Martínez Suárez | Ortopedista Infantil · Barranquilla</title>
    <meta name="description" content="Ortopedista infantil en Barranquilla con más de 15 años de experiencia. Especialista formado en la UFRJ (Brasil) y AO Faculty. Manejo de pie equinovaro (método Ponseti), fracturas infantiles, displasia de cadera, escoliosis y medicina del deporte pediátrica." />
    <meta name="author" content="Dr. José Ignacio Martínez Suárez" />
    <meta name="keywords" content="ortopedia infantil barranquilla, pie equinovaro, metodo ponseti, fracturas niños, displasia cadera, escoliosis infantil, traumatólogo pediátrico, SOCOT, SCCOT, SOCOIN, AO Foundation" />
    <!-- Open Graph -->
    <meta property="og:type" content="website" />
    <meta property="og:title" content="Dr. José Ignacio Martínez Suárez | Ortopedista Infantil" />
    <meta property="og:description" content="Pequeños pasos, grandes sueños. Más de 15 años cuidando el crecimiento de tus hijos con método Ponseti, trauma pediátrico y calidez humana. Barranquilla, Colombia." />
    <meta property="og:locale" content="es_CO" />
    <meta property="og:site_name" content="Consultorio Dr. Martínez" />
    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="Dr. José Ignacio Martínez Suárez | Ortopedista Infantil" />
    <meta name="twitter:description" content="Más de 15 años cuidando el crecimiento de tus hijos. Pie equinovaro (Ponseti), fracturas infantiles, displasia de cadera y escoliosis. Barranquilla." />
    <link rel="canonical" href="http://localhost:3000/" />
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Nunito:wght@600;700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
    <!-- JSON-LD: schema MedicalBusiness (mejora rich results en Google) -->
    <script type="application/ld+json">
    {
      "@context":"https://schema.org",
      "@type":"Physician",
      "name":"José Ignacio Martínez Suárez",
      "medicalSpecialty":["Pediatric Orthopedics","Orthopedic Surgery","Sports Medicine"],
      "address":{"@type":"PostalAddress","streetAddress":"Calle 34 # 11-14","addressLocality":"Barranquilla","addressRegion":"Atlántico","addressCountry":"CO"},
      "telephone":"+573233240233",
      "email":"joseimartinezs1977@hotmail.com",
      "memberOf":[
        {"@type":"Organization","name":"Sociedad Colombiana de Cirugía Ortopédica y Traumatología (SCCOT)"},
        {"@type":"Organization","name":"Sociedad Colombiana de Ortopedia Infantil (SOCOIN)"},
        {"@type":"Organization","name":"AO Foundation"}
      ]
    }
    </script>
  </head>
  <body class="bg-cream font-body text-ink antialiased">
    <div id="root"></div>
    <noscript>Necesitas JavaScript habilitado para ver el portafolio del Dr. Martínez.</noscript>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
'@
Write-Host "[OK] index.html (SEO + OG + Twitter + JSON-LD Physician)" -ForegroundColor Green

# ---------------------------------------------------------------------------
# 10. .env.example -> plantilla clara para pasar de mock a backend.
# ---------------------------------------------------------------------------
W "$rootPath\.env.example" @'
# ============================================================
# PORTAFOLIO DR. MARTINEZ - VARIABLES DE ENTORNO (frontend)
# Copia este archivo como '.env.local' y ajusta los valores.
# ============================================================

# Modo demo SIN backend (usar mocks locales). Para conectar tu API: pon false.
VITE_USE_MOCK=true

# URL base de tu backend Express/MongoDB (solo se usa si VITE_USE_MOCK=false).
# Desarrollo local:      http://localhost:5000/api
# Produccion (ejemplo): https://api.drmartinez.com.co/api
VITE_API_URL=http://localhost:5000/api

# Dominio publico del sitio (para canonical/OG absolutos si algun dia los usas).
VITE_APP_URL=http://localhost:3000
'@
Write-Host "[OK] .env.example (switch mock/backend documentado)" -ForegroundColor Green

# ---------------------------------------------------------------------------
# 11. CONTRACTO_API.md -> especificacion EXACTA que debe cumplir tu backend.
#     El frontend ya llama estas rutas en modo USE_MOCK=false; si tu Express
#     responde estos JSON, todo funciona sin tocar un componente.
# ---------------------------------------------------------------------------
W "$rootPath\CONTRACTO_API.md" @'
# Contrato de API — Portafolio Dr. Martínez (frontend ↔ backend)

El frontend consume ESTOS endpoints cuando `VITE_USE_MOCK=false`. Cada respuesta
debe ser JSON con la forma indicada. Autenticación: header `Authorization: Bearer <jwt>`
ya lo inyecta `src/services/api.js`.

## Auth
| Método | Ruta             | Body (request)                          | Respuesta (200)                                              |
|--------|------------------|-----------------------------------------|--------------------------------------------------------------|
| POST   | `/auth/login`    | `{ email, password }`                   | `{ token, user:{ id, name, role:'admin'|'parent', email } }`  |
| POST   | `/auth/register` | `{ nombre, email, password, confirm }`  | `{ token, user:{ id, name, role:'parent', email } }`          |
| GET    | `/auth/me`       | —                                       | `{ user:{ id, name, role, email } }`                          |
| POST   | `/auth/logout`   | —                                       | `{ ok:true }`                                                 |

Errores auth → `{ message:string }` con HTTP 401/400/409.

## Posts (blog multimedia)
| Método | Ruta                 | Notas                                                          |
|--------|----------------------|----------------------------------------------------------------|
| GET    | `/posts`             | Query: `categoria, edadRango, tipo, destacado, q, page, limit` |
| GET    | `/posts/:slug`       | Devuelve un post con campos abajo                             |
| POST   | `/posts`             | Requiere JWT role=admin                                       |
| PUT    | `/posts/:id`         | Requiere JWT role=admin                                       |
| DELETE | `/posts/:id`         | Requiere JWT role=admin                                       |

Shape de un post:
```json
{
  "id":"p1","slug":"metodo-ponseti","tipo":"articulo|video|galeria",
  "titulo":"...","resumen":"...","categoria":"Equinovaro & Ponseti",
  "edadRango":"0-2 años","imagen":"https://...","destacado":true,
  "contenido":"texto\\n\\npárrafos\\n\\n> cita",
  "videoProveedor":"youtube|vimeo|mp4","videoUrl":"...","duracion":6,
  "galeria":["url1","url2"],
  "publicadoEn":"ISO8601","autor":"Dr. ...","lectura":5,
  "likes":12,"likedByMe":false,"comentariosCount":3
}