"use strict";

require("dotenv").config();

process.env.JWT_SECRET ||= "clave-exclusiva-para-pruebas-locales";
process.env.DOCTOR_EMAIL = "doctor@test.local";
process.env.EMAIL_USER ||= "pruebas@test.local";
process.env.EMAIL_PASS ||= "clave-falsa-de-pruebas";

const { before, after, test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");
const nodemailer = require("nodemailer");

let mongo;
let app;
let Contacto;
let ultimoCorreo;
let simularErrorCorreo = false;

const crearTransportadorOriginal = nodemailer.createTransport;

nodemailer.createTransport = function () {
    return {
        sendMail: async function (opciones) {
            ultimoCorreo = opciones;

            if (simularErrorCorreo) {
                throw new Error("Error simulado de correo");
            }

            return { messageId: "correo-de-prueba" };
        }
    };
};

before(async function () {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());

    app = require("../app");
    Contacto = require("../models/Contacto");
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

test("Rechaza solicitudes con datos obligatorios inválidos", async function () {
    const respuesta = await request(app)
        .post("/api/contacto")
        .send({
            nombre: "",
            email: "correo-invalido",
            mensaje: "Mensaje de prueba suficientemente largo"
        });

    assert.equal(respuesta.status, 400);
    assert.equal(respuesta.body.success, false);
});

test("Escapa HTML malicioso y sanitiza los encabezados del correo", async function () {
    ultimoCorreo = undefined;

    const respuesta = await request(app)
        .post("/api/contacto")
        .send({
            nombre: "Steven\r\nBcc: atacante@test.local",
            email: "paciente@test.local",
            telefono: "3001234567",
            asunto: "Consulta de prueba\r\nBcc: atacante@test.local",
            mensaje: "<script>alert('ataque')</script> Mensaje de prueba"
        });

    assert.equal(respuesta.status, 201);
    assert.equal(respuesta.body.success, true);
    assert.ok(ultimoCorreo);

    assert.ok(!ultimoCorreo.html.includes("<script>"));
    assert.ok(ultimoCorreo.html.includes("&lt;script&gt;"));
    assert.ok(ultimoCorreo.html.includes("&#39;ataque&#39;"));

    assert.ok(!ultimoCorreo.subject.includes("\r"));
    assert.ok(!ultimoCorreo.subject.includes("\n"));

    assert.ok(!ultimoCorreo.replyTo.includes("\r"));
    assert.ok(!ultimoCorreo.replyTo.includes("\n"));

    const contacto = await Contacto.findOne({
        email: "paciente@test.local"
    });

    assert.ok(contacto);
});

test("Conserva el contacto cuando falla el envío del correo", async function () {
    simularErrorCorreo = true;

    const cantidadAnterior = await Contacto.countDocuments();

    try {
        const respuesta = await request(app)
            .post("/api/contacto")
            .send({
                nombre: "Paciente de prueba",
                email: "paciente2@test.local",
                telefono: "3001234567",
                asunto: "Consulta médica",
                mensaje: "Este es un mensaje de prueba suficientemente largo."
            });

        assert.equal(respuesta.status, 201);
        assert.equal(respuesta.body.success, true);

        const cantidadActual = await Contacto.countDocuments();

        assert.equal(cantidadActual, cantidadAnterior + 1);

        const contacto = await Contacto.findOne({
            email: "paciente2@test.local"
        });

        assert.ok(contacto);
    } finally {
        simularErrorCorreo = false;
    }
});
