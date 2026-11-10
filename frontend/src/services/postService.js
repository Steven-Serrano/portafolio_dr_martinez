import api from './api';
import { slugify, readingTime } from '../utils/format';

const IMG = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80&w=1200`;

// tipo: 'articulo' | 'video' | 'galeria'
let MOCK_POSTS = [
  {
    id: 'p1', slug: 'metodo-ponseti-pie-equinovaro', tipo: 'articulo',
    titulo: 'El método Ponseti: la forma amable de corregir el pie equinovaro',
    resumen: 'Poco yesado, mínima cirugía y mucha paciencia. Así tratamos hoy el pie zambo congénito sin someter al bebé a operaciones grandes.',
    categoria: 'Equinovaro & Ponseti', edadRango: '0-2 años',
    imagen: IMG('1519689680058-324335c77eba'), destacado: true,
    contenido:
      'El pie equinovaro (pie zambo) es una de las condiciones congénitas más frecuentes en la infancia. Durante décadas se trató con cirugías extensas que dejaban secuelas a largo plazo.\n\nEl método Ponseti cambió esa historia: mediante una serie de yesados semanales que corrigen gradualmente la posición del pie, se logra una corrección funcional sin cirugía en la gran mayoría de los casos.\n\n> Empezar pronto y no abandonar las férulas de mantenimiento es la clave.\n\nComo ortopedista infantil formado en Brasil y con fellowship en trauma, aplico este protocolo con seguimiento cercano durante los primeros años, que es cuando el pie termina de moldearse.',
    publicadoEn: '2026-10-12T10:00:00Z', autor: 'Dr. José Ignacio Martínez Suárez',
    likes: 0, likedByMe: false, comentariosCount: 0,
  },
  {
    id: 'p2', slug: 'video-como-cambiar-el-yeso-ponseti', tipo: 'video',
    titulo: 'Video: cómo cuidar y cambiar el yeso Ponseti en casa',
    resumen: 'Un paso a paso visual para padres sobre el mantenimiento del yeso seriado y la férula de mantenimiento.',
    categoria: 'Equinovaro & Ponseti', edadRango: '0-2 años',
    imagen: IMG('1576091160550-2173dba999ef'), destacado: false,
    videoProveedor: 'youtube', videoUrl: 'https://www.youtube.comembed/dQw4w9WgXcQ', duracion: 6,
    contenido: 'Material educativo complementario al consultorio. Consulta siempre con tu equipo tratante antes de manipular el yeso.',
    publicadoEn: '2026-10-08T09:00:00Z', autor: 'Dr. José Ignacio Martínez Suárez',
    likes: 0, likedByMe: false, comentariosCount: 0,
  },
  {
    id: 'p3', slug: 'galeria-antes-despues-pie-zambo', tipo: 'galeria',
    titulo: 'Galería: el proceso del pie zambo, paso a paso',
    resumen: 'Secuencia ilustrativa (con material de referencia, sin pacientes reales) de cómo evoluciona el pie durante los yesados.',
    categoria: 'Desarrollo y marcha', edadRango: '0-2 años',
    imagen: IMG('1519689680058-324335c77eba'), destacado: false,
    galeria: [IMG('1519689680058-324335c77eba'), IMG('1503454537195-1dcabb73ffb9'), IMG('1581056771107-24ca5f033842')],
    contenido: 'Imágenes con fines educativos. Cada caso es único; el seguimiento personalizado marca la diferencia.',
    publicadoEn: '2026-10-05T14:30:00Z', autor: 'Dr. José Ignacio Martínez Suárez',
    likes: 0, likedByMe: false, comentariosCount: 0,
  },
  {
    id: 'p4', slug: 'fracturas-infantiles-no-adulto-pequeno', tipo: 'articulo',
    titulo: 'Fracturas en niños: por qué no son fracturas de adulto pequeño',
    resumen: 'El hueso que crece se rompe distinto y sana distinto. Entenderlo evita secuelas y tratamientos equivocados.',
    categoria: 'Traumatología infantil', edadRango: '7-12 años',
    imagen: IMG('1581056771107-24ca5f033842'), destacado: false,
    contenido:
      'El hueso pediátrico tiene periostio grueso, cartílagos de crecimiento (fisis) y una capacidad de remodelación que un adulto no posee.\n\n> Tratar a un niño como un adulto pequeño es el error que deja secuelas.\n\nPor eso una misma caída produce patrones diferentes: fracturas en tallo verde, en rama de árbol, lesiones de placa de crecimiento. Mi formación en trauma (Fundación Santa Fe de Bogotá) y en ortopedia infantil (UFRJ) se enfocan en respetar la fisis.',
    publicadoEn: '2026-09-28T09:00:00Z', autor: 'Dr. José Ignacio Martínez Suárez',
    likes: 0, likedByMe: false, comentariosCount: 0,
  },
  {
    id: 'p5', slug: 'mochila-escolar-y-columna', tipo: 'articulo',
    titulo: 'Mochila escolar y columna: señales que los padres pasan por alto',
    resumen: 'El peso excesivo no causa escoliosis, pero sí dolor postural. Aprende a prevenirlo con reglas prácticas.',
    categoria: 'Prevención', edadRango: 'Adolescente',
    imagen: IMG('1503676260728-1c00da094a0b'), destacado: false,
    contenido:
      'La mochila pesada no provoca escoliosis estructural, pero sí genera dolor musculoesquelético y malas posturas.\n\nReglas: no superar el 10-15% del peso del niño, usar las dos correas, pegar la mochila a la espalda con la base a la cintura.\n\nSi tu hijo se queja de dolor recurrente o camina inclinado, vale una valoración.',
    publicadoEn: '2026-09-15T11:20:00Z', autor: 'Dr. José Ignacio Martínez Suárez',
    likes: 0, likedByMe: false, comentariosCount: 0,
  },
];

function normalize(post) {
  const slug = post.slug || slugify(post.titulo);
  let lectura = post.lectura;
  if (post.tipo === 'video') lectura = post.duracion || 1;
  else if (post.tipo === 'galeria') lectura = (post.galeria || []).length;
  else lectura = lectura ?? readingTime(post.contenido || post.resumen || '');
  return { tipo: 'articulo', likes: 0, likedByMe: false, comentariosCount: 0, ...post, slug, lectura };
}

export async function getPosts(filters = {}) {
  try {
    // >>> BACKEND REAL <<<  const { data } = await api.get('/posts', { params: filters });
    await new Promise((r) => setTimeout(r, 550));
    let list = MOCK_POSTS.map(normalize);
    if (filters.categoria && filters.categoria !== 'Todas') list = list.filter((p) => p.categoria === filters.categoria);
    if (filters.edadRango && filters.edadRango !== 'Todas las edades') list = list.filter((p) => p.edadRango === filters.edadRango);
    if (filters.tipo && filters.tipo !== 'Todos') list = list.filter((p) => p.tipo === filters.tipo);
    if (filters.destacado) list = list.filter((p) => p.destacado);
    if (filters.q) {
      const q = filters.q.toLowerCase();
      list = list.filter((p) => p.titulo.toLowerCase().includes(q) || (p.resumen || '').toLowerCase().includes(q));
    }
    list.sort((a, b) => new Date(b.publicadoEn) - new Date(a.publicadoEn));
    return { success: true, data: list };
  } catch (err) { return { success: false, error: err.message }; }
}

export async function getPostBySlug(slug) {
  try {
    // >>> BACKEND REAL <<<  const { data } = await api.get(`/posts/${slug}`);
    await new Promise((r) => setTimeout(r, 350));
    const post = MOCK_POSTS.map(normalize).find((p) => p.slug === slug);
    if (!post) return { success: false, error: 'Artículo no encontrado.' };
    return { success: true, data: post };
  } catch (err) { return { success: false, error: err.message }; }
}

export async function createPost(payload) {
  try {
    // >>> BACKEND REAL <<<  const { data } = await api.post('/posts', payload);  (requiere token admin)
    await new Promise((r) => setTimeout(r, 750));
    const post = normalize({
      ...payload,
      id: 'p' + Date.now(),
      publicadoEn: new Date().toISOString(),
      autor: payload.autor || 'Dr. José Ignacio Martínez Suárez',
    });
    MOCK_POSTS = [post, ...MOCK_POSTS];
    return { success: true, data: post };
  } catch (err) { return { success: false, error: err.message }; }
}

export async function updatePost(id, payload) {
  try {
    // >>> BACKEND REAL <<<  const { data } = await api.put(`/posts/${id}`, payload);
    await new Promise((r) => setTimeout(r, 650));
    MOCK_POSTS = MOCK_POSTS.map((p) => (p.id === id ? normalize({ ...p, ...payload }) : p));
    return { success: true, data: MOCK_POSTS.find((p) => p.id === id) };
  } catch (err) { return { success: false, error: err.message }; }
}

export async function deletePost(id) {
  try {
    // >>> BACKEND REAL <<<  await api.delete(`/posts/${id}`);
    await new Promise((r) => setTimeout(r, 450));
    MOCK_POSTS = MOCK_POSTS.filter((p) => p.id !== id);
    return { success: true };
  } catch (err) { return { success: false, error: err.message }; }
}

// >>> FASE 7: comunidad (likes/comentarios) <<<
// export async function toggleLike(postId) { ... api.post(`/posts/${postId}/like`) ... }
// export async function getComments(postId) { ... }
// export async function addComment(postId, body) { ... }