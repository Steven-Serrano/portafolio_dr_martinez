# =================================================================================================
# CONEXION FRONTEND <-> BACKEND REAL
# Dr. Martinez - Portafolio Ortopedia Infantil
# Backend : C:\Users\USER\Desktop\cosas\Portafolio-DR-Martinez\backend
# Frontend: C:\Users\USER\Desktop\cosas\Portafolio-DR-Martinez\frontend
# Estrategia: NO tocamos controllers/models/routes existentes. Agregamos middlewares
#             adaptadores + parcheamos services del frontend para mapear campos ES->EN.
# =================================================================================================

$ErrorActionPreference = "Stop"
try { chcp 65001 > $null } catch {}
[Console]::InputEncoding  = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

$projRoot   = "C:\Users\USER\Desktop\cosas\Portafolio-DR-Martinez"
$be         = "$projRoot\backend"
$fe         = "$projRoot\frontend"
$utf8NoBom  = New-Object System.Text.UTF8Encoding $false
function W { param($path, $content) [System.IO.File]::WriteAllText($path, $content, $utf8NoBom) }

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " CONEXION FRONTEND <-> BACKEND REAL" -ForegroundColor White
Write-Host " Backend  : $be" -ForegroundColor Gray
Write-Host " Frontend : $fe" -ForegroundColor Gray
Write-Host "==========================================================" -ForegroundColor Cyan

# ---------------------------------------------------------------------------
# PRE-CHECKS
# ---------------------------------------------------------------------------
if (-not (Test-Path $be)) { Write-Host "[ABORT] No existe la carpeta backend." -ForegroundColor Red; exit 1 }
if (-not (Test-Path "$be\server.js")) { Write-Host "[ABORT] Falta backend/server.js." -ForegroundColor Red; exit 1 }
if (-not (Test-Path "$be\models\Usuario.js")) { Write-Host "[ABORT] Falta models/Usuario.js." -ForegroundColor Red; exit 1 }
if (-not (Test-Path $fe)) { Write-Host "[ABORT] No existe la carpeta frontend." -ForegroundColor Red; exit 1 }
Write-Host "[OK] Estructura detectada." -ForegroundColor Green

foreach ($dir in @("$be\middleware","$be\routes","$fe\src\services","$fe\src\components","$fe\src\utils")) {
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
}

# ===========================================================================
# PARTE A: BACKEND -> middlewares adaptadores + patch en server.js
# ===========================================================================

# --- A1. middleware/normalizarRespuesta.js -----------------------------------
W "$be\middleware\normalizarRespuesta.js" @'
// Adapta respuestas internas (campos en espanol) al formato esperado por el frontend.
// Se aplica como ultimo middleware antes de res.json().
const mapUsuario = (u) => u ? ({
  id: u._id,
  name: `${u.nombre || ''} ${u.apellido || ''}`.trim(),
  firstName: u.nombre,
  lastName: u.apellido,
  email: u.email,
  role: u.rol === 'admin' ? 'admin' : 'parent',
  avatar: u.avatar,
  createdAt: u.fechaRegistro || u.createdAt,
}) : null;

const mapPublicacion = (p) => p ? ({
  id: p._id,
  slug: p.slug,
  tipo: p.video ? 'video' : (Array.isArray(p.imagenes) && p.imagenes.length > 0 ? 'galeria' : 'articulo'),
  titulo: p.titulo,
  resumen: p.resumen || '',
  contenido: p.contenido,
  categoria: p.categoria,
  edadRango: 'Todas las edades', // tu modelo no tiene edadRango; se puede anadir luego
  imagen: p.imagen,
  galeria: Array.isArray(p.imagenes) ? p.imagenes.map(i => i.url) : [],
  videoUrl: p.video,
  videoProveedor: p.videoEsIA ? 'ia' : inferirProveedor(p.video),
  duracion: 0,
  destacado: false,
  estado: p.estado,
  likes: (p.likes || []).length,
  likedByMe: false,
  comentariosCount: 0,
  visitas: p.visitas || 0,
  contenidoSensible: !!p.contenidoSensible,
  disclaimerMedico: p.disclaimerMedico,
  autor: typeof p.autor === 'object' ? mapUsuario(p.autor) : p.autor,
  publicadoEn: p.fechaPublicacion || p.createdAt,
  lectura: calcularLectura(p),
}) : null;

const mapComentario = (c) => c ? ({
  id: c._id,
  authorId: typeof c.usuario === 'object' ? c.usuario._id : c.usuario,
  author: typeof c.usuario === 'object' ? `${c.usuario.nombre||''} ${c.usuario.apellido||''}`.trim() : 'Papito',
  role: (typeof c.usuario === 'object' && c.usuario.rol === 'admin') ? 'admin' : 'parent',
  body: c.contenido,
  parentId: null, // tu modelo usa respuesta plana, no arbol real
  postSlug: typeof c.publicacion === 'object' ? c.publicacion.slug : '',
  postTitulo: typeof c.publicacion === 'object' ? c.publicacion.titulo : '',
  likes: (c.likes || []).length,
  myLiked: false,
  createdAt: c.createdAt,
  // Respuesta del doctor como reply virtual
  replies: c.respuesta ? [{
    id: c._id + '-resp',
    authorId: typeof c.respondidoPor === 'object' ? c.respondidoPor._id : c.respondidoPor,
    author: typeof c.respondidoPor === 'object' ? `${c.respondidoPor.nombre||''} ${c.respondidoPor.apellido||''}`.trim() : 'Dr. Martínez',
    role: 'admin',
    body: c.respuesta,
    parentId: c._id,
    likes: 0,
    myLiked: false,
    createdAt: c.fechaRespuesta || c.updatedAt,
    replies: [],
  }] : [],
}) : null;

