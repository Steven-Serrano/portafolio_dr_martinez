"use strict";

const crypto = require("crypto");

const PREFIJO = "enc:v1:";

function obtenerClave() {
    const secreto = process.env.JWT_SECRET;

    if (!secreto || secreto.length < 32) {
        throw new Error("JWT_SECRET debe tener al menos 32 caracteres.");
    }

    return crypto.createHash("sha256").update(secreto).digest();
}

function cifrarPasswordPendiente(password) {
    if (typeof password !== "string" || !password.length) {
        throw new Error("Contraseña pendiente inválida.");
    }

    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", obtenerClave(), iv);

    const cifrado = Buffer.concat([
        cipher.update(password, "utf8"),
        cipher.final()
    ]);

    const etiqueta = cipher.getAuthTag();

    return PREFIJO + [
        iv.toString("hex"),
        etiqueta.toString("hex"),
        cifrado.toString("hex")
    ].join(":");
}

function descifrarPasswordPendiente(valor) {
    if (typeof valor !== "string" || !valor.length) {
        throw new Error("Contraseña pendiente inválida.");
    }

    // Compatibilidad temporal con registros creados antes del cifrado.
    if (!valor.startsWith(PREFIJO)) {
        return valor;
    }

    const partes = valor.slice(PREFIJO.length).split(":");

    if (partes.length !== 3) {
        throw new Error("Formato de contraseña cifrada inválido.");
    }

    const [ivHex, etiquetaHex, contenidoHex] = partes;

    if (
        !/^[a-f0-9]{24}$/i.test(ivHex) ||
        !/^[a-f0-9]{32}$/i.test(etiquetaHex) ||
        !/^(?:[a-f0-9]{2})+$/i.test(contenidoHex)
    ) {
        throw new Error("Datos de cifrado inválidos.");
    }

    const decipher = crypto.createDecipheriv(
        "aes-256-gcm",
        obtenerClave(),
        Buffer.from(ivHex, "hex")
    );

    decipher.setAuthTag(Buffer.from(etiquetaHex, "hex"));

    return Buffer.concat([
        decipher.update(Buffer.from(contenidoHex, "hex")),
        decipher.final()
    ]).toString("utf8");
}

module.exports = {
    cifrarPasswordPendiente,
    descifrarPasswordPendiente
};
