const express = require('express');
const router = express.Router();
const Usuario = require('../models/Usuario');
const Publicacion = require('../models/Publicacion');
const Comentario = require('../models/Comentario');
const { proteger } = require('../middleware/auth');

// Guard de admin definido AQUI mismo (no depende de middleware/admin.js)
function soloAdmin(req, res, next) {
    if (!req.usuario || req.usuario.rol !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Acceso exclusivo del administrador.'
        });
    }
    next();
}

// LISTAR USUARIOS (solo admin): GET /api/usuarios
router.get('/', proteger, soloAdmin, async (req, res) => {
    try {
        const usuarios = await Usuario.find().select('-password').sort({ createdAt: -1 });
        res.json({ success: true, items: usuarios, usuarios: usuarios });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// MIS LIKES (ids de publicaciones): GET /api/usuarios/me/likes
router.get('/me/likes', proteger, async (req, res) => {
    try {
        const pubs = await Publicacion.find({ likes: req.usuario._id }).select('_id');
        res.json({
            success: true,
            ids: pubs.map(function (p) { return String(p._id); })
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// MIS COMENTARIOS: GET /api/usuarios/me/comments
router.get('/me/comments', proteger, async (req, res) => {
    try {
        const comentarios = await Comentario.find({ usuario: req.usuario._id })
            .populate('publicacion', 'titulo slug')
            .sort({ createdAt: -1 });
        res.json({ success: true, comentarios: comentarios });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// MI PERFIL: GET /api/usuarios/me
router.get('/me', proteger, async (req, res) => {
    try {
        const usuario = await Usuario.findById(req.usuario._id).select('-password');
        if (!usuario) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        res.json({ success: true, usuario: usuario });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// USUARIO POR ID (solo admin): GET /api/usuarios/:id
router.get('/:id', proteger, soloAdmin, async (req, res) => {
    try {
        const usuario = await Usuario.findById(req.params.id).select('-password');
        if (!usuario) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        res.json({ success: true, usuario: usuario });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// EDITAR MI PERFIL: PUT /api/usuarios/me
router.put('/me', proteger, async (req, res) => {
    try {
        const { nombre, apellido, email, passwordActual, passwordNueva } = req.body || {};
        const usuario = await Usuario.findById(req.usuario._id).select('+password');
        if (!usuario) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });

        if (nombre && nombre.trim()) usuario.nombre = nombre.trim();
        if (apellido && apellido.trim()) usuario.apellido = apellido.trim();

        if (email && email.toLowerCase().trim() !== usuario.email) {
            const nuevoEmail = email.toLowerCase().trim();
            const existe = await Usuario.findOne({ email: nuevoEmail });
            if (existe) return res.status(400).json({ success: false, message: 'Ese correo ya esta registrado por otra cuenta.' });
            usuario.email = nuevoEmail;
        }

        if (passwordNueva) {
            if (!passwordActual) return res.status(400).json({ success: false, message: 'Para cambiar la contraseña escribe tu contraseña actual.' });
            const ok = await usuario.compararPassword(passwordActual);
            if (!ok) return res.status(400).json({ success: false, message: 'La contraseña actual no es correcta.' });
            if (passwordNueva.length < 6) return res.status(400).json({ success: false, message: 'La nueva contraseña debe tener al menos 6 caracteres.' });
            usuario.password = passwordNueva;
        }

        await usuario.save();
        res.json({ success: true, message: 'Perfil actualizado.', usuario: usuario.toJSON() });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
module.exports = router;