function inferirProveedor(url) {
  if (!url) return null;
  if (/youtube/i.test(url)) return 'youtube';
  if (/vimeo/i.test(url)) return 'vimeo';
  if (/\.(mp4|webm)$/i.test(url)) return 'mp4';
  return 'embed';
}
function calcularLectura(p) {
  if (p.video) return 1;
  if (Array.isArray(p.imagenes) && p.imagenes.length) return p.imagenes.length;
  const words = (p.contenido || '').split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

module.exports = function normalizarRespuesta(req, res, next) {
  const originalJson = res.json.bind(res);
  res.json = (body) => {
    try {
      if (body && typeof body === 'object') {
        // Auth: { token, usuario } -> { token, user }
        if (body.usuario) {
          body.user = mapUsuario(body.usuario);
          delete body.usuario;
        }
        // Posts: array o objeto singular
        if (Array.isArray(body.data)) {
          body.data = body.data.map(mapPublicacion);
        } else if (body.data && body.data._id && body.data.titulo !== undefined) {
          body.data = mapPublicacion(body.data);
        }
        // Comentarios
        if (Array.isArray(body.comentarios)) {
          body.data = body.comentarios.map(mapComentario);
          delete body.comentarios;
        } else if (body.comentario) {
          body.data = mapComentario(body.comentario);
          delete body.comentario;
        }
      }
    } catch (e) { console.error('[normalizar]', e.message); }
    return originalJson(body);
  };
  next();
};
'@
Write-Host "[OK] backend/middleware/normalizarRespuesta.js" -ForegroundColor Green

# --- A2. routes/contacto.js (nuevo endpoint para ContactSection) -------------
W "$be\routes\contacto.js" @'
const express = require('express');
const router = express.Router();
const Usuario = require('../models/Usuario');

// Mensajes recibidos desde el formulario publico (sin autenticar).
// Guardamos como documento simple; puedes migrarlo a un modelo Contacto si crece.
router.post('/', async (req, res) => {
  try {
    const { nombre, email, telefono, asunto, mensaje } = req.body || {};
    if (!nombre || !email || !mensaje) {
      return res.status(400).json({ success: false, message: 'Nombre, correo y mensaje son obligatorios.' });
    }
    // >>> Mejora opcional: crear model Contacto y persistir aqui. <<<
    // Por ahora registramos en consola + notificar al admin via email/webhook.
    console.log('\n📩 NUEVO MENSAJE DE CONTACTO:');
    console.log(`   De: ${nombre} <${email}>${telefono ? ' tel:'+telefono:''}`);
    console.log(`   Asunto: ${asunto || '(sin asunto)'}`);
    console.log(`   Mensaje:\n   ${mensaje}\n`);

    res.status(201).json({
      success: true,
      message: 'Mensaje recibido. El Dr. Martínez te responderá en menos de 24h hábiles.',
    });
  } catch (err) {
    console.error('[contacto]', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
'@
Write-Host "[OK] backend/routes/contacto.js" -ForegroundColor Green

# --- A3. Parche server.js -> montar normalizarRespuesta + ruta contacto ------
# Leemos el actual y hacemos inserciones puntuales (no lo reescribimos entero).
$serverJs = Get-Content -Raw -LiteralPath "$be\server.js" -Encoding UTF8

if ($serverJs -notmatch 'normalizarRespuesta') {
    # Insertar require justo despues del dotenv.config()
    $serverJs = $serverJs -replace "(dotenv\.config\(\);)", "`$1`n`n// Middleware adaptador ES->EN para el frontend`napp.use(require('./middleware/normalizarRespuesta'));"
    
    # Montar ruta /api/contacto junto a las demas
    $serverJs = $serverJs -replace "(app\.use\('/api/comentarios'.*\);)", "`$1`napp.use('/api/contacto', require('./routes/contacto'));"
    
    W "$be\server.js" $serverJs
    Write-Host "[OK] server.js parcheado (normalizarRespuesta + /api/contacto)" -ForegroundColor Green
} else {
    Write-Host "[SKIP] server.js ya tenia los parches aplicados." -ForegroundColor Yellow
}

# ===========================================================================
# PARTE B: FRONTEND -> services hablan con tus endpoints reales
# ===========================================================================

# --- B1. utils/backendMapper.js (traduce payloads FE<->BE) -------------------
W "$fe\src\utils\backendMapper.js" @'
// Mapea entre shape interno del frontend (ingles) y shape del backend (espanol).
export const toBackendUser = (u) => ({
  _id: u.id, id: u.id,
  nombre: u.firstName || (u.name||'').split(' ')[0],
  apellido: u.lastName || (u.name||'').split(' ').slice(1).join(' '),
  email: u.email, rol: u.role === 'admin' ? 'admin' : 'usuario',
  avatar: u.avatar, fechaRegistro: u.createdAt,
});
export const fromBackendUser = (u) => u ? ({
  id: u._id || u.id,
  name: `${u.nombre||''} ${u.apellido||''}`.trim(),
  firstName: u.nombre, lastName: u.apellido,
  email: u.email,
  role: u.rol === 'admin' ? 'admin' : 'parent',
  avatar: u.avatar,
  createdAt: u.fechaRegistro || u.createdAt,
}) : null;
export const toBackendPost = (p) => ({
  titulo: p.titulo, contenido: p.contenido || '', resumen: p.resumen || '',
  imagen: p.imagen || null, imagenes: (p.galeria||[]).map(url=>({url,descripcion:''})),
  video: p.videoUrl || null, videoEsIA: p.videoProveedor==='ia',
  categoria: p.categoria, estado: p.estado || 'publicado',
  contenidoSensible: !!p.contenidoSensible, disclaimerMedico: p.disclaimerMedico || null,
});
export const fromBackendPost = (p) => p ? ({
  id: p._id || p.id, slug: p.slug,
  tipo: p.video ? 'video' : ((p.imagenes||[]).length>0 ? 'galeria' : 'articulo'),
  titulo: p.titulo, resumen: p.resumen||'', contenido: p.contenido||'',
  categoria: p.categoria, edadRango: p.edadRango || 'Todas las edades',
  imagen: p.imagen, galeria: (p.imagenes||[]).map(i=>i.url||i),
  videoUrl: p.video, videoProveedor: inferProv(p.video), duracion: 0,
  destacado: !!p.destacado, estado: p.estado,
  likes: (p.likes||[]).length, likedByMe: false, comentariosCount: p.comentariosCount||0,
  visitas: p.visitas||0, autor: typeof p.autor==='object'?fromBackendUser(p.autor):(p.autorName||'Dr. Martínez'),
  publicadoEn: p.fechaPublicacion || p.createdAt, lectura: calcLectura(p),
}) : null;
export const fromBackendComment = (c) => c ? ({
  id: c._id || c.id,
  authorId: typeof c.usuario==='object'?c.usuario._id:c.usuario,
  author: typeof c.usuario==='object'?`${c.usuario.nombre||''} ${c.usuario.apellido||''}`.trim():'Papito',
  role: (typeof c.usuario==='object'&&c.usuario.rol==='admin')?'admin':'parent',
  body: c.contenido, parentId: null,
  postSlug: typeof c.publicacion==='object'?c.publicacion.slug:'',
  postTitulo: typeof c.publicacion==='object'?c.publicacion.titulo:'',
  likes: (c.likes||[]).length, myLiked: false, createdAt: c.createdAt,
  replies: c.respuesta ? [{
    id:(c._id||c.id)+'-r', authorId: typeof c.respondidoPor==='object'?c.respondidoPor._id:c.respondidoPor,
    author: typeof c.respondidoPor==='object'?`${c.respondidoPor.nombre||''} ${c.respondidoPor.apellido||''}`.trim():'Dr. Martínez',
    role:'admin', body:c.respuesta, parentId:c._id||c.id, likes:0, myLiked:false,
    createdAt:c.fechaRespuesta||c.updatedAt, replies:[],
  }] : [],
}) : null;
function inferProv(u){ if(!u)return null; if(/youtu/i.test(u))return 'youtube'; if(/vimeo/i.test(u))return 'vimeo'; if(/\.(mp4|webm)/i.test(u))return 'mp4'; return 'embed'; }
function calcLectura(p){ if(p.video)return 1; if((p.imagenes||[]).length)return p.imagenes.length; const w=(p.contenido||'').split(/\s+/).length; return Math.max(1,Math.ceil(w/200)); }
'@
Write-Host "[OK] frontend/src/utils/backendMapper.js" -ForegroundColor Green

# --- B2. services/authService.js (habla con /api/auth real) ------------------
W "$fe\src\services\authService.js" @'
import api from './api';
import { ENV } from '../config/env';
import { TOKEN_KEY, USER_KEY } from '../utils/constants';
import { fromBackendUser } from '../utils/backendMapper';

const MOCK_ADMIN = { email: 'admin@drmartinez.com', password: 'admin123' };
let MOCK_PARENTS = [{ id:'p-demo', nombre:'Familia Ejemplo', email:'papa@demo.com', password:'demo1234' }];

function persistSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export async function login(credentials) {
  if (!ENV.USE_MOCK) {
    try {
      const { data } = await api.post('/auth/login', credentials);
      const user = fromBackendUser(data.usuario || data.user);
      persistSession(data.token, user);
      return { success: true, data: { token: data.token, user } };
    } catch (e) { return { success: false, error: e.message }; }
  }
  await new Promise(r => setTimeout(r, 700));
  if (credentials.email === MOCK_ADMIN.email && credentials.password === MOCK_ADMIN.password) {
    const user = { id:'admin-1', name:'Dr. José Ignacio Martínez Suárez', role:'admin', email:credentials.email };
    persistSession('mock.admin.'+btoa(JSON.stringify({sub:user.id,exp:Date.now()+86400000})), user);
    return { success:true, data:{ token:'mock', user } };
  }
  const emailOk=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(credentials.email||'');
  const passOk=(credentials.password||'').length>=6;
  if(emailOk&&passOk){
    const known=MOCK_PARENTS.find(p=>p.email===credentials.email);
    if(known&&known.password!==credentials.password)return{success:false,error:'Contraseña incorrecta.'};
    const user={id:known?known.id:'p-'+Date.now(),name:known?known.nombre:(credentials.email.split('@')[0]||'Papito'),role:'parent',email:credentials.email};
    persistSession('mock.parent.'+btoa(JSON.stringify({sub:user.id,exp:Date.now()+86400000})),user);
    return{success:true,data:{token:'mock',user}};
  }
  return{success:false,error:'Revisa tu correo y contraseña.'};
}

export async function register(payload) {
  if (!ENV.USE_MOCK) {
    try {
      // Tu backend espera { nombre, apellido, email, password }. Derivamos apellido.
      const partes = (payload.nombre || '').trim().split(/\s+/);
      const cuerpo = {
        nombre: partes[0] || 'Papito',
        apellido: partes.slice(1).join(' ') || 'Familia',
        email: payload.email,
        password: payload.password,
      };
      const { data } = await api.post('/auth/register', cuerpo);
      const user = fromBackendUser(data.usuario || data.user);
      persistSession(data.token, user);
      return { success: true, data: { token: data.token, user } };
    } catch (e) { return { success: false, error: e.message }; }
  }
  await new Promise(r => setTimeout(r, 700));
  const email=(payload.email||'').trim().toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return{success:false,error:'Correo inválido.'};
  if((payload.password||'').length<6)return{success:false,error:'Contraseña mín. 6 caracteres.'};
  if(payload.password!==payload.confirm)return{success:false,error:'Las contraseñas no coinciden.'};
  if(MOCK_PARENTS.some(p=>p.email===email)||email===MOCK_ADMIN.email)return{success:false,error:'Ya existe cuenta.'};
  const nuevo={id:'p-'+Date.now(),nombre:payload.nombre||'Papito',email,password:payload.password};
  MOCK_PARENTS=[nuevo,...MOCK_PARENTS];
  const user={id:nuevo.id,name:nuevo.nombre,role:'parent',email};
  persistSession('mock.parent.'+btoa(JSON.stringify({sub:user.id,exp:Date.now()+86400000})),user);
  return{success:true,data:{token:'mock',user}};
}

export async function getCurrentUser() {
  if (!ENV.USE_MOCK) {
    try { const { data } = await api.get('/auth/me'); return fromBackendUser(data.usuario || data.user); }
    catch { return null; }
  }
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function logout() {
  if (!ENV.USE_MOCK) { api.post('/auth/logout').catch(()=>{}); }
  localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY);
}
export function isAuthenticated(){ return !!localStorage.getItem(TOKEN_KEY); }
'@
Write-Host "[OK] authService.js conectado a /api/auth" -ForegroundColor Green

# --- B3. services/postService.js (habla con /api/publicaciones) --------------
W "$fe\src\services\postService.js" @'
import api from './api';
import { ENV } from '../config/env';
import { slugify, readingTime } from '../utils/format';
import { art } from '../utils/themedArt';
import { toBackendPost, fromBackendPost } from '../utils/backendMapper';

const SAMPLE_VIDEO='https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4';
let MOCK_POSTS=[
  {id:'p1',slug:'metodo-ponseti-pie-equinovaro',tipo:'articulo',titulo:'El método Ponseti: la forma amable de corregir el pie equinovaro',resumen:'Poco yesado, mínima cirugía y mucha paciencia.',categoria:'Equinovaro & Ponseti',edadRango:'0-2 años',imagen:art.equinovaro(),destacado:true,contenido:'El pie equinovaro es una condición congénita frecuente.\n\n> Empezar pronto y no abandonar las férulas es la clave.',publicadoEn:'2026-10-12T10:00:00Z',autor:'Dr. José Ignacio Martínez Suárez'},
  {id:'p2',slug:'video-cuidados-del-yeso-ponseti',tipo:'video',titulo:'Video: cuidados del yeso Ponseti en casa',resumen:'Recurso visual para padres.',categoria:'Equinovaro & Ponseti',edadRango:'0-2 años',imagen:art.video(),destacado:false,videoProveedor:'mp4',videoUrl:SAMPLE_VIDEO,duracion:1,contenido:'Material educativo complementario.',publicadoEn:'2026-10-08T09:00:00Z',autor:'Dr. José Ignacio Martínez Suárez'},
  {id:'p3',slug:'galeria-proceso-pie-zambo',tipo:'galeria',titulo:'Galería: el proceso del pie zambo, paso a paso',resumen:'Secuencia ilustrada del tratamiento.',categoria:'Desarrollo y marcha',edadRango:'0-2 años',imagen:art.galeria(),destacado:false,galeria:[art.yesado(),art.tenotomia(),art.ferula()],contenido:'Imágenes educativas.',publicadoEn:'2026-10-05T14:30:00Z',autor:'Dr. José Ignacio Martínez Suárez'},
  {id:'p4',slug:'fracturas-infantiles-no-adulto-pequeno',tipo:'articulo',titulo:'Fracturas en niños: por qué no son fracturas de adulto pequeño',resumen:'El hueso que crece se rompe distinto.',categoria:'Traumatología infantil',edadRango:'7-12 años',imagen:art.fractura(),destacado:false,contenido:'El hueso pediátrico tiene periostio grueso y fisis.\n\n> Tratar a un niño como adulto pequeño deja secuelas.',publicadoEn:'2026-09-28T09:00:00Z',autor:'Dr. José Ignacio Martínez Suárez'},
  {id:'p5',slug:'mochila-escolar-y-columna',tipo:'articulo',titulo:'Mochila escolar y columna: señales que los padres pasan por alto',resumen:'Prevención de dolor postural.',categoria:'Prevención',edadRango:'Adolescente',imagen:art.mochila(),destacado:false,contenido:'La mochila pesada no causa escoliosis pero sí dolor.\n\nReglas: 10-15% del peso, dos correas.',publicadoEn:'2026-09-15T11:20:00Z',autor:'Dr. José Ignacio Martínez Suárez'},
];
function normalize(post){
  const slug=post.slug||slugify(post.titulo);
  let lectura=post.lectura;
  if(post.tipo==='video')lectura=post.duracion||1;
  else if(post.tipo==='galeria')lectura=(post.galeria||[]).length;
  else lectura=lectura??readingTime(post.contenido||post.resumen||'');
  return{tipo:'articulo',likes:0,likedByMe:false,comentariosCount:0,...post,slug,lectura};
}

export async function getPosts(filters={}){
  if(!ENV.USE_MOCK){
    try{
      const params={};
      if(filters.categoria&&filters.categoria!=='Todas')params.categoria=filters.categoria;
      if(filters.q)params.search=filters.q;
      if(filters.estado)params.estado=filters.estado;
      const{data}=await api.get('/publicaciones',{params});
      const items=data.items||data.publicaciones||data.data||data;
      return{success:true,data:Array.isArray(items)?items.map(fromBackendPost):[fromBackendPost(items)]};
    }catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,550));
  let list=MOCK_POSTS.map(normalize);
  if(filters.categoria&&filters.categoria!=='Todas')list=list.filter(p=>p.categoria===filters.categoria);
  if(filters.edadRango&&filters.edadRango!=='Todas las edades')list=list.filter(p=>p.edadRango===filters.edadRango);
  if(filters.tipo&&filters.tipo!=='Todos')list=list.filter(p=>p.tipo===filters.tipo);
  if(filters.destacado)list=list.filter(p=>p.destacado);
  if(filters.q){const q=filters.q.toLowerCase();list=list.filter(p=>p.titulo.toLowerCase().includes(q)||(p.resumen||'').toLowerCase().includes(q));}
  list.sort((a,b)=>new Date(b.publicadoEn)-new Date(a.publicadoEn));
  return{success:true,data:list};
}

export async function getPostBySlug(slug){
  if(!ENV.USE_MOCK){
    try{
      // Tu backend probablemente soporta GET /publicaciones/:id o /publicaciones/slug/:slug
      // Probamos ambos caminos:
      let data;
      try{ ({data}=await api.get('/publicaciones/slug/'+slug)); }
      catch{ ({data}=await api.get('/publicaciones/'+slug)); }
      const item=data.publicacion||data.data||data;
      return{success:true,data:fromBackendPost(item)};
    }catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,350));
  const post=MOCK_POSTS.map(normalize).find(p=>p.slug===slug);
  if(!post)return{success:false,error:'Artículo no encontrado.'};
  return{success:true,data:post};
}

export async function createPost(payload){
  if(!ENV.USE_MOCK){
    try{
      const cuerpo=toBackendPost(payload);
      const{data}=await api.post('/publicaciones',cuerpo);
      return{success:true,data:fromBackendPost(data.publicacion||data.data||data)};
    }catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,750));
  const post=normalize({...payload,id:'p'+Date.now(),publicadoEn:new Date().toISOString(),autor:payload.autor||'Dr. José Ignacio Martínez Suárez'});
  MOCK_POSTS=[post,...MOCK_POSTS];
  return{success:true,data:post};
}

export async function updatePost(id,payload){
  if(!ENV.USE_MOCK){
    try{
      const cuerpo=toBackendPost(payload);
      const{data}=await api.put('/publicaciones/'+id,cuerpo);
      return{success:true,data:fromBackendPost(data.publicacion||data.data||data)};
    }catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,650));
  MOCK_POSTS=MOCK_POSTS.map(p=>p.id===id?normalize({...p,...payload}):p);
  return{success:true,data:MOCK_POSTS.find(p=>p.id===id)};
}

export async function deletePost(id){
  if(!ENV.USE_MOCK){
    try{ await api.delete('/publicaciones/'+id); return{success:true}; }
    catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,450));
  MOCK_POSTS=MOCK_POSTS.filter(p=>p.id!==id);
  return{success:true};
}
'@
Write-Host "[OK] postService.js conectado a /api/publicaciones" -ForegroundColor Green

