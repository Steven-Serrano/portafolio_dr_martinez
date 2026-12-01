"use strict";

process.env.JWT_SECRET = "clave-exclusiva-para-pruebas-locales-con-longitud-segura";
process.env.EMAIL_USER = "pruebas@test.local";
process.env.EMAIL_PASS = "clave-falsa-de-pruebas";

const { before, after, test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");
const nodemailer = require("nodemailer");

let mongo;
let app;
let Usuario;
let RegistroPendiente;
let ultimoCorreo;
let fallarCorreo = false;
const crearTransportadorOriginal = nodemailer.createTransport;

nodemailer.createTransport = function () {
    return {
        sendMail: async function (opciones) {
            ultimoCorreo = opciones;
            if (fallarCorreo) throw new Error("Fallo simulado de correo");
            return { messageId: "correo-de-prueba" };
        }
    };
};

before(async function () {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());

    app = require("../app");
    Usuario = require("../models/Usuario");
    RegistroPendiente = require("../models/RegistroPendiente");
});

after(async function () {
    nodemailer.createTransport = crearTransportadorOriginal;

    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }

    if (mongo) {
        await mongo.stop();
    }
});

const datosRegistro = (email, nombre = "Steven") => ({
    nombre,
    apellido: "Prueba",
    email,
    password: "ClaveSegura123"
});

test("Unifica el registro tradicional y el registro por verificación", async function () {
    const rutas = [
        "/api/auth/registro",
        "/api/auth/register",
        "/api/auth/solicitar-registro"
    ];

    for (let i = 0; i < rutas.length; i++) {
        const email = `registro${i}@test.local`;

        const respuesta = await request(app)
            .post(rutas[i])
            .send(datosRegistro(email));

        assert.equal(respuesta.status, 201);
        assert.equal(respuesta.body.success, true);
        assert.equal(respuesta.body.email, email);

        const pendiente = await RegistroPendiente.findOne({ email });

        assert.ok(pendiente);
        assert.match(pendiente.password, /^enc:v1:/);
        assert.notEqual(pendiente.password, "ClaveSegura123");

        const usuario = await Usuario.findOne({ email });
        assert.equal(usuario, null);
    }
});

test("Verifica el código y crea la cuenta con contraseña protegida", async function () {
    const email = "verificacion@test.local";

    const registro = await request(app)
        .post("/api/auth/solicitar-registro")
        .send(datosRegistro(email));

    assert.equal(registro.status, 201);

    const pendiente = await RegistroPendiente.findOne({ email });

    assert.ok(pendiente);
    assert.match(pendiente.codigo, /^\d{6}$/);

    const respuesta = await request(app)
        .post("/api/auth/verificar")
        .send({
            email,
            codigo: pendiente.codigo
        });

    assert.equal(respuesta.status, 200);
    assert.equal(respuesta.body.success, true);
    assert.ok(respuesta.body.token);
    assert.equal(respuesta.body.usuario.email, email);

    const usuario = await Usuario.findOne({ email }).select("+password");

    assert.ok(usuario);
    assert.equal(usuario.verificado, true);
    assert.notEqual(usuario.password, "ClaveSegura123");
    assert.equal(await usuario.compararPassword("ClaveSegura123"), true);

    const pendienteRestante = await RegistroPendiente.findOne({ email });
    assert.equal(pendienteRestante, null);
});

test("Escapa HTML en los correos de registro", async function () {
    const email = "html@test.local";

    const respuesta = await request(app)
        .post("/api/auth/solicitar-registro")
        .send(datosRegistro(email, "<script>alert(1)</script>"));

    assert.equal(respuesta.status, 201);
    assert.ok(ultimoCorreo);
    assert.ok(!ultimoCorreo.html.includes("<script>"));
    assert.ok(ultimoCorreo.html.includes("&lt;script&gt;"));
});

test("Rechaza datos de registro inválidos", async function () {
    const respuesta = await request(app)
        .post("/api/auth/solicitar-registro")
        .send({
            nombre: "A",
            apellido: "Prueba",
            email: "correo-invalido",
            password: "123"
        });

    assert.equal(respuesta.status, 400);
    assert.equal(respuesta.body.success, false);
});

test("Limita las solicitudes repetidas de códigos de registro", async function () {
    const email = "limite@test.local";

    for (let i = 0; i < 3; i++) {
        const respuesta = await request(app)
            .post("/api/auth/solicitar-registro")
            .send(datosRegistro(email));

        assert.equal(respuesta.status, 201);
    }

    const bloqueada = await request(app)
        .post("/api/auth/solicitar-registro")
        .send(datosRegistro(email));

    assert.equal(bloqueada.status, 429);
    assert.equal(bloqueada.body.success, false);
});


// RECUPERACIÓN DE CONTRASEÑA

test("Envía un enlace de recuperación y guarda un token temporal", async function () {
    const email = "recuperacion@test.local";

    await Usuario.create({
        nombre: "Steven",
        apellido: "Prueba",
        email,
        password: "ClaveSegura123",
        verificado: true
    });

    const respuesta = await request(app)
        .post("/api/auth/forgot-password")
        .send({ email });

    assert.equal(respuesta.status, 200);
    assert.equal(respuesta.body.success, true);

    const usuario = await Usuario.findOne({ email });

    assert.ok(usuario);
    assert.match(usuario.resetToken, /^[a-f0-9]{64}$/);
    assert.ok(usuario.resetTokenExpira > new Date());
    assert.ok(ultimoCorreo.html.includes(usuario.resetToken));
});

test("Limita las solicitudes repetidas de recuperación", async function () {
    const email = "limite-recuperacion@test.local";

    for (let i = 0; i < 3; i++) {
        const respuesta = await request(app)
            .post("/api/auth/forgot-password")
            .send({ email });

        assert.equal(respuesta.status, 200);
    }

    const bloqueada = await request(app)
        .post("/api/auth/forgot-password")
        .send({ email });

    assert.equal(bloqueada.status, 429);
    assert.equal(bloqueada.body.success, false);
});

test("Limpia el token de recuperación si falla el envío del correo", async function () {
    const email = "fallo-correo@test.local";

    await Usuario.create({
        nombre: "Usuario",
        apellido: "Prueba",
        email,
        password: "ClaveSegura123",
        verificado: true
    });

    fallarCorreo = true;

    try {
        const respuesta = await request(app)
            .post("/api/auth/forgot-password")
            .send({ email });

        assert.equal(respuesta.status, 500);

        const usuario = await Usuario.findOne({ email });

        assert.ok(usuario);
        assert.equal(usuario.resetToken, undefined);
        assert.equal(usuario.resetTokenExpira, undefined);
    } finally {
        fallarCorreo = false;
    }
});