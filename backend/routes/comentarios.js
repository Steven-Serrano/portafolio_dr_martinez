const express = require('express');
const router = express.Router();
const Comentario = require('../models/Comentario');
const { esApropiado } = require('../utils/profanity');
const Publicacion = require('../models/Publicacion');
const { proteger, soloAdmin } = require('../middleware/auth');

// LISTAR: GET /api/comentarios?publicacion=<id>
router.get('/', async function (req, res) {
    try {
        const query = { activo: true };
        if (req.query.publicacion) query.publicacion = req.query.publicacion;
        const comentarios = await Comentario.find(query)
            .populate('usuario', 'nombre apellido rol avatar')
            .populate('publicacion', 'titulo slug')
            .sort({ createdAt: -1 });
        const conAvatar = comentarios.map(function (c) { const o = c.toObject(); o.avatar = o.avatar || (o.usuario && o.usuario.avatar) || null; return o; });
        res.json({ success: true, comentarios: conAvatar });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// MIS COMENTARIOS: GET /api/comentarios/mios
router.get('/mios', proteger, async function (req, res) {
    try {
        const comentarios = await Comentario.find({ usuario: req.usuario._id })
            .populate('publicacion', 'titulo slug')
            .sort({ createdAt: -1 });
        const conAvatar = comentarios.map(function (c) { const o = c.toObject(); o.avatar = o.avatar || (o.usuario && o.usuario.avatar) || null; return o; });
        res.json({ success: true, comentarios: conAvatar });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// CREAR: POST /api/comentarios  { publicacion, contenido }
router.post('/', proteger, async function (req, res) {
    try {
        const cuerpo = req.body || {};
        if (!cuerpo.publicacion || !cuerpo.contenido) {
            return res.status(400).json({ success: false, message: 'Faltan datos.' });
        }
        // Validar que el contenido sea apropiado
        const validacion = esApropiado(cuerpo.contenido);
        if (!validacion.ok) {
            return res.status(400).json({ 
                success: false, 
                message: 'Tu comentario contiene palabras no permitidas. Por favor, mantÃ©n un tono respetuoso.' 
            });
        }
                const existe = await Publicacion.findById(cuerpo.publicacion);
        if (!existe) return res.status(404).json({ success: false, message: 'Publicacion no encontrada.' });
        const com = await Comentario.create({
            usuario: req.usuario._id,
            publicacion: cuerpo.publicacion,
            contenido: cuerpo.contenido,
            avatar: req.usuario.avatar || null
        });
        const poblado = await Comentario.findById(com._id)
            .populate('usuario', 'nombre apellido rol avatar')
            .populate('publicacion', 'titulo slug');
        res.status(201).json({ success: true, comentario: poblado });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// LIKE: POST /api/comentarios/:id/like
router.post('/:id/like', proteger, async function (req, res) {
    try {
        const com = await Comentario.findById(req.params.id);
        if (!com) return res.status(404).json({ success: false, message: 'Comentario no encontrado.' });
        const idx = com.likes.indexOf(req.usuario._id);
        if (idx >= 0) com.likes.splice(idx, 1); else com.likes.push(req.usuario._id);
        await com.save();
        res.json({ success: true, myLiked: idx < 0, likes: com.likes.length });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ACTUALIZAR AVATARES VIEJOS: PUT /api/comentarios/actualizar-avatares
router.put('/actualizar-avatares', proteger, async function (req, res) {
    try {
        const result = await Comentario.updateMany(
            { usuario: req.usuario._id },
            { $set: { avatar: req.usuario.avatar || null } }
        );
        res.json({ success: true, modificados: result.modifiedCount });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
// RESPONDER COMENTARIO (solo admin): POST /api/comentarios/:id/responder
router.post('/:id/responder', proteger, soloAdmin, async function (req, res) {
    try {
        const { respuesta } = req.body || {};
        if (!respuesta || !respuesta.trim()) return res.status(400).json({ success: false, message: 'La respuesta no puede estar vacia.' });
        const com = await Comentario.findById(req.params.id);
        if (!com) return res.status(404).json({ success: false, message: 'Comentario no encontrado.' });
        com.respuesta = respuesta.trim();
        com.respondidoPor = req.usuario._id;
        com.fechaRespuesta = new Date();
        await com.save();
        const poblado = await Comentario.findById(com._id)
            .populate('usuario', 'nombre apellido rol avatar')
            .populate('publicacion', 'titulo slug');
        res.json({ success: true, comentario: poblado });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ELIMINAR COMENTARIO (solo admin): DELETE /api/comentarios/:id
router.delete('/:id', proteger, soloAdmin, async function (req, res) {
    try {
        const com = await Comentario.findById(req.params.id);
        if (!com) return res.status(404).json({ success: false, message: 'Comentario no encontrado.' });
        await Comentario.deleteOne({ _id: com._id });
        res.json({ success: true, message: 'Comentario eliminado.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
module.exports = router;
