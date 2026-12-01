"use strict";

const express = require("express");
const router = express.Router();

const Configuracion = require("../models/Configuracion");
const Usuario = require("../models/Usuario");
const Comentario = require("../models/Comentario");
const Sede = require("../models/Sede");
const Contacto = require("../models/Contacto");

const { proteger, soloAdmin } = require("../middleware/auth");

const requireAdmin = [proteger, soloAdmin];

const asyncHandler = (handler) => (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
};

// GET público: el sitio consulta los datos de contacto.
router.get("/configuracion", asyncHandler(async (req, res) => {
    const cfg = await Configuracion.getSingleton();

    res.json({
        success: true,
        data: cfg
    });
}));

// PUT protegido: únicamente administradores activos y no suspendidos.
router.put("/configuracion", requireAdmin, asyncHandler(async (req, res) => {
    const body = req.body || {};
    const cfg = await Configuracion.getSingleton();
    const update = {};

    const camposTexto = [
        "whatsapp",
        "emailContacto",
        "emailEmergencias",
        "horario",
        "telefonoFijo"
    ];

    if (typeof body.inicioCarrera !== "undefined") {
        const fecha = body.inicioCarrera ? new Date(body.inicioCarrera) : null;

        if (fecha && Number.isNaN(fecha.getTime())) {
            return res.status(400).json({
                success: false,
                message: "La fecha de inicio de carrera no es válida."
            });
        }

        update.inicioCarrera = fecha;
    }

    camposTexto.forEach((campo) => {
        if (typeof body[campo] !== "undefined") {
            update[campo] = String(body[campo] ?? "").trim();
        }
    });

    if (typeof body.fotos !== "undefined") {
        if (!body.fotos || typeof body.fotos !== "object" || Array.isArray(body.fotos)) {
            return res.status(400).json({
                success: false,
                message: "El formato de las fotografías no es válido."
            });
        }

        update.fotos = Object.assign({}, cfg.fotos || {}, body.fotos);
    }

    if (typeof body.faqs !== "undefined") {
        if (!Array.isArray(body.faqs)) {
            return res.status(400).json({
                success: false,
                message: "El formato de las preguntas frecuentes no es válido."
            });
        }

        update.faqs = body.faqs
            .filter((faq) =>
                faq &&
                typeof faq.q === "string" &&
                typeof faq.a === "string" &&
                faq.q.trim() &&
                faq.a.trim()
            )
            .map((faq) => ({
                q: faq.q.trim(),
                a: faq.a.trim()
            }));
    }

    const guardado = await Configuracion.findOneAndUpdate(
        { _id: cfg._id },
        { $set: update },
        { new: true, runValidators: true }
    );

    if (!guardado) {
        return res.status(404).json({
            success: false,
            message: "No se encontró la configuración."
        });
    }

    res.json({
        success: true,
        message: "Configuración actualizada.",
        data: guardado
    });
}));

// USUARIOS
router.get("/usuarios", requireAdmin, asyncHandler(async (req, res) => {
    const usuarios = await Usuario.find()
        .select("-password")
        .sort({ createdAt: -1 });

    res.json({ success: true, items: usuarios });
}));

// COMENTARIOS
router.get("/comentarios", requireAdmin, asyncHandler(async (req, res) => {
    const comentarios = await Comentario.find()
        .populate("usuario", "nombre apellido rol avatar")
        .populate("publicacion", "titulo slug")
        .sort({ createdAt: -1 });

    res.json({ success: true, items: comentarios });
}));

// SEDES PÚBLICAS
router.get("/sedes-publicas", asyncHandler(async (req, res) => {
    const sedes = await Sede.find({ activa: true })
        .sort({ fechaInicio: -1 });

    res.json({ success: true, items: sedes });
}));

// SEDES ADMINISTRATIVAS
router.get("/sedes", requireAdmin, asyncHandler(async (req, res) => {
    const sedes = await Sede.find().sort({ fechaInicio: -1 });

    res.json({ success: true, items: sedes });
}));

router.post("/sedes", requireAdmin, asyncHandler(async (req, res) => {
    const sede = await Sede.create(req.body);

    res.status(201).json({
        success: true,
        data: sede
    });
}));

router.put("/sedes/:id", requireAdmin, asyncHandler(async (req, res) => {
    const sede = await Sede.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
    );

    if (!sede) {
        return res.status(404).json({
            success: false,
            message: "Sede no encontrada."
        });
    }

    res.json({ success: true, data: sede });
}));

router.delete("/sedes/:id", requireAdmin, asyncHandler(async (req, res) => {
    const sede = await Sede.findByIdAndDelete(req.params.id);

    if (!sede) {
        return res.status(404).json({
            success: false,
            message: "Sede no encontrada."
        });
    }

    res.json({ success: true });
}));

router.get("/sede-actual", asyncHandler(async (req, res) => {
    const ahora = new Date();

    const sede = await Sede.findOne({
        activa: true,
        fechaInicio: { $lte: ahora },
        fechaFin: { $gte: ahora }
    });

    res.json({
        success: true,
        sede: sede || null
    });
}));

// MENSAJES
router.get("/mensajes", requireAdmin, asyncHandler(async (req, res) => {
    const mensajes = await Contacto.find().sort({ createdAt: -1 });

    res.json({ success: true, items: mensajes });
}));

router.patch("/mensajes/:id/leido", requireAdmin, asyncHandler(async (req, res) => {
    const mensaje = await Contacto.findByIdAndUpdate(
        req.params.id,
        { leido: true },
        { new: true }
    );

    if (!mensaje) {
        return res.status(404).json({
            success: false,
            message: "Mensaje no encontrado."
        });
    }

    res.json({ success: true, data: mensaje });
}));

router.delete("/mensajes/:id", requireAdmin, asyncHandler(async (req, res) => {
    const mensaje = await Contacto.findByIdAndDelete(req.params.id);

    if (!mensaje) {
        return res.status(404).json({
            success: false,
            message: "Mensaje no encontrado."
        });
    }

    res.json({ success: true });
}));

// PRUEBA DE CORREO
router.get("/test-email", requireAdmin, asyncHandler(async (req, res) => {
    const { sendMail } = require("../utils/mailer");
    const cfg = await Configuracion.getSingleton();
    const reply = cfg.emailContacto || process.env.DOCTOR_EMAIL;

    if (!reply) {
        return res.status(400).json({
            success: false,
            message: "No hay un correo de contacto configurado."
        });
    }

    await sendMail({
        to: reply,
        subject: "Prueba de notificación del sistema",
        replyTo: reply,
        html: "<h2>Si recibiste este correo, el sistema de notificaciones funciona correctamente.</h2>"
    });

    res.json({
        success: true,
        message: "Correo de prueba enviado."
    });
}));

module.exports = router;
