"use strict";

const express = require("express");
const router = express.Router();
const solicitarRegistro = require("../controllers/registroController");
const crypto = require("crypto");
const Usuario = require("../models/Usuario");
const RegistroPendiente = require("../models/RegistroPendiente");
const { sendMail } = require("../utils/mailer");
const jwt = require("jsonwebtoken");
const { descifrarPasswordPendiente } = require("../utils/pendingPassword");
const {
    permitirIntento,
    reiniciarIntentos
} = require("../utils/verificationLimiter");

const VENTANA_MS = 15 * 60 * 1000;

const generarToken = id => jwt.sign(
    { id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
);

function generarCodigo() {
    return crypto.randomInt(100000, 1000000).toString();
}

function validarEmail(email) {
    return typeof email === "string" &&
        email.length <= 254 &&
        /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email);
}

function obtenerEmail(email) {
    return email.trim().toLowerCase();
}

router.post("/solicitar-registro", solicitarRegistro);

// PASO 2: Verificar código y crear usuario
router.post("/verificar", async (req, res) => {
    try {
        const { email, codigo } = req.body || {};

        if (!validarEmail(email) || typeof codigo !== "string" || !/^\d{6}$/.test(codigo)) {
            return res.status(400).json({
                success: false,
                message: "Correo o código inválido."
            });
        }

        const emailLower = obtenerEmail(email);
        const claveLimite = `verificar:${emailLower}:${req.ip}`;

        if (!permitirIntento(claveLimite, 5, VENTANA_MS)) {
            return res.status(429).json({
                success: false,
                message: "Demasiados intentos. Solicita un nuevo código más tarde."
            });
        }

        const pendiente = await RegistroPendiente.findOne({
            email: emailLower
        });

        if (!pendiente) {
            return res.status(404).json({
                success: false,
                message: "No hay registro pendiente. Vuelve a registrarte."
            });
        }

        if (pendiente.expira.getTime() <= Date.now()) {
            return res.status(400).json({
                success: false,
                message: "El código expiró. Vuelve a registrarte."
            });
        }

        if (pendiente.codigo !== codigo) {
            return res.status(400).json({
                success: false,
                message: "Código incorrecto."
            });
        }

        const passwordOriginal = descifrarPasswordPendiente(pendiente.password);

        const usuario = await Usuario.create({
            nombre: pendiente.nombre,
            apellido: pendiente.apellido,
            email: pendiente.email,
            password: passwordOriginal,
            rol: "usuario",
            verificado: true
        });

        await RegistroPendiente.deleteOne({ _id: pendiente._id });
        reiniciarIntentos(claveLimite);

        const token = generarToken(usuario._id);

        console.log("\nUsuario creado y verificado: " + usuario.email);

        return res.json({
            success: true,
            message: "Cuenta creada y verificada exitosamente.",
            token,
            usuario: usuario.toJSON()
        });
    } catch (error) {
        console.error("Error al verificar registro:", error);
        return res.status(500).json({
            success: false,
            message: "No se pudo verificar el registro."
        });
    }
});

// Reenviar código
router.post("/reenviar-codigo", async (req, res) => {
    try {
        const { email } = req.body || {};

        if (!validarEmail(email)) {
            return res.status(400).json({
                success: false,
                message: "Correo inválido."
            });
        }

        const emailLower = obtenerEmail(email);
        const claveLimite = `reenviar:${emailLower}:${req.ip}`;

        if (!permitirIntento(claveLimite, 3, VENTANA_MS)) {
            return res.status(429).json({
                success: false,
                message: "Has solicitado demasiados códigos. Inténtalo más tarde."
            });
        }

        const pendiente = await RegistroPendiente.findOne({
            email: emailLower
        });

        if (!pendiente) {
            return res.status(404).json({
                success: false,
                message: "No hay registro pendiente. Vuelve a registrarte."
            });
        }

        const codigo = generarCodigo();

        pendiente.codigo = codigo;
        pendiente.expira = new Date(Date.now() + 10 * 60 * 1000);

        await pendiente.save();

        await sendMail({
            to: emailLower,
            subject: "Tu nuevo código de verificación",
            html: `
                <h2>Tu nuevo código es: ${codigo}</h2>
                <p>Expira en 10 minutos.</p>
            `
        });

        return res.json({
            success: true,
            message: "Nuevo código enviado."
        });
    } catch (error) {
        console.error("Error al reenviar código:", error);
        return res.status(500).json({
            success: false,
            message: "No se pudo reenviar el código."
        });
    }
});

module.exports = router;
