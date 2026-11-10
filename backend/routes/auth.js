const express = require('express');
const router = express.Router();
const {
    registrar,
    login,
    obtenerPerfil
} = require('../controllers/authController');
const { proteger } = require('../middleware/auth');

router.post('/registro', registrar);
router.post('/login', login);
router.get('/perfil', proteger, obtenerPerfil);

module.exports = router;