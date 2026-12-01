const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const solicitarRegistro = require('./registroController');

const generarToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });
};

function validarCorreo(email) {
    return typeof email === 'string' &&
        email.length <= 254 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

exports.registrar = solicitarRegistro;

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (!validarCorreo(email) || typeof password !== 'string' ||
            password.length < 1 || password.length > 128) {
            return res.status(400).json({
                success: false,
                message: 'Por favor ingresa un correo y una contraseña válidos.'
            });
        }

        const emailLimpio = email.trim().toLowerCase();
        const usuario = await Usuario.findOne({ email: emailLimpio }).select('+password');

        if (!usuario) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas.'
            });
        }

        if (!usuario.activo) {
            return res.status(401).json({
                success: false,
                message: 'Cuenta desactivada.'
            });
        }

        if (usuario.baneado) {
            return res.status(401).json({
                success: false,
                message: 'Cuenta suspendida por el administrador.'
            });
        }

        if (!usuario.verificado) {
            return res.status(403).json({
                success: false,
                message: 'Cuenta no verificada. Revisa tu correo o solicita un nuevo código.'
            });
        }

        const passwordCorrecta = await usuario.compararPassword(password);

        if (!passwordCorrecta) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas.'
            });
        }

        const token = generarToken(usuario._id);

        return res.json({
            success: true,
            message: 'Inicio de sesión exitoso.',
            token,
            usuario: {
                _id: usuario._id,
                nombre: usuario.nombre,
                apellido: usuario.apellido,
                email: usuario.email,
                rol: usuario.rol,
                avatar: usuario.avatar || null,
                esGoogle: usuario.esGoogle || false
            }
        });
    } catch (error) {
        console.error('Error interno en el inicio de sesión:', error);
        return res.status(500).json({
            success: false,
            message: 'No se pudo iniciar sesión.'
        });
    }
};

exports.obtenerPerfil = async (req, res) => {
    try {
        const usuario = await Usuario.findById(req.usuario._id);
        const obj = usuario ? usuario.toJSON() : null;

        if (obj && obj.esGoogle === undefined) obj.esGoogle = false;

        return res.json({
            success: true,
            usuario: obj
        });
    } catch (error) {
        console.error('Error al obtener el perfil:', error);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener el perfil.'
        });
    }
};
