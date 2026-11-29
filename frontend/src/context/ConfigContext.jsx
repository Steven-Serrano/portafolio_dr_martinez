import { createContext, useContext, useState, useEffect } from 'react';
import { getConfiguracion } from '../services/configuracionService';
import { DOCTOR } from '../data/doctor';
import { SOCIALS } from '../utils/constants';

const ConfigContext = createContext(null);

export const ConfigProvider = ({ children }) => {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const fetchConfig = async () => {
    const res = await getConfiguracion();
    if (res.success) setConfig(res.data);
    setLoading(false);
  };
  useEffect(() => { fetchConfig(); }, []);
  return (
    <ConfigContext.Provider value={{ config, loading, refresh: fetchConfig }}>
      {children}
    </ConfigContext.Provider>
  );
};

export const useConfig = () => {
  const ctx = useContext(ConfigContext);
  if (!ctx) throw new Error('useConfig debe usarse dentro de ConfigProvider');
  return ctx;
};

function soloDigitos(raw) {
  return String(raw || '').replace(/\D/g, '');
}
function formatPhone(raw) {
  const d = soloDigitos(raw);
  if (!d) return '';
  if (d.startsWith('57') && d.length === 12) {
    const n = d.slice(2);
    return '+57 ' + n.slice(0, 3) + ' ' + n.slice(3, 6) + ' ' + n.slice(6, 10);
  }
  if (d.length === 10) {
    return '+57 ' + d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6, 10);
  }
  return '+' + d;
}

export const useContacto = () => {
  const { config, loading } = useConfig();
  const c = (DOCTOR && DOCTOR.contacto) || {};
  const waNum = soloDigitos((config && config.whatsapp) || c.whatsapp || c.telefonoRaw || '');
  const fotos = (config && config.fotos) || {};
  return {
    loading,
    waNum,
    waUrl: 'https://wa.me/' + waNum,
    telefono: (config && config.whatsapp) ? formatPhone(config.whatsapp) : (c.telefono || formatPhone(c.telefonoRaw)),
    telefonoFijo: (config && config.telefonoFijo) ? formatPhone(config.telefonoFijo) : (c.telefonoFijo || ''),
    email: (config && config.emailContacto) || c.email || '',
    emailHref: 'mailto:' + ((config && config.emailContacto) || c.email || ''),
    horario: (config && config.horario) || null,
    direccion: c.direccion || '',
    ciudad: c.ciudad || '',
    pais: c.pais || 'Colombia',
    fotos: fotos,
    faqs: (config && config.faqs) || [],
    inicioCarrera: (config && config.inicioCarrera) || null,
    aniosExperiencia: (function () {
      if (!config || !config.inicioCarrera) return 0;
      const d = new Date(config.inicioCarrera);
      if (isNaN(d.getTime())) return 0;
      const now = new Date();
      let y = now.getFullYear() - d.getFullYear();
      const m = now.getMonth() - d.getMonth();
      if (m < 0 || (m === 0 && now.getDate() < d.getDate())) y--;
      return Math.max(0, y);
    })(),
    maps: SOCIALS.maps,
  };
};