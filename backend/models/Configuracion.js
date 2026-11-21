const mongoose = require('mongoose');

const ConfiguracionSchema = new mongoose.Schema({
  whatsapp:        { type: String, default: '', trim: true },
  emailContacto:   { type: String, default: '', trim: true, lowercase: true },
  emailEmergencias:{ type: String, default: '', trim: true, lowercase: true },
  horario:         { type: String, default: '', trim: true },
  telefonoFijo:    { type: String, default: '', trim: true },
  fotos:           { type: Object, default: {} },
}, { timestamps: true });

ConfiguracionSchema.statics.getSingleton = async function () {
  let cfg = await this.findOne();
  if (!cfg) cfg = await this.create({});
  return cfg;
};

module.exports = mongoose.model('Configuracion', ConfiguracionSchema);