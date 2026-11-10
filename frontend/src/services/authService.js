import api from './api';
import { TOKEN_KEY, USER_KEY } from '../utils/constants';

// Credenciales DEMO del doctor (mock). En el backend real se validan contra
// MongoDB y se emite JWT firmado. >>> TODO FASE 8 <<<
const MOCK_ADMIN = { email: 'admin@drmartinez.com', password: 'admin123' };

// "Base de datos" en memoria de papitos (mock). >>> TODO FASE 8: api.post('/auth/register') <<<
let MOCK_PARENTS = [
  { id: 'p-demo', nombre: 'Familia Ejemplo', email: 'papa@demo.com', password: 'demo1234' }
];

function persistSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

// LOGIN: si coincide con el doctor -> role admin; si no, intentamos papito.
export async function login(credentials) {
  try {
    // >>> BACKEND REAL <<<  const { data } = await api.post('/auth/login', credentials); ...
    await new Promise((r) => setTimeout(r, 700));

    if (credentials.email === MOCK_ADMIN.email && credentials.password === MOCK_ADMIN.password) {
      const user = {
        id: 'admin-1',
        name: 'Dr. José Ignacio Martínez Suárez',
        role: 'admin',
        specialty: 'Ortopedia Infantil',
        email: credentials.email,
      };
      const token = 'mock.admin.' + btoa(JSON.stringify({ sub: user.id, exp: Date.now() + 86400000 }));
      persistSession(token, user);
      return { success: true, data: { token, user } };
    }

    // Papito: en mock aceptamos cualquier email valido + password >= 6.
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(credentials.email || '');
    const passOk = (credentials.password || '').length >= 6;
    if (emailOk && passOk) {
      const known = MOCK_PARENTS.find((p) => p.email === credentials.email);
      if (known && known.password !== credentials.password) {
        return { success: false, error: 'Contraseña incorrecta para esta cuenta.' };
      }
      const user = {
        id: known ? known.id : 'p-' + Date.now(),
        name: known ? known.nombre : (credentials.email.split('@')[0] || 'Papito'),
        role: 'parent',
        email: credentials.email,
      };
      const token = 'mock.parent.' + btoa(JSON.stringify({ sub: user.id, exp: Date.now() + 86400000 }));
      persistSession(token, user);
      return { success: true, data: { token, user } };
    }
    return { success: false, error: 'Revisa tu correo y contraseña (mínimo 6 caracteres).' };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// REGISTRO de papito/mama. >>> TODO FASE 8: api.post('/auth/register', payload) <<<
export async function register(payload) {
  try {
    await new Promise((r) => setTimeout(r, 700));
    const email = (payload.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { success: false, error: 'El correo no tiene un formato válido.' };
    }
    if ((payload.password || '').length < 6) {
      return { success: false, error: 'La contraseña debe tener al menos 6 caracteres.' };
    }
    if (payload.password !== payload.confirm) {
      return { success: false, error: 'Las contraseñas no coinciden.' };
    }
    if (MOCK_PARENTS.some((p) => p.email === email) || email === MOCK_ADMIN.email) {
      return { success: false, error: 'Ya existe una cuenta con ese correo.' };
    }
    const nuevo = { id: 'p-' + Date.now(), nombre: payload.nombre || 'Papito', email, password: payload.password };
    MOCK_PARENTS = [nuevo, ...MOCK_PARENTS];
    const user = { id: nuevo.id, name: nuevo.nombre, role: 'parent', email };
    const token = 'mock.parent.' + btoa(JSON.stringify({ sub: user.id, exp: Date.now() + 86400000 }));
    persistSession(token, user);
    return { success: true, data: { token, user } };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function getCurrentUser() {
  // >>> BACKEND REAL <<<  const { data } = await api.get('/auth/me'); return data.user;
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function logout() {
  // >>> BACKEND REAL <<<  await api.post('/auth/logout');
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function isAuthenticated() { return !!localStorage.getItem(TOKEN_KEY); }