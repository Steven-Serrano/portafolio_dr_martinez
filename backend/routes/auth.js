const express = require('express');
const router = express.Router();
const {
    registrar,
    login,
    obtenerPerfil
} = require('../controllers/authController');
const { proteger } = require('../middleware/auth');

router.post('/registro', registrar);
router.post('/register', registrar); // Alias para el frontend

router.post('/login', login);

// Añadimos /me como alias de /perfil para que el frontend funcione
router.get('/perfil', proteger, obtenerPerfil);
router.get('/me', proteger, obtenerPerfil); 

// Ruta de logout (el frontend la llama al cerrar sesion)
router.post('/logout', (req, res) => {
    res.json({ success: true, message: 'Sesion cerrada correctamente.' });
});

module.exports = router;