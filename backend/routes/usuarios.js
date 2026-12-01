const express = require('express');
const router = express.Router();
const Usuario = require('../models/Usuario');
const upload = require('../middleware/upload');
const cloudinary = require('../utils/cloudinary');
const Publicacion = require('../models/Publicacion');
const Comentario = require('../models/Comentario');
const { proteger } = require('../middleware/auth');

// Guard de admin definido Aqui mismo (no depende de middleware/admin.js)
function soloAdmin(req, res, next) {
    if (!req.usuario || req.usuario.rol !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Acceso exclusivo del administrador.'
        });
    }
    next();
}

// LISTAR USUARIOS (solo admin): GET /api/usuarios
router.get('/', proteger, soloAdmin, async (req, res) => {
    try {
        const usuarios = await Usuario.find().select('-password').sort({ createdAt: -1 });
        res.json({ success: true, items: usuarios, usuarios: usuarios });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// MIS LIKES (ids de publicaciones): GET /api/usuarios/me/likes
router.get('/me/likes', proteger, async (req, res) => {
    try {
        const pubs = await Publicacion.find({ likes: req.usuario._id }).select('_id');
        res.json({
            success: true,
            ids: pubs.map(function (p) { return String(p._id); })
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// MIS COMENTARIOS: GET /api/usuarios/me/comments
router.get('/me/comments', proteger, async (req, res) => {
    try {
        const comentarios = await Comentario.find({ usuario: req.usuario._id })
            .populate('publicacion', 'titulo slug')
            .sort({ createdAt: -1 });
        res.json({ success: true, comentarios: comentarios });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// MI PERFIL: GET /api/usuarios/me
router.get('/me', proteger, async (req, res) => {
    try {
        const usuario = await Usuario.findById(req.usuario._id).select('-password');
        if (!usuario) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        // Asegurar que esGoogle siempre viaje (fallback a false)
        const obj = usuario.toJSON();
        if (obj.esGoogle === undefined) obj.esGoogle = false;
        res.json({ success: true, usuario: obj });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// USUARIO POR ID (solo admin): GET /api/usuarios/:id
router.get('/:id', proteger, soloAdmin, async (req, res) => {
    try {
        const usuario = await Usuario.findById(req.params.id).select('-password');
        if (!usuario) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        res.json({ success: true, usuario: usuario });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// EDITAR MI PERFIL: PUT /api/usuarios/me
router.put('/me', proteger, async (req, res) => {
    try {
        if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
            return res.status(400).json({
                success: false,
                message: 'Los datos enviados no son válidos.'
            });
        }

        const { nombre, apellido, email, passwordActual, passwordNueva } = req.body;

        const camposTexto = { nombre, apellido, email, passwordActual, passwordNueva };

        for (const [campo, valor] of Object.entries(camposTexto)) {
            if (valor !== undefined && typeof valor !== 'string') {
                return res.status(400).json({
                    success: false,
                    message: `El campo ${campo} debe ser texto.`
                });
            }
        }

        if (nombre !== undefined && (nombre.trim().length < 2 || nombre.trim().length > 50)) {
            return res.status(400).json({
                success: false,
                message: 'El nombre debe tener entre 2 y 50 caracteres.'
            });
        }

        if (apellido !== undefined && (apellido.trim().length < 2 || apellido.trim().length > 50)) {
            return res.status(400).json({
                success: false,
                message: 'El apellido debe tener entre 2 y 50 caracteres.'
            });
        }

        if (email !== undefined) {
            const correo = email.trim();

            if (
                correo.length > 254 ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Ingresa un correo electrónico válido.'
                });
            }
        }

        if (passwordActual !== undefined && passwordActual.length > 128) {
            return res.status(400).json({
                success: false,
                message: 'La contraseña actual no es válida.'
            });
        }

        if (passwordNueva !== undefined &&
            (passwordNueva.length < 6 || passwordNueva.length > 128)) {
            return res.status(400).json({
                success: false,
                message: 'La nueva contraseña debe tener entre 6 y 128 caracteres.'
            });
        }

        const usuario = await Usuario.findById(req.usuario._id).select('+password');

        if (!usuario) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado.'
            });
        }

        if (nombre !== undefined) usuario.nombre = nombre.trim();
        if (apellido !== undefined) usuario.apellido = apellido.trim();

        if (email !== undefined) {
            const nuevoEmail = email.trim().toLowerCase();

            if (nuevoEmail !== usuario.email) {
                const existe = await Usuario.findOne({ email: nuevoEmail });

                if (existe) {
                    return res.status(400).json({
                        success: false,
                        message: 'Ese correo ya está registrado por otra cuenta.'
                    });
                }

                usuario.email = nuevoEmail;
            }
        }

        if (passwordNueva !== undefined) {
            if (!usuario.esGoogle) {
                if (!passwordActual) {
                    return res.status(400).json({
                        success: false,
                        message: 'Para cambiar la contraseña escribe tu contraseña actual.'
                    });
                }

                const correcta = await usuario.compararPassword(passwordActual);

                if (!correcta) {
                    return res.status(400).json({
                        success: false,
                        message: 'La contraseña actual no es correcta.'
                    });
                }
            }

            usuario.password = passwordNueva;
        }

        await usuario.save();

        return res.json({
            success: true,
            message: 'Perfil actualizado.',
            usuario: usuario.toJSON()
        });
    } catch (error) {
        console.error('Error interno al actualizar el perfil:', error);

        return res.status(500).json({
            success: false,
            message: 'No se pudo actualizar el perfil.'
        });
    }
});

// SUBIR AVATAR: POST /api/usuarios/avatar
function subirAvatarCloudinary(buffer) {
    return new Promise((resolve, reject) => {
        const flujo = cloudinary.uploader.upload_stream(
            {
                folder: 'avatares',
                resource_type: 'image',
                transformation: [
                    { width: 400, height: 400, crop: 'fill', gravity: 'face' },
                    { quality: 'auto', fetch_format: 'auto' }
                ]
            },
            (error, resultado) => {
                if (error) return reject(error);
                resolve(resultado);
            }
        );

        flujo.on('error', reject);
        flujo.end(buffer);
    });
}

function obtenerPublicIdAvatar(url) {
    try {
        const partes = new URL(url).pathname.split('/');
        const indiceUpload = partes.indexOf('upload');

        if (indiceUpload === -1) return null;

        let ruta = partes.slice(indiceUpload + 1);

        const indiceVersion = ruta.findIndex(parte => /^v\d+$/.test(parte));

        if (indiceVersion !== -1) {
            ruta = ruta.slice(indiceVersion + 1);
        } else {
            ruta = ruta.filter(parte => !parte.includes(',') && !parte.startsWith('c_'));
        }

        if (!ruta.length) return null;

        const ultimo = ruta.pop().replace(/\.[^.]+$/, '');

        return [...ruta, ultimo].join('/');
    } catch {
        return null;
    }
}

router.post('/avatar', proteger, upload.single('avatar'), async (req, res) => {
    let nuevoPublicId = null;

    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No se recibio ninguna imagen.'
            });
        }

        const usuario = await Usuario.findById(req.usuario._id);

        if (!usuario) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado.'
            });
        }

        const avatarAnterior = usuario.avatar;

        const resultado = await subirAvatarCloudinary(req.file.buffer);
        nuevoPublicId = resultado.public_id;

        usuario.avatar = resultado.secure_url;
        await usuario.save();

        // Eliminar el avatar anterior solo después de guardar el nuevo.
        if (avatarAnterior && avatarAnterior !== usuario.avatar) {
            const publicIdAnterior = obtenerPublicIdAvatar(avatarAnterior);

            if (publicIdAnterior) {
                try {
                    await cloudinary.uploader.destroy(publicIdAnterior, {
                        resource_type: 'image'
                    });
                } catch (error) {
                    console.error('No se pudo eliminar el avatar anterior:', error.message);
                }
            }
        }

        return res.json({
            success: true,
            avatar: usuario.avatar,
            usuario: usuario.toJSON()
        });
    } catch (error) {
        // Si falla el guardado, limpiar la imagen nueva para evitar archivos huérfanos.
        if (nuevoPublicId) {
            try {
                await cloudinary.uploader.destroy(nuevoPublicId, {
                    resource_type: 'image'
                });
            } catch (errorLimpieza) {
                console.error('No se pudo limpiar el avatar nuevo:', errorLimpieza.message);
            }
        }

        console.error('Error al subir avatar:', error);

        return res.status(500).json({
            success: false,
            message: 'No se pudo actualizar la imagen de perfil.'
        });
    }
});

// BANEAR USUARIO (solo admin): PUT /api/usuarios/:id/ban
router.put('/:id/ban', proteger, soloAdmin, async (req, res) => {
    try {
        const u = await Usuario.findById(req.params.id);
        if (!u) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        if (u._id.equals(req.usuario._id)) return res.status(400).json({ success: false, message: 'No puedes banear tu propia cuenta.' });
        u.baneado = true;
        await u.save();
        res.json({ success: true, message: 'Usuario baneado.' });
    } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// DESBANEAR USUARIO (solo admin): PUT /api/usuarios/:id/unban
router.put('/:id/unban', proteger, soloAdmin, async (req, res) => {
    try {
        const u = await Usuario.findById(req.params.id);
        if (!u) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        u.baneado = false;
        await u.save();
        res.json({ success: true, message: 'Usuario recuperado.' });
    } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// REGISTRAR INFRACCION (solo admin): POST /api/usuarios/:id/infracciones
router.post('/:id/infracciones', proteger, soloAdmin, async (req, res) => {
    try {
        const { motivo } = req.body || {};
        if (!motivo || !motivo.trim()) return res.status(400).json({ success: false, message: 'El motivo es obligatorio.' });
        const u = await Usuario.findById(req.params.id);
        if (!u) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        u.infracciones.push({ motivo: motivo.trim(), fecha: new Date(), por: req.usuario._id });
        await u.save();
        res.json({ success: true, message: 'Infraccion registrada.', infracciones: u.infracciones });
    } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// ELIMINAR USUARIO (solo admin): DELETE /api/usuarios/:id
router.delete('/:id', proteger, soloAdmin, async (req, res) => {
    try {
        const u = await Usuario.findById(req.params.id);
        if (!u) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        if (u._id.equals(req.usuario._id)) return res.status(400).json({ success: false, message: 'No puedes eliminar tu propia cuenta.' });
        if (u.rol === 'admin') return res.status(400).json({ success: false, message: 'No puedes eliminar a otro administrador.' });
        await Comentario.deleteMany({ usuario: u._id });
        await Usuario.deleteOne({ _id: u._id });
        res.json({ success: true, message: 'Usuario y sus comentarios eliminados.' });
    } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});
module.exports = router;