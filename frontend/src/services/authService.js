import api from './api';
import { TOKEN_KEY, USER_KEY } from '../utils/constants';

// Credenciales de DEMOSTRACION (solo mock). En el backend real se validan
// contra MongoDB y se emite un JWT firmado.
const MOCK_ADMIN = { email: 'admin@drmartinez.com', password: 'admin123' };

export async function login(credentials) {
  try {
    // >>>>>> BACKEND REAL <<<<<<
    // const { data } = await api.post('/auth/login', credentials);
    // localStorage.setItem(TOKEN_KEY, data.token);
    // localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    // return { success: true, data };

    // ----- MOCK (quitar al conectar el backend) -----
    await new Promise((r) => setTimeout(r, 800));
    if (credentials.email === MOCK_ADMIN.email && credentials.password === MOCK_ADMIN.password) {
      const user = {
        id: 'admin-1',
        name: 'Dr. José Ignacio Martínez Suárez',
        role: 'admin',
        specialty: 'Ortopedia Infantil',
        email: credentials.email,
      };
      const token = 'mock.' + btoa(JSON.stringify({ sub: user.id, exp: Date.now() + 86400000 }));
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      return { success: true, data: { token, user } };
    }
    return { success: false, error: 'Correo o contraseña incorrectos.' };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function getCurrentUser() {
  // >>>>>> BACKEND REAL <<<<<<  const { data } = await api.get('/auth/me'); return data.user;
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function logout() {
  // >>>>>> BACKEND REAL <<<<<<  await api.post('/auth/logout');
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function isAuthenticated() {
  return !!localStorage.getItem(TOKEN_KEY);
}