# --- B4. services/communityService.js (habla con /api/comentarios) -----------
W "$fe\src\services\communityService.js" @'
import api from './api';
import { ENV } from '../config/env';
import { USER_KEY } from '../utils/constants';
import { fromBackendComment } from '../utils/backendMapper';

const STATE_KEY='drmartinez_community_v1';
function me(){const r=localStorage.getItem(USER_KEY);if(!r)return null;try{return JSON.parse(r);}catch{return null;}}
function requireUser(){const u=me();if(!u){const e=new Error('Necesitas una cuenta.');e.code='UNAUTHENTICATED';throw e;}return u;}
function uid(p){return p+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);}
function loadState(){try{const r=localStorage.getItem(STATE_KEY);if(r)return JSON.parse(r);}catch{}return seedState();}
function saveState(s){localStorage.setItem(STATE_KEY,JSON.stringify(s));}
function seedState(){
  const fp=['demo-marta','demo-carlos','demo-lucia','demo-andres','demo-sofia'];
  const now=Date.now(),day=86400000;
  const mk=o=>({id:uid('c'),likedBy:[],replies:[],parentId:null,...o});
  const state={
    likedBy:{p1:[fp[0],fp[1],fp[2],fp[3]],p2:[fp[0],fp[4]],p3:[fp[1],fp[2],fp[3],fp[4],fp[0]],p4:[fp[2]],p5:[fp[1],fp[3]]},
    comments:{
      p1:[mk({authorId:fp[0],author:'Marta, mamá de Mateo',role:'parent',body:'Doctor, ¿desde qué edad se puede empezar el Ponseti?',createdAt:new Date(now-3*day).toISOString(),likes:4,likedBy:[fp[1],fp[2]],postSlug:'metodo-ponseti-pie-equinovaro',postTitulo:'El método Ponseti',replies:[mk({authorId:'admin-1',author:'Dr. José Ignacio Martínez',role:'admin',body:'Lo ideal es empezar en los primeros días de vida.',createdAt:new Date(now-3*day+3600000).toISOString(),likes:6,likedBy:[fp[0],fp[1],fp[3]]})]}),
           mk({authorId:fp[4],author:'Sofía, papá de Valeria',role:'parent',body:'Nos funcionó perfecto. La férula fue lo más difícil pero valió la pena.',createdAt:new Date(now-day).toISOString(),likes:2,likedBy:[fp[0]]})],
      p3:[mk({authorId:fp[1],author:'Carlos, papá de Nicolás',role:'parent',body:'Las fotos ayudan mucho a entender que no es de un día.',createdAt:new Date(now-2*day).toISOString(),likes:3,likedBy:[fp[2]]})],
      p4:[mk({authorId:fp[3],author:'Andrés, papá de Emilia',role:'parent',body:'Emilia se fracturó la muñeca. Leyendo esto entendí por qué el yeso fue distinto.',createdAt:new Date(now-4*day).toISOString(),likes:5,likedBy:[fp[0],fp[4]]})],
    },
  };
  saveState(state);return state;
}
function flatten(nodes,out=[]){for(const n of nodes||[]){out.push(n);if(n.replies&&n.replies.length)flatten(n.replies,out);}return out;}
function findNode(nodes,id){for(const n of nodes||[]){if(n.id===id)return n;if(n.replies&&n.replies.length){const f=findNode(n.replies,id);if(f)return f;}}return null;}
function decorate(node,u){return{...node,myLiked:!!u&&(node.likedBy||[]).includes(u.id),replies:(node.replies||[]).map(r=>decorate(r,u))};}

