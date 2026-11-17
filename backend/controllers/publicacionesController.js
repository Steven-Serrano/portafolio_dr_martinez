const Publicacion = require('../models/Publicacion');

exports.listar = async function (req, res) {
    try {
        const query = {};
        if (!req.usuario || req.usuario.rol !== 'admin') {
            query.estado = 'publicado';
        } else if (req.query && req.query.estado) {
            query.estado = req.query.estado;
        }
        if (req.query && req.query.categoria) query.categoria = req.query.categoria;
        if (req.query && req.query.search) {
            query.$text = { $search: req.query.search };
        }
        const items = await Publicacion.find(query)
            .populate('autor', 'nombre apellido email')
            .sort({ fechaPublicacion: -1 });
        res.json({ success: true, items: items });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.obtenerPorSlug = async function (req, res) {
    try {
        const p = await Publicacion.findOne({ slug: req.params.slug })
            .populate('autor', 'nombre apellido email');
        if (!p) return res.status(404).json({ success: false, message: 'Publicacion no encontrada.' });
        p.visitas = (p.visitas || 0) + 1;
        await p.save();
        res.json({ success: true, publicacion: p });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.crear = async function (req, res) {
    try {
        if (!req.usuario || req.usuario.rol !== 'admin') {
            return res.status(403).json({ success: false, message: 'Solo el administrador puede publicar.' });
        }
        const data = Object.assign({}, req.body);
        data.autor = req.usuario._id;
        if (!data.estado) data.estado = 'publicado';
        if (Array.isArray(data.imagenes)) {
            data.imagenes = data.imagenes.filter(function (i) { return i && i.url; });
        }
        const pub = await Publicacion.create(data);
        const poblada = await Publicacion.findById(pub._id).populate('autor', 'nombre apellido email');
        res.status(201).json({ success: true, message: 'Publicacion creada.', publicacion: poblada });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, details: error.errors || null });
    }
};

exports.actualizar = async function (req, res) {
    try {
        if (!req.usuario || req.usuario.rol !== 'admin') {
            return res.status(403).json({ success: false, message: 'Solo el administrador puede editar.' });
        }
        const data = Object.assign({}, req.body);
        delete data.autor;
        if (Array.isArray(data.imagenes)) {
            data.imagenes = data.imagenes.filter(function (i) { return i && i.url; });
        }
        const pub = await Publicacion.findByIdAndUpdate(req.params.id, data, { new: true })
            .populate('autor', 'nombre apellido email');
        if (!pub) return res.status(404).json({ success: false, message: 'Publicacion no encontrada.' });
        res.json({ success: true, message: 'Publicacion actualizada.', publicacion: pub });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.eliminar = async function (req, res) {
    try {
        if (!req.usuario || req.usuario.rol !== 'admin') {
            return res.status(403).json({ success: false, message: 'Solo el administrador puede eliminar.' });
        }
        const pub = await Publicacion.findByIdAndDelete(req.params.id);
        if (!pub) return res.status(404).json({ success: false, message: 'Publicacion no encontrada.' });
        res.json({ success: true, message: 'Publicacion eliminada.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.toggleLike = async function (req, res) {
    try {
        if (!req.usuario) return res.status(401).json({ success: false, message: 'Debes iniciar sesion.' });
        const pub = await Publicacion.findById(req.params.id);
        if (!pub) return res.status(404).json({ success: false, message: 'Publicacion no encontrada.' });
        const idx = pub.likes.indexOf(req.usuario._id);
        if (idx >= 0) pub.likes.splice(idx, 1); else pub.likes.push(req.usuario._id);
        await pub.save();
        res.json({ success: true, liked: idx < 0, count: pub.likes.length });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.obtenerLikes = async function (req, res) {
    try {
        const pub = await Publicacion.findById(req.params.id);
        if (!pub) return res.status(404).json({ success: false, message: 'Publicacion no encontrada.' });
        let liked = false;
        if (req.usuario && req.usuario._id) {
            liked = pub.likes.indexOf(req.usuario._id) >= 0;
        }
        res.json({ success: true, liked: liked, count: (pub.likes || []).length });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};