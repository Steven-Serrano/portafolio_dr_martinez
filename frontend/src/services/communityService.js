import api from './api';
import { USER_KEY } from '../utils/constants';

// Clave de persistencia del estado mock (sobrevive recargas en la demo).
const STATE_KEY = 'drmartinez_community_v1';

// >>> BACKEND REAL (FASE 8) <<<
//   GET  /posts/:id/likes        -> { liked, count }
//   POST /posts/:id/like         -> toggle
//   GET  /posts/:id/comments     -> arbol
//   POST /posts/:id/comments     -> { body, parentId?, postSlug, postTitulo }
//   POST /comments/:cid/like     -> toggle
//   GET  /me/likes  /me/comments -> perfil papito
// El interceptor de api.js ya inyecta Authorization: Bearer <token>.

function me() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}
function requireUser() {
  const u = me();
  if (!u) { const e = new Error('Necesitas una cuenta de papito o mama para interactuar.'); e.code = 'UNAUTHENTICATED'; throw e; }
  return u;
}
function uid(prefix) { return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7); }

// ---- estado persistido ----
function loadState() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return seedState();
}
function saveState(s) { localStorage.setItem(STATE_KEY, JSON.stringify(s)); }

// Semilla: likes de demo (ids ficticios) + hilos de ejemplo de padres.
function seedState() {
  const fakeParents = ['demo-marta', 'demo-carlos', 'demo-lucia', 'demo-andres', 'demo-sofia'];
  const now = Date.now();
  const day = 86400000;
  const mk = (o) => ({ id: uid('c'), likedBy: [], replies: [], parentId: null, ...o });
  const state = {
    // likedBy[postId] = array de ids de usuario que dieron like (count = longitud)
    likedBy: {
      p1: [fakeParents[0], fakeParents[1], fakeParents[2], fakeParents[3]],
      p2: [fakeParents[0], fakeParents[4]],
      p3: [fakeParents[1], fakeParents[2], fakeParents[3], fakeParents[4], fakeParents[0]],
      p4: [fakeParents[2]],
      p5: [fakeParents[1], fakeParents[3]],
    },
    comments: {
      p1: [
        mk({ authorId: fakeParents[0], author: 'Marta, mama de Mateo (8 meses)', role: 'parent',
             body: 'Doctor, mi bebe tiene el pie hacia adentro desde que nacio. Desde que edad se puede empezar el Ponseti?',
             createdAt: new Date(now - 3 * day).toISOString(), likes: 4, likedBy: [fakeParents[1], fakeParents[2]],
             postSlug: 'metodo-ponseti-pie-equinovaro', postTitulo: 'El metodo Ponseti: la forma amable de corregir el pie equinovaro',
             replies: [
               mk({ authorId: 'admin-1', author: 'Dr. Jose Ignacio Martinez', role: 'admin',
                    body: 'Hola Marta. Lo ideal es empezar en los primeros dias de vida, mientras los tejidos son mas flexibles. Traigan a Mateo a valoracion esta semana si pueden; el yesado seriado es ambulatorio y sin cirugia en la mayoria de los casos.',
                    createdAt: new Date(now - 3 * day + 3600000).toISOString(), likes: 6, likedBy: [fakeParents[0], fakeParents[1], fakeParents[3]] })
             ] }),
        mk({ authorId: fakeParents[4], author: 'Sofia, papa de Valeria', role: 'parent',
             body: 'Nos funciono perfecto el metodo, gracias doctor. La férula de mantenimiento fue lo mas dificil para dormir, pero valio la pena.',
             createdAt: new Date(now - 1 * day).toISOString(), likes: 2, likedBy: [fakeParents[0]] }),
      ],
      p3: [
        mk({ authorId: fakeParents[1], author: 'Carlos, papa de Nicolas', role: 'parent',
             body: 'Las fotos del proceso ayudan muchisimo a entender que no es de un dia. Mi hijo termino los yesados y hoy pisa normal.',
             createdAt: new Date(now - 2 * day).toISOString(), likes: 3, likedBy: [fakeParents[2]] }),
      ],
      p4: [
        mk({ authorId: fakeParents[3], author: 'Andres, papa de Emilia', role: 'parent',
             body: 'Emilia se fracturo la muneca jugando. Leyendo esto entendi por que el yeso fue distinto al de un adulto. Gracias por explicarlo tan claro.',
             createdAt: new Date(now - 4 * day).toISOString(), likes: 5, likedBy: [fakeParents[0], fakeParents[4]] }),
      ],
    },
  };
  saveState(state);
  return state;
}

// ---- helpers de arbol ----
function flatten(nodes, out = []) {
  for (const n of nodes || []) { out.push(n); if (n.replies && n.replies.length) flatten(n.replies, out); }
  return out;
}
function findNode(nodes, id) {
  for (const n of nodes || []) {
    if (n.id === id) return n;
    if (n.replies && n.replies.length) { const f = findNode(n.replies, id); if (f) return f; }
  }
  return null;
}

