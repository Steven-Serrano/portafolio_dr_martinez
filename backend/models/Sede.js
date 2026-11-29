const mongoose = require('mongoose');

const sedeSchema = new mongoose.Schema({
    ciudad: {
        type: String,
        required: [true, 'La ciudad es obligatoria'],
        trim: true,
        maxlength: 60
    },
    lugar: {
        type: String,
        default: '',
        trim: true,
        maxlength: 120
    },
    direccion: {
        type: String,
        default: '',
        trim: true,
        maxlength: 160
    },
    mapUrl: {
        type: String,
        default: '',
        trim: true,
        maxlength: 500
    },
    fechaInicio: {
        type: Date,
        required: [true, 'Indica la fecha de inicio']
    },
    fechaFin: {
        type: Date,
        required: [true, 'Indica la fecha de fin']
    },
    nota: {
        type: String,
        default: '',
        maxlength: 200
    },
    activa: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

sedeSchema.index({ activa: 1, fechaInicio: -1 });

module.exports = mongoose.model('Sede', sedeSchema);