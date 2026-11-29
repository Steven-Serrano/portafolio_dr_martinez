const mongoose = require('mongoose');

// Preguntas base: el CMS nunca queda vacio y el sitio siempre tiene contenido.
const FAQS_BASE = [
  { q: 'A que edad se puede empezar el tratamiento Ponseti?', a: 'Lo ideal es iniciar en las primeras semanas de vida, cuando los tejidos del bebe son mas flexibles. Mientras antes comience el yesado seriado, menores seran el numero de yesos y la probabilidad de necesitar cirugia. Incluso si tu hijo ya tiene meses o años, igual hay opciones de correccion: traiganlo a valoracion.' },
  { q: 'El yeso le duele a mi bebe?', a: 'No. El yeso Ponseti no duele: corrige de forma gradual y respetuosa con las articulaciones. Lo normal es que el bebe continue con su vida normal, coma y duerma bien. Si notas que el yeso aprieta demasiado, que los deditos se ponen morados o muy hinchados, consultanos de inmediato.' },
  { q: 'Mi hijo necesitara cirugia?', a: 'En la gran mayoria de los casos NO. El metodo Ponseti corrige el pie equinovaro solo con yesos seriados y, en algunos casos, una tenotomia percutanea del tendon de Aquiles, que es un procedimiento minimo de pocos minutos. La cirugia extensa queda reservada para casos muy especificos o tardios.' },
  { q: 'Cuanto dura el tratamiento completo?', a: 'La fase de yesos suele tomar entre 5 y 7 semanas (un yeso por semana). Despues viene la fase de mantenimiento con ferula de abduccion: tiempo completo los primeros 3 meses y luego solo para dormir hasta los 4 o 5 años. Esa ferula es la que evita que el pie se devuelva: no abandonarla es la clave del exito.' },
  { q: 'Que hago si el yeso se moja, se afloja o se rompe?', a: 'Contactanos el mismo dia por WhatsApp o telefono. Un yeso flojo o humedo pierde su funcion correctiva y puede rozar la piel. No intenten ajustarlo en casa ni lo cubran con cintas: nosotros lo cambiamos en consultorio sin costo adicional dentro del plan de tratamiento.' },
  { q: 'Las fracturas de los niños sanan mas rapido que las de los adultos?', a: 'Si. El hueso pediatrico tiene un periostio grueso y gran capacidad de remodelacion, por eso consolida mas rapido y tolera ciertas desviaciones que en un adulto serian inaceptables. Pero ojo: las lesiones de la placa de crecimiento (fisis) si requieren vigilancia, porque pueden alterar el crecimiento futuro.' },
  { q: 'Cuando debo consultar por pie plano?', a: 'El pie plano es fisiologico (normal) hasta los 3 o 4 años por la grasa plantar y la laxitud ligamentaria. Debes consultar si despues de esa edad el pie sigue totalmente plano, si hay dolor, si el niño se cansa al caminar, si cae mucho o si el plano es rigido (no se forma el arco ni de puntillas).' },
  { q: 'La mochila escolar puede causar escoliosis?', a: 'No. La mochila pesada no produce escoliosis estructural, que es una deformidad de origen propio de la columna. Lo que si causa es dolor muscular y malas posturas. Regla practica: que no supere el 10-15 por ciento del peso del niño, con las dos correas puestas y pegada a la espalda.' },
  { q: 'Atienden por EPS, medicina prepagada o particular?', a: 'Atendemos pacientes particulares y por varias aseguradoras segun la sede y la semana de atencion. Escribenos por WhatsApp indicando tu EPS o plan y la ciudad donde quieres la cita, y te confirmamos disponibilidad y requisitos de autorizacion.' },
  { q: 'En que ciudades atiende el doctor actualmente?', a: 'El doctor rota entre Barranquilla, Garzón (Huila), Montería y Santa Marta segun su agenda quirurgica y de consulta. En la parte superior del sitio siempre aparece la ciudad donde esta esta semana y hasta que fecha, para que agendes con confianza.' }
];

const ConfiguracionSchema = new mongoose.Schema({
  whatsapp:         { type: String, default: '', trim: true },
  emailContacto:    { type: String, default: '', trim: true, lowercase: true },
  emailEmergencias: { type: String, default: '', trim: true, lowercase: true },
  horario:          { type: String, default: '', trim: true },
  telefonoFijo:     { type: String, default: '', trim: true },
  fotos:            { type: Object, default: {} },
  inicioCarrera:    { type: Date, default: null },
  faqs:             { type: [{ q: String, a: String }], default: undefined }
}, { timestamps: true });

ConfiguracionSchema.statics.getSingleton = async function () {
  let cfg = await this.findOne();
  if (!cfg) {
    cfg = await this.create({ faqs: FAQS_BASE });
  } else if (!Array.isArray(cfg.faqs) || cfg.faqs.length === 0) {
    // Si nunca se sembraron o quedaron vacias, restauramos las base.
    cfg.faqs = FAQS_BASE;
    await cfg.save();
  }
  return cfg;
};

module.exports = mongoose.model('Configuracion', ConfiguracionSchema);