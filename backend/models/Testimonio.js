const mongoose = require('mongoose');
const testimonioSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true, maxlength: 80 },
  ciudad: { type: String, default: '', trim: true, maxlength: 60 },
  texto: { type: String, required: true, trim: true, maxlength: 600 },
  estrellas: { type: Number, min: 1, max: 5, default: 5 },
  consentimiento: { type: Boolean, default: false },
  aprobado: { type: Boolean, default: false },
  creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' }
}, { timestamps: true });
testimonioSchema.index({ aprobado: 1, createdAt: -1 });
module.exports = mongoose.model('Testimonio', testimonioSchema);