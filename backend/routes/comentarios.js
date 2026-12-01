"use strict";

const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Comentario = require("../models/Comentario");
const Publicacion = require("../models/Publicacion");
const moderation = require("../utils/contentModeration");
const { proteger, soloAdmin } = require("../middleware/auth");

const esIdValido = (id) =>
    typeof id === "string" && mongoose.Types.ObjectId.isValid(id);

const validarTexto = (texto, minimo = 3, maximo = 1000) =>
    typeof texto === "string" &&
    texto.trim().length >= minimo &&
    texto.trim().length <= maximo;

// LISTAR: GET /api/comentarios?publicacion=<id>
router.get("/", async function (req, res) {
    try {
        const query = { activo: true, estadoModeracion: "approved" };

        if (req.query.publicacion) {
            if (!esIdValido(req.query.publicacion)) {
                return res.status(400).json({
                    success: false,
                    message: "Identificador de publicación inválido."
                });
            }

            query.publicacion = req.query.publicacion;
        }

        const comentarios = await Comentario.find(query)
            .populate("usuario", "nombre apellido rol avatar")
            .populate("publicacion", "titulo slug")
            .sort({ createdAt: -1 });

        const conAvatar = comentarios.map(function (c) {
            const o = c.toObject();
            o.avatar = o.avatar || (o.usuario && o.usuario.avatar) || null;
            return o;
        });

        res.json({ success: true, comentarios: conAvatar });
    } catch (error) {
        console.error("[COMENTARIOS:LISTAR]", error);
        res.status(500).json({
            success: false,
            message: "No se pudieron cargar los comentarios."
        });
    }
});

// MIS COMENTARIOS: GET /api/comentarios/mios
router.get("/mios", proteger, async function (req, res) {
    try {
        const comentarios = await Comentario.find({
            usuario: req.usuario._id
        })
            .populate("usuario", "nombre apellido rol avatar")
            .populate("publicacion", "titulo slug")
            .sort({ createdAt: -1 });

        const conAvatar = comentarios.map(function (c) {
            const o = c.toObject();
            o.avatar = o.avatar || (o.usuario && o.usuario.avatar) || null;
            return o;
        });

        res.json({ success: true, comentarios: conAvatar });
    } catch (error) {
        console.error("[COMENTARIOS:MIOS]", error);
        res.status(500).json({
            success: false,
            message: "No se pudieron cargar tus comentarios."
        });
    }
});

// CREAR: POST /api/comentarios
router.post("/", proteger, async function (req, res) {
    try {
        const cuerpo = req.body || {};

        if (!esIdValido(cuerpo.publicacion)) {
            return res.status(400).json({
                success: false,
                message: "Identificador de publicación inválido."
            });
        }

        if (!validarTexto(cuerpo.contenido)) {
            return res.status(400).json({
                success: false,
                message: "El comentario debe tener entre 3 y 1000 caracteres."
            });
        }

        const contenido = cuerpo.contenido.trim();
        const moderacion = moderation.moderateContent(contenido);

        if (moderacion.action === "block") {
            return res.status(400).json({
                success: false,
                code: "COMMENT_BLOCKED",
                message: "Tu comentario contiene expresiones ofensivas o amenazas. Reformúlalo con respeto."
            });
        }

        // Los errores de moderación no publican el comentario:
        // se guarda inactivo para revisión administrativa.
        const pendiente = moderacion.action !== "allow";

        const existe = await Publicacion.findById(cuerpo.publicacion);

        if (!existe) {
            return res.status(404).json({
                success: false,
                message: "Publicación no encontrada."
            });
        }

        const com = await Comentario.create({
            usuario: req.usuario._id,
            publicacion: cuerpo.publicacion,
            contenido,
            avatar: req.usuario.avatar || null,
            estadoModeracion: pendiente ? "pending" : "approved",
            moderacionMotivo: pendiente ? moderacion.category : null,
            moderadoEn: pendiente ? new Date() : null,
            activo: !pendiente
        });

        if (pendiente) {
            return res.status(202).json({
                success: true,
                pending: true,
                code: "COMMENT_PENDING_REVIEW",
                message: "Tu comentario fue enviado a revisión antes de publicarse."
            });
        }

        const poblado = await Comentario.findById(com._id)
            .populate("usuario", "nombre apellido rol avatar")
            .populate("publicacion", "titulo slug");

        return res.status(201).json({
            success: true,
            comentario: poblado
        });
    } catch (error) {
        console.error("[COMENTARIOS:CREAR]", error);
        res.status(500).json({
            success: false,
            message: "No se pudo crear el comentario."
        });
    }
});

