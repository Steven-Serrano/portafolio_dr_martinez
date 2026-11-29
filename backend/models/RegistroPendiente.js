const mongoose = require('mongoose');

const registroPendienteSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    apellido: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true }, // Se guarda temporalmente, se hashea al crear el Usuario real
    codigo: { type: String, required: true },
    expira: { type: Date, required: true }
}, { timestamps: true });

// Índice TTL: MongoDB borra automaticamente los registros expirados despues de 10 minutos
registroPendienteSchema.index({ expira: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('RegistroPendiente', registroPendienteSchema);