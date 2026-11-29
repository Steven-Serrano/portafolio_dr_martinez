const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

const proteger = async (req, res, next) => {
    try {
        let token;

        if (req.headers.authorization &&
            req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'No autorizado. Token no proporcionado.'
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.usuario = await Usuario.findById(decoded.id);

        if (!req.usuario) {
            return res.status(401).json({
                success: false,
                message: 'Usuario no encontrado.'
            });
        }

        if (!req.usuario.activo) {
            return res.status(401).json({
                success: false,
                message: 'Cuenta desactivada.'
            });
        }

        if (req.usuario.baneado) {
            return res.status(403).json({
                success: false,
                message: 'Tu cuenta ha sido suspendida. Contacta al administrador.'
            });
        }

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Token invalido o expirado.'
        });
    }
};

// Middleware de rol: exige que req.usuario.rol === 'admin'
const soloAdmin = function (req, res, next) {
    if (req.usuario && req.usuario.rol === 'admin') {
        return next();
    }
    return res.status(403).json({
        success: false,
        message: 'Acceso denegado. Se requieren permisos de administrador.'
    });
};

module.exports = { proteger, soloAdmin };