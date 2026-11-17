const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { proteger } = require('../middleware/auth');

router.post('/', proteger, upload.single('file'), function(req, res) {
    if (!req.file) {
        return res.status(400).json({ success: false, message: 'No se recibio ningun archivo.' });
    }
    const host = req.protocol + '://' + req.get('host');
    const url = host + '/uploads/' + req.file.filename;
    res.json({
        success: true,
        url: url,
        filename: req.file.filename,
        mimetype: req.file.mimetype,
        size: req.file.size
    });
});

router.post('/multiple', proteger, upload.array('files', 10), function(req, res) {
    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ success: false, message: 'No se recibieron archivos.' });
    }
    const host = req.protocol + '://' + req.get('host');
    const urls = req.files.map(function (f) {
        return { url: host + '/uploads/' + f.filename, filename: f.filename, mimetype: f.mimetype };
    });
    res.json({ success: true, files: urls });
});

router.use(function (err, req, res, next) {
    if (err && err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ success: false, message: 'Archivo demasiado grande (max 2GB).' });
    }
    if (err) {
        return res.status(400).json({ success: false, message: err.message });
    }
    next();
});

module.exports = router;