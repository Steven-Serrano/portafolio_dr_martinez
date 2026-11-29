const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Configuracion = require('../models/Configuracion');
const Usuario = require('../models/Usuario');
const Comentario = require('../models/Comentario');
const Sede = require('../models/Sede');
const Contacto = require('../models/Contacto');

// Middleware admin CORRECTO: el token solo trae { id }, asi que
// cargamos el usuario desde la BD y verificamos su rol real.
async function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ success: false, message: 'No autorizado' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const usuario = await Usuario.findById(decoded.id);
    if (!usuario) return res.status(401).json({ success: false, message: 'Usuario no encontrado' });
    if (usuario.rol !== 'admin') return res.status(403).json({ success: false, message: 'Requiere rol admin' });
    req.user = usuario;
    next();
  } catch (e) {
    return res.status(401).json({ success: false, message: 'Token invalido' });
  }
}

// GET Publico: el sitio web (ConfigContext) lee contacto/fotos/faqs SIN token.
router.get('/configuracion', async (req, res) => {
  try {
    const cfg = await Configuracion.getSingleton();
    res.json({ success: true, data: cfg });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT ADMIN: el doctor guarda contacto, fotos y FAQs.
router.put('/configuracion', requireAdmin, async (req, res) => {
  try {
    const body = req.body || {};
    const cfg = await Configuracion.getSingleton();
    const update = {};
    const camposTexto = ['whatsapp', 'emailContacto', 'emailEmergencias', 'horario', 'telefonoFijo'];
    if (typeof body.inicioCarrera !== 'undefined') {
      update.inicioCarrera = body.inicioCarrera ? new Date(body.inicioCarrera) : null;
    }
    camposTexto.forEach(function (k) {
      if (typeof body[k] !== 'undefined') update[k] = String(body[k] || '').trim();
    });
    if (typeof body.fotos !== 'undefined') {
      update.fotos = Object.assign({}, cfg.fotos || {}, body.fotos || {});
    }
    if (typeof body.faqs !== 'undefined') {
      update.faqs = Array.isArray(body.faqs)
        ? body.faqs
            .filter(function (f) { return f && String(f.q || '').trim() && String(f.a || '').trim(); })
            .map(function (f) { return { q: String(f.q).trim(), a: String(f.a).trim() }; })
        : (cfg.faqs || []);
      console.log('[ADMIN] FAQs guardadas:', update.faqs.length);
    }
    const guardado = await Configuracion.findOneAndUpdate({}, update, { new: true, upsert: true, runValidators: true });
    res.json({ success: true, message: 'Configuracion actualizada.', data: guardado });
  } catch (error) {
    console.error('[ADMIN] Error PUT configuracion:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ---- USUARIOS (moderacion) ----
router.get('/usuarios', requireAdmin, async (req, res) => {
  try {
    const usuarios = await Usuario.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, items: usuarios });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// ---- COMENTARIOS (moderacion) ----
router.get('/comentarios', requireAdmin, async (req, res) => {
  try {
    const comentarios = await Comentario.find()
      .populate('usuario', 'nombre apellido rol avatar')
      .populate('publicacion', 'titulo slug')
      .sort({ createdAt: -1 });
    res.json({ success: true, items: comentarios });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// ---- SEDES ----
// Publico: solo sedes activas para el sitio web (sin token)
router.get('/sedes-publicas', async (req, res) => {
  try {
    const sedes = await Sede.find({ activa: true }).sort({ fechaInicio: -1 });
    res.json({ success: true, items: sedes });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});
router.get('/sedes', requireAdmin, async (req, res) => {
  try { res.json({ success: true, items: await Sede.find().sort({ fechaInicio: -1 }) }); }
  catch (error) { res.status(500).json({ success: false, message: error.message }); }
});
router.post('/sedes', requireAdmin, async (req, res) => {
  try { res.status(201).json({ success: true, data: await Sede.create(req.body) }); }
  catch (error) { res.status(500).json({ success: false, message: error.message }); }
});
router.put('/sedes/:id', requireAdmin, async (req, res) => {
  try { res.json({ success: true, data: await Sede.findByIdAndUpdate(req.params.id, req.body, { new: true }) }); }
  catch (error) { res.status(500).json({ success: false, message: error.message }); }
});
router.delete('/sedes/:id', requireAdmin, async (req, res) => {
  try { await Sede.findByIdAndDelete(req.params.id); res.json({ success: true }); }
  catch (error) { res.status(500).json({ success: false, message: error.message }); }
});
router.get('/sede-actual', async (req, res) => {
  try {
    const ahora = Date.now();
    const sede = await Sede.findOne({ activa: true, fechaInicio: { $lte: new Date(ahora) }, fechaFin: { $gte: new Date(ahora) } });
    res.json({ success: true, sede: sede || null });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// ---- MENSAJES ----
router.get('/mensajes', requireAdmin, async (req, res) => {
  try { res.json({ success: true, items: await Contacto.find().sort({ createdAt: -1 }) }); }
  catch (error) { res.status(500).json({ success: false, message: error.message }); }
});
router.patch('/mensajes/:id/leido', requireAdmin, async (req, res) => {
  try {
    const msg = await Contacto.findByIdAndUpdate(req.params.id, { leido: true }, { new: true });
    if (!msg) return res.status(404).json({ success: false, message: 'Mensaje no encontrado.' });
    res.json({ success: true, data: msg });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});
router.delete('/mensajes/:id', requireAdmin, async (req, res) => {
  try { await Contacto.findByIdAndDelete(req.params.id); res.json({ success: true }); }
  catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// ---- PRUEBA DE CORREO ----
router.get('/test-email', requireAdmin, async (req, res) => {
  try {
    const { sendMail } = require('../utils/mailer');
    const cfg = await Configuracion.getSingleton();
    const reply = (cfg && cfg.emailContacto) || process.env.DOCTOR_EMAIL;
    await sendMail({ to: reply, subject: 'Prueba de notificacion del sistema', replyTo: reply,
      html: '<h2>Si recibiste este correo, el sistema de notificaciones funciona correctamente.</h2>' });
    res.json({ success: true, message: 'Correo de prueba enviado a ' + reply });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

module.exports = router;