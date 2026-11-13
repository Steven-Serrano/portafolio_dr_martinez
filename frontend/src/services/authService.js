import api from './api';
import { ENV } from '../config/env';
import { TOKEN_KEY, USER_KEY } from '../utils/constants';
import { fromBackendUser } from '../utils/backendMapper';

const MOCK_ADMIN = { email: 'admin@drmartinez.com', password: 'admin123' };
let MOCK_PARENTS = [{ id:'p-demo', nombre:'Familia Ejemplo', email:'papa@demo.com', password:'demo1234' }];

function persistSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export async function login(credentials) {
  if (!ENV.USE_MOCK) {
    try {
      const { data } = await api.post('/auth/login', credentials);
      const user = fromBackendUser(data.usuario || data.user);
      persistSession(data.token, user);
      return { success: true, data: { token: data.token, user } };
    } catch (e) { return { success: false, error: e.message }; }
  }
  await new Promise(r => setTimeout(r, 700));
  if (credentials.email === MOCK_ADMIN.email && credentials.password === MOCK_ADMIN.password) {
    const user = { id:'admin-1', name:'Dr. José Ignacio Martínez Suárez', role:'admin', email:credentials.email };
    persistSession('mock.admin.'+btoa(JSON.stringify({sub:user.id,exp:Date.now()+86400000})), user);
    return { success:true, data:{ token:'mock', user } };
  }
  const emailOk=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(credentials.email||'');
  const passOk=(credentials.password||'').length>=6;
  if(emailOk&&passOk){
    const known=MOCK_PARENTS.find(p=>p.email===credentials.email);
    if(known&&known.password!==credentials.password)return{success:false,error:'Contraseña incorrecta.'};
    const user={id:known?known.id:'p-'+Date.now(),name:known?known.nombre:(credentials.email.split('@')[0]||'Papito'),role:'parent',email:credentials.email};
    persistSession('mock.parent.'+btoa(JSON.stringify({sub:user.id,exp:Date.now()+86400000})),user);
    return{success:true,data:{token:'mock',user}};
  }
  return{success:false,error:'Revisa tu correo y contraseña.'};
}

export async function register(payload) {
  if (!ENV.USE_MOCK) {
    try {
      const partes = (payload.nombre || '').trim().split(/\s+/);
      const cuerpo = {
        nombre: partes[0] || 'Papito',
        apellido: partes.slice(1).join(' ') || 'Familia',
        email: payload.email,
        password: payload.password,
      };
      const { data } = await api.post('/auth/register', cuerpo);
      const user = fromBackendUser(data.usuario || data.user);
      persistSession(data.token, user);
      return { success: true, data: { token: data.token, user } };
    } catch (e) { return { success: false, error: e.message }; }
  }
  await new Promise(r => setTimeout(r, 700));
  const email=(payload.email||'').trim().toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return{success:false,error:'Correo inválido.'};
  if((payload.password||'').length<6)return{success:false,error:'Contraseña mín. 6 caracteres.'};
  if(payload.password!==payload.confirm)return{success:false,error:'Las contraseñas no coinciden.'};
  if(MOCK_PARENTS.some(p=>p.email===email)||email===MOCK_ADMIN.email)return{success:false,error:'Ya existe cuenta.'};
  const nuevo={id:'p-'+Date.now(),nombre:payload.nombre||'Papito',email,password:payload.password};
  MOCK_PARENTS=[nuevo,...MOCK_PARENTS];
  const user={id:nuevo.id,name:nuevo.nombre,role:'parent',email};
  persistSession('mock.parent.'+btoa(JSON.stringify({sub:user.id,exp:Date.now()+86400000})),user);
  return{success:true,data:{token:'mock',user}};
}

export async function getCurrentUser() {
  if (!ENV.USE_MOCK) {
    try { const { data } = await api.get('/auth/me'); return fromBackendUser(data.usuario || data.user); }
    catch { return null; }
  }
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function logout() {
  if (!ENV.USE_MOCK) { api.post('/auth/logout').catch(()=>{}); }
  localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY);
}
export function isAuthenticated(){ return !!localStorage.getItem(TOKEN_KEY); }