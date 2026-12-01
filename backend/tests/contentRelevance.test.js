"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const { moderarPertinencia } = require("../utils/contentModeration/relevance");

const articuloPonseti = {
    titulo: "Tratamiento del pie equinovaro mediante el método Ponseti",
    resumen: "Conoce el tratamiento y la corrección del pie equinovaro infantil.",
    categoria: "Equinovaro & Ponseti"
};

const articuloRodilla = {
    titulo: "Dolor de rodilla en niños que practican deporte",
    resumen: "Lesiones y prevención durante la actividad física infantil.",
    categoria: "Medicina del deporte"
};

const permitidos = [
    ["¿Cómo se trata una fractura?", {}],
    ["¿Cuánto tarda en sanar una fractura?", {}],
    ["¿Qué ejercicios ayudan a mejorar la marcha?", {}],
    ["Mi hijo juega fútbol y le duele la rodilla.", {}],
    ["¿Cómo funciona el método Ponseti?", articuloPonseti],
    ["¿A qué edad debería caminar mi bebé?", {}],
    ["Excelente explicación, doctor.", {}],
    ["Muchas gracias por la información.", {}],
    ["¿Qué tratamiento recomienda para el dolor de cadera?", {}]
];

for (const [comentario, articulo] of permitidos) {
    test(`Permite contenido médico o positivo: ${comentario}`, () => {
        const resultado = moderarPertinencia(comentario, articulo);
        assert.equal(resultado.action, "allow");
    });
}

const publicidad = [
    "Compra nuestros productos ortopédicos",
    "Vendo zapatos, aprovecha esta oferta",
    "Tenemos promociones y descuentos",
    "Visita mi tienda para comprar",
    "Te vendo productos a precio especial"
];

for (const comentario of publicidad) {
    test(`Bloquea publicidad: ${comentario}`, () => {
        const resultado = moderarPertinencia(comentario);
        assert.equal(resultado.action, "block");
        assert.equal(resultado.category, "advertising");
    });
}

const fueraDeTema = [
    "¿Quién gana el partido de fútbol?",
    "¿Cuál es el mejor videojuego?",
    "Me gusta mucho Minecraft",
    "¿Quién ganará las elecciones?",
    "¿Cuándo sale la próxima novela?"
];

for (const comentario of fueraDeTema) {
    test(`Bloquea tema ajeno: ${comentario}`, () => {
        const resultado = moderarPertinencia(comentario);
        assert.equal(resultado.action, "block");
        assert.equal(resultado.category, "off_topic");
    });
}

test("Deja en revisión un comentario ambiguo", () => {
    const resultado = moderarPertinencia("Quiero saber más.");
    assert.equal(resultado.action, "review");
    assert.equal(resultado.category, "relevance_uncertain");
});

test("Deja en revisión un comentario vacío", () => {
    const resultado = moderarPertinencia("");
    assert.equal(resultado.action, "review");
});

test("Bloquea comentarios que superan los 1000 caracteres", () => {
    const resultado = moderarPertinencia("a".repeat(1001));
    assert.equal(resultado.action, "block");
    assert.equal(resultado.category, "length");
});

test("Permite comentarios relacionados con el título del artículo", () => {
    const resultado = moderarPertinencia(
        "¿Qué ejercicios recomienda para mejorar?",
        {
            titulo: "Ejercicios para mejorar la marcha infantil",
            categoria: "Desarrollo y marcha"
        }
    );

    assert.equal(resultado.action, "allow");
});

test("No bloquea una pregunta médica por mencionar fútbol", () => {
    const resultado = moderarPertinencia(
        "Mi hijo juega fútbol y siente dolor en la rodilla."
    );

    assert.equal(resultado.action, "allow");
});

test("Bloquea dos o más enlaces", () => {
    const resultado = moderarPertinencia(
        "Visita https://ejemplo.com y https://otro-ejemplo.com"
    );

    assert.equal(resultado.action, "block");
    assert.equal(resultado.category, "spam_links");
});
