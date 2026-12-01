"use strict";

const express = require("express");
const router = express.Router();

const Configuracion = require("../models/Configuracion");
const { proteger, soloAdmin } = require("../middleware/auth");

const requireAdmin = [proteger, soloAdmin];

const asyncHandler = (handler) => (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
};

// GET público: conserva la estructura que consume ConfigContext.
router.get("/", asyncHandler(async (req, res) => {
    const cfg = await Configuracion.getSingleton();

    res.json({
        success: true,
        data: {
            whatsapp: cfg.whatsapp,
            emailContacto: cfg.emailContacto,
            emailEmergencias: cfg.emailEmergencias,
            horario: cfg.horario,
            telefonoFijo: cfg.telefonoFijo,
            fotos: cfg.fotos || {},
            faqs: cfg.faqs || [],
            inicioCarrera: cfg.inicioCarrera || null
        }
    });
}));

// PUT protegido: solo actualiza los campos enviados.
router.put("/", requireAdmin, asyncHandler(async (req, res) => {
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

module.exports = router;
