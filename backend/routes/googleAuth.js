const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const Usuario = require('../models/Usuario');
const RegistroPendiente = require('../models/RegistroPendiente');
const jwt = require('jsonwebtoken');

const CLIENT_ID = (process.env.GOOGLE_CLIENT_ID || '').trim();
const client = new OAuth2Client(CLIENT_ID);
const generarToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// Extraer nombre y apellido de Google con fallbacks (evita el error de apellido obligatorio)
function parsearNombre(p) {
    const nombreCompleto = (p.name || '').trim();
    const partes = nombreCompleto.split(/\s+/).filter(Boolean);
    const primer = (p.given_name || partes[0] || '').trim();
    const resto = (p.family_name || partes.slice(1).join(' ') || '').trim();
    const emailLocal = (p.email || '').split('@')[0] || 'Usuario';
    return {
        nombre: primer || emailLocal,
        apellido: resto || 'Usuario'
    };
}

router.post('/google', async (req, res) => {
    try {
        if (!CLIENT_ID) {
            return res.status(500).json({ success: false, message: 'GOOGLE_CLIENT_ID no esta en el .env del backend. Reinicia el backend.' });
        }
        const { credential } = req.body;
        if (!credential) return res.status(400).json({ success: false, message: 'Falta credential de Google.' });

        const ticket = await client.verifyIdToken({ idToken: credential, audience: CLIENT_ID });
        const p = ticket.getPayload();
        const email = (p.email || '').toLowerCase().trim();
        if (!p.email_verified) return res.status(400).json({ success: false, message: 'Correo de Google no verificado.' });

        const { nombre, apellido } = parsearNombre(p);

        let usuario = await Usuario.findOne({ email });
        if (!usuario) {
            usuario = await Usuario.create({
                nombre,
                apellido,
                email,
                password: crypto.randomBytes(24).toString('hex'),
                rol: 'usuario',
                verificado: true,
                avatar: p.picture || ''
            });
            console.log('\n✅ USUARIO CREADO CON GOOGLE: ' + email + ' (' + nombre + ' ' + apellido + ')');
        } else {
            let cambio = false;
            if (!usuario.verificado) { usuario.verificado = true; cambio = true; }
            if (!usuario.esGoogle) { usuario.esGoogle = true; cambio = true; }
            if (cambio) await usuario.save();
            console.log('\n✅ LOGIN CON GOOGLE: ' + email);
        }
        if (usuario.baneado) return res.status(401).json({ success: false, message: 'Cuenta suspendida por el administrador.' });

        const token = generarToken(usuario._id);
        res.json({ success: true, message: 'Inicio con Google exitoso.', token, usuario: usuario.toJSON() });
    } catch (error) {
        console.error('\n❌ ERROR GOOGLE:', error.message);
        res.status(500).json({ success: false, message: 'Error al validar con Google: ' + error.message });
    }
});

module.exports = router;