const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Configuracion = require('../models/Configuracion');

// Proteccion self-contained: valida JWT y rol admin (mismo patron que tus otras rutas).
function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ success: false, message: 'No autorizado' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'admin') return res.status(403).json({ success: false, message: 'Requiere rol admin' });
    req.user = decoded;
    next();
  } catch (e) {
    return res.status(401).json({ success: false, message: 'Token invalido' });
  }
}

// GET publico: la web lee los datos de contacto.
router.get('/', async (req, res) => {
  try {
    const cfg = await Configuracion.getSingleton();
    res.json({ success: true, data: {
      whatsapp: cfg.whatsapp,
      emailContacto: cfg.emailContacto,
      emailEmergencias: cfg.emailEmergencias,
      horario: cfg.horario,
      telefonoFijo: cfg.telefonoFijo,
      fotos: cfg.fotos || {},
      faqs: cfg.faqs || [],
    } });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

// PUT admin: el doctor guarda sus datos.
router.put('/', requireAdmin, async (req, res) => {
  try {
    const { whatsapp, emailContacto, emailEmergencias, horario, telefonoFijo, fotos, faqs } = req.body;
    const cfg = await Configuracion.findOneAndUpdate({}, {
      whatsapp: (whatsapp || '').trim(),
      emailContacto: (emailContacto || '').trim(),
      emailEmergencias: (emailEmergencias || '').trim(),
      horario: (horario || '').trim(),
      telefonoFijo: (telefonoFijo || '').trim(),
      fotos: fotos || cfg.fotos || {},
      faqs: Array.isArray(faqs) ? faqs : (cfg.faqs || []),
    }, { new: true, upsert: true, runValidators: true });
    res.json({ success: true, data: cfg });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

module.exports = router;