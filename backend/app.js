"use strict";

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");

dotenv.config();
const app = express();

// 4. Middlewares de seguridad y logs
app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
}));
app.use(morgan('dev'));

// 5. CORS (Añadido 5173 que es el puerto por defecto de Vite/React)
// CORS (Permisivo para desarrollo local)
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

// 6. Body parser
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// 7. Carpeta de uploads estática
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


// 9. Rutas API
app.use('/api/auth', require('./routes/auth'));
app.use('/api/usuarios', require('./routes/usuarios'));
app.use('/api/publicaciones', require('./routes/publicaciones'));
app.use('/api/comentarios', require('./routes/comentarios'));
app.use('/api/contacto', require('./routes/contacto'));
app.use('/api/testimonios', require('./routes/testimonios'));
app.use('/api/auth', require('./routes/verificacion'));
app.use('/api/auth', require('./routes/googleAuth'));
app.use('/api/auth', require('./routes/forgotPassword'));
// Blindaje: maximo UN usuario con rol admin en toda la base de datos
app.use('/api/uploads', require('./routes/uploads'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/configuracion', require('./routes/configuracion'));

// 10. Ruta de salud

app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'API funcionando correctamente',
        timestamp: new Date().toISOString()
    });
});

// 11. Ruta raíz
app.get('/', (req, res) => {
    res.json({
        message: 'API del Dr. José Ignacio Martínez Suárez',
        version: '1.0.0',
        docs: '/api/health'
    });
});

// 12. Manejo de rutas no encontradas (404)
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Ruta no encontrada'
    });
});

// 13. Manejo de errores global
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Error interno del servidor'
    });
});


module.exports = app;