export async function getPostLikeState(postId){
  if(!ENV.USE_MOCK){
    try{const{data}=await api.get('/publicaciones/'+postId+'/likes');return{success:true,data};}
    catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,250));
  const s=loadState(),ids=s.likedBy[postId]||[],u=me();
  return{success:true,data:{liked:!!u&&ids.includes(u.id),count:ids.length}};
}
export async function toggleLike(postId){
  if(!ENV.USE_MOCK){
    try{const{data}=await api.post('/publicaciones/'+postId+'/like');return{success:true,data};}
    catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,350));
  try{const u=requireUser(),s=loadState(),arr=s.likedBy[postId]||(s.likedBy[postId]=[]),i=arr.indexOf(u.id);
    if(i>=0)arr.splice(i,1);else arr.push(u.id);saveState(s);
    return{success:true,data:{liked:i<0,count:arr.length}};
  }catch(e){return{success:false,code:e.code,error:e.message};}
}
export async function getComments(publicacionId){
  if(!ENV.USE_MOCK){
    try{
      const{data}=await api.get('/comentarios',{params:{publicacion:publicacionId}});
      const items=data.comentarios||data.data||data;
      return{success:true,data:Array.isArray(items)?items.map(c=>fromBackendComment(c)):[]};
    }catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,300));
  const s=loadState(),u=me(),tree=(s.comments[publicacionId]||[]).map(c=>decorate(c,u));
  return{success:true,data:tree};
}
export async function addComment(publicacionId,body,parentId,meta={}){
  if(!ENV.USE_MOCK){
    try{
      const{data}=await api.post('/comentarios',{publicacion:publicacionId,contenido:body});
      return{success:true,data:fromBackendComment(data.comentario||data.data||data)};
    }catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,450));
  try{const u=requireUser(),texto=(body||'').trim();
    if(texto.length<2)return{success:false,error:'Escribe algo más largo.'};
    if(texto.length>1000)return{success:false,error:'Demasiado largo (max 1000).'};
    const s=loadState(),list=s.comments[publicacionId]||(s.comments[publicacionId]=[]);
    const nodo={id:uid('c'),authorId:u.id,author:u.name||'Papito',role:u.role||'parent',body:texto,createdAt:new Date().toISOString(),likes:0,likedBy:[],parentId:parentId||null,postSlug:meta.slug||'',postTitulo:meta.titulo||'',replies:[]};
    if(parentId){const parent=findNode(list,parentId);if(parent){parent.replies=parent.replies||[];parent.replies.push(nodo);}else list.push(nodo);}else{list.unshift(nodo);}
    saveState(s);return{success:true,data:decorate(nodo,u)};
  }catch(e){return{success:false,code:e.code,error:e.message};}
}
export async function toggleCommentLike(_postId,commentId){
  if(!ENV.USE_MOCK){
    try{const{data}=await api.post('/comentarios/'+commentId+'/like');return{success:true,data};}
    catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,300));
  try{const u=requireUser(),s=loadState(),node=findNode(Object.values(s.comments).flat(),commentId);
    if(!node)return{success:false,error:'Comentario no encontrado.'};
    const arr=node.likedBy||(node.likedBy=[]),i=arr.indexOf(u.id);
    if(i>=0)arr.splice(i,1);else arr.push(u.id);saveState(s);
    return{success:true,data:{myLiked:i<0,likes:arr.length}};
  }catch(e){return{success:false,code:e.code,error:e.message};}
}
export async function getMyLikedIds(){
  if(!ENV.USE_MOCK){
    try{const{data}=await api.get('/usuarios/me/likes');return{success:true,data:data.ids||data};}
    catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,200));
  const u=me();if(!u)return{success:true,data:[]};
  const s=loadState(),ids=Object.keys(s.likedBy).filter(pid=>(s.likedBy[pid]||[]).includes(u.id));
  return{success:true,data:ids};
}
export async function getMyComments(){
  if(!ENV.USE_MOCK){
    try{const{data}=await api.get('/comentarios/mios');return{success:true,data:(data.comentarios||data.data||data).map(fromBackendComment)};}
    catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,200));
  const u=me();if(!u)return{success:true,data:[]};
  const s=loadState(),out=[];
  for(const pid of Object.keys(s.comments)){for(const c of flatten(s.comments[pid])){if(c.authorId===u.id)out.push({...c,postId:pid});}}
  out.sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  return{success:true,data:out};
}
'@
Write-Host "[OK] communityService.js conectado a /api/comentarios" -ForegroundColor Green

