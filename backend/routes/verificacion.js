const express = require('express');
const router = express.Router();
const Usuario = require('../models/Usuario');
const RegistroPendiente = require('../models/RegistroPendiente');
const { sendMail } = require('../utils/mailer');
const jwt = require('jsonwebtoken');

const generarToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// PASO 1: Solicitar registro (NO crea el usuario, solo guarda temporalmente y envia codigo)
router.post('/solicitar-registro', async (req, res) => {
    try {
        const { nombre, apellido, email, password } = req.body;
        const emailLower = email.toLowerCase().trim();

        // Verificar si ya existe en usuarios reales
        const existe = await Usuario.findOne({ email: emailLower });
        if (existe) return res.status(400).json({ success: false, message: 'Este correo ya esta registrado.' });

        // Generar codigo de 6 digitos
        const codigo = Math.floor(100000 + Math.random() * 900000).toString();
        const expira = new Date(Date.now() + 10 * 60 * 1000); // 10 minutos

        // Guardar o actualizar en la tabla temporal
        await RegistroPendiente.findOneAndUpdate(
            { email: emailLower },
            { nombre, apellido, email: emailLower, password, codigo, expira },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        // Enviar correo
        await sendMail({
            to: emailLower,
            subject: 'Tu codigo de verificacion',
            html: '<h2>Hola ' + nombre + ',</h2><p>Tu codigo de verificacion es:</p><h1 style="letter-spacing: 5px; font-size: 32px;">' + codigo + '</h1><p>Expira en 10 minutos. Si no solicitaste esto, ignora este correo.</p>'
        });

        console.log('\n✅ Codigo enviado a: ' + emailLower + ' (Usuario aun NO creado)');
        res.json({ success: true, message: 'Codigo enviado. Revisa tu correo.', email: emailLower });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// PASO 2: Verificar codigo (AHORA SI crea el usuario real)
router.post('/verificar', async (req, res) => {
    try {
        const { email, codigo } = req.body;
        const emailLower = email.toLowerCase().trim();

        const pendiente = await RegistroPendiente.findOne({ email: emailLower });
        if (!pendiente) return res.status(404).json({ success: false, message: 'No hay registro pendiente. Vuelve a registrarte.' });
        if (pendiente.codigo !== codigo) return res.status(400).json({ success: false, message: 'Codigo incorrecto.' });
        if (pendiente.expira < Date.now()) return res.status(400).json({ success: false, message: 'El codigo expiro. Vuelve a registrarte.' });

        // AHORA SI: Crear el usuario real en la BD principal
        const usuario = await Usuario.create({
            nombre: pendiente.nombre,
            apellido: pendiente.apellido,
            email: pendiente.email,
            password: pendiente.password, // El modelo Usuario se encarga de hashearla
            rol: 'usuario',
            verificado: true // Nace verificado
        });

        // Borrar el registro temporal
        await RegistroPendiente.deleteOne({ _id: pendiente._id });

        const token = generarToken(usuario._id);
        console.log('\n✅ USUARIO CREADO Y VERIFICADO: ' + usuario.email);

        res.json({ 
            success: true, 
            message: 'Cuenta creada y verificada exitosamente.', 
            token, 
            usuario: usuario.toJSON() 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Reenviar codigo
router.post('/reenviar-codigo', async (req, res) => {
    try {
        const { email } = req.body;
        const emailLower = email.toLowerCase().trim();

        const pendiente = await RegistroPendiente.findOne({ email: emailLower });
        if (!pendiente) return res.status(404).json({ success: false, message: 'No hay registro pendiente. Vuelve a registrarte.' });

        const codigo = Math.floor(100000 + Math.random() * 900000).toString();
        pendiente.codigo = codigo;
        pendiente.expira = new Date(Date.now() + 10 * 60 * 1000);
        await pendiente.save();

        await sendMail({
            to: emailLower,
            subject: 'Tu nuevo codigo de verificacion',
            html: '<h2>Tu nuevo codigo es: ' + codigo + '</h2><p>Expira en 10 minutos.</p>'
        });

        res.json({ success: true, message: 'Nuevo codigo enviado.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;