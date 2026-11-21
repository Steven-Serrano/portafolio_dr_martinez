const express = require('express');
const router = express.Router();
const Contacto = require('../models/Contacto');
const Configuracion = require('../models/Configuracion');
const nodemailer = require('nodemailer');

router.post('/', async (req, res) => {
  try {
    const { nombre, email, telefono, asunto, mensaje } = req.body || {};
    
    if (!nombre || !email || !mensaje) {
      return res.status(400).json({ 
        success: false, 
        message: 'Nombre, correo y mensaje son obligatorios.' 
      });
    }

    // 1. Guardar en la base de datos
    await Contacto.create({ nombre, email, telefono, asunto, mensaje });

    // 2. Obtener el correo de destino DESDE EL DASHBOARD (dinámico)
    const config = await Configuracion.getSingleton();
    const emailDestino = (config && config.emailContacto) ? config.emailContacto : process.env.DOCTOR_EMAIL;

    if (!emailDestino) {
      console.log('\n⚠️ AVISO: No hay correo de destino configurado en el dashboard.');
    } else {
      // 3. Configurar el transporter (drmartinez876@gmail.com como REMITENTE)
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      // 4. Preparar el correo con REPLY-TO (La clave para responder al paciente)
      const mailOptions = {
        from: `"Consultorio Dr. Martinez" <${process.env.EMAIL_USER}>`,
        to: emailDestino,          // Llega al correo que el doctor puso en el Dashboard
        replyTo: email,            // ¡MAGIA! Cuando el doctor responda, irá directo al correo del paciente
        subject: `Nueva consulta de ${nombre}: ${asunto || 'Sin asunto'}`,
        html: `
          <div style="font-family: Arial, sans-serif; color: #334155;">
            <h2 style="color: #0ea5e9;">Nueva consulta desde el sitio web</h2>
            <p><strong>Paciente:</strong> ${nombre}</p>
            <p><strong>Correo del paciente:</strong> <a href="mailto:${email}">${email}</a></p>
            <p><strong>Teléfono:</strong> ${telefono || 'No proporcionado'}</p>
            <p><strong>Asunto:</strong> ${asunto || 'Sin asunto'}</p>
            <hr style="border: 1px solid #e2e8f0; margin: 20px 0;" />
            <p><strong>Mensaje del paciente:</strong></p>
            <p style="background: #f8fafc; padding: 15px; border-radius: 8px; white-space: pre-wrap; font-style: italic; border-left: 4px solid #0ea5e9;">"${mensaje}"</p>
            <br/>
            <p style="font-size: 13px; color: #64748b; background: #f0fdf4; padding: 10px; border-radius: 6px;">
              💡 <strong>Nota:</strong> Si le das al botón "Responder" en tu correo, se dirigirá automáticamente a <strong>${email}</strong>.
            </p>
          </div>
        `,
      };

      // 5. Enviar el correo
      try {
        await transporter.sendMail(mailOptions);
        console.log('\n✅ CORREO ENVIADO AL DOCTOR (' + emailDestino + ') CON REPLY-TO A ' + email);
      } catch (emailError) {
        console.error('\n❌ ERROR AL ENVIAR CORREO:', emailError.message);
      }
    }

    const telInfo = telefono ? ' tel: ' + telefono : '';
    console.log('\n📩 NUEVO MENSAJE DE CONTACTO (Guardado en BD):');
    console.log('   De: ' + nombre + ' <' + email + '>' + telInfo);
    console.log('   Asunto: ' + (asunto || '(sin asunto)'));
    console.log('');

    res.status(201).json({
      success: true,
      message: 'Mensaje recibido. El Dr. Martínez te responderá en menos de 24h hábiles.',
    });
    
  } catch (err) {
    console.error('[contacto]', err);
    res.status(500).json({ 
      success: false, 
      message: err.message || 'Error al procesar el mensaje.' 
    });
  }
});

module.exports = router;