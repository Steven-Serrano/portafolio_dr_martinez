const Publicacion = require('../models/Publicacion');
const Comentario = require('../models/Comentario');
const fs = require('fs');
const path = require('path');

// @desc    Obtener todas las publicaciones publicadas
// @route   GET /api/publicaciones
exports.obtenerPublicaciones = async (req, res) => {
    try {
        const { pagina = 1, limite = 50, categoria, buscar } = req.query;
        const filtro = { estado: 'publicado' };

        if (categoria) filtro.categoria = categoria;
        if (buscar) {
            filtro.$text = { $search: buscar };
        }

        const publicaciones = await Publicacion.find(filtro)
            .populate('autor', 'nombre apellido')
            .sort({ fechaPublicacion: -1 })
            .limit(limite * 1)
            .skip((pagina - 1) * limite);

        const total = await Publicacion.countDocuments(filtro);

        res.json({
            success: true,
            publicaciones,
            paginacion: {
                total,
                pagina: parseInt(pagina),
                paginas: Math.ceil(total / limite)
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al obtener publicaciones.',
            error: error.message
        });
    }
};

// @desc    Obtener una publicación por ID o slug
// @route   GET /api/publicaciones/:id
exports.obtenerPublicacion = async (req, res) => {
    try {
        const { id } = req.params;
        const filtro = id.match(/^[0-9a-fA-F]{24}$/)
            ? { _id: id, estado: 'publicado' }
            : { slug: id, estado: 'publicado' };

        const publicacion = await Publicacion.findOne(filtro)
            .populate('autor', 'nombre apellido');

        if (!publicacion) {
            return res.status(404).json({
                success: false,
                message: 'Publicación no encontrada.'
            });
        }

        publicacion.visitas += 1;
        await publicacion.save();

        const comentarios = await Comentario.find({
            publicacion: publicacion._id,
            activo: true
        })
            .populate('usuario', 'nombre apellido')
            .populate('respondidoPor', 'nombre apellido rol')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            publicacion,
            comentarios
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al obtener publicación.',
            error: error.message
        });
    }
};

// @desc    Crear publicación (admin)
// @route   POST /api/publicaciones
exports.crearPublicacion = async (req, res) => {
    try {
        const { titulo, contenido, resumen, categoria, estado, contenidoSensible, disclaimerMedico, videoEsIA } = req.body;
        
        const imagenes = [];
        if (req.files && req.files.imagenes) {
            req.files.imagenes.forEach(file => {
                imagenes.push({
                    url: `/uploads/images/${file.filename}`,
                    descripcion: ''
                });
            });
        }
        
        let video = null;
        if (req.files && req.files.video && req.files.video[0]) {
            video = `/uploads/videos/${req.files.video[0].filename}`;
        }

        if (imagenes.length === 0 && req.body.imagenesUrl) {
            try {
                const urls = JSON.parse(req.body.imagenesUrl);
                urls.forEach(url => imagenes.push({ url, descripcion: '' }));
            } catch (e) {}
        }
        if (!video && req.body.videoUrl) {
            video = req.body.videoUrl;
        }

        const publicacion = await Publicacion.create({
            titulo,
            contenido,
            resumen: resumen || contenido.substring(0, 200),
            categoria,
            estado: estado || 'borrador',
            autor: req.usuario._id,
            imagenes,
            video,
            contenidoSensible: contenidoSensible === 'true' || contenidoSensible === true,
            disclaimerMedico: disclaimerMedico || null,
            videoEsIA: videoEsIA === 'true' || videoEsIA === true
        });

        res.status(201).json({
            success: true,
            message: 'Publicación creada exitosamente.',
            publicacion
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al crear publicación.',
            error: error.message
        });
    }
};

