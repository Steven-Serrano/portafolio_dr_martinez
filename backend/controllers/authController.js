const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

// Generar token JWT
const generarToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });
};

// @desc    Registrar usuario
// @route   POST /api/auth/registro
exports.registrar = async (req, res) => {
    try {
        const { nombre, apellido, email, password } = req.body;

        // Verificar si el email ya existe
        const existeEmail = await Usuario.findOne({ email });
        if (existeEmail) {
            if (existeEmail.esGoogle) {
                return res.status(400).json({
                    success: false,
                    message: 'GOOGLE_ACCOUNT',
                    error: 'Este correo ya está registrado con Google. Por favor, usa el boton "Continuar con Google".'
                });
            }
            return res.status(400).json({
                success: false,
                message: 'Este correo ya está registrado.'
            });
        }

        // Generar codigo de verificacion de 6 dígitos
        const codigoVerificacion = Math.floor(100000 + Math.random() * 900000).toString();
        const codigoExpira = Date.now() + 10 * 60 * 1000; // 10 minutos

        // Crear usuario (verificado: false por defecto en el modelo)
        const usuario = await Usuario.create({
            nombre,
            apellido,
            email,
            password,
            rol: 'usuario',
            codigoVerificacion,
            codigoExpira
        });

        // Enviar correo con el codigo
        try {
            const { sendMail } = require('../utils/mailer');
            await sendMail({
                to: usuario.email,
                subject: 'Tu codigo de verificacion',
                html: '<h2>Hola ' + usuario.nombre + ',</h2><p>Tu codigo de verificacion es:</p><h1 style="letter-spacing: 5px; font-size: 32px;">' + codigoVerificacion + '</h1><p>Este codigo expira en 10 minutos.</p>'
            });
            console.log('\n✅ Codigo de verificacion enviado a: ' + usuario.email);
        } catch (mailError) {
            console.error('\n❌ Error al enviar correo de verificacion:', mailError.message);
        }

        res.status(201).json({
            success: true,
            message: 'Registro exitoso. Revisa tu correo para verificar tu cuenta.',
            email: usuario.email // El frontend necesita el email para redirigir a la pantalla de verificacion
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error en el registro.',
            error: error.message
        });
    }
};

// @desc    Login usuario
// @route   POST /api/auth/login
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Por favor ingresa correo y contraseña.'
            });
        }

        const usuario = await Usuario.findOne({ email }).select('+password');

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
                message: 'Cuenta no verificada. Revisa tu correo o solicita un nuevo codigo.'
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

        res.json({
            success: true,
            message: 'Inicio de sesion exitoso.',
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
        res.status(500).json({
            success: false,
            message: 'Error en el inicio de sesion.',
            error: error.message
        });
    }
};

// @desc    Obtener perfil del usuario autenticado
// @route   GET /api/auth/perfil
exports.obtenerPerfil = async (req, res) => {
    try {
        const usuario = await Usuario.findById(req.usuario._id);
        const obj = usuario ? usuario.toJSON() : null;
        if (obj) {
            if (obj.esGoogle === undefined) obj.esGoogle = false;
        }
        res.json({
            success: true,
            usuario: obj
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al obtener perfil.'
        });
    }
};
