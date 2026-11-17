import axios from 'axios';
import { TOKEN_KEY } from '../utils/constants';
import { ENV } from '../config/env';

const api = axios.create({
  baseURL: ENV.BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use(function (config) {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = 'Bearer ' + token;
  return config;
});

api.interceptors.response.use(
  function (r) { return r; },
  function (error) {
    const status = error.response ? error.response.status : 0;
    const data = error.response ? error.response.data : null;
    const message =
      (data && data.message) ||
      (status === 401 ? 'Sesion expirada o credenciales invalidas.' :
       status === 403 ? 'No tienes permisos para esta accion.' :
       status >= 500 ? 'El servidor tuvo un problema. Intenta en unos minutos.' :
       error.code === 'ECONNABORTED' ? 'La peticion tardo demasiado.' :
       error.code === 'ERR_NETWORK' ? 'Sin conexion al servidor. ¿Esta corriendo el backend?' :
       'No se pudo completar la operacion.');

    // IMPORTANTE: en 401 solo limpiamos la sesion.
    // NUNCA redirigimos aqui: el portafolio publico debe seguir visible.
    if (status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem('drmartinez_user');
      if (typeof window !== 'undefined') window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(Object.assign(new Error(message), { status: status, data: data }));
  }
);

export default api;