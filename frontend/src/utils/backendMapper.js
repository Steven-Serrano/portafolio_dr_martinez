// Mapea entre shape interno del frontend (ingles) y shape del backend (espanol).
// Version blindada contra errores de sintaxis de PowerShell (sin backticks).

export const toBackendUser = function(u) {
  var nameParts = (u.name || '').split(' ');
  return {
    _id: u.id,
    id: u.id,
    nombre: u.firstName || nameParts[0],
    apellido: u.lastName || nameParts.slice(1).join(' '),
    email: u.email,
    rol: u.role === 'admin' ? 'admin' : 'usuario',
    avatar: u.avatar,
    fechaRegistro: u.createdAt
  };
};

export const fromBackendUser = function(u) {
  if (!u) return null;
  
  // Normalizamos el rol a minusculas para evitar errores
  var rolRaw = (u.rol || u.role || '').toLowerCase();
  
  // LOGICA CRITICA: Si el backend dice 'admin', el frontend DEBE saber que es 'admin'.
  // Cualquier otra cosa (usuario, parent, etc.) se trata como 'parent' para la UI.
  var rolFinal = (rolRaw === 'admin') ? 'admin' : 'parent';

  var nombreCompleto = ((u.nombre || '') + ' ' + (u.apellido || '')).trim();

  return {
    id: u._id || u.id,
    name: nombreCompleto,
    firstName: u.nombre,
    lastName: u.apellido,
    email: u.email,
    role: rolFinal, 
    avatar: u.avatar,
    createdAt: u.fechaRegistro || u.createdAt
  };
};

export const toBackendPost = function(p) {
  var galeriaMap = (p.galeria || []).map(function(url) {
    return { url: url, descripcion: '' };
  });

  return {
    titulo: p.titulo,
    contenido: p.contenido || '',
    resumen: p.resumen || '',
    imagen: p.imagen || null,
    imagenes: galeriaMap,
    video: p.videoUrl || null,
    videoEsIA: (p.videoProveedor === 'ia'),
    categoria: p.categoria,
    estado: p.estado || 'publicado',
    contenidoSensible: !!p.contenidoSensible,
    disclaimerMedico: p.disclaimerMedico || null
  };
};

export const fromBackendPost = function(p) {
  if (!p) return null;

  var tipoCalculado = 'articulo';
  if (p.video) {
    tipoCalculado = 'video';
  } else if (p.imagenes && p.imagenes.length > 0) {
    tipoCalculado = 'galeria';
  }

  var autorNombre = 'Dr. Martínez';
  if (typeof p.autor === 'object' && p.autor !== null) {
    autorNombre = fromBackendUser(p.autor).name;
  } else if (typeof p.autor === 'string') {
    autorNombre = p.autor;
  }

  return {
    id: p._id || p.id,
    slug: p.slug,
    tipo: tipoCalculado,
    titulo: p.titulo,
    resumen: p.resumen || '',
    contenido: p.contenido || '',
    categoria: p.categoria,
    edadRango: p.edadRango || 'Todas las edades',
    imagen: p.imagen,
    galeria: (p.imagenes || []).map(function(i) { return i.url || i; }),
    videoUrl: p.video,
    videoProveedor: inferProv(p.video),
    duracion: 0,
    destacado: !!p.destacado,
    estado: p.estado,
    likes: (p.likes || []).length,
    likedByMe: false,
    comentariosCount: p.comentariosCount || 0,
    visitas: p.visitas || 0,
    autor: autorNombre,
    publicadoEn: p.fechaPublicacion || p.createdAt,
    lectura: calcLectura(p)
  };
};

export const fromBackendComment = function(c) {
  if (!c) return null;

  var autorNombre = 'Papito';
  var autorRol = 'parent';
  
  if (typeof c.usuario === 'object' && c.usuario !== null) {
    autorNombre = ((c.usuario.nombre || '') + ' ' + (c.usuario.apellido || '')).trim();
    autorRol = (c.usuario.rol === 'admin') ? 'admin' : 'parent';
  }

  var repliesList = [];
  if (c.respuesta) {
    var respAutor = 'Dr. Martínez';
    if (typeof c.respondidoPor === 'object' && c.respondidoPor !== null) {
      respAutor = ((c.respondidoPor.nombre || '') + ' ' + (c.respondidoPor.apellido || '')).trim();
    }
    
    repliesList.push({
      id: (c._id || c.id) + '-resp',
      authorId: (typeof c.respondidoPor === 'object') ? c.respondidoPor._id : c.respondidoPor,
      author: respAutor,
      role: 'admin',
      body: c.respuesta,
      parentId: c._id || c.id,
      likes: 0,
      myLiked: false,
      createdAt: c.fechaRespuesta || c.updatedAt,
      replies: []
    });
  }

  return {
    id: c._id || c.id,
    authorId: (typeof c.usuario === 'object') ? c.usuario._id : c.usuario,
    author: autorNombre,
    role: autorRol,
    body: c.contenido,
    parentId: null,
    postSlug: (typeof c.publicacion === 'object') ? c.publicacion.slug : '',
    postTitulo: (typeof c.publicacion === 'object') ? c.publicacion.titulo : '',
    likes: (c.likes || []).length,
    myLiked: false,
    createdAt: c.createdAt,
    replies: repliesList
  };
};

function inferProv(u) {
  if (!u) return null;
  if (/youtu/i.test(u)) return 'youtube';
  if (/vimeo/i.test(u)) return 'vimeo';
  if (/\.(mp4|webm)/i.test(u)) return 'mp4';
  return 'embed';
}

function calcLectura(p) {
  if (p.video) return 1;
  if (p.imagenes && p.imagenes.length > 0) return p.imagenes.length;
  var words = (p.contenido || '').split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}