// ---- API publica del servicio ----
export async function getPostLikeState(postId) {
  // >>> BACKEND REAL <<<  const { data } = await api.get(`/posts/${postId}/likes`); return data;
  await new Promise((r) => setTimeout(r, 250));
  const s = loadState();
  const ids = s.likedBy[postId] || [];
  const u = me();
  return { success: true, data: { liked: !!u && ids.includes(u.id), count: ids.length } };
}

export async function toggleLike(postId) {
  // >>> BACKEND REAL <<<  const { data } = await api.post(`/posts/${postId}/like`); return data;
  await new Promise((r) => setTimeout(r, 350));
  try {
    const u = requireUser();
    const s = loadState();
    const arr = s.likedBy[postId] || (s.likedBy[postId] = []);
    const i = arr.indexOf(u.id);
    if (i >= 0) arr.splice(i, 1); else arr.push(u.id);
    saveState(s);
    return { success: true, data: { liked: i < 0, count: arr.length } };
  } catch (e) { return { success: false, code: e.code, error: e.message }; }
}

export async function getComments(postId) {
  // >>> BACKEND REAL <<<  const { data } = await api.get(`/posts/${postId}/comments`); return data;
  await new Promise((r) => setTimeout(r, 300));
  const s = loadState();
  const u = me();
  const tree = (s.comments[postId] || []).map((c) => decorate(c, u));
  return { success: true, data: tree };
}
function decorate(node, u) {
  return {
    ...node,
    myLiked: !!u && (node.likedBy || []).includes(u.id),
    replies: (node.replies || []).map((r) => decorate(r, u)),
  };
}

export async function addComment(postId, body, parentId, meta = {}) {
  // >>> BACKEND REAL <<<  const { data } = await api.post(`/posts/${postId}/comments`, { body, parentId, ...meta });
  await new Promise((r) => setTimeout(r, 450));
  try {
    const u = requireUser();
    const texto = (body || '').trim();
    if (texto.length < 2) return { success: false, error: 'Escribe algo mas largo para comentar.' };
    if (texto.length > 1000) return { success: false, error: 'El comentario es demasiado largo (max 1000 caracteres).' };
    const s = loadState();
    const list = s.comments[postId] || (s.comments[postId] = []);
    const nodo = {
      id: uid('c'), authorId: u.id, author: u.name || 'Papito', role: u.role || 'parent',
      body: texto, createdAt: new Date().toISOString(), likes: 0, likedBy: [],
      parentId: parentId || null, postSlug: meta.slug || '', postTitulo: meta.titulo || '', replies: [],
    };
    if (parentId) {
      const parent = findNode(list, parentId);
      if (parent) { parent.replies = parent.replies || []; parent.replies.push(nodo); }
      else list.push(nodo); // fallback si el padre ya no existe
    } else {
      list.unshift(nodo);
    }
    saveState(s);
    return { success: true, data: decorate(nodo, u) };
  } catch (e) { return { success: false, code: e.code, error: e.message }; }
}

export async function toggleCommentLike(postId, commentId) {
  // >>> BACKEND REAL <<<  const { data } = await api.post(`/comments/${commentId}/like`); return data;
  await new Promise((r) => setTimeout(r, 300));
  try {
    const u = requireUser();
    const s = loadState();
    const node = findNode(s.comments[postId] || [], commentId);
    if (!node) return { success: false, error: 'Comentario no encontrado.' };
    const arr = node.likedBy || (node.likedBy = []);
    const i = arr.indexOf(u.id);
    if (i >= 0) arr.splice(i, 1); else arr.push(u.id);
    saveState(s);
    return { success: true, data: { myLiked: i < 0, likes: arr.length } };
  } catch (e) { return { success: false, code: e.code, error: e.message }; }
}

export async function getMyLikedIds() {
  // >>> BACKEND REAL <<<  const { data } = await api.get('/me/likes'); return data.ids;
  await new Promise((r) => setTimeout(r, 200));
  const u = me();
  if (!u) return { success: true, data: [] };
  const s = loadState();
  const ids = Object.keys(s.likedBy).filter((pid) => (s.likedBy[pid] || []).includes(u.id));
  return { success: true, data: ids };
}

export async function getMyComments() {
  // >>> BACKEND REAL <<<  const { data } = await api.get('/me/comments'); return data;
  await new Promise((r) => setTimeout(r, 200));
  const u = me();
  if (!u) return { success: true, data: [] };
  const s = loadState();
  const out = [];
  for (const pid of Object.keys(s.comments)) {
    for (const c of flatten(s.comments[pid])) {
      if (c.authorId === u.id) out.push({ ...c, postId: pid });
    }
  }
  out.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return { success: true, data: out };
}