"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const { moderateContent } = require("../utils/contentModeration");

// Contenido que debe bloquearse.
const casosBloqueados = [
    // Insultos y groserías.
    "Eres un idiota",
    "Ese doctor es un hp",
    "Ese doctor es una gonorrea",
    "Doctor malparido",
    "Eres un inútil",
    "Eres una porquería",

    // Acusaciones graves.
    "Me robo",
    "Me robó",
    "Me robaron",
    "Ese doctor es un ladrón",
    "Ese doctor roba",
    "Es un estafador",
    "Me engañó con el tratamiento",
    "No sabe trabajar",
    "Es un pésimo médico",
    "Es un peligro para sus pacientes",
    "No sirve para nada",

    // Amenazas.
    "Te voy a matar",
    "Te voy a golpear",
    "Voy a acabar contigo",

    // Evasiones y escritura alterada.
    "ladr0n",
    "l a d r o n",
    "ladroooon",
    "h i j u e p u t a",
    "estaf4dor",
    "m3 r0b0",
    "m.e.r.o.b.o",
    "e-s-t-a-f-a-d-o-r"
];

// Comentarios que deben permitirse.
const casosPermitidos = [
    "Hola doctor, excelente atención",
    "Qué excelente doctor",
    "Muy buena atención",
    "Recomiendo sus servicios",
    "Muchas gracias por su profesionalismo",
    "La consulta fue costosa",
    "No me gustó la atención",
    "No recomiendo la atención",
    "El tiempo de espera fue largo",
    "Me gustaría recibir más información",
    "La atención podría mejorar"
];

for (const comentario of casosBloqueados) {
    test(`Bloquea: ${comentario}`, () => {
        const resultado = moderateContent(comentario);

        assert.equal(
            resultado.action,
            "block",
            `El comentario debería bloquearse: "${comentario}"`
        );
    });
}

for (const comentario of casosPermitidos) {
    test(`Permite: ${comentario}`, () => {
        const resultado = moderateContent(comentario);

        assert.equal(
            resultado.action,
            "allow",
            `El comentario debería permitirse: "${comentario}"`
        );
    });
}

test("Bloquea comentarios que superan los 1000 caracteres", () => {
    const resultado = moderateContent("a".repeat(1001));
    assert.equal(resultado.action, "block");
});

test("No bloquea un comentario vacío", () => {
    const resultado = moderateContent("");
    assert.equal(resultado.action, "allow");
});

test("No permite publicar valores que no sean texto sin validarlos", () => {
    const resultado = moderateContent(null);
    assert.equal(resultado.action, "allow");
});