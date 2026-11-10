const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Asegurar que existan las carpetas
const uploadDir = path.join(__dirname, '../uploads');
const imagesDir = path.join(uploadDir, 'images');
const videosDir = path.join(uploadDir, 'videos');

[uploadDir, imagesDir, videosDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Configuración de almacenamiento
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, imagesDir);
        } else if (file.mimetype.startsWith('video/')) {
            cb(null, videosDir);
        } else {
            cb(new Error('Tipo de archivo no permitido'), null);
        }
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        const cleanName = file.originalname
            .replace(ext, '')
            .replace(/[^a-zA-Z0-9]/g, '-')
            .toLowerCase();
        cb(null, `${cleanName}-${uniqueSuffix}${ext}`);
    }
});

// Filtros de archivos
const fileFilter = (req, file, cb) => {
    const allowedImages = /jpeg|jpg|png|gif|webp/;
    const allowedVideos = /mp4|webm|mov|avi/;
    const extname = allowedImages.test(path.extname(file.originalname).toLowerCase()) ||
                    allowedVideos.test(path.extname(file.originalname).toLowerCase());
    const mimetype = file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/');

    if (mimetype && extname) {
        cb(null, true);
    } else {
        cb(new Error('Solo se permiten imágenes (jpg, png, gif, webp) y videos (mp4, webm, mov)'));
    }
};

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 50 * 1024 * 1024 // 50MB máximo
    },
    fileFilter: fileFilter
});

module.exports = upload;