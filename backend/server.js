"use strict";

const dotenv = require("dotenv");
dotenv.config();

const connectDB = require("./config/database");
const app = require("./app");
const Usuario = require("./models/Usuario");

const PORT = process.env.PORT || 5000;

async function iniciarServidor() {
    try {
        await connectDB();

        await Usuario.collection.createIndex(
            { rol: 1 },
            {
                unique: true,
                partialFilterExpression: { rol: "admin" }
            }
        ).catch(function (error) {
            console.error("Indice admin unico:", error.message);
        });

        app.listen(PORT, function () {
            console.log(`Servidor corriendo en puerto ${PORT}`);
            console.log(`API: http://localhost:${PORT}/api`);
            console.log(`Entorno: ${process.env.NODE_ENV || "development"}`);
        });
    } catch (error) {
        console.error("No se pudo iniciar el servidor:", error);
        process.exit(1);
    }
}

iniciarServidor();