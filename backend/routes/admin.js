const express = require('express');
const router = express.Router();
const Usuario = require('../models/Usuario');
const Comentario = require('../models/Comentario');
const Publicacion = require('../models/Publicacion');
const Sede = require('../models/Sede');
const Contacto = require('../models/Contacto');
const { proteger } = require('../middleware/auth');

// ---------- CONFIGURACION (RUTA PUBLICA, antes de cualquier guardia) ----------
router.get('/configuracion', async (req, res) => {
    try {
        const Configuracion = require('../models/Configuracion');
        const cfg = await Configuracion.getSingleton();
        res.json({ success: true, data: cfg });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});



router.put('/configuracion', async (req, res) => {
    try {
        const Configuracion = require('../models/Configuracion');
        const body = req.body || {};
        const cfg = await Configuracion.getSingleton();
        const update = {};
        const camposTexto = ['whatsapp', 'emailContacto', 'emailEmergencias', 'horario', 'telefonoFijo'];
        camposTexto.forEach(function (k) {
            if (typeof body[k] !== 'undefined') update[k] = String(body[k] || '').trim();
        });
        if (typeof body.fotos !== 'undefined') {
            update.fotos = Object.assign({}, cfg.fotos || {}, body.fotos || {});
        }
        const guardado = await Configuracion.findOneAndUpdate({}, update, { new: true, upsert: true, runValidators: true });
        res.json({ success: true, message: 'Configuracion actualizada.', data: guardado });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});



router.get('/mensajes', async (req, res) => {
    try {
        const mensajes = await Contacto.find().sort({ createdAt: -1 });
        res.json({ success: true, items: mensajes });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.patch('/mensajes/:id/leido', async (req, res) => {
    try {
        const msg = await Contacto.findByIdAndUpdate(req.params.id, { leido: true }, { new: true });
        if (!msg) return res.status(404).json({ success: false, message: 'Mensaje no encontrado.' });
        res.json({ success: true, message: 'Marcado como leido.', data: msg });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.delete('/mensajes/:id', async (req, res) => {
    try {
        await Contacto.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Mensaje eliminado.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});


// ENDPOINT DE PRUEBA: GET /api/admin/test-email
router.get('/test-email', async (req, res) => {
    try {
        const { sendMail } = require('../utils/mailer');
        const Configuracion = require('../models/Configuracion');
        const cfg = await Configuracion.getSingleton();
        const reply = (cfg && cfg.emailContacto) || process.env.DOCTOR_EMAIL;
        
        console.log('\n🧪 PRUEBA DE ENVIO DE CORREO');
        console.log('   EMAIL_USER:', process.env.EMAIL_USER);
        console.log('   EMAIL_PASS:', process.env.EMAIL_PASS ? '(configurado)' : '(NO configurado)');
        console.log('   Destino:', reply);
        
        await sendMail({
            to: reply,
            subject: 'Prueba de notificacion del sistema',
            replyTo: reply,
            html: '<h2>Si recibiste este correo, el sistema de notificaciones funciona correctamente.</h2><p>Fecha: ' + new Date().toISOString() + '</p>'
        });
        
        console.log('✅ Correo de prueba enviado exitosamente');
        res.json({ success: true, message: 'Correo de prueba enviado a ' + reply });
    } catch (error) {
        console.error('❌ Error en prueba de correo:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
