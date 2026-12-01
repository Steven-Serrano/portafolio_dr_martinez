"use strict";

process.env.JWT_SECRET = "clave-exclusiva-para-pruebas-admin-configuracion";

const { before, after, test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongo;
let app;
let Usuario;

let administrador;
let usuario;
let administradorInactivo;
let administradorSuspendido;

let tokenAdmin;
let tokenUsuario;
let tokenInactivo;
let tokenSuspendido;

function firmarToken(id) {
    return jwt.sign(
        { id: id.toString() },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );
}

before(async function () {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());

    app = require("../app");
    Usuario = require("../models/Usuario");

    administrador = await Usuario.create({
        nombre: "Admin",
        apellido: "Pruebas",
        email: "admin-config@test.local",
        password: "ClaveSegura123",
        rol: "admin"
    });

    usuario = await Usuario.create({
        nombre: "Usuario",
        apellido: "Pruebas",
        email: "usuario-config@test.local",
        password: "ClaveSegura123"
    });

    administradorInactivo = await Usuario.create({
        nombre: "Admin",
        apellido: "Inactivo",
        email: "admin-inactivo@test.local",
        password: "ClaveSegura123",
        rol: "admin",
        activo: false
    });

    administradorSuspendido = await Usuario.create({
        nombre: "Admin",
        apellido: "Suspendido",
        email: "admin-suspendido@test.local",
        password: "ClaveSegura123",
        rol: "admin",
        baneado: true
    });

    tokenAdmin = firmarToken(administrador._id);
    tokenUsuario = firmarToken(usuario._id);
    tokenInactivo = firmarToken(administradorInactivo._id);
    tokenSuspendido = firmarToken(administradorSuspendido._id);
});

after(async function () {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }

    if (mongo) {
        await mongo.stop();
    }
});

test("Mantiene públicas las consultas de configuración", async function () {
    const adminConfig = await request(app)
        .get("/api/admin/configuracion");

    assert.equal(adminConfig.status, 200);
    assert.equal(adminConfig.body.success, true);
    assert.ok(adminConfig.body.data);

    const configPublica = await request(app)
        .get("/api/configuracion");

    assert.equal(configPublica.status, 200);
    assert.equal(configPublica.body.success, true);
    assert.ok(configPublica.body.data);
    assert.ok("whatsapp" in configPublica.body.data);
    assert.ok("fotos" in configPublica.body.data);
    assert.ok("faqs" in configPublica.body.data);
});

test("Mantiene públicas las consultas de sedes", async function () {
    const sedes = await request(app)
        .get("/api/admin/sedes-publicas");

    assert.equal(sedes.status, 200);
    assert.equal(sedes.body.success, true);
    assert.ok(Array.isArray(sedes.body.items));

    const sedeActual = await request(app)
        .get("/api/admin/sede-actual");

    assert.equal(sedeActual.status, 200);
    assert.equal(sedeActual.body.success, true);
});

test("Rechaza la actualización de configuración sin token", async function () {
    const respuesta = await request(app)
        .put("/api/admin/configuracion")
        .send({ horario: "Horario no autorizado" });

    assert.equal(respuesta.status, 401);
});

test("Rechaza a usuarios normales en la configuración administrativa", async function () {
    const respuesta = await request(app)
        .put("/api/admin/configuracion")
        .set("Authorization", `Bearer ${tokenUsuario}`)
        .send({ horario: "Horario no autorizado" });

    assert.equal(respuesta.status, 403);
});

test("Rechaza a administradores con cuentas desactivadas", async function () {
    const respuesta = await request(app)
        .put("/api/admin/configuracion")
        .set("Authorization", `Bearer ${tokenInactivo}`)
        .send({ horario: "Horario no autorizado" });

    assert.equal(respuesta.status, 401);
});

test("Rechaza a administradores suspendidos", async function () {
    const respuesta = await request(app)
        .put("/api/admin/configuracion")
        .set("Authorization", `Bearer ${tokenSuspendido}`)
        .send({ horario: "Horario no autorizado" });

    assert.equal(respuesta.status, 403);
});

test("Permite que un administrador activo actualice la configuración", async function () {
    const respuesta = await request(app)
        .put("/api/admin/configuracion")
        .set("Authorization", `Bearer ${tokenAdmin}`)
        .send({
            whatsapp: "573001112233",
            emailContacto: "contacto@test.local",
            horario: "Lunes a viernes de 8 a 5"
        });

    assert.equal(respuesta.status, 200);
    assert.equal(respuesta.body.success, true);
    assert.equal(respuesta.body.data.whatsapp, "573001112233");
    assert.equal(respuesta.body.data.emailContacto, "contacto@test.local");
    assert.equal(respuesta.body.data.horario, "Lunes a viernes de 8 a 5");
});

test("Las actualizaciones parciales conservan los campos omitidos", async function () {
    const inicial = await request(app)
        .put("/api/admin/configuracion")
        .set("Authorization", `Bearer ${tokenAdmin}`)
        .send({
            whatsapp: "573009998877",
            emailContacto: "conservado@test.local",
            emailEmergencias: "emergencias@test.local",
            horario: "Horario inicial",
            fotos: {
                hero: "https://imagenes.test/hero.jpg",
                perfil: "https://imagenes.test/perfil.jpg"
            }
        });

    assert.equal(inicial.status, 200);

    const parcial = await request(app)
        .put("/api/admin/configuracion")
        .set("Authorization", `Bearer ${tokenAdmin}`)
        .send({
            horario: "Horario actualizado",
            fotos: {
                hero: "https://imagenes.test/hero-nuevo.jpg"
            }
        });

    assert.equal(parcial.status, 200);
    assert.equal(parcial.body.success, true);

    const datos = parcial.body.data;

    assert.equal(datos.horario, "Horario actualizado");
    assert.equal(datos.whatsapp, "573009998877");
    assert.equal(datos.emailContacto, "conservado@test.local");
    assert.equal(datos.emailEmergencias, "emergencias@test.local");

    assert.equal(
        datos.fotos.hero,
        "https://imagenes.test/hero-nuevo.jpg"
    );

    assert.equal(
        datos.fotos.perfil,
        "https://imagenes.test/perfil.jpg"
    );
});

test("La ruta alternativa de configuración también protege las escrituras", async function () {
    const sinToken = await request(app)
        .put("/api/configuracion")
        .send({ horario: "Cambio no autorizado" });

    assert.equal(sinToken.status, 401);

    const usuarioNormal = await request(app)
        .put("/api/configuracion")
        .set("Authorization", `Bearer ${tokenUsuario}`)
        .send({ horario: "Cambio no autorizado" });

    assert.equal(usuarioNormal.status, 403);
});

test("Rechaza fechas inválidas al actualizar la configuración", async function () {
    const respuesta = await request(app)
        .put("/api/admin/configuracion")
        .set("Authorization", `Bearer ${tokenAdmin}`)
        .send({
            inicioCarrera: "fecha-invalida"
        });

    assert.equal(respuesta.status, 400);
    assert.equal(respuesta.body.success, false);
});
