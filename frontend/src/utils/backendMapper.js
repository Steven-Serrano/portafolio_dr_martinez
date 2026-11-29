export const toBackendUser = function (u) {
  var parts = (u.name || '').split(' ');
  return { _id: u.id, id: u.id, nombre: u.firstName || parts[0], apellido: u.lastName || parts.slice(1).join(' '), email: u.email, rol: u.role === 'admin' ? 'admin' : 'usuario', avatar: u.avatar, fechaRegistro: u.createdAt };
};
export const fromBackendUser = function (u) {
  if (!u) return null;
  var rol = String(u.rol || u.role || '').toLowerCase();
  return { 
    id: u._id || u.id, 
    name: ((u.nombre || '') + ' ' + (u.apellido || '')).trim() || u.name || '', 
    firstName: u.nombre, 
    lastName: u.apellido, 
    email: u.email, 
    role: rol === 'admin' ? 'admin' : 'usuario', 
    avatar: u.avatar, 
    esGoogle: !!u.esGoogle, 
    createdAt: u.fechaRegistro || u.createdAt 
  };
};
export const toBackendPost = function (p) {
  return {
    titulo: p.titulo, contenido: p.contenido || '', resumen: p.resumen || '',
    imagen: p.imagen || null,
    imagenes: (p.galeria || []).map(function (url) { return { url: url, descripcion: '' }; }),
    video: p.videoUrl || null,
    videoEsIA: !!p.generadoIA && p.tipo === 'video',
    videoInicio: p.videoInicio || 0, videoFin: p.videoFin || 0,
    generadoIA: !!p.generadoIA, contenidoSensible: !!p.contenidoSensible,
    categoria: p.categoria, estado: p.estado || 'publicado',
    disclaimerMedico: p.disclaimerMedico || null
  };
};
export const fromBackendPost = function (p) {
  if (!p) return null;
  var tipo = p.video ? 'video' : ((p.imagenes || []).length ? 'galeria' : 'articulo');
  var autor = 'Dr. Martinez';
  if (p.autor && typeof p.autor === 'object') autor = fromBackendUser(p.autor).name;
  else if (typeof p.autor === 'string') autor = p.autor;
  return {
    id: p._id || p.id, slug: p.slug, tipo: tipo, titulo: p.titulo, resumen: p.resumen || '', contenido: p.contenido || '',
    categoria: p.categoria, edadRango: p.edadRango || 'Todas las edades', imagen: p.imagen,
    galeria: (p.imagenes || []).map(function (i) { return i.url || i; }),
    videoUrl: p.video, videoProveedor: inferProv(p.video), videoInicio: p.videoInicio || 0, videoFin: p.videoFin || 0,
    generadoIA: !!p.generadoIA || !!p.videoEsIA, contenidoSensible: !!p.contenidoSensible,
    duracion: 0, destacado: !!p.destacado, estado: p.estado,
    likes: (p.likes || []).length, likedByMe: false, comentariosCount: p.comentariosCount || 0, visitas: p.visitas || 0,
    autor: autor, publicadoEn: p.fechaPublicacion || p.createdAt, lectura: calcLectura(p)
  };
};
export const fromBackendComment = function (c) {
  if (!c) return null;
  var autor = 'Usuario'; var rol = 'parent'; var avatar = null;
  if (c.usuario && typeof c.usuario === 'object') { autor = ((c.usuario.nombre || '') + ' ' + (c.usuario.apellido || '')).trim(); rol = c.usuario.rol === 'admin' ? 'admin' : 'parent'; avatar = c.usuario.avatar || null; }
  if (!avatar && c.avatar) avatar = c.avatar;
  var replies = [];
  if (c.respuesta) {
    var ra = 'Dr. Martinez'; var raAvatar = null;
    if (c.respondidoPor && typeof c.respondidoPor === 'object') { ra = ((c.respondidoPor.nombre || '') + ' ' + (c.respondidoPor.apellido || '')).trim(); raAvatar = c.respondidoPor.avatar || null; }
    replies.push({ id: (c._id || c.id) + '-r', authorId: c.respondidoPor, author: ra, role: 'admin', avatar: raAvatar, body: c.respuesta, parentId: c._id || c.id, likes: 0, myLiked: false, createdAt: c.fechaRespuesta || c.updatedAt, replies: [] });
  }
  return { id: c._id || c.id, authorId: c.usuario, author: autor, role: rol, avatar: avatar, body: c.contenido, parentId: null, postSlug: (c.publicacion && c.publicacion.slug) || '', postTitulo: (c.publicacion && c.publicacion.titulo) || '', likes: (c.likes || []).length, myLiked: false, createdAt: c.createdAt, replies: replies };
};
function inferProv(u) { if (!u) return null; if (/youtu/i.test(u)) return 'youtube'; if (/vimeo/i.test(u)) return 'vimeo'; if (/\.(mp4|webm|mov)/i.test(u)) return 'mp4'; return 'embed'; }
function calcLectura(p) { if (p.video) return 1; if ((p.imagenes || []).length) return p.imagenes.length; return Math.max(1, Math.ceil((p.contenido || '').split(/\s+/).length / 200)); }