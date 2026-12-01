"use strict";

const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const Usuario = require("../models/Usuario");

const responderNoAutorizado = (res, mensaje) => {
    return res.status(401).json({
        success: false,
        message: mensaje
    });
};

const proteger = async (req, res, next) => {
    const autorizacion = req.headers.authorization;

    if (!autorizacion) {
        return responderNoAutorizado(
            res,
            "No autorizado. Token no proporcionado."
        );
    }

    const coincidencia = autorizacion.match(/^Bearer\s+(\S+)$/i);

    if (!coincidencia) {
        return responderNoAutorizado(
            res,
            "Formato de autorización inválido."
        );
    }

    const token = coincidencia[1];
    const secreto = process.env.JWT_SECRET;

    if (typeof secreto !== "string" || !secreto.trim()) {
        return res.status(500).json({
            success: false,
            message: "Error de configuración del servidor."
        });
    }

    let decoded;

    try {
        decoded = jwt.verify(token, secreto, {
            algorithms: ["HS256"]
        });
    } catch (error) {
        return responderNoAutorizado(
            res,
            "Token inválido o expirado."
        );
    }

    if (
        !decoded ||
        typeof decoded !== "object" ||
        typeof decoded.id !== "string" ||
        !mongoose.Types.ObjectId.isValid(decoded.id)
    ) {
        return responderNoAutorizado(
            res,
            "Token inválido o expirado."
        );
    }

    try {
        const usuario = await Usuario.findById(decoded.id);

        if (!usuario) {
            return responderNoAutorizado(
                res,
                "Usuario no encontrado."
            );
        }

        if (!usuario.activo) {
            return responderNoAutorizado(
                res,
                "Cuenta desactivada."
            );
        }

        if (usuario.baneado) {
            return res.status(403).json({
                success: false,
                message: "Tu cuenta ha sido suspendida. Contacta al administrador."
            });
        }

        req.usuario = usuario;

        return next();
    } catch (error) {
        return next(error);
    }
};

const soloAdmin = (req, res, next) => {
    if (req.usuario && req.usuario.rol === "admin") {
        return next();
    }

    return res.status(403).json({
        success: false,
        message: "Acceso denegado. Se requieren permisos de administrador."
    });
};

module.exports = {
    proteger,
    soloAdmin
};