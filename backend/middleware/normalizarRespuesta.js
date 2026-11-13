// Adapta respuestas internas (campos en espanol) al formato esperado por el frontend.
const mapUsuario = (u) => u ? ({
  id: u._id,
  name: ((u.nombre || '') + ' ' + (u.apellido || '')).trim(),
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
  edadRango: 'Todas las edades',
  imagen: p.imagen,
  galeria: Array.isArray(p.imagenes) ? p.imagenes.map(i => i.url) : [],
  videoUrl: p.video,
  videoProveedor: inferirProveedor(p.video),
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
  author: typeof c.usuario === 'object' ? ((c.usuario.nombre || '') + ' ' + (c.usuario.apellido || '')).trim() : 'Papito',
  role: (typeof c.usuario === 'object' && c.usuario.rol === 'admin') ? 'admin' : 'parent',
  body: c.contenido,
  parentId: null,
  postSlug: typeof c.publicacion === 'object' ? c.publicacion.slug : '',
  postTitulo: typeof c.publicacion === 'object' ? c.publicacion.titulo : '',
  likes: (c.likes || []).length,
  myLiked: false,
  createdAt: c.createdAt,
  replies: c.respuesta ? [{
    id: c._id + '-resp',
    authorId: typeof c.respondidoPor === 'object' ? c.respondidoPor._id : c.respondidoPor,
    author: typeof c.respondidoPor === 'object' ? ((c.respondidoPor.nombre || '') + ' ' + (c.respondidoPor.apellido || '')).trim() : 'Dr. Martínez',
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
    } catch (e) { 
      console.error('[normalizar]', e.message); 
    }
    return originalJson(body);
  };
  next();
};