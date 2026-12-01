const express = require('express');
const multer = require('multer');
const path = require('path');
const cloudinary = require('../utils/cloudinary');
const { proteger, soloAdmin } = require('../middleware/auth');

const router = express.Router();

const TAMANO_MAXIMO = 2 * 1024 * 1024 * 1024;
const MAXIMO_ARCHIVOS = 20;

const formatosPermitidos = {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/jpg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/webp': ['.webp'],
    'image/gif': ['.gif'],
    'video/mp4': ['.mp4'],
    'video/webm': ['.webm'],
    'video/quicktime': ['.mov']
};

// Almacenamiento mediante transmisión directa a Cloudinary.
// No guarda archivos en el disco ni acumula el archivo completo en RAM.
const almacenamientoCloudinary = {
    _handleFile(req, file, callback) {
        const esVideo = file.mimetype.startsWith('video/');

        const opciones = {
            folder: 'dr-martinez',
            resource_type: esVideo ? 'video' : 'image'
        };

        if (esVideo) {
            opciones.chunk_size = 6 * 1024 * 1024;

            opciones.timeout = 600000;
        }

        let finalizado = false;

        const terminar = (error, resultado) => {
            if (finalizado) return;
            finalizado = true;

            if (error) return callback(error);

            callback(null, {
                url: resultado.secure_url,
                public_id: resultado.public_id,
                resource_type: resultado.resource_type,
                format: resultado.format,
                bytes: resultado.bytes,
                originalname: file.originalname
            });
        };

        try {
            const flujoCloudinary = esVideo
                ? cloudinary.uploader.upload_chunked_stream(opciones, terminar)
                : cloudinary.uploader.upload_stream(opciones, terminar);

            flujoCloudinary.on('error', error => terminar(error));

            file.stream.on('error', error => terminar(error));

            file.stream.pipe(flujoCloudinary);
        } catch (error) {
            terminar(error);
        }
    },

    _removeFile(req, file, callback) {
        if (!file.public_id) return callback(null);

        cloudinary.uploader.destroy(
            file.public_id,
            { resource_type: file.resource_type },
            callback
        );
    }
};

const upload = multer({
    storage: almacenamientoCloudinary,
    limits: {
        fileSize: TAMANO_MAXIMO,
        files: MAXIMO_ARCHIVOS,
        parts: MAXIMO_ARCHIVOS
    },
    fileFilter(req, file, callback) {
        const mime = file.mimetype.toLowerCase();
        const extension = path.extname(file.originalname).toLowerCase();
        const extensiones = formatosPermitidos[mime];

        if (!extensiones || !extensiones.includes(extension)) {
            const error = new Error(
                'Formato no permitido. Usa JPG, PNG, WEBP, GIF, MP4, WEBM o MOV.'
            );
            error.statusCode = 415;
            return callback(error);
        }

        callback(null, true);
    }
});

function manejarSubida(middleware) {
    return (req, res, next) => {
        middleware(req, res, error => {
            if (!error) return next();

            if (error instanceof multer.MulterError) {
                const limiteExcedido = error.code === 'LIMIT_FILE_SIZE';

                return res.status(limiteExcedido ? 413 : 400).json({
                    success: false,
                    message: limiteExcedido
                        ? 'El archivo supera el límite permitido de 2 GB.'
                        : 'No se pudo procesar la subida. Comprueba los archivos seleccionados.'
                });
            }

            const status = error.statusCode || 502;

            return res.status(status).json({
                success: false,
                message: status === 415
                    ? error.message
                    : 'No se pudo subir el archivo a Cloudinary.'
            });
        });
    };
}

// Subida individual: imágenes o videos.
router.post(
    '/',
    proteger,
    soloAdmin,
    manejarSubida(upload.single('file')),
    (req, res) => {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No se proporcionó ningún archivo.'
            });
        }

        return res.status(201).json({
            success: true,
            url: req.file.url,
            public_id: req.file.public_id,
            filename: req.file.originalname
        });
    }
);

// Subida múltiple: utilizada por el servicio de galería.
router.post(
    '/multiple',
    proteger,
    soloAdmin,
    manejarSubida(upload.array('files', MAXIMO_ARCHIVOS)),
    (req, res) => {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No se proporcionaron archivos.'
            });
        }

        return res.status(201).json({
            success: true,
            files: req.files.map(file => ({
                url: file.url,
                public_id: file.public_id,
                filename: file.originalname
            }))
        });
    }
);

module.exports = router;
