const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/publicacionesController');
const { proteger } = require('../middleware/auth');

router.get('/', ctrl.listar);
router.get('/slug/:slug', ctrl.obtenerPorSlug);
router.get('/:id/likes', function (req, res, next) {
    const header = req.headers.authorization || '';
    const token = header.split(' ')[1];
    if (!token) return next();
    try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.usuario = { _id: decoded.id || decoded._id };
    } catch (e) { /* sigue como anonimo */ }
    next();
}, ctrl.obtenerLikes);
router.get('/:id', ctrl.listar);

router.post('/', proteger, ctrl.crear);
router.put('/:id', proteger, ctrl.actualizar);
router.delete('/:id', proteger, ctrl.eliminar);

router.post('/:id/like', proteger, ctrl.toggleLike);

module.exports = router;