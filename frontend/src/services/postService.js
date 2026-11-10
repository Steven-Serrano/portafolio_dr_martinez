import api from './api';
import { slugify, readingTime } from '../utils/format';

const IMG = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80&w=1200`;

let MOCK_POSTS = [
  {
    id: 'p1', slug: 'metodo-ponseti-pie-equinovaro',
    titulo: 'El método Ponseti: la forma amable de corregir el pie equinovaro',
    resumen: 'Poco yesado, mínima cirugía y mucha paciencia. Así tratamos hoy el pie zambo congénito sin someter al bebé a operaciones grandes.',
    categoria: 'Equinovaro & Ponseti', edadRango: '0-2 años',
    imagen: IMG('1519689680058-324335c77eba'), destacado: true,
    contenido:
      'El pie equinovaro (pie zambo) es una de las condiciones congénitas más frecuentes en la infancia. Durante décadas se trató con cirugías extensas que dejaban secuelas a largo plazo.\n\nEl método Ponseti cambió esa historia: mediante una serie de yesados semanales que corrigen gradualmente la posición del pie, se logra una corrección funcional sin cirugía en la gran mayoría de los casos. Solo en algunos pacientes se requiere una pequeña intervención del tendón de Aquiles (tenotomía percutánea), mínimamente invasiva.\n\nComo ortopedista infantil formado en Brasil y con fellowship en trauma, aplico este protocolo con seguimiento cercano durante los primeros años, que es cuando el pie termina de moldearse. La clave es empezar pronto y no abandonar las férulas de mantenimiento.',
    publicadoEn: '2026-10-12T10:00:00Z', autor: 'Dr. José Ignacio Martínez Suárez',
  },
  {
    id: 'p2', slug: 'pie-plano-en-ninos',
    titulo: '¿Pie plano en tu hijo? Cuándo preocuparse y cuándo no',
    resumen: 'La mayoría de los pies planos infantiles son normales y mejoran solos. Te explico las señales que sí merecen una valoración.',
    categoria: 'Desarrollo y marcha', edadRango: '3-6 años',
    imagen: IMG('1503454537195-1dcabb73ffb9'), destacado: false,
    contenido:
      'Casi todos los niños nacen con el arco plantar "borrado" por la almohadilla de grasa de la infancia. Con el crecimiento y el apoyo repetido, el arco se hace visible entre los 3 y 6 años.\n\nUn pie plano flexible, sin dolor y con movilidad normal rara vez necesita tratamiento. En cambio, un pie plano rígido, doloroso, asimétrico o asociado a fatiga al caminar sí requiere evaluación especializada.\n\nEl calzado adecuado, el juego descalzo en superficies seguras y el seguimiento del desarrollo motor son nuestras mejores herramientas. Cuando hay indicación, valoramos plantillas o terapia, siempre con criterio y sin medicalizar lo que es maduración natural.',
    publicadoEn: '2026-10-05T14:30:00Z', autor: 'Dr. José Ignacio Martínez Suárez',
  },
  {
    id: 'p3', slug: 'fracturas-infantiles-no-adulto-pequeno',
    titulo: 'Fracturas en niños: por qué no son fracturas de adulto pequeño',
    resumen: 'El hueso que crece se rompe distinto y sana distinto. Entenderlo evita secuelas y tratamientos equivocados.',
    categoria: 'Traumatología infantil', edadRango: '7-12 años',
    imagen: IMG('1581056771107-24ca5f033842'), destacado: false,
    contenido:
      'El hueso pediátrico tiene periostio grueso, cartílagos de crecimiento (fisis) y una capacidad de remodelación que un adulto no posee. Por eso una misma caída produce patrones de fractura diferentes: fracturas en tallo verde, en rama de árbol, epifisiólisis, lesiones de placa de crecimiento.\n\nTratar un niño como un adulto pequeño es el error más común y el que deja secuelas: acortamientos, angulaciones o alteraciones del crecimiento. El manejo exige diagnóstico por imagen correcto, reducción cuando hace falta y, sobre todo, respeto por la fisis.\n\nMi formación en trauma (fellowship en la Fundación Santa Fe de Bogotá) y en ortopedia infantil (UFRJ, Brasil) se enfocan precisamente en ese distinction: cuidar la placa de crecimiento es cuidar el futuro de esa extremidad.',
    publicadoEn: '2026-09-28T09:00:00Z', autor: 'Dr. José Ignacio Martínez Suárez',
  },
  {
    id: 'p4', slug: 'mochila-escolar-y-columna',
    titulo: 'Mochila escolar y columna: señales de alerta que los padres pasan por alto',
    resumen: 'El peso excesivo y el mal uso de la mochila no causan escoliosis, pero sí dolor postural. Aprende a prevenirlo.',
    categoria: 'Prevención', edadRango: 'Adolescente',
    imagen: IMG('1503676260728-1c00da094a0b'), destacado: false,
    contenido:
      'La mochila pesada no "provoca" escoliosis estructural, pero sí genera dolor musculoesquelético, malas posturas y fatiga que afectan el rendimiento escolar. La prevención está en los hábitos.\n\nReglas prácticas: no superar el 10-15% del peso del niño, usar las dos correas, ajustar la mochila pegada a la espalda con la base a la altura de la cintura, y alternar cargas según el horario.\n\nSi tu hijo se queja de dolor de espalda recurrente, camina inclinado o tiene una hombro más bajo, vale la pena una valoración. Detectar a tiempo una asimetría postural es distinto a alarmarse por cada molestia pasajera: ahí está el criterio médico.',
    publicadoEn: '2026-09-15T11:20:00Z', autor: 'Dr. José Ignacio Martínez Suárez',
  },
];

// Normaliza un post de entrada (calcula slug/lectura si faltan)
function normalize(post) {
  const slug = post.slug || slugify(post.titulo);
  const lectura = post.lectura ?? readingTime(post.contenido || post.resumen || '');
  return { ...post, slug, lectura };
}

export async function getPosts(filters = {}) {
  try {
    // >>>>>> BACKEND REAL <<<<<<
    // const { data } = await api.get('/posts', { params: filters });
    // return { success: true, data: data.items ?? data };

    await new Promise((r) => setTimeout(r, 600));
    let list = MOCK_POSTS.map(normalize);
    if (filters.categoria && filters.categoria !== 'Todas')
      list = list.filter((p) => p.categoria === filters.categoria);
    if (filters.edadRango && filters.edadRango !== 'Todas las edades')
      list = list.filter((p) => p.edadRango === filters.edadRango);
    if (filters.destacado) list = list.filter((p) => p.destacado);
    if (filters.q) {
      const q = filters.q.toLowerCase();
      list = list.filter((p) =>
        p.titulo.toLowerCase().includes(q) || (p.resumen || '').toLowerCase().includes(q));
    }
    list.sort((a, b) => new Date(b.publicadoEn) - new Date(a.publicadoEn));
    return { success: true, data: list };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function getPostBySlug(slug) {
  try {
    // >>>>>> BACKEND REAL <<<<<<  const { data } = await api.get(`/posts/${slug}`);
    await new Promise((r) => setTimeout(r, 400));
    const post = MOCK_POSTS.map(normalize).find((p) => p.slug === slug);
    if (!post) return { success: false, error: 'Artículo no encontrado.' };
    return { success: true, data: post };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function createPost(payload) {
  try {
    // >>>>>> BACKEND REAL <<<<<<  const { data } = await api.post('/posts', payload);
    await new Promise((r) => setTimeout(r, 800));
    const post = normalize({
      ...payload,
      id: 'p' + Date.now(),
      publicadoEn: new Date().toISOString(),
      autor: payload.autor || 'Dr. José Ignacio Martínez Suárez',
    });
    MOCK_POSTS = [post, ...MOCK_POSTS];
    return { success: true, data: post };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function updatePost(id, payload) {
  try {
    // >>>>>> BACKEND REAL <<<<<<  const { data } = await api.put(`/posts/${id}`, payload);
    await new Promise((r) => setTimeout(r, 700));
    MOCK_POSTS = MOCK_POSTS.map((p) => (p.id === id ? normalize({ ...p, ...payload }) : p));
    return { success: true, data: MOCK_POSTS.find((p) => p.id === id) };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function deletePost(id) {
  try {
    // >>>>>> BACKEND REAL <<<<<<  await api.delete(`/posts/${id}`);
    await new Promise((r) => setTimeout(r, 500));
    MOCK_POSTS = MOCK_POSTS.filter((p) => p.id !== id);
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
}