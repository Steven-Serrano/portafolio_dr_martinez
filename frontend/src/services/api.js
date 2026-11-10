import axios from 'axios';
import { TOKEN_KEY } from '../utils/constants';

// Capa UNICA de red. Ningun componente llama fetch/axios directamente.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// >>>>>> BACKEND REAL: descomentar cuando existan los endpoints <<<<<<
// api.defaults.baseURL = import.meta.env.VITE_API_URL;

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status ?? 0;
    const message =
      error.response?.data?.message ||
      (status === 401 ? 'Sesión expirada. Inicia sesión de nuevo.' :
       status === 403 ? 'No tienes permisos para esta acción.' :
       status >= 500 ? 'El servidor tuvo un problema. Intenta en unos minutos.' :
       error.code === 'ECONNABORTED' ? 'La petición tardó demasiado.' :
       'No se pudo conectar con el servidor.');

    // Sesión invalida -> limpiar y mandar al login (evitando bucles)
    if (status === 401 && typeof window !== 'undefined' && window.location.pathname !== '/login') {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem('drmartinez_user');
      window.location.href = '/login';
    }
    return Promise.reject(Object.assign(new Error(message), { status, data: error.response?.data }));
  }
);

export default api;