import api from './api';

export async function actualizarPerfil(payload) {
  try {
    const r = await api.put('/usuarios/me', payload);
    return { success: true, data: r.data.usuario, message: r.data.message };
  } catch (e) {
    return { success: false, error: e.response?.data?.message || e.message };
  }
}