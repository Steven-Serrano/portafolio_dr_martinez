const mongoose = require('mongoose');

const ContactoSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  telefono: { type: String, trim: true },
  asunto: { type: String, trim: true },
  mensaje: { type: String, required: true },
  leido: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Contacto', ContactoSchema);