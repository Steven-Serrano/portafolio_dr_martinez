const express = require('express');
const router = express.Router();
const multer = require('multer');
const cloudinary = require('../utils/cloudinary');

// Configurar multer para guardar en memoria (no en disco)
const upload = multer({ storage: multer.memoryStorage() });

router.post('/', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No se proporciono ningun archivo.' });
    }

    // Convertir el buffer del archivo a base64 para Cloudinary
    const b64 = Buffer.from(req.file.buffer).toString('base64');
    const dataURI = `data:${req.file.mimetype};base64,${b64}`;

    // Subir a Cloudinary
    const result = await cloudinary.uploader.upload(dataURI, {
      folder: 'dr-martinez', // Carpeta organizada en tu nube
      resource_type: 'auto', // Detecta automaticamente si es imagen o video
    });

    console.log('\n✅ ARCHIVO SUBIDO A CLOUDINARY:');
    console.log('   URL:', result.secure_url);
    console.log('   Tipo:', result.resource_type);

    res.json({ 
      success: true, 
      url: result.secure_url,
      public_id: result.public_id 
    });
  } catch (error) {
    console.error('\n❌ ERROR AL SUBIR A CLOUDINARY:', error.message);
    res.status(500).json({ success: false, error: 'Error al subir el archivo a la nube.' });
  }
});

module.exports = router;