// @desc    Actualizar publicación (admin) CON ARCHIVOS
// @route   PUT /api/publicaciones/:id
exports.actualizarPublicacion = async (req, res) => {
    try {
        const publicacion = await Publicacion.findById(req.params.id);

        if (!publicacion) {
            return res.status(404).json({
                success: false,
                message: 'Publicación no encontrada.'
            });
        }

        const { titulo, contenido, resumen, categoria, estado, contenidoSensible, disclaimerMedico, videoEsIA } = req.body;

        // Procesar nuevas imágenes
        const imagenes = [...(publicacion.imagenes || [])];
        if (req.files && req.files.imagenes) {
            req.files.imagenes.forEach(file => {
                imagenes.push({
                    url: `/uploads/images/${file.filename}`,
                    descripcion: ''
                });
            });
        }

        // Procesar nuevo video
        let video = publicacion.video;
        if (req.files && req.files.video && req.files.video[0]) {
            // Eliminar video anterior si existe
            if (publicacion.video && publicacion.video.startsWith('/uploads/')) {
                const oldPath = path.join(__dirname, '..', publicacion.video);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
            video = `/uploads/videos/${req.files.video[0].filename}`;
        }

        const datosActualizados = {
            titulo: titulo || publicacion.titulo,
            contenido: contenido || publicacion.contenido,
            resumen: resumen || publicacion.resumen,
            categoria: categoria || publicacion.categoria,
            estado: estado || publicacion.estado,
            imagenes,
            video,
            contenidoSensible: contenidoSensible !== undefined ? (contenidoSensible === 'true' || contenidoSensible === true) : publicacion.contenidoSensible,
            disclaimerMedico: disclaimerMedico !== undefined ? disclaimerMedico : publicacion.disclaimerMedico,
            videoEsIA: videoEsIA !== undefined ? (videoEsIA === 'true' || videoEsIA === true) : publicacion.videoEsIA
        };

        const actualizada = await Publicacion.findByIdAndUpdate(
            req.params.id,
            datosActualizados,
            { new: true, runValidators: true }
        );

        res.json({
            success: true,
            message: 'Publicación actualizada.',
            publicacion: actualizada
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al actualizar.',
            error: error.message
        });
    }
};

// @desc    Eliminar publicación (admin)
// @route   DELETE /api/publicaciones/:id
exports.eliminarPublicacion = async (req, res) => {
    try {
        const publicacion = await Publicacion.findById(req.params.id);

        if (!publicacion) {
            return res.status(404).json({
                success: false,
                message: 'Publicación no encontrada.'
            });
        }

        // Eliminar archivos físicos
        if (publicacion.imagenes) {
            publicacion.imagenes.forEach(img => {
                if (img.url && img.url.startsWith('/uploads/')) {
                    const filePath = path.join(__dirname, '..', img.url);
                    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
                }
            });
        }
        if (publicacion.video && publicacion.video.startsWith('/uploads/')) {
            const videoPath = path.join(__dirname, '..', publicacion.video);
            if (fs.existsSync(videoPath)) fs.unlinkSync(videoPath);
        }

        await publicacion.deleteOne();
        await Comentario.deleteMany({ publicacion: req.params.id });

        res.json({
            success: true,
            message: 'Publicación eliminada.'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al eliminar.',
            error: error.message
        });
    }
};

// @desc    Toggle like en publicación
// @route   POST /api/publicaciones/:id/like
exports.toggleLike = async (req, res) => {
    try {
        const publicacion = await Publicacion.findById(req.params.id);
        if (!publicacion) {
            return res.status(404).json({ success: false, message: 'Publicación no encontrada.' });
        }

        const usuarioId = req.usuario._id;
        const index = publicacion.likes.indexOf(usuarioId);

        if (index === -1) {
            publicacion.likes.push(usuarioId);
        } else {
            publicacion.likes.splice(index, 1);
        }

        await publicacion.save();

        res.json({
            success: true,
            likes: publicacion.likes.length,
            liked: index === -1
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error al dar like.', error: error.message });
    }
};

// @desc    Obtener todas las publicaciones (admin - incluye borradores)
// @route   GET /api/publicaciones/admin/todas
exports.obtenerTodasAdmin = async (req, res) => {
    try {
        const publicaciones = await Publicacion.find()
            .populate('autor', 'nombre apellido')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            publicaciones
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al obtener publicaciones.',
            error: error.message
        });
    }
};

// @desc    Obtener una publicación para editar (admin)
// @route   GET /api/publicaciones/admin/:id
exports.obtenerParaEditar = async (req, res) => {
    try {
        const publicacion = await Publicacion.findById(req.params.id)
            .populate('autor', 'nombre apellido');

        if (!publicacion) {
            return res.status(404).json({
                success: false,
                message: 'Publicación no encontrada.'
            });
        }

        res.json({
            success: true,
            publicacion
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al obtener publicación.',
            error: error.message
        });
    }
};