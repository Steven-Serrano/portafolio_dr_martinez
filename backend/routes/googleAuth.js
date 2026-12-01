const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const Usuario = require('../models/Usuario');
const jwt = require('jsonwebtoken');

const CLIENT_ID = (process.env.GOOGLE_CLIENT_ID || '').trim();
const client = new OAuth2Client(CLIENT_ID);

const generarToken = (id) => jwt.sign(
    { id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
);

function textoSeguro(valor) {
    return typeof valor === 'string' ? valor.trim() : '';
}

function parsearNombre(payload = {}) {
    const nombreCompleto = textoSeguro(payload.name);
    const partes = nombreCompleto.split(/\s+/).filter(Boolean);

    const primerNombre = textoSeguro(payload.given_name) || partes[0] || '';
    const restoNombre = textoSeguro(payload.family_name) || partes.slice(1).join(' ');
    const emailLocal = textoSeguro(payload.email).split('@')[0] || 'Usuario';

    return {
        nombre: primerNombre.slice(0, 50) || emailLocal.slice(0, 50),
        apellido: restoNombre.slice(0, 50) || 'Usuario'
    };
}

router.post('/google', async (req, res) => {
    try {
        if (!CLIENT_ID) {
            return res.status(500).json({
                success: false,
                message: 'La autenticación con Google no está configurada.'
            });
        }

        const { credential } = req.body || {};

        if (
            typeof credential !== 'string' ||
            credential.length < 20 ||
            credential.length > 10000
        ) {
            return res.status(400).json({
                success: false,
                message: 'La credencial de Google no es válida.'
            });
        }

        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: CLIENT_ID
        });

        const payload = ticket.getPayload();

        if (
            !payload ||
            typeof payload.email !== 'string' ||
            !payload.email_verified
        ) {
            return res.status(401).json({
                success: false,
                message: 'No se pudo verificar la cuenta de Google.'
            });
        }

        const email = payload.email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(401).json({
                success: false,
                message: 'La cuenta de Google no contiene un correo válido.'
            });
        }

        const { nombre, apellido } = parsearNombre(payload);
        let usuario = await Usuario.findOne({ email });

        if (usuario && !usuario.activo) {
            return res.status(401).json({
                success: false,
                message: 'Cuenta desactivada.'
            });
        }

        if (usuario && usuario.baneado) {
            return res.status(401).json({
                success: false,
                message: 'Cuenta suspendida por el administrador.'
            });
        }

        if (!usuario) {
            usuario = await Usuario.create({
                nombre,
                apellido,
                email,
                password: crypto.randomBytes(32).toString('hex'),
                rol: 'usuario',
                verificado: true,
                esGoogle: true,
                avatar: typeof payload.picture === 'string' ? payload.picture : ''
            });

            console.log('\nUsuario creado con Google: ' + email);
        } else {
            let cambio = false;

            if (!usuario.verificado) {
                usuario.verificado = true;
                cambio = true;
            }

            if (!usuario.esGoogle) {
                usuario.esGoogle = true;
                cambio = true;
            }

            if (cambio) await usuario.save();

            console.log('\nInicio de sesión con Google: ' + email);
        }

        const token = generarToken(usuario._id);

        return res.json({
            success: true,
            message: 'Inicio con Google exitoso.',
            token,
            usuario: usuario.toJSON()
        });
    } catch (error) {
        console.error('Error interno en autenticación de Google:', error);
        return res.status(401).json({
            success: false,
            message: 'No se pudo validar la autenticación con Google.'
        });
    }
});

module.exports = router;
