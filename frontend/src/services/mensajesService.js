import api from './api';
import { ENV } from '../config/env';

let MOCK_MENSAJES = [
  { _id: 'm-demo-1', nombre: 'Marta Perez', email: 'marta@demo.com', telefono: '3001234567', asunto: 'Pie equinovaro', mensaje: 'Hola Dr., mi bebe tiene 3 meses y le diagnosticaron pie equinovaro. Quisiera agendar una valoracion.', leido: false, createdAt: new Date(Date.now() - 86400000).toISOString() },
  { _id: 'm-demo-2', nombre: 'Carlos Gomez', email: 'carlos@demo.com', telefono: '', asunto: 'Segunda opinion', mensaje: 'Mi hijo de 5 años se cayo y tiene dolor en la rodilla. Ya lo vio otro ortopedista pero quiero su opinion.', leido: true, createdAt: new Date(Date.now() - 3 * 86400000).toISOString() }
];

export async function getMensajes() {
  if (ENV.USE_MOCK) return { success: true, data: MOCK_MENSAJES.slice() };
  try { const r = await api.get('/admin/mensajes'); return { success: true, data: r.data.items || [] }; }
  catch (e) { return { success: false, error: e.message }; }
}

export async function marcarLeido(id) {
  if (ENV.USE_MOCK) { const m = MOCK_MENSAJES.find(x => x._id === id); if (m) m.leido = true; return { success: true }; }
  try { await api.patch('/admin/mensajes/' + id + '/leido'); return { success: true }; }
  catch (e) { return { success: false, error: e.message }; }
}

export async function deleteMensaje(id) {
  if (ENV.USE_MOCK) { MOCK_MENSAJES = MOCK_MENSAJES.filter(m => m._id !== id); return { success: true }; }
  try { await api.delete('/admin/mensajes/' + id); return { success: true }; }
  catch (e) { return { success: false, error: e.message }; }
}