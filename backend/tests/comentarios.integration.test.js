"use strict";

require("dotenv").config();

process.env.JWT_SECRET ||= "clave-exclusiva-para-pruebas-locales";

const { before, after, test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongo;
let app;
let Usuario;
let Publicacion;
let Comentario;

let usuario;
let administrador;
let usuarioBaneado;
let publicacion;

let tokenUsuario;
let tokenAdmin;
let tokenBaneado;

let comentarioAprobadoId;

before(async function () {
    mongo = await MongoMemoryServer.create();

    await mongoose.connect(mongo.getUri());

    app = require("../app");

    Usuario = require("../models/Usuario");
    Publicacion = require("../models/Publicacion");
    Comentario = require("../models/Comentario");

    usuario = await Usuario.create({
        nombre: "Usuario",
        apellido: "Pruebas",
        email: "usuario@test.local",
        password: "ClaveSegura123"
    });

    administrador = await Usuario.create({
        nombre: "Admin",
        apellido: "Pruebas",
        email: "admin@test.local",
        password: "ClaveSegura123",
        rol: "admin"
    });

    usuarioBaneado = await Usuario.create({
        nombre: "Usuario",
        apellido: "Baneado",
        email: "baneado@test.local",
        password: "ClaveSegura123",
        baneado: true
    });

    publicacion = await Publicacion.create({
        titulo: "Publicación de pruebas",
        contenido: "Contenido utilizado exclusivamente para pruebas automatizadas.",
        categoria: "Ortopedia Infantil",
        autor: administrador._id,
        estado: "publicado"
    });

    const firmarToken = function (id) {
        return jwt.sign(
            { id: id.toString() },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );
    };

    tokenUsuario = firmarToken(usuario._id);
    tokenAdmin = firmarToken(administrador._id);
    tokenBaneado = firmarToken(usuarioBaneado._id);
});

after(async function () {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }

    if (mongo) {
        await mongo.stop();
    }
});

test("Permite publicar un comentario respetuoso", async function () {
    const respuesta = await request(app)
        .post("/api/comentarios")
        .set("Authorization", `Bearer ${tokenUsuario}`)
        .send({
            publicacion: publicacion._id.toString(),
            contenido: "Excelente atención, muchas gracias por su profesionalismo."
        });

    assert.equal(respuesta.status, 201);
    assert.equal(respuesta.body.success, true);
    assert.equal(respuesta.body.comentario.estadoModeracion, "approved");
    assert.equal(respuesta.body.comentario.activo, true);

    comentarioAprobadoId = respuesta.body.comentario._id;
});

test("Bloquea comentarios con insultos", async function () {
    const cantidadAntes = await Comentario.countDocuments();

    const respuesta = await request(app)
        .post("/api/comentarios")
        .set("Authorization", `Bearer ${tokenUsuario}`)
        .send({
            publicacion: publicacion._id.toString(),
            contenido: "Ese doctor es un hp"
        });

    const cantidadDespues = await Comentario.countDocuments();

    assert.equal(respuesta.status, 400);
    assert.equal(respuesta.body.code, "COMMENT_BLOCKED");
    assert.equal(cantidadDespues, cantidadAntes);
});

test("Oculta comentarios pendientes de la lista pública", async function () {
    const pendiente = await Comentario.create({
        usuario: usuario._id,
        publicacion: publicacion._id,
        contenido: "Comentario pendiente de revisión",
        estadoModeracion: "pending",
        activo: false
    });

    const respuesta = await request(app)
        .get("/api/comentarios");

    assert.equal(respuesta.status, 200);

    const ids = respuesta.body.comentarios.map(function (comentario) {
        return comentario._id;
    });

    assert.equal(ids.includes(pendiente._id.toString()), false);
});

