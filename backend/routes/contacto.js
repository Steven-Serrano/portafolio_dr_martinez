const express = require('express');
const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { nombre, email, telefono, asunto, mensaje } = req.body || {};
    
    if (!nombre || !email || !mensaje) {
      return res.status(400).json({ 
        success: false, 
        message: 'Nombre, correo y mensaje son obligatorios.' 
      });
    }

    // Usamos concatenacion normal (+) en lugar de plantillas literales (`${}`) 
    // para evitar que PowerShell corrompa el archivo al generarlo.
    const telInfo = telefono ? ' tel: ' + telefono : '';
    
    console.log('\n📩 NUEVO MENSAJE DE CONTACTO:');
    console.log('   De: ' + nombre + ' <' + email + '>' + telInfo);
    console.log('   Asunto: ' + (asunto || '(sin asunto)'));
    console.log('   Mensaje:');
    console.log('   ' + mensaje);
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