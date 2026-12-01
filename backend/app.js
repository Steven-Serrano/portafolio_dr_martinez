"use strict";

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");

dotenv.config();
const app = express();

app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));

app.use(morgan("dev"));

const allowedOrigins = new Set([
    "http://localhost:3000",
    "http://127.0.0.1:3000"
]);

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.has(origin)) {
            return callback(null, true);
        }
        return callback(null, false);
    },
    credentials: true,
    methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Los archivos multimedia se procesan mediante Multer y Cloudinary,
// no mediante estos analizadores de cuerpos JSON.
app.use(express.json({
    limit: "2mb",
    strict: true
}));

app.use(express.urlencoded({
    extended: true,
    limit: "100kb",
    parameterLimit: 1000
}));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/auth", require("./routes/auth"));
app.use("/api/usuarios", require("./routes/usuarios"));
app.use("/api/publicaciones", require("./routes/publicaciones"));
app.use("/api/comentarios", require("./routes/comentarios"));
app.use("/api/contacto", require("./routes/contacto"));
app.use("/api/testimonios", require("./routes/testimonios"));
app.use("/api/auth", require("./routes/verificacion"));
app.use("/api/auth", require("./routes/googleAuth"));
app.use("/api/auth", require("./routes/forgotPassword"));
app.use("/api/uploads", require("./routes/uploads"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/configuracion", require("./routes/configuracion"));

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "API funcionando correctamente",
        timestamp: new Date().toISOString()
    });
});

app.get("/", (req, res) => {
    res.json({
        message: "API del Dr. José Ignacio Martínez Suárez",
        version: "1.0.0",
        docs: "/api/health"
    });
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Ruta no encontrada"
    });
});

// Errores internos: detalles únicamente en los registros del servidor.
app.use((err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    const codigo = err.status || err.statusCode;
    let status = 500;
    let message = "Error interno del servidor.";

    if (err.type === "entity.too.large" || codigo === 413) {
        status = 413;
        message = "El contenido enviado supera el tamaño permitido.";
    } else if (err.type === "entity.parse.failed" || codigo === 400) {
        status = 400;
        message = "La solicitud contiene datos inválidos.";
    }

    console.error("[ERROR API]", {
        method: req.method,
        path: req.originalUrl,
        status,
        message: err.message,
        stack: err.stack
    });

    res.status(status).json({
        success: false,
        message
    });
});

module.exports = app;
