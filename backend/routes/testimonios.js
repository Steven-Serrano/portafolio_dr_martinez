const express = require('express');
const router = express.Router();
const Testimonio = require('../models/Testimonio');
const { proteger } = require('../middleware/auth');
function soloAdmin(req, res, next) { if (!req.usuario || req.usuario.rol !== 'admin') return res.status(403).json({ success: false, message: 'Solo el administrador.' }); next(); }

router.get('/', async (req, res) => { try { const items = await Testimonio.find({ aprobado: true, consentimiento: true }).sort({ createdAt: -1 }); res.json({ success: true, items }); } catch (e) { res.status(500).json({ success: false, message: e.message }); } });
router.get('/todos', proteger, soloAdmin, async (req, res) => { try { const items = await Testimonio.find().sort({ createdAt: -1 }); res.json({ success: true, items }); } catch (e) { res.status(500).json({ success: false, message: e.message }); } });
router.post('/', proteger, soloAdmin, async (req, res) => { try { const t = await Testimonio.create(Object.assign({}, req.body, { creadoPor: req.usuario._id })); res.status(201).json({ success: true, item: t }); } catch (e) { res.status(400).json({ success: false, message: e.message }); } });
router.put('/:id', proteger, soloAdmin, async (req, res) => { try { const t = await Testimonio.findByIdAndUpdate(req.params.id, req.body, { new: true }); if (!t) return res.status(404).json({ success: false, message: 'No encontrado.' }); res.json({ success: true, item: t }); } catch (e) { res.status(400).json({ success: false, message: e.message }); } });
router.patch('/:id/aprobar', proteger, soloAdmin, async (req, res) => { try { const t = await Testimonio.findById(req.params.id); if (!t) return res.status(404).json({ success: false, message: 'No encontrado.' }); t.aprobado = !t.aprobado; await t.save(); res.json({ success: true, item: t }); } catch (e) { res.status(400).json({ success: false, message: e.message }); } });
router.delete('/:id', proteger, soloAdmin, async (req, res) => { try { await Testimonio.findByIdAndDelete(req.params.id); res.json({ success: true }); } catch (e) { res.status(400).json({ success: false, message: e.message }); } });
module.exports = router;