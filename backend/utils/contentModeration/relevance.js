"use strict";

function normalize(value) {
    return String(value || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/https?:\/\/\S+|www\.\S+/gi, " ")
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

const TERMINOS_MEDICOS = [
    "ortopedia", "traumatologia", "fractura", "fracturas",
    "hueso", "huesos", "musculo", "musculos",
    "articulacion", "articulaciones", "rodilla", "rodillas",
    "cadera", "caderas", "tobillo", "tobillos",
    "pie", "pies", "columna", "espalda",
    "dolor", "lesion", "lesiones", "golpe",
    "inflamacion", "esguince", "luxacion",
    "cirugia", "operacion", "tratamiento", "tratamientos",
    "rehabilitacion", "terapia", "ejercicios",
    "diagnostico", "radiografia", "resonancia",
    "ecografia", "yeso", "ferula", "anestesia",
    "ponseti", "equinovaro", "caminar", "marcha",
    "cojera", "cojear", "crecimiento", "desarrollo",
    "bebe", "bebe", "nino", "nina", "hijo", "hija",
    "infantil", "pediatrico", "pediatrica",
    "deporte", "deportivo", "deportiva",
    "medico", "medica", "doctor", "doctora",
    "paciente", "consulta", "cita", "salud",
    "recuperacion", "prevencion", "articular"
];

const EXPRESIONES_POSITIVAS = [
    /\bgracias doctor\b/,
    /\bgracias doctora\b/,
    /\bexcelente doctor\b/,
    /\bexcelente doctora\b/,
    /\bmuy buen doctor\b/,
    /\bmuy buena doctora\b/,
    /\bbuena explicacion\b/,
    /\bexcelente explicacion\b/,
    /\bmuy interesante\b/,
    /\bmuchas gracias\b/,
    /\bfelicitaciones\b/,
    /\bgran profesional\b/,
    /\bque buen articulo\b/,
    /\bmuy buena atencion\b/,
    /\brecomiendo sus servicios\b/,
    /\bme gustaria recibir mas informacion\b/
];

const PUBLICIDAD = [
    /\bcompra(?:r|n)?\b/,
    /\bvendo\b/,
    /\bvendemos\b/,
    /\bventa de\b/,
    /\bcompre aqui\b/,
    /\bcomprame\b/,
    /\bpromocion(?:es)?\b/,
    /\boferta(?:s)?\b/,
    /\bdescuento(?:s)?\b/,
    /\baprovecha(?:r)?\b/,
    /\bsolo por hoy\b/,
    /\bdomicilios\b/,
    /\bdistribuidor(?:es)?\b/,
    /\bcontactame para comprar\b/,
    /\bservicios de marketing\b/,
    /\bvisita mi tienda\b/,
    /\bmi emprendimiento\b/,
    /\bte vendo\b/,
    /\bse vende\b/,
    /\bprecio especial\b/,
    /\bgratis si compras\b/
];

const TEMAS_AJENOS = [
    /\bvideojuegos?\b/,
    /\bplaystation\b/,
    /\bxbox\b/,
    /\bfortnite\b/,
    /\bminecraft\b/,
    /\broblox\b/,
    /\bpolitica\b/,
    /\belecciones\b/,
    /\bcandidato(?:s)?\b/,
    /\bcampana electoral\b/,
    /\bchisme(?:s)?\b/,
    /\bnovela(?:s)?\b/,
    /\bfamoso(?:s)?\b/,
    /\bquien gana el partido\b/,
    /\bresultado del partido\b/,
    /\bpartido de futbol\b/,
    /\bmusica\b/,
    /\bconcierto(?:s)?\b/
];

const PALABRAS_CONTEXTO = new Set([
    "el", "la", "los", "las", "de", "del", "un", "una",
    "unos", "unas", "que", "como", "cuando", "donde",
    "para", "por", "con", "sin", "sobre", "entre",
    "mi", "mis", "su", "sus", "me", "se", "lo", "le",
    "es", "son", "fue", "ser", "hay", "muy", "mas",
    "pero", "porque", "doctor", "doctora", "articulo"
]);

function resultado(action, category = null) {
    return { action, category, word: null };
}

function coincide(texto, patrones) {
    return patrones.some(pattern => {
        pattern.lastIndex = 0;
        return pattern.test(texto);
    });
}

function moderarPertinencia(value, publicacion = {}) {
    try {
        if (typeof value !== "string" || !value.trim()) {
            return resultado("review", "relevance_invalid_input");
        }

        if (value.length > 1000) {
            return resultado("block", "length");
        }

        const texto = normalize(value);

        const contexto = normalize([
            publicacion.titulo,
            publicacion.resumen,
            publicacion.categoria
        ].filter(Boolean).join(" "));

        // 1. Publicidad y mensajes comerciales explícitos.
        if (coincide(texto, PUBLICIDAD)) {
            return resultado("block", "advertising");
        }

        // 2. Enlaces múltiples: posible spam.
        const enlaces = value.match(/https?:\/\/\S+|www\.\S+/gi) || [];

        if (enlaces.length >= 2) {
            return resultado("block", "spam_links");
        }

        // 3. Enlace acompañado de una intención comercial.
        if (
            enlaces.length > 0 &&
            /\b(compra|vendo|venta|oferta|promocion|descuento|tienda|contactame)\b/.test(texto)
        ) {
            return resultado("block", "advertising");
        }

        // 4. Preguntas y comentarios claramente relacionados con salud.
        const tieneTemaMedico = TERMINOS_MEDICOS.some(termino =>
            new RegExp("\\b" + termino + "\\b").test(texto)
        );

        if (tieneTemaMedico) {
            return resultado("allow");
        }

        // 5. Comentarios positivos relacionados con el especialista.
        if (
            coincide(texto, EXPRESIONES_POSITIVAS) &&
            !/\bno\b.{0,30}\b(?:buena atencion|recomiendo sus servicios)\b/.test(texto)
        ) {
            return resultado("allow");
        }

        // 6. Comprobar relación con el título, resumen o categoría.
        const palabrasComentario = texto.split(/\s+/)
            .filter(p => p.length >= 4 && !PALABRAS_CONTEXTO.has(p));

        const palabrasContexto = new Set(
            contexto.split(/\s+/)
                .filter(p => p.length >= 4 && !PALABRAS_CONTEXTO.has(p))
        );

        const coincideConArticulo = palabrasComentario.some(p =>
            palabrasContexto.has(p)
        );

        if (coincideConArticulo && palabrasComentario.length > 0) {
            return resultado("allow");
        }

        // 7. Temas claramente ajenos al sitio.
        if (coincide(texto, TEMAS_AJENOS)) {
            return resultado("block", "off_topic");
        }

        // 8. No inventar una decisión cuando no hay suficiente contexto.
        return resultado("review", "relevance_uncertain");

    } catch (error) {
        console.error("[RELEVANCE]", error);
        return resultado("review", "relevance_error");
    }
}

module.exports = {
    moderarPertinencia,
    normalize
};