test("Agrega y elimina correctamente un like", async function () {
    assert.ok(comentarioAprobadoId);

    const primera = await request(app)
        .post(`/api/comentarios/${comentarioAprobadoId}/like`)
        .set("Authorization", `Bearer ${tokenUsuario}`);

    assert.equal(primera.status, 200);
    assert.equal(primera.body.myLiked, true);
    assert.equal(primera.body.likes, 1);

    const segunda = await request(app)
        .post(`/api/comentarios/${comentarioAprobadoId}/like`)
        .set("Authorization", `Bearer ${tokenUsuario}`);

    assert.equal(segunda.status, 200);
    assert.equal(segunda.body.myLiked, false);
    assert.equal(segunda.body.likes, 0);
});

test("Impide que un usuario normal responda comentarios", async function () {
    const respuesta = await request(app)
        .post(`/api/comentarios/${comentarioAprobadoId}/responder`)
        .set("Authorization", `Bearer ${tokenUsuario}`)
        .send({
            respuesta: "Gracias por compartir tu experiencia."
        });

    assert.equal(respuesta.status, 403);
});

test("Permite que un administrador responda respetuosamente", async function () {
    const respuesta = await request(app)
        .post(`/api/comentarios/${comentarioAprobadoId}/responder`)
        .set("Authorization", `Bearer ${tokenAdmin}`)
        .send({
            respuesta: "Gracias por compartir tu experiencia."
        });

    assert.equal(respuesta.status, 200);
    assert.equal(respuesta.body.success, true);
    assert.equal(
        respuesta.body.comentario.respuesta,
        "Gracias por compartir tu experiencia."
    );
});

test("Impide publicar comentarios a usuarios baneados", async function () {
    const respuesta = await request(app)
        .post("/api/comentarios")
        .set("Authorization", `Bearer ${tokenBaneado}`)
        .send({
            publicacion: publicacion._id.toString(),
            contenido: "Comentario de prueba."
        });

    assert.equal(respuesta.status, 403);
});

test("PRUEBA: ADMIN SIN CENSURA - publica comentarios con groserias", async function () {
    const respuesta = await request(app)
        .post("/api/comentarios")
        .set("Authorization", `Bearer ${tokenAdmin}`)
        .send({
            publicacion: publicacion._id.toString(),
            contenido: "Ese hp es un ejemplo para probar la excepcion."
        });

    assert.equal(respuesta.status, 201);
    assert.equal(respuesta.body.success, true);
    assert.equal(respuesta.body.comentario.contenido, "Ese hp es un ejemplo para probar la excepcion.");
    assert.equal(respuesta.body.comentario.estadoModeracion, "approved");
    assert.equal(respuesta.body.comentario.activo, true);
});

test("PRUEBA: ADMIN SIN CENSURA - responde comentarios con groserias", async function () {
    const respuesta = await request(app)
        .post(`/api/comentarios/${comentarioAprobadoId}/responder`)
        .set("Authorization", `Bearer ${tokenAdmin}`)
        .send({
            respuesta: "Respuesta con hp para comprobar la excepcion."
        });

    assert.equal(respuesta.status, 200);
    assert.equal(respuesta.body.success, true);
    assert.equal(respuesta.body.comentario.respuesta, "Respuesta con hp para comprobar la excepcion.");
});
test("Impide que un usuario normal elimine comentarios", async function () {
    const respuesta = await request(app)
        .delete(`/api/comentarios/${comentarioAprobadoId}`)
        .set("Authorization", `Bearer ${tokenUsuario}`);

    assert.equal(respuesta.status, 403);
});

test("Permite que un administrador elimine comentarios", async function () {
    const respuesta = await request(app)
        .delete(`/api/comentarios/${comentarioAprobadoId}`)
        .set("Authorization", `Bearer ${tokenAdmin}`);

    assert.equal(respuesta.status, 200);
    assert.equal(respuesta.body.success, true);

    const eliminado = await Comentario.findById(comentarioAprobadoId);

    assert.equal(eliminado, null);
});
// PRUEBAS ADICIONALES DE AUTENTICACIÓN

test("Rechaza solicitudes sin token", async function () {
    const respuesta = await request(app)
        .get("/api/comentarios/mios");

    assert.equal(respuesta.status, 401);
});

test("Rechaza formatos Bearer incorrectos", async function () {
    const respuesta = await request(app)
        .get("/api/comentarios/mios")
        .set("Authorization", `BearerXYZ ${tokenUsuario}`);

    assert.equal(respuesta.status, 401);
});

