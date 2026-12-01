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
    "Hola doctor, excelente atenci\u00f3n",
    "Qu\u00e9 excelente doctor",
    "Muy buena atenci\u00f3n",
    "Recomiendo sus servicios",
    "Muchas gracias por su profesionalismo",
    "Me gustar\u00eda recibir m\u00e1s informaci\u00f3n",
    "La consulta fue excelente",
    "El doctor explica muy bien el tratamiento"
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

const casosCriticas = [
    "La consulta fue costosa",
    "No me gust\u00f3 la atenci\u00f3n",
    "No recomiendo la atenci\u00f3n",
    "El tiempo de espera fue largo",
    "La atenci\u00f3n podr\u00eda mejorar",
    "Mala atenci\u00f3n",
    "Me pareci\u00f3 demasiado cara la cita",
    "El trato que recib\u00ed fue horrible",
    "No volver\u00eda a atenderme con \u00e9l",
    "Sal\u00ed decepcionado de la consulta",
    "La consulta me pareci\u00f3 car\u00edsima",
    "El trato fue p\u00e9simo",
    "No volver\u00eda a consultar con el doctor",
    "Qued\u00e9 decepcionada con la atenci\u00f3n",
    "La cita me sali\u00f3 por un ojo de la cara",
    "Qu\u00e9 p\u00e9simo servicio",
    "Fue una experiencia desagradable",
    "Me arrepiento de haber ido a la consulta",
    "El doctor no tiene \u00e9tica"
];

for (const comentario of casosCriticas) {
    test(`Bloquea critica: ${comentario}`, () => {
        const resultado = moderateContent(comentario);
        assert.equal(resultado.action, "block");
        assert.equal(resultado.category, "service_criticism");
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
// Regresiones: abreviaciones y evasiones colombianas.
const nuevasEvasiones = [
    "pto",
    "prra",
    "prro",
    "p*rra",
    "pt0",
    "p t o",
    "p r r a",
    "prr0"
];

for (const comentario of nuevasEvasiones) {
    test(`Bloquea evasión: ${comentario}`, () => {
        const resultado = moderateContent(comentario);
        assert.equal(
            resultado.action,
            "block",
            `La evasión debería bloquearse: "${comentario}"`
        );
    });
}


// NUEVAS PRUEBAS: VARIACIONES COLOMBIANAS
const nuevasGroseriasColombianas = [
    "malparido",
    "malparida",
    "malparidos",
    "malparidas",
    "malpar\u00edo",
    "malpar\u00eda",
    "mlp",
    "m.l.p",
    "m l p",
    "hijo de puta",
    "hija de puta",
    "hijueputa",
    "hijueputas",
    "hijueputo",
    "hdp",
    "h d p",
    "h.d.p",
    "hp",
    "hpta",
    "hpt",
    "hdpta",
    "triple hijueputa",
    "doble hijueputa",
    "triple malparido",
    "doble setenta hijueputa",
    "malparido hijueputa"
];

for (const comentario of nuevasGroseriasColombianas) {
    test(`Bloquea variaci?n colombiana: ${comentario}`, () => {
        const resultado = moderateContent(comentario);

        assert.equal(
            resultado.action,
            "block",
            `La expresi?n deber?a bloquearse: "${comentario}"`
        );
    });
}
