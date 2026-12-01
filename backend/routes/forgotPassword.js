const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Usuario = require('../models/Usuario');
const { sendMail } = require('../utils/mailer');
const escaparHTML = require('../utils/escapeHTML');
const { permitirIntento } = require('../utils/verificationLimiter');

function validarCorreo(email) {
    return typeof email === 'string' &&
        email.length <= 254 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

router.post('/forgot-password', async (req, res) => {
    try {
        const { email } = req.body || {};

        if (!validarCorreo(email)) {
            return res.status(400).json({
                success: false,
                message: 'Ingresa un correo electrónico válido.'
            });
        }

        const emailLower = email.trim().toLowerCase();
        const claveLimite = `recuperacion:${emailLower}:${req.ip}`;

        if (!permitirIntento(claveLimite, 3, 15 * 60 * 1000)) {
            return res.status(429).json({
                success: false,
                message: 'Has realizado demasiadas solicitudes. Inténtalo más tarde.'
            });
        }

        const usuario = await Usuario.findOne({ email: emailLower });

        const respuestaOk = {
            success: true,
            message: 'Si el correo existe en nuestro sistema, recibirás instrucciones en breve.'
        };

        if (!usuario) return res.json(respuestaOk);

        if (
            usuario.resetToken &&
            usuario.resetTokenExpira &&
            usuario.resetTokenExpira > Date.now() + 4 * 60 * 1000
        ) {
            return res.json(respuestaOk);
        }

        const token = crypto.randomBytes(32).toString('hex');

        usuario.resetToken = token;
        usuario.resetTokenExpira = new Date(Date.now() + 15 * 60 * 1000);
        await usuario.save();

        const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3001'}/reset-password?token=${token}`;

        try {
            await sendMail({
                to: emailLower,
            subject: 'Recuperación de contraseña - Dr. Martínez',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f0f9ff; padding: 40px; border-radius: 20px;">
                    <div style="text-align: center; margin-bottom: 30px;">
                        <div style="display: inline-block; background: #0ea5e9; color: white; padding: 15px 30px; border-radius: 50px; font-size: 20px; font-weight: bold;">
                            Dr. Martínez
                        </div>
                    </div>
                    <h2 style="color: #0f172a; text-align: center;">Recuperación de contraseña</h2>
                    <p style="color: #475569; font-size: 16px; line-height: 1.6;">
                        Hola <strong>${escaparHTML(usuario.nombre)}</strong>,
                    </p>
                    <p style="color: #475569; font-size: 16px; line-height: 1.6;">
                        Recibimos una solicitud para restablecer tu contraseña. Haz clic en el siguiente botón para crear una nueva:
                    </p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${resetUrl}" style="display: inline-block; background: #0ea5e9; color: white; padding: 15px 40px; border-radius: 50px; text-decoration: none; font-weight: bold; font-size: 16px;">
                            Restablecer contraseña
                        </a>
                    </div>
                    <p style="color: #64748b; font-size: 14px; text-align: center;">
                        Este enlace expira en <strong>15 minutos</strong>.
                    </p>
                    <p style="color: #64748b; font-size: 14px; text-align: center;">
                        Si no solicitaste este cambio, ignora este correo. Tu contraseña actual seguirá vigente.
                    </p>
                    <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; color: #94a3b8; font-size: 12px;">
                        <p>Ortopedia Infantil · Barranquilla</p>
                    </div>
                </div>
            `
            });
        } catch (errorCorreo) {
            // Si falla el envío, no dejar activo un enlace que el usuario nunca recibió.
            usuario.resetToken = undefined;
            usuario.resetTokenExpira = undefined;
            await usuario.save().catch(() => {});
            throw errorCorreo;
        }

        console.log('\nCorreo de recuperación enviado a: ' + emailLower);
        return res.json(respuestaOk);
    } catch (error) {
        console.error('Error interno en recuperación de contraseña:', error);
        return res.status(500).json({
            success: false,
            message: 'Error al procesar la solicitud.'
        });
    }
});

router.post('/reset-password', async (req, res) => {
    try {
        const { token, password } = req.body || {};

        if (
            typeof token !== 'string' ||
            !/^[a-f0-9]{64}$/i.test(token) ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'El token o la contraseña no son válidos.'
            });
        }

        if (password.length < 6 || password.length > 128) {
            return res.status(400).json({
                success: false,
                message: 'La contraseña debe tener entre 6 y 128 caracteres.'
            });
        }

        const usuario = await Usuario.findOne({
            resetToken: token,
            resetTokenExpira: { $gt: Date.now() }
        });

        if (!usuario) {
            return res.status(400).json({
                success: false,
                message: 'Token inválido o expirado.'
            });
        }

        usuario.password = password;
        usuario.resetToken = undefined;
        usuario.resetTokenExpira = undefined;
        await usuario.save();

        console.log('\nContraseña restablecida para: ' + usuario.email);

        return res.json({
            success: true,
            message: 'Contraseña actualizada correctamente.'
        });
    } catch (error) {
        console.error('Error interno al restablecer contraseña:', error);
        return res.status(500).json({
            success: false,
            message: 'Error al restablecer la contraseña.'
        });
    }
});

module.exports = router;
