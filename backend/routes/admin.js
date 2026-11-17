const express = require('express');
const router = express.Router();
const Usuario = require('../models/Usuario');
const Comentario = require('../models/Comentario');
const Publicacion = require('../models/Publicacion');
const Sede = require('../models/Sede');
const { proteger } = require('../middleware/auth');

// ---------- RUTA PUBLICA (antes de cualquier guardia) ----------
// Chip del navbar: donde esta el doctor hoy.
router.get('/sede-actual', async (req, res) => {
    try {
        const ahora = new Date();
        const sede = await Sede.findOne({
            activa: true,
            fechaInicio: { $lte: ahora },
            fechaFin: { $gte: ahora }
        }).sort({ fechaInicio: -1 });
        res.json({ success: true, sede: sede || null });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ---------- GUARDIAS: todo lo demas requiere login + rol admin ----------
router.use(proteger);
router.use(function soloAdmin(req, res, next) {
    if (!req.usuario || req.usuario.rol !== 'admin') {
        return res.status(403).json({ success: false, message: 'Acceso exclusivo del administrador.' });
    }
    next();
});

// ================= USUARIOS (pacientes / papitos) =================
router.get('/usuarios', async (req, res) => {
    try {
        const usuarios = await Usuario.find().select('-password').sort({ createdAt: -1 });
        res.json({ success: true, items: usuarios });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.put('/usuarios/:id/ban', async (req, res) => {
    try {
        const usuario = await Usuario.findById(req.params.id);
        if (!usuario) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        if (usuario.rol === 'admin') return res.status(400).json({ success: false, message: 'No puedes banear al administrador.' });
        usuario.baneado = true;
        await usuario.save();
        res.json({ success: true, message: 'Usuario suspendido.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.put('/usuarios/:id/unban', async (req, res) => {
    try {
        const usuario = await Usuario.findById(req.params.id);
        if (!usuario) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        usuario.baneado = false;
        await usuario.save();
        res.json({ success: true, message: 'Suspension levantada.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.post('/usuarios/:id/infracciones', async (req, res) => {
    try {
        const motivo = (req.body && req.body.motivo || '').trim();
        if (!motivo) return res.status(400).json({ success: false, message: 'Escribe el motivo de la infraccion.' });
        const usuario = await Usuario.findById(req.params.id);
        if (!usuario) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        usuario.infracciones.push({ motivo: motivo, fecha: new Date(), por: req.usuario._id });
        await usuario.save();
        res.json({ success: true, message: 'Infraccion registrada.', total: usuario.infracciones.length });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.delete('/usuarios/:id', async (req, res) => {
    try {
        const usuario = await Usuario.findById(req.params.id);
        if (!usuario) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        if (usuario.rol === 'admin') return res.status(400).json({ success: false, message: 'No puedes eliminar al administrador.' });
        // Limpieza: sus comentarios y sus likes en cualquier parte
        await Comentario.deleteMany({ usuario: usuario._id });
        await Comentario.updateMany({}, { $pull: { likes: usuario._id } });
        await Publicacion.updateMany({}, { $pull: { likes: usuario._id } });
        await Usuario.findByIdAndDelete(usuario._id);
        res.json({ success: true, message: 'Usuario eliminado definitivamente.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ================= COMENTARIOS (ver, responder, moderar) =================
router.get('/comentarios', async (req, res) => {
    try {
        const comentarios = await Comentario.find()
            .populate('usuario', 'nombre apellido rol')
            .populate('publicacion', 'titulo slug')
            .sort({ createdAt: -1 });
        res.json({ success: true, items: comentarios });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.post('/comentarios/:id/responder', async (req, res) => {
    try {
        const respuesta = (req.body && req.body.respuesta || '').trim();
        if (!respuesta) return res.status(400).json({ success: false, message: 'Escribe una respuesta.' });
        const comentario = await Comentario.findById(req.params.id);
        if (!comentario) return res.status(404).json({ success: false, message: 'Comentario no encontrado.' });
        comentario.respuesta = respuesta;
        comentario.respondidoPor = req.usuario._id;
        comentario.fechaRespuesta = new Date();
        await comentario.save();
        res.json({ success: true, message: 'Respuesta publicada.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.delete('/comentarios/:id', async (req, res) => {
    try {
        await Comentario.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Comentario eliminado.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ================= SEDES (agenda de ubicacion del doctor) =================
router.get('/sedes', async (req, res) => {
    try {
        const sedes = await Sede.find().sort({ fechaInicio: -1 });
        res.json({ success: true, items: sedes });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.post('/sedes', async (req, res) => {
    try {
        const sede = await Sede.create(req.body);
        res.status(201).json({ success: true, message: 'Sede registrada.', item: sede });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.put('/sedes/:id', async (req, res) => {
    try {
        const sede = await Sede.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!sede) return res.status(404).json({ success: false, message: 'Sede no encontrada.' });
        res.json({ success: true, message: 'Sede actualizada.', item: sede });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.delete('/sedes/:id', async (req, res) => {
    try {
        await Sede.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Sede eliminada.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;