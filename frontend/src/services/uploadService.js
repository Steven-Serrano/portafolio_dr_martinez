import api from './api';
import { ENV } from '../config/env';

export async function uploadFile(file) {
    if (ENV.USE_MOCK) {
        return new Promise(function (resolve) {
            const reader = new FileReader();
            reader.onload = function (e) {
                resolve({ success: true, url: e.target.result, filename: file.name });
            };
            reader.readAsDataURL(file);
        });
    }
    try {
        const formData = new FormData();
        formData.append('file', file);
        const res = await api.post('/uploads', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 1800000
        });
        return { success: true, url: res.data.url, filename: res.data.filename };
    } catch (e) {
        return { success: false, error: e.message || 'No se pudo subir el archivo.' };
    }
}

export async function uploadMultiple(files) {
    if (ENV.USE_MOCK) {
        const results = [];
        for (const f of files) {
            const r = await uploadFile(f);
            if (r.success) results.push(r.url);
        }
        return { success: true, urls: results };
    }
    try {
        const formData = new FormData();
        for (const f of files) formData.append('files', f);
        const res = await api.post('/uploads/multiple', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 3600000
        });
        const urls = (res.data.files || []).map(function (x) { return x.url; });
        return { success: true, urls: urls };
    } catch (e) {
        return { success: false, error: e.message || 'No se pudieron subir los archivos.' };
    }
}