test("Rechaza tokens manipulados", async function () {
    const tokenManipulado = tokenUsuario.slice(0, -1) + "x";

    const respuesta = await request(app)
        .get("/api/comentarios/mios")
        .set("Authorization", `Bearer ${tokenManipulado}`);

    assert.equal(respuesta.status, 401);
});

test("Rechaza tokens vencidos", async function () {
    const tokenVencido = jwt.sign(
        { id: usuario._id.toString() },
        process.env.JWT_SECRET,
        { expiresIn: "-1s" }
    );

    const respuesta = await request(app)
        .get("/api/comentarios/mios")
        .set("Authorization", `Bearer ${tokenVencido}`);

    assert.equal(respuesta.status, 401);
});

test("Rechaza tokens de usuarios inexistentes", async function () {
    const idInexistente = new mongoose.Types.ObjectId();

    const tokenInexistente = jwt.sign(
        { id: idInexistente.toString() },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );

    const respuesta = await request(app)
        .get("/api/comentarios/mios")
        .set("Authorization", `Bearer ${tokenInexistente}`);

    assert.equal(respuesta.status, 401);
});

test("Rechaza usuarios con cuentas desactivadas", async function () {
    const usuarioInactivo = await Usuario.create({
        nombre: "Usuario",
        apellido: "Inactivo",
        email: "inactivo@test.local",
        password: "ClaveSegura123",
        activo: false
    });

    const tokenInactivo = jwt.sign(
        { id: usuarioInactivo._id.toString() },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );

    const respuesta = await request(app)
        .get("/api/comentarios/mios")
        .set("Authorization", `Bearer ${tokenInactivo}`);

    assert.equal(respuesta.status, 401);
});
// SEGURIDAD ADICIONAL DE TOKENS

test("Rechaza tokens firmados con un algoritmo no permitido", async function () {
    const tokenAlternativo = jwt.sign(
        { id: usuario._id.toString() },
        process.env.JWT_SECRET,
        { algorithm: "HS384", expiresIn: "1h" }
    );

    const respuesta = await request(app)
        .get("/api/comentarios/mios")
        .set("Authorization", `Bearer ${tokenAlternativo}`);

    assert.equal(respuesta.status, 401);
});

test("Impide el acceso a usuarios baneados en cualquier ruta protegida", async function () {
    const respuesta = await request(app)
        .get("/api/comentarios/mios")
        .set("Authorization", `Bearer ${tokenBaneado}`);

    assert.equal(respuesta.status, 403);
});
// PRUEBA DE REVISIÓN PENDIENTE

test("Guarda como pendiente un comentario marcado para revisión", async function () {
    const motor = require("../utils/contentModeration");
    const moderacionOriginal = motor.moderateContent;

    try {
        motor.moderateContent = function () {
            return {
                action: "review",
                category: "test_review",
                word: null
            };
        };

        const respuesta = await request(app)
            .post("/api/comentarios")
            .set("Authorization", `Bearer ${tokenUsuario}`)
            .send({
                publicacion: publicacion._id.toString(),
                contenido: "Comentario enviado para revisión."
            });

        assert.equal(respuesta.status, 202);
        assert.equal(respuesta.body.success, true);
        assert.equal(respuesta.body.pending, true);
        assert.equal(
            respuesta.body.code,
            "COMMENT_PENDING_REVIEW"
        );

        const guardado = await Comentario.findOne({
            usuario: usuario._id,
            contenido: "Comentario enviado para revisión."
        });

        assert.ok(guardado);
        assert.equal(guardado.estadoModeracion, "pending");
        assert.equal(guardado.activo, false);
        assert.equal(guardado.moderacionMotivo, "test_review");

        const publico = await request(app)
            .get("/api/comentarios");

        const ids = publico.body.comentarios.map(function (comentario) {
            return comentario._id;
        });

        assert.equal(ids.includes(guardado._id.toString()), false);

    } finally {
        motor.moderateContent = moderacionOriginal;
    }
});