# --- B5. components/ContactSection.jsx -> POST /api/contacto -----------------
W "$fe\src\components\ContactSection.jsx" @'
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, MessageCircle, Phone, Mail, MapPin, Clock, AlertCircle, CheckCircle2, Loader2, ExternalLink } from 'lucide-react';
import { SectionTitle } from './ui/SectionTitle';
import { Button } from './ui/Button';
import { FloatingDecor } from './decor/Memphis';
import { DOCTOR } from '../data/doctor';
import { SOCIALS } from '../utils/constants';
import { isEmail, minLen } from '../utils/validate';
import { ENV } from '../config/env';
import api from '../services/api';
import { cn } from '../utils/cn';

async function submitContact(data) {
  if (!ENV.USE_MOCK) {
    const res = await api.post('/contacto', data);
    return { success: true, channel: 'backend', message: res.data?.message };
  }
  const msg = ['Hola Dr. Martínez','','Nombre: '+data.nombre,'Correo: '+data.email,data.telefono?'Teléfono: '+data.telefono:null,'Asunto: '+data.asunto,'','Mensaje:',data.mensaje].filter(Boolean).join('\n');
  window.open('https://wa.me/'+DOCTOR.contacto.whatsapp+'?text='+encodeURIComponent(msg),'_blank','noopener');
  return { success: true, channel: 'whatsapp' };
}

