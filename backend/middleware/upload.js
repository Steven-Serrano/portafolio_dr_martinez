const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: function (req, file, cb) { cb(null, uploadDir); },
    filename: function (req, file, cb) {
        const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
        const name = Date.now() + '-' + Math.round(Math.random() * 1e6) + ext;
        cb(null, name);
    }
});

const fileFilter = function (req, file, cb) {
    const allowedImg = ['image/jpeg','image/jpg','image/png','image/webp','image/gif'];
    const allowedVid = ['video/mp4','video/webm','video/quicktime','video/x-msvideo','video/x-matroska'];
    const all = allowedImg.concat(allowedVid);
    if (all.indexOf(file.mimetype) !== -1) {
        cb(null, true);
    } else {
        cb(new Error('Tipo de archivo no soportado: ' + file.mimetype), false);
    }
};

module.exports = multer({
    storage: storage,
    limits: { fileSize: 2 * 1024 * 1024 * 1024 },
    fileFilter: fileFilter
});