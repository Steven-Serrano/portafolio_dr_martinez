import api from './api';
import { ENV } from '../config/env';

// Mocks minimos para modo demo (USE_MOCK=true)
let MOCK_USUARIOS = [
  { _id: 'p-demo', nombre: 'Usuario', apellido: 'Ejemplo', email: 'usuario@demo.com', rol: 'usuario', baneado: false, infracciones: [], createdAt: new Date().toISOString() },
  { _id: 'p-2', nombre: 'Marta', apellido: 'Perez', email: 'marta@demo.com', rol: 'usuario', baneado: false, infracciones: [{ motivo: 'Spam en comentarios', fecha: new Date().toISOString() }], createdAt: new Date().toISOString() }
];
let MOCK_SEDES = [
  { _id: 's-1', ciudad: 'Barranquilla', lugar: 'Consultorio Calle 34', fechaInicio: new Date(Date.now() - 86400000).toISOString(), fechaFin: new Date(Date.now() + 6 * 86400000).toISOString(), nota: 'Consulta externa', activa: true }
];
let MOCK_COMENTARIOS = [];

export async function getUsuarios() {
  if (ENV.USE_MOCK) return { success: true, data: MOCK_USUARIOS.slice() };
  try { const r = await api.get('/usuarios'); return { success: true, data: r.data.usuarios || [] }; }
  catch (e) { return { success: false, error: e.message }; }
}
export async function setBan(id, baneado) {
  if (ENV.USE_MOCK) { const u = MOCK_USUARIOS.find(x => x._id === id); if (u) u.baneado = baneado; return { success: true }; }
  try { await api.put('/usuarios/' + id + (baneado ? '/ban' : '/unban')); return { success: true }; }
  catch (e) { return { success: false, error: e.message }; }
}
export async function addInfraccion(id, motivo) {
  if (ENV.USE_MOCK) { const u = MOCK_USUARIOS.find(x => x._id === id); if (u) u.infracciones.push({ motivo: motivo, fecha: new Date().toISOString() }); return { success: true }; }
  try { await api.post('/usuarios/' + id + '/infracciones', { motivo: motivo }); return { success: true }; }
  catch (e) { return { success: false, error: e.message }; }
}
export async function deleteUsuario(id) {
  if (ENV.USE_MOCK) { MOCK_USUARIOS = MOCK_USUARIOS.filter(x => x._id !== id); return { success: true }; }
  try { await api.delete('/usuarios/' + id); return { success: true }; }
  catch (e) { return { success: false, error: e.message }; }
}

export async function getComentariosAdmin() {
  if (ENV.USE_MOCK) return { success: true, data: MOCK_COMENTARIOS.slice() };
  try { const r = await api.get('/comentarios'); return { success: true, data: r.data.comentarios || [] }; }
  catch (e) { return { success: false, error: e.message }; }
}
export async function responderComentario(id, respuesta) {
  if (ENV.USE_MOCK) return { success: true };
  try { await api.post('/comentarios/' + id + '/responder', { respuesta: respuesta }); return { success: true }; }
  catch (e) { return { success: false, error: e.message }; }
}
export async function deleteComentario(id) {
  if (ENV.USE_MOCK) { MOCK_COMENTARIOS = MOCK_COMENTARIOS.filter(c => c._id !== id); return { success: true }; }
  try { await api.delete('/comentarios/' + id); return { success: true }; }
  catch (e) { return { success: false, error: e.message }; }
}

export async function getSedes() {
  if (ENV.USE_MOCK) return { success: true, data: MOCK_SEDES.slice() };
  try { const r = await api.get('/admin/sedes'); return { success: true, data: r.data.items || [] }; }
  catch (e) { return { success: false, error: e.message }; }
}
export async function createSede(payload) {
  if (ENV.USE_MOCK) { MOCK_SEDES.unshift(Object.assign({ _id: 's-' + Date.now() }, payload)); return { success: true }; }
  try { await api.post('/admin/sedes', payload); return { success: true }; }
  catch (e) { return { success: false, error: e.message }; }
}
export async function updateSede(id, payload) {
  if (ENV.USE_MOCK) { MOCK_SEDES = MOCK_SEDES.map(s => s._id === id ? Object.assign({}, s, payload) : s); return { success: true }; }
  try { await api.put('/admin/sedes/' + id, payload); return { success: true }; }
  catch (e) { return { success: false, error: e.message }; }
}
export async function deleteSede(id) {
  if (ENV.USE_MOCK) { MOCK_SEDES = MOCK_SEDES.filter(s => s._id !== id); return { success: true }; }
  try { await api.delete('/admin/sedes/' + id); return { success: true }; }
  catch (e) { return { success: false, error: e.message }; }
}

// Publica: la usa el Navbar para mostrar donde esta el doctor hoy.
export async function getSedesPublicas() {
  if (ENV.USE_MOCK) return { success: true, data: MOCK_SEDES.filter(function (s) { return s.activa; }) };
  try { const r = await api.get('/admin/sedes-publicas'); return { success: true, data: r.data.items || [] }; }
  catch (e) { return { success: true, data: [] }; }
}

export async function getSedeActual() {
  if (ENV.USE_MOCK) {
    const ahora = Date.now();
    const s = MOCK_SEDES.find(x => x.activa && new Date(x.fechaInicio).getTime() <= ahora && new Date(x.fechaFin).getTime() >= ahora);
    return { success: true, data: s || null };
  }
  try { const r = await api.get('/admin/sede-actual'); return { success: true, data: r.data.sede || null }; }
  catch (e) { return { success: true, data: null }; }
}