// LIKE: POST /api/comentarios/:id/like
router.post("/:id/like", proteger, async function (req, res) {
    try {
        if (!esIdValido(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Identificador de comentario inválido."
            });
        }

        const com = await Comentario.findOne({
            _id: req.params.id,
            activo: true,
            estadoModeracion: "approved"
        });

        if (!com) {
            return res.status(404).json({
                success: false,
                message: "Comentario no encontrado."
            });
        }

        const idx = com.likes.findIndex(function (usuarioId) {
            return usuarioId.equals(req.usuario._id);
        });

        if (idx >= 0) {
            com.likes.splice(idx, 1);
        } else {
            com.likes.push(req.usuario._id);
        }

        await com.save();

        res.json({
            success: true,
            myLiked: idx < 0,
            likes: com.likes.length
        });
    } catch (error) {
        console.error("[COMENTARIOS:LIKE]", error);
        res.status(500).json({
            success: false,
            message: "No se pudo actualizar el like."
        });
    }
});

// ACTUALIZAR AVATARES VIEJOS: PUT /api/comentarios/actualizar-avatares
router.put("/actualizar-avatares", proteger, async function (req, res) {
    try {
        const result = await Comentario.updateMany(
            { usuario: req.usuario._id },
            { $set: { avatar: req.usuario.avatar || null } }
        );

        res.json({
            success: true,
            modificados: result.modifiedCount
        });
    } catch (error) {
        console.error("[COMENTARIOS:AVATARES]", error);
        res.status(500).json({
            success: false,
            message: "No se pudieron actualizar los avatares."
        });
    }
});

// RESPONDER COMENTARIO: POST /api/comentarios/:id/responder
router.post("/:id/responder", proteger, soloAdmin, async function (req, res) {
    try {
        if (!esIdValido(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Identificador de comentario inválido."
            });
        }

        const respuestaRecibida = req.body?.respuesta;

        if (!validarTexto(respuestaRecibida)) {
            return res.status(400).json({
                success: false,
                message: "La respuesta debe tener entre 3 y 1000 caracteres."
            });
        }

        const respuesta = respuestaRecibida.trim();

        // Las respuestas administrativas también pasan por moderación.
        // Cualquier resultado distinto de allow se rechaza.
        const moderacion = moderation.moderateContent(respuesta);

        if (moderacion.action !== "allow") {
            return res.status(400).json({
                success: false,
                code: "RESPONSE_BLOCKED",
                message: "La respuesta contiene expresiones no permitidas. Reformúlala con respeto."
            });
        }

        const com = await Comentario.findById(req.params.id);

        if (!com) {
            return res.status(404).json({
                success: false,
                message: "Comentario no encontrado."
            });
        }

        com.respuesta = respuesta;
        com.respondidoPor = req.usuario._id;
        com.fechaRespuesta = new Date();

        await com.save();

        const poblado = await Comentario.findById(com._id)
            .populate("usuario", "nombre apellido rol avatar")
            .populate("publicacion", "titulo slug");

        res.json({
            success: true,
            comentario: poblado
        });
    } catch (error) {
        console.error("[COMENTARIOS:RESPONDER]", error);
        res.status(500).json({
            success: false,
            message: "No se pudo guardar la respuesta."
        });
    }
});

// ELIMINAR COMENTARIO: DELETE /api/comentarios/:id
router.delete("/:id", proteger, soloAdmin, async function (req, res) {
    try {
        if (!esIdValido(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Identificador de comentario inválido."
            });
        }

        const com = await Comentario.findById(req.params.id);

        if (!com) {
            return res.status(404).json({
                success: false,
                message: "Comentario no encontrado."
            });
        }

        await Comentario.deleteOne({ _id: com._id });

        res.json({
            success: true,
            message: "Comentario eliminado."
        });
    } catch (error) {
        console.error("[COMENTARIOS:ELIMINAR]", error);
        res.status(500).json({
            success: false,
            message: "No se pudo eliminar el comentario."
        });
    }
});

module.exports = router;