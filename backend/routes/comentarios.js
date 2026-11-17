const express = require('express');
const router = express.Router();
const Comentario = require('../models/Comentario');
const Publicacion = require('../models/Publicacion');
const { proteger } = require('../middleware/auth');

// LISTAR: GET /api/comentarios?publicacion=<id>
router.get('/', async function (req, res) {
    try {
        const query = { activo: true };
        if (req.query.publicacion) query.publicacion = req.query.publicacion;
        const comentarios = await Comentario.find(query)
            .populate('usuario', 'nombre apellido rol')
            .populate('publicacion', 'titulo slug')
            .sort({ createdAt: -1 });
        res.json({ success: true, comentarios: comentarios });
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
        res.json({ success: true, comentarios: comentarios });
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
        const existe = await Publicacion.findById(cuerpo.publicacion);
        if (!existe) return res.status(404).json({ success: false, message: 'Publicacion no encontrada.' });
        const com = await Comentario.create({
            usuario: req.usuario._id,
            publicacion: cuerpo.publicacion,
            contenido: cuerpo.contenido
        });
        const poblado = await Comentario.findById(com._id)
            .populate('usuario', 'nombre apellido rol')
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

module.exports = router;