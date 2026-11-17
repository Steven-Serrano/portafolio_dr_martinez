import { DOCTOR } from '../data/doctor';

// Re-exportamos DOCTOR desde aqui para que cualquier componente pueda traer
// datos + constantes + redes desde un unico lugar (evita el error de import
// 'does not provide an export named DOCTOR').
export { DOCTOR };

export const ROUTES = {
  home: '/',
  login: '/login',
  admin: '/admin',
  post: (slug) => `/blog/${slug}`,
};

export const NAV_LINKS = [
  { name: 'Inicio',         href: '#inicio' },
  { name: 'Especialidades', href: '#especialidades' },
  { name: 'Conoceme',       href: '/sobre-mi' },
  { name: 'Blog',           href: '/blog' },
  { name: 'Contacto',       href: '/contacto' },
];

export const NAV_MORE = [
  { name: 'Testimonios', href: '/testimonios' },
  { name: 'Preguntas',   href: '/preguntas' },
];

export const BLOG_CATEGORIES = [
  'Todas',
  'Equinovaro & Ponseti',
  'Traumatologia infantil',
  'Desarrollo y marcha',
  'Medicina del deporte',
  'Prevencion',
  'Educacion medica',
];

export const AGE_RANGES = [
  'Todas las edades',
  '0-2 años',
  '3-6 años',
  '7-12 años',
  'Adolescente',
];

export const SOCIALS = {
  whatsapp: `https://wa.me/${DOCTOR.contacto.whatsapp}?text=${encodeURIComponent('Hola Dr. Martinez, quiero agendar una valoracion para mi hijo.')}`,
  email: `mailto:${DOCTOR.contacto.email}`,
  maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(DOCTOR.contacto.direccion + ' ' + DOCTOR.contacto.ciudad)}`,
};

export const TOKEN_KEY = 'drmartinez_token';
export const USER_KEY  = 'drmartinez_user';