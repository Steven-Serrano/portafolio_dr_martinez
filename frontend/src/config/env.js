// >>> PUNTO UNICO DE CONFIGURACION. Cambia aqui y NADA mas. <<<
export const ENV = {
  // true  => demo local con mocks (sin backend). Ideal para presentar/disennar.
  // false => conecta tus endpoints reales definidos en CONTRACTO_API.md.
  USE_MOCK: (import.meta.env.VITE_USE_MOCK ?? 'false').toString() !== 'false',

  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',

  APP_NAME: 'Dr. José Ignacio Martínez Suárez · Ortopedia Infantil',
  APP_DESC: 'Ortopedista infantil en Barranquilla. Más de 15 años cuidando el crecimiento de tus hijos con método Ponseti, trauma pediátrico y calidez humana.',
  APP_URL: import.meta.env.VITE_APP_URL || 'http://localhost:3000',
  CONTACT_PHONE: '+573233240233',
  CONTACT_EMAIL: 'joseimartinezs1977@hotmail.com',
};

export default ENV;