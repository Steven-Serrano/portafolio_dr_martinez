import api from './api';
import { ENV } from '../config/env';

const MOCK_CONFIG = {
  whatsapp: '573001234567',
  emailContacto: 'pacientes@drmartinez.com',
  emailEmergencias: 'urgencias@drmartinez.com',
  horario: 'Lunes a Viernes 8:00 AM - 6:00 PM',
  telefonoFijo: '605 123 4567',
  fotos: { hero: '', retrato: '', consulta: '', perfil: '' },
  faqs: [],
  inicioCarrera: '1995-01-15'
};

export async function getConfiguracion() {
  if (ENV.USE_MOCK) return { success: true, data: MOCK_CONFIG };
  try {
    const r = await api.get('/admin/configuracion');
    console.log('[configuracionService] GET response:', r.data);
    return { success: true, data: r.data.data || {} };
  } catch (e) {
    console.error('[configuracionService] GET error:', e);
    return { success: false, error: e.message };
  }
}

export async function updateConfiguracion(payload) {
  if (ENV.USE_MOCK) return { success: true, data: Object.assign({}, MOCK_CONFIG, payload) };
  try {
    console.log('[configuracionService] PUT payload:', payload);
    const r = await api.put('/admin/configuracion', payload);
    console.log('[configuracionService] PUT response:', r.data);
    return { success: true, data: r.data.data };
  } catch (e) {
    console.error('[configuracionService] PUT error:', e);
    return { success: false, error: e.response?.data?.message || e.message };
  }
}