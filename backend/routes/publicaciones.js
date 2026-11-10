const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const {
    obtenerPublicaciones,
    obtenerPublicacion,
    crearPublicacion,
    actualizarPublicacion,
    eliminarPublicacion,
    toggleLike,
    obtenerTodasAdmin,
    obtenerParaEditar
} = require('../controllers/publicacionesController');
const { proteger } = require('../middleware/auth');
const { soloAdmin } = require('../middleware/admin');

// Rutas públicas
router.get('/', obtenerPublicaciones);
router.get('/:id', obtenerPublicacion);

// Rutas autenticadas
router.post('/:id/like', proteger, toggleLike);

// Rutas admin
router.get('/admin/todas', proteger, soloAdmin, obtenerTodasAdmin);
router.get('/admin/:id', proteger, soloAdmin, obtenerParaEditar);
router.post('/', proteger, soloAdmin, upload.fields([
    { name: 'imagenes', maxCount: 10 },
    { name: 'video', maxCount: 1 }
]), crearPublicacion);
router.put('/:id', proteger, soloAdmin, upload.fields([
    { name: 'imagenes', maxCount: 10 },
    { name: 'video', maxCount: 1 }
]), actualizarPublicacion);
router.delete('/:id', proteger, soloAdmin, eliminarPublicacion);

module.exports = router;