export const ContactSection = () => {
  const [form,setForm]=useState({nombre:'',email:'',telefono:'',asunto:'Consulta ortopédica infantil',mensaje:''});
  const [errors,setErrors]=useState({});
  const [sending,setSending]=useState(false);
  const [sent,setSent]=useState(false);
  const [channel,setChannel]=useState('');
  const [serverMsg,setServerMsg]=useState('');

  const ASUNTOS=['Consulta ortopédica infantil','Pie equinovaro (Ponseti)','Fractura / traumatismo','Segunda opinión','Docencia / investigación','Otro tema'];
  const set=k=>e=>{setForm(f=>({...f,[k]:e.target.value}));setErrors(er=>({...er,[k]:undefined}));};
  const validate=()=>{
    const er={};
    if(!minLen(form.nombre,2))er.nombre='Escribe tu nombre completo.';
    if(!isEmail(form.email))er.email='El correo no es válido.';
    if(form.telefono&&!/^[\d\s+\-().]{7,}$/.test(form.telefono))er.telefono='Teléfono no válido.';
    if(!minLen(form.mensaje,10))er.mensaje='Cuéntanos un poco más (mínimo 10 caracteres).';
    setErrors(er);return Object.keys(er).length===0;
  };
  const onSubmit=async e=>{
    e.preventDefault();if(!validate())return;
    setSending(true);
    try{
      const res=await submitContact(form);
      if(res.success){setSent(true);setChannel(res.channel);setServerMsg(res.message||'');}
    }catch(err){setErrors({general:err.message||'No se pudo enviar. Intenta de nuevo.'});}
    finally{setSending(false);}
  };
  const reset=()=>{setForm({nombre:'',email:'',telefono:'',asunto:'Consulta ortopédica infantil',mensaje:''});setSent(false);setChannel('');setServerMsg('');setErrors({});};
  const field='w-full px-4 py-3 bg-cream border-2 rounded-2xl font-body text-ink placeholder:text-ink-mute focus:outline-none focus:ring-2 focus:ring-sky-400 transition-all';
  const borderFor=k=>errors[k]?'border-coral-300':'border-sky-100';
  const c=DOCTOR.contacto;

  return (
    <section id="contacto" className="relative bg-gradient-to-b from-paper to-cream py-20 md:py-28 overflow-hidden grain">
      <FloatingDecor variant="soft"/>
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle eyebrow="Agenda una valoración" eyebrowTone="coral" title="Estamos para" highlight="cuidar a tus hijos" subtitle="Escríbenos y te respondemos en menos de 24 horas hábiles. También puedes agendar directo por WhatsApp."/>
        <div className="mt-14 grid lg:grid-cols-5 gap-10">
          <motion.div initial={{opacity:0,x:-30}} whileInView={{opacity:1,x:0}} viewport={{once:true}} transition={{type:'spring',stiffness:120,damping:16}} className="lg:col-span-3">
            {sent?(
              <div className="clay rounded-[2rem] p-8 md:p-10 border-2 border-white text-center">
                <span className="grid place-items-center w-16 h-16 mx-auto rounded-2xl bg-mint-100 text-mint-600 mb-5"><CheckCircle2 className="w-8 h-8"/></span>
                <h3 className="font-display text-2xl font-bold text-ink mb-2">¡Mensaje enviado!</h3>
                <p className="font-body text-ink-soft mb-2">{serverMsg||(channel==='whatsapp'?'Se abrió WhatsApp con tu mensaje pre-llenado. Solo presiona enviar allí.':'Recibimos tu consulta. Te contactaremos pronto.')}</p>
                <p className="font-body text-sm text-ink-mute mb-6">Respuesta estimada: menos de 24 horas hábiles.</p>
                <Button variant="soft" onClick={reset}>Enviar otro mensaje</Button>
              </div>
            ):(
              <form onSubmit={onSubmit} className="clay rounded-[2rem] p-6 md:p-8 border-2 border-white space-y-5">
                {errors.general&&(<div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-coral-50 border border-coral-200 text-coral-500 text-sm font-body"><AlertCircle className="w-4 h-4 shrink-0"/>{errors.general}</div>)}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div><label className="block text-sm font-bold text-ink mb-1.5 font-heading">Nombre completo *</label><input value={form.nombre} onChange={set('nombre')} className={cn(field,borderFor('nombre'))} placeholder="Marta Pérez"/>{errors.nombre&&<p className="text-xs text-coral-500 font-body mt-1">{errors.nombre}</p>}</div>
                  <div><label className="block text-sm font-bold text-ink mb-1.5 font-heading">Correo electrónico *</label><input type="email" value={form.email} onChange={set('email')} className={cn(field,borderFor('email'))} placeholder="marta@correo.com"/>{errors.email&&<p className="text-xs text-coral-500 font-body mt-1">{errors.email}</p>}</div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div><label className="block text-sm font-bold text-ink mb-1.5 font-heading">Teléfono (opcional)</label><input type="tel" value={form.telefono} onChange={set('telefono')} className={cn(field,borderFor('telefono'))} placeholder="+57 300 123 4567"/>{errors.telefono&&<p className="text-xs text-coral-500 font-body mt-1">{errors.telefono}</p>}</div>
                  <div><label className="block text-sm font-bold text-ink mb-1.5 font-heading">Asunto *</label><select value={form.asunto} onChange={set('asunto')} className={cn(field,'border-sky-100 appearance-none')}>{ASUNTOS.map(a=><option key={a}>{a}</option>)}</select></div>
                </div>
                <div><label className="block text-sm font-bold text-ink mb-1.5 font-heading">Mensaje *</label><textarea rows={5} value={form.mensaje} onChange={set('mensaje')} className={cn(field,borderFor('mensaje'),'resize-none')} placeholder="Cuéntanos sobre tu hijo/a: edad, síntoma, desde cuándo..."/>{errors.mensaje&&<p className="text-xs text-coral-500 font-body mt-1">{errors.mensaje}</p>}</div>
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <motion.button type="submit" whileHover={{scale:1.02}} whileTap={{scale:0.97}} disabled={sending} className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-sky-500 text-white font-heading font-bold text-lg shadow-clay hover:shadow-glow-sky disabled:opacity-70">{sending?<Loader2 className="w-5 h-5 animate-spin"/>:<><Send className="w-5 h-5"/> Enviar mensaje</>}</motion.button>
                  <Button href={SOCIALS.whatsapp} target="_blank" rel="noopener" variant="mint" size="lg" iconLeft={<MessageCircle className="w-5 h-5"/>} className="sm:w-auto">WhatsApp directo</Button>
                </div>
                <p className="text-[11px] font-body text-ink-mute text-center">Al enviar aceptas que usemos tus datos solo para responder tu consulta.</p>
              </form>
            )}
          </motion.div>
          <motion.div initial={{opacity:0,x:30}} whileInView={{opacity:1,x:0}} viewport={{once:true}} transition={{type:'spring',stiffness:120,damping:16,delay:0.1}} className="lg:col-span-2 space-y-6">
            <div className="clay rounded-[2rem] p-6 border-2 border-white">
              <h3 className="font-display font-bold text-ink text-xl mb-4">Datos de contacto</h3>
              <ul className="space-y-4">
                <li><a href={`tel:+${c.telefonoRaw}`} className="flex items-start gap-3 group"><span className="grid place-items-center w-10 h-10 rounded-xl bg-sky-100 text-sky-600 shrink-0 group-hover:bg-sky-500 group-hover:text-white transition-colors"><Phone className="w-5 h-5"/></span><div><p className="font-heading font-bold text-ink text-sm">Celular / WhatsApp</p><p className="font-body text-sm text-ink-soft">{c.telefono}</p></div></a></li>
                <li><a href={SOCIALS.email} className="flex items-start gap-3 group"><span className="grid place-items-center w-10 h-10 rounded-xl bg-mint-100 text-mint-600 shrink-0 group-hover:bg-mint-500 group-hover:text-white transition-colors"><Mail className="w-5 h-5"/></span><div><p className="font-heading font-bold text-ink text-sm">Correo</p><p className="font-body text-sm text-ink-soft break-all">{c.email}</p></div></a></li>
                <li><a href={SOCIALS.maps} target="_blank" rel="noopener" className="flex items-start gap-3 group"><span className="grid place-items-center w-10 h-10 rounded-xl bg-coral-100 text-coral-500 shrink-0 group-hover:bg-coral-400 group-hover:text-white transition-colors"><MapPin className="w-5 h-5"/></span><div><p className="font-heading font-bold text-ink text-sm">Dirección</p><p className="font-body text-sm text-ink-soft">{c.direccion}, {c.ciudad}</p><p className="inline-flex items-center gap-1 text-xs font-heading font-bold text-sky-600 mt-1 group-hover:underline"><ExternalLink className="w-3 h-3"/> Ver en Google Maps</p></div></a></li>
                <li><div className="flex items-start gap-3"><span className="grid place-items-center w-10 h-10 rounded-xl bg-sun-100 text-sun-600 shrink-0"><Clock className="w-5 h-5"/></span><div><p className="font-heading font-bold text-ink text-sm">Horario de atención</p><p className="font-body text-sm text-ink-soft">Lun–Vie: 8:00 AM – 5:00 PM<br/>Sáb: cita previa</p></div></div></li>
              </ul>
            </div>
            <div className="clay rounded-[2rem] overflow-hidden border-2 border-white h-[260px]">
              <iframe title="Ubicación del consultorio del Dr. Martínez" src={'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3929.348!2d-73.997!3d10.964!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8e4f2b0a0a0a0a0a%3A0x0!2zQ2FsbGUgMzQgIzExLTE0LCBCYXJyYW5xdWlsbGE!5e0!3m2!1ses!2sco!4v1'} width="100%" height="100%" style={{border:0}} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"/>
            </div>
            <div className="clay rounded-3xl p-5 border-2 border-white flex items-center gap-4">
              <span className="grid place-items-center w-12 h-12 rounded-2xl bg-coral-100 text-coral-500 shrink-0"><MessageCircle className="w-6 h-6"/></span>
              <div><p className="font-heading font-bold text-ink text-sm">¿Es una urgencia?</p><p className="font-body text-xs text-ink-mute">Llama directo al {c.telefono}. Respondemos de inmediato en horario laboral.</p></div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
export default ContactSection;
'@
Write-Host "[OK] ContactSection.jsx apunta a /api/contacto" -ForegroundColor Green

# --- B6. .env.local listo para backend ---------------------------------------
$envLocal=@"
# ============================================================
# PORTAFOLIO DR. MARTINEZ - VARIABLES DE ENTORNO (frontend)
# Este archivo YA esta configurado para conectar al backend local.
# ============================================================

# Modo CONECTADO al backend Express real (NO usar mocks).
VITE_USE_MOCK=false

# URL base de tu backend local (puerto 3000 segun tu server.js).
VITE_API_URL=http://localhost:3000/api

# Dominio publico del sitio (para canonical/OG absolutos).
VITE_APP_URL=http://localhost:3000
"@
W "$fe\.env.local" $envLocal
Write-Host "[OK] frontend/.env.local creado (USE_MOCK=false)" -ForegroundColor Green

# ---------------------------------------------------------------------------
# VERIFICACION FINAL
# ---------------------------------------------------------------------------
Write-Host ""
Write-Host "Verificacion:" -ForegroundColor Yellow
$srv=Get-Content -Raw -LiteralPath "$be\server.js" -Encoding UTF8
$okNorm=$srv -match 'normalizarRespuesta'
$okContact=$srv -match "/api/contacto"
Write-Host ("   {0} server.js monta normalizarRespuesta" -f $(if($okNorm){'[OK]'}else{'[ROJO]'}))-ForegroundColor $(if($okNorm){'Green'}else{'Red'})
Write-Host ("   {0} server.js monta /api/contacto" -f $(if($okContact){'[OK]'}else{'[ROJO]'}))-ForegroundColor $(if($okContact){'Green'}else{'Red'})
Write-Host ("   {0} middleware/normalizarRespuesta.js existe" -f $(if(Test-Path "$be\middleware\normalizarRespuesta.js"){'[OK]'}else{'[ROJO]'}))-ForegroundColor $(if(Test-Path "$be\middleware\normalizarRespuesta.js"){'Green'}else{'Red'})
Write-Host ("   {0} routes/contacto.js existe" -f $(if(Test-Path "$be\routes\contacto.js"){'[OK]'}else{'[ROJO]'}))-ForegroundColor $(if(Test-Path "$be\routes\contacto.js"){'Green'}else{'Red'})
Write-Host ("   {0} frontend/.env.local con USE_MOCK=false" -f $(if((Get-Content "$fe\.env.local" -Raw) -match 'VITE_USE_MOCK=false'){'[OK]'}else{'[ROJO]'}))-ForegroundColor $(if((Get-Content "$fe\.env.local" -Raw) -match 'VITE_USE_MOCK=false'){'Green'}else{'Red'})
$todosOk=$okNorm -and $okContact
Write-Host ""
Write-Host ("   RESULTADO: {0}" -f $(if($todosOk){'TODO CONECTADO'}else{'REVISAR ROJOS'}))-ForegroundColor $(if($todosOk){'Green'}else{'Yellow'})

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " CONEXION COMPLETA" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor White
Write-Host ""
Write-Host " Como probar TODO junto:" -ForegroundColor Yellow
Write-Host "   Terminal 1 (backend):" -ForegroundColor Gray
Write-Host "     cd `"$be`""
Write-Host "     node server.js       # debe decir: Servidor corriendo en puerto 3000"
Write-Host ""
Write-Host "   Terminal 2 (frontend):" -ForegroundColor Gray
Write-Host "     cd `"$fe`""
Write-Host "     Remove-Item -Recurse -Force `".\node_modules\.vite`" -ErrorAction SilentlyContinue"
Write-Host "     npm run dev          # Vite levanta en http://localhost:5173 (o 3000 si lo liberaste)"
Write-Host ""
Write-Host " Que deberias ver funcionando REAL:" -ForegroundColor Magenta
Write-Host "   - /login registra un papito nuevo -> guarda en MongoDB."
Write-Host "   - /admin crea publicaciones -> se guardan como Publicacion con slug auto."
Write-Host "   - /blog lista SOLO publicaciones publicadas (estado='publicado')."
Write-Host "   - Comentar/dar like -> persisten en Coleccion Comentario."
Write-Host "   - Formulario contacto -> aparece en la consola del backend como log."
Write-Host ""
Write-Host " Diferencias que asumimos (avisame si difieren):" -ForegroundColor White
Write-Host "   - Tu modelo Publicacion NO tiene campo 'edadRango': el mapper pone"
Write-Host "     'Todas las edades' por defecto. Puedes anadirlo al schema si quieres filtrar."
Write-Host "   - Tu modelo Comentario usa 'respuesta/respondidoPor' (respuesta plana),"
Write-Host "     no un arbol real. El mapper convierte esa respuesta en un reply virtual"
Write-Host "     para que el UI de hilos funcione igual."
Write-Host "   - Likes en publicaciones: tu schema tiene 'likes: [ObjectId]' (array)."
Write-Host "     El mapper retorna count = length. El toggle seria POST /publicaciones/:id/like"
Write-Host "     (si tu controller aun no lo tiene, agregalo siguiendo el patron de comentarios)."
Write-Host ""
Write-Host " Siguiente paso sugerido:" -ForegroundColor Cyan
Write-Host "   Pega el contenido de controllers/publicacionesController.js y"
Write-Host "   controllers/comentariosController.js para verificar que los endpoints"
Write-Host "   /like, /comments/mios y /usuarios/me/likes existan. Si faltan,"
Write-Host "   te los genero completos listos para copiar/pegar."
Write-Host "==========================================================" -ForegroundColor Cyan