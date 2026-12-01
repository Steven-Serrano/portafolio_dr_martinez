const express = require('express');
const router = express.Router();
const Contacto = require('../models/Contacto');
const Configuracion = require('../models/Configuracion');
const nodemailer = require('nodemailer');

// Escapa caracteres especiales para evitar inyección HTML en los correos.
function escaparHTML(valor) {
  return String(valor)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Valida el formato básico de una dirección de correo.
function correoValido(email) {
  return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email);
}

router.post('/', async (req, res) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: 'Los datos enviados no son válidos.'
      });
    }

    const { nombre, email, telefono, asunto, mensaje } = req.body;

    // Comprobar tipos antes de procesar los datos.
    const campos = { nombre, email, mensaje };

    for (const [campo, valor] of Object.entries(campos)) {
      if (typeof valor !== 'string') {
        return res.status(400).json({
          success: false,
          message: `El campo ${campo} debe ser texto.`
        });
      }
    }

    if (
      telefono !== undefined &&
      telefono !== null &&
      typeof telefono !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'El teléfono no es válido.'
      });
    }

    if (
      asunto !== undefined &&
      asunto !== null &&
      typeof asunto !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'El asunto no es válido.'
      });
    }

    // Normalizar los valores recibidos.
    const datos = {
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      telefono: (telefono || '').trim(),
      asunto: (asunto || '').trim(),
      mensaje: mensaje.trim()
    };

    // Validaciones de campos obligatorios.
    if (!datos.nombre || !datos.email || !datos.mensaje) {
      return res.status(400).json({
        success: false,
        message: 'Nombre, correo y mensaje son obligatorios.'
      });
    }

    // Validaciones de longitud.
    if (datos.nombre.length < 2 || datos.nombre.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'El nombre debe tener entre 2 y 100 caracteres.'
      });
    }

    if (datos.email.length > 254 || !correoValido(datos.email)) {
      return res.status(400).json({
        success: false,
        message: 'El correo electrónico no es válido.'
      });
    }

    if (datos.telefono.length > 30) {
      return res.status(400).json({
        success: false,
        message: 'El teléfono no puede superar los 30 caracteres.'
      });
    }

    if (datos.telefono && !/^[\d\s+\-().]{7,30}$/.test(datos.telefono)) {
      return res.status(400).json({
        success: false,
        message: 'El teléfono no es válido.'
      });
    }

    if (datos.asunto.length > 120) {
      return res.status(400).json({
        success: false,
        message: 'El asunto no puede superar los 120 caracteres.'
      });
    }

    if (datos.mensaje.length < 10 || datos.mensaje.length > 3000) {
      return res.status(400).json({
        success: false,
        message: 'El mensaje debe tener entre 10 y 3000 caracteres.'
      });
    }

    // Evitar caracteres de salto de línea en encabezados del correo.
    const nombreAsunto = datos.nombre.replace(/[\r\n]+/g, ' ').slice(0, 100);
    const asuntoCorreo = datos.asunto
      .replace(/[\r\n]+/g, ' ')
      .slice(0, 120);

    // 1. Guardar el mensaje con el modelo existente.
    await Contacto.create(datos);

    // 2. Obtener el correo de destino desde la configuración.
    const config = await Configuracion.getSingleton();
    const emailDestino = config?.emailContacto || process.env.DOCTOR_EMAIL;

    if (!emailDestino) {
      console.warn(
        '\nAVISO: No hay correo de destino configurado en el dashboard.'
      );
    } else {
      // 3. Preparar los valores seguros para el contenido HTML.
      const nombreHTML = escaparHTML(datos.nombre);
      const emailHTML = escaparHTML(datos.email);
      const telefonoHTML = escaparHTML(datos.telefono || 'No proporcionado');
      const asuntoHTML = escaparHTML(datos.asunto || 'Sin asunto');
      const mensajeHTML = escaparHTML(datos.mensaje).replace(/\n/g, '<br>');

      // 4. Configurar el servicio de correo.
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });

      const mailOptions = {
        from: `"Consultorio Dr. Martinez" <${process.env.EMAIL_USER}>`,
        to: emailDestino,
        replyTo: datos.email,
        subject: `Nueva consulta de ${nombreAsunto}: ${asuntoCorreo || 'Sin asunto'}`,
        text: [
          'Nueva consulta desde el sitio web',
          '',
          `Paciente: ${datos.nombre}`,
          `Correo: ${datos.email}`,
          `Telefono: ${datos.telefono || 'No proporcionado'}`,
          `Asunto: ${datos.asunto || 'Sin asunto'}`,
          '',
          'Mensaje:',
          datos.mensaje
        ].join('\n'),
        html: `
          <div style="font-family: Arial, sans-serif; color: #334155;">
            <h2 style="color: #0ea5e9;">Nueva consulta desde el sitio web</h2>
            <p><strong>Paciente:</strong> ${nombreHTML}</p>
            <p><strong>Correo del paciente:</strong>
              <a href="mailto:${emailHTML}">${emailHTML}</a>
            </p>
            <p><strong>Teléfono:</strong> ${telefonoHTML}</p>
            <p><strong>Asunto:</strong> ${asuntoHTML}</p>
            <hr style="border: 1px solid #e2e8f0; margin: 20px 0;" />
            <p><strong>Mensaje del paciente:</strong></p>
            <p style="background: #f8fafc; padding: 15px; border-radius: 8px; white-space: normal; font-style: italic; border-left: 4px solid #0ea5e9;">
              ${mensajeHTML}
            </p>
            <br />
            <p style="font-size: 13px; color: #64748b; background: #f0fdf4; padding: 10px; border-radius: 6px;">
              <strong>Nota:</strong> Al responder este correo, la respuesta
              se dirigirá automáticamente al correo del paciente:
              <strong>${emailHTML}</strong>.
            </p>
          </div>
        `
      };

      // 5. Enviar el correo sin perder el mensaje guardado si falla el envío.
      try {
        await transporter.sendMail(mailOptions);
        console.log(
          '\nCORREO ENVIADO AL DOCTOR (' + emailDestino +
          ') CON RESPUESTA A ' + datos.email
        );
      } catch (emailError) {
        console.error('\nERROR AL ENVIAR CORREO:', emailError.message);
      }
    }

    console.log('\nNUEVO MENSAJE DE CONTACTO (Guardado en BD):');
    console.log(`De: ${nombreAsunto} <${datos.email}>`);
    console.log(`Asunto: ${asuntoCorreo || '(sin asunto)'}`);
    console.log('');

    return res.status(201).json({
      success: true,
      message: 'Mensaje recibido. El Dr. Martínez te responderá en menos de 24h hábiles.'
    });

  } catch (err) {
    console.error('[contacto]', err);

    return res.status(500).json({
      success: false,
      message: 'Error al procesar el mensaje.'
    });
  }
});

module.exports = router;
