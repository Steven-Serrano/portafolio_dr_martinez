import axios from 'axios';
import { TOKEN_KEY } from '../utils/constants';
import { ENV } from '../config/env';

// Cliente SOLO usado en modo backend (ENV.USE_MOCK=false). En modo mock los
// servicios retornan datos locales y jamas tocan esta instancia.
const api = axios.create({
  baseURL: ENV.BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use((config)=>{
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = 'Bearer '+token;
  return config;
});

api.interceptors.response.use(
  (r)=>r,
  (error)=>{
    const status = error.response?.status ?? 0;
    const message =
      error.response?.data?.message ||
      (status===401 ? 'Sesión expirada. Inicia sesión de nuevo.' :
       status===403 ? 'No tienes permisos para esta acción.' :
       status>=500 ? 'El servidor tuvo un problema. Intenta en unos minutos.' :
       error.code==='ECONNABORTED' ? 'La petición tardó demasiado.' :
       error.code==='ERR_NETWORK' ? 'Sin conexión al servidor. ¿Está corriendo el backend?' :
       'No se pudo completar la operación.');
    if (status===401 && typeof window!=='undefined' && window.location.pathname!=='/login'){
      localStorage.removeItem(TOKEN_KEY); localStorage.removeItem('drmartinez_user');
      window.location.href='/login';
    }
    return Promise.reject(Object.assign(new Error(message), { status, data: error.response?.data }));
  }
);
export default api;