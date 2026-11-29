const express = require('express');
const router = express.Router();
const Usuario = require('../models/Usuario');
const upload = require('../middleware/upload');
const cloudinary = require('../utils/cloudinary');
const fs = require('fs');
const Publicacion = require('../models/Publicacion');
const Comentario = require('../models/Comentario');
const { proteger } = require('../middleware/auth');

// Guard de admin definido Aqui mismo (no depende de middleware/admin.js)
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
        // Asegurar que esGoogle siempre viaje (fallback a false)
        const obj = usuario.toJSON();
        if (obj.esGoogle === undefined) obj.esGoogle = false;
        res.json({ success: true, usuario: obj });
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
            // Si es cuenta Google, no pedimos contraseña actual (ya probó identidad al loguearse)
            if (!usuario.esGoogle) {
                if (!passwordActual) return res.status(400).json({ success: false, message: 'Para cambiar la contraseña escribe tu contraseña actual.' });
                const ok = await usuario.compararPassword(passwordActual);
                if (!ok) return res.status(400).json({ success: false, message: 'La contraseña actual no es correcta.' });
            }
            if (passwordNueva.length < 6) return res.status(400).json({ success: false, message: 'La nueva contraseña debe tener al menos 6 caracteres.' });
            usuario.password = passwordNueva;
        }

        await usuario.save();
        res.json({ success: true, message: 'Perfil actualizado.', usuario: usuario.toJSON() });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
// SUBIR AVATAR: POST /api/usuarios/avatar
router.post('/avatar', proteger, upload.single('avatar'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ success: false, message: 'No se recibio ninguna imagen.' });
        
        const usuario = await Usuario.findById(req.usuario._id);
        if (!usuario) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        
        // Si ya tenia avatar, borrarlo de Cloudinary
        if (usuario.avatar) {
            try {
                const publicId = usuario.avatar.split('/').pop().split('.')[0];
                // Intentar borrar con la carpeta "avatares"
                await cloudinary.uploader.destroy('avatares/' + publicId);
            } catch (e) { /* ignorar si no existe */ }
        }
        
        // Subir a Cloudinary en carpeta "avatares"
        const result = await cloudinary.uploader.upload(req.file.path, {
            folder: 'avatares',
            transformation: [
                { width: 400, height: 400, crop: 'fill', gravity: 'face' },
                { quality: 'auto', fetch_format: 'auto' }
            ]
        });
        
        // Borrar archivo temporal local
        fs.unlinkSync(req.file.path);
        
        usuario.avatar = result.secure_url;
        await usuario.save();
        
        res.json({ success: true, avatar: usuario.avatar, usuario: usuario.toJSON() });
    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        res.status(500).json({ success: false, message: error.message });
    }
});
// BANEAR USUARIO (solo admin): PUT /api/usuarios/:id/ban
router.put('/:id/ban', proteger, soloAdmin, async (req, res) => {
    try {
        const u = await Usuario.findById(req.params.id);
        if (!u) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        if (u._id.equals(req.usuario._id)) return res.status(400).json({ success: false, message: 'No puedes banear tu propia cuenta.' });
        u.baneado = true;
        await u.save();
        res.json({ success: true, message: 'Usuario baneado.' });
    } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// DESBANEAR USUARIO (solo admin): PUT /api/usuarios/:id/unban
router.put('/:id/unban', proteger, soloAdmin, async (req, res) => {
    try {
        const u = await Usuario.findById(req.params.id);
        if (!u) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        u.baneado = false;
        await u.save();
        res.json({ success: true, message: 'Usuario recuperado.' });
    } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// REGISTRAR INFRACCION (solo admin): POST /api/usuarios/:id/infracciones
router.post('/:id/infracciones', proteger, soloAdmin, async (req, res) => {
    try {
        const { motivo } = req.body || {};
        if (!motivo || !motivo.trim()) return res.status(400).json({ success: false, message: 'El motivo es obligatorio.' });
        const u = await Usuario.findById(req.params.id);
        if (!u) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        u.infracciones.push({ motivo: motivo.trim(), fecha: new Date(), por: req.usuario._id });
        await u.save();
        res.json({ success: true, message: 'Infraccion registrada.', infracciones: u.infracciones });
    } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// ELIMINAR USUARIO (solo admin): DELETE /api/usuarios/:id
router.delete('/:id', proteger, soloAdmin, async (req, res) => {
    try {
        const u = await Usuario.findById(req.params.id);
        if (!u) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        if (u._id.equals(req.usuario._id)) return res.status(400).json({ success: false, message: 'No puedes eliminar tu propia cuenta.' });
        if (u.rol === 'admin') return res.status(400).json({ success: false, message: 'No puedes eliminar a otro administrador.' });
        await Comentario.deleteMany({ usuario: u._id });
        await Usuario.deleteOne({ _id: u._id });
        res.json({ success: true, message: 'Usuario y sus comentarios eliminados.' });
    } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});
module.exports = router;