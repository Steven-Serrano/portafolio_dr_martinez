"use strict";

const Usuario = require("../models/Usuario");
const RegistroPendiente = require("../models/RegistroPendiente");
const { sendMail } = require("../utils/mailer");
const escaparHTML = require("../utils/escapeHTML");
const { cifrarPasswordPendiente } = require("../utils/pendingPassword");
const { permitirIntento } = require("../utils/verificationLimiter");

const VENTANA_MS = 15 * 60 * 1000;

function validarEmail(email) {
    return typeof email === "string" &&
        email.length <= 254 &&
        /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email);
}

async function solicitarRegistro(req, res) {
    try {
        const cuerpo = req.body;

        if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) {
            return res.status(400).json({
                success: false,
                message: "Datos de registro inválidos."
            });
        }

        const { nombre, apellido, email, password } = cuerpo;

        if (
            typeof nombre !== "string" ||
            typeof apellido !== "string" ||
            !validarEmail(email) ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Debes proporcionar datos válidos."
            });
        }

        const nombreLimpio = nombre.trim();
        const apellidoLimpio = apellido.trim();
        const emailLimpio = email.trim().toLowerCase();

        if (
            nombreLimpio.length < 2 ||
            nombreLimpio.length > 50 ||
            apellidoLimpio.length < 2 ||
            apellidoLimpio.length > 50 ||
            password.length < 6 ||
            password.length > 128
        ) {
            return res.status(400).json({
                success: false,
                message: "Revisa los datos y la longitud de la contraseña."
            });
        }

        const claveLimite = `registro:${emailLimpio}:${req.ip}`;

        if (!permitirIntento(claveLimite, 3, VENTANA_MS)) {
            return res.status(429).json({
                success: false,
                message: "Has solicitado demasiados códigos. Inténtalo más tarde."
            });
        }

        const existente = await Usuario.findOne({ email: emailLimpio });

        if (existente) {
            if (existente.esGoogle) {
                return res.status(400).json({
                    success: false,
                    message: "GOOGLE_ACCOUNT",
                    error: "Este correo ya está registrado con Google."
                });
            }

            return res.status(400).json({
                success: false,
                message: "Este correo ya está registrado."
            });
        }

        const codigo = require("crypto")
            .randomInt(100000, 1000000)
            .toString();

        const expira = new Date(Date.now() + 10 * 60 * 1000);
        const passwordCifrada = cifrarPasswordPendiente(password);

        await RegistroPendiente.findOneAndUpdate(
            { email: emailLimpio },
            {
                nombre: nombreLimpio,
                apellido: apellidoLimpio,
                email: emailLimpio,
                password: passwordCifrada,
                codigo,
                expira
            },
            {
                upsert: true,
                new: true,
                setDefaultsOnInsert: true
            }
        );

        await sendMail({
            to: emailLimpio,
            subject: "Tu código de verificación",
            html: `
                <h2>Hola ${escaparHTML(nombreLimpio)},</h2>
                <p>Tu código de verificación es:</p>
                <h1 style="letter-spacing: 5px; font-size: 32px;">${codigo}</h1>
                <p>Expira en 10 minutos. Si no solicitaste esto, ignora este correo.</p>
            `
        });

        return res.status(201).json({
            success: true,
            message: "Código enviado. Revisa tu correo.",
            email: emailLimpio
        });
    } catch (error) {
        console.error("Error al solicitar registro:", error);

        return res.status(500).json({
            success: false,
            message: "No se pudo procesar el registro."
        });
    }
}

module.exports = solicitarRegistro;
