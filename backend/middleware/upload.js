const multer = require('multer');
const path = require('path');

const formatosPermitidos = {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/webp': ['.webp'],
    'image/gif': ['.gif']
};

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    },
    fileFilter(req, file, callback) {
        const mime = file.mimetype.toLowerCase();
        const extension = path.extname(file.originalname).toLowerCase();
        const extensiones = formatosPermitidos[mime];

        if (!extensiones || !extensiones.includes(extension)) {
            const error = new Error('Formato no permitido. Usa JPG, PNG, WEBP o GIF.');
            error.statusCode = 415;
            return callback(error);
        }

        callback(null, true);
    }
});

module.exports = upload;
