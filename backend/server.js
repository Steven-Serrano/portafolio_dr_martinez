const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

// 1. Cargar variables de entorno
dotenv.config();

// 2. Conectar a MongoDB
const connectDB = require('./config/database');
connectDB();

// 3. Inicializar Express (¡app debe existir antes de usar app.use!)
const app = express();

// 4. Middlewares de seguridad y logs
app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
}));
app.use(morgan('dev'));

// 5. CORS (Añadido 5173 que es el puerto por defecto de Vite/React)
// CORS (Permisivo para desarrollo local)
app.use(cors({
    origin: true, // Esto acepta cualquier origen (localhost:3000, 3001, 5173, etc.)
    credentials: true,
    methods: ['PATCH', 'GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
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
require('./models/Usuario').collection.createIndex({ rol: 1 }, { unique: true, partialFilterExpression: { rol: 'admin' } }).catch(function (e) { console.log('Indice admin unico:', e.message); });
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
// ENDPOINT DE PRUEBA PUBLICO: GET /api/test-email
app.get('/api/test-email', async (req, res) => {
  try {
    const nodemailer = require('nodemailer');
    const Configuracion = require('./models/Configuracion');
    const cfg = await Configuracion.getSingleton();
    const destino = (cfg && cfg.emailContacto) || process.env.DOCTOR_EMAIL || 'no-configurado@example.com';

    console.log('\n🧪 PRUEBA DE ENVIO DE CORREO');
    console.log('   EMAIL_USER:', process.env.EMAIL_USER || '(NO configurado)');
    console.log('   EMAIL_PASS:', process.env.EMAIL_PASS ? '(configurado, ' + process.env.EMAIL_PASS.length + ' chars)' : '(NO configurado)');
    console.log('   Destino:', destino);

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return res.json({ success: false, message: 'EMAIL_USER o EMAIL_PASS no configurados en .env' });
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    });

    await transporter.sendMail({
      from: '"Consultorio Dr. Martinez" <' + process.env.EMAIL_USER + '>',
      to: destino,
      subject: 'Prueba de notificacion - ' + new Date().toLocaleString(),
      html: '<h2 style="color:#0ea5e9;">✅ Sistema de notificaciones funcionando</h2>' +
            '<p>Fecha: ' + new Date().toISOString() + '</p>' +
            '<p>Destino: ' + destino + '</p>'
    });

    console.log('✅ Correo de prueba enviado a:', destino);
    res.json({ success: true, message: 'Correo enviado a ' + destino });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});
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

// 14. Iniciar servidor
// Nota: Tu frontend usa el puerto 3000 para Vite en el .env.local que generamos.
// Si quieres que el backend use el 3000, debes cambiar el puerto del frontend en vite.config.js a 5173.
// Por ahora, dejamos el backend en 5000 para evitar conflictos, o 3000 si cerraste el frontend.
// Vamos a usar 5000 para el backend para que no choque con Vite.
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
    console.log(`📡 API: http://localhost:${PORT}/api`);
    console.log(`🌍 Entorno: ${process.env.NODE_ENV || 'development'}`);
});