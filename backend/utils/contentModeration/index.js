"use strict";

const WORDS = require("./words");
const PATTERNS = require("./patterns");
const { moderarPertinencia } = require("./relevance");
const { Profanease } = require("profanease");
const spanishPack = require("profanease/langs/es");

const filtroProfanease = new Profanease({
    languages: [spanishPack.default || spanishPack],
    normalize: "aggressive",
    list: [
        ...WORDS.insults,
        ...WORDS.profanity,
        ...WORDS.colombian,
        ...WORDS.abbreviations,
        ...WORDS.sensitive
    ]
});

function normalize(value) {
    return String(value || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        // Elimina signos usados para separar letras: i.d.i.o.t.a
        .replace(/([a-z0-9])[^a-z0-9\s]+(?=[a-z0-9])/g, "$1")
        // Reduce repeticiones exageradas sin alterar rr, ll, etc.
        .replace(/([a-z])\1{2,}/g, "$1")
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

const crearSet = valores =>
    new Set((valores || []).map(normalize).filter(Boolean));

const prohibidas = crearSet([
    ...WORDS.insults,
    ...WORDS.profanity,
    ...WORDS.colombian,
    ...WORDS.abbreviations,
    ...WORDS.sensitive
]);

const frases = (WORDS.phrases || [])
    .map(normalize)
    .filter(Boolean);

function contieneFrase(texto, frase) {
    const escapada = frase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp("(^|\\s)" + escapada + "(?=\\s|$)").test(texto);
}

function moderateContent(value, publication = {}) {
    try {
        if (typeof value !== "string" || !value.trim()) {
            return {
                action: "allow",
                category: null,
                word: null
            };
        }

        if (value.length > 1000) {
            return {
                action: "block",
                category: "length",
                word: null
            };
        }

        const texto = normalize(value);
        const textoEvasion = texto
            .replace(/[01345678@]/g, caracter => ({
                "0": "o",
                "1": "i",
                "3": "e",
                "4": "a",
                "5": "s",
                "6": "g",
                "7": "t",
                "8": "b",
                "@": "a"
            })[caracter])
            .replace(/\b(?:[a-z0-9]\s+){2,}[a-z0-9]\b/g, grupo =>
                grupo.replace(/\s+/g, "")
            )
            .replace(/([a-z])\1{2,}/g, "$1");

        // Primera capa: diccionario español y palabras personalizadas.
        const resultadoProfanease = filtroProfanease.analyze(value);

        if (resultadoProfanease.isProfane) {
            return {
                action: "block",
                category: "profanity_library",
                word: null
            };
        }
        // Amenazas explicitas.
        for (const pattern of PATTERNS.threats || []) {
            pattern.lastIndex = 0;

            if (pattern.test(texto) || pattern.test(textoEvasion)) {
                return {
                    action: "block",
                    category: "threat",
                    word: null
                };
            }
        }

        // Criticas negativas al doctor o al servicio.
        for (const pattern of PATTERNS.serviceCriticism || []) {
            pattern.lastIndex = 0;

            if (pattern.test(texto) || pattern.test(textoEvasion)) {
                return {
                    action: "block",
                    category: "service_criticism",
                    word: null
                };
            }
        }

        // Acusaciones graves: requieren moderacion y no se publican.
        for (const pattern of PATTERNS.seriousAccusations || []) {
            pattern.lastIndex = 0;

            if (pattern.test(texto) || pattern.test(textoEvasion)) {
                return {
                    action: "block",
                    category: "serious_accusation",
                    word: null
                };
            }
        }
        // Ataques personales y expresiones denigrantes.
        for (const frase of frases) {
            if (contieneFrase(texto, frase) || contieneFrase(textoEvasion, frase)) {
                return {
                    action: "block",
                    category: "personal_attack",
                    word: frase
                };
            }
        }

        for (const pattern of PATTERNS.directedAbuse || []) {
            pattern.lastIndex = 0;

            if (pattern.test(texto) || pattern.test(textoEvasion)) {
                return {
                    action: "block",
                    category: "personal_attack",
                    word: null
                };
            }
        }
        // Groserias, insultos y terminos sensibles:
        // no hay excepciones por listas blancas.
        const tokens = textoEvasion.split(/\s+/).filter(Boolean);

        for (const token of tokens) {
            if (prohibidas.has(token)) {
                return {
                    action: "block",
                    category: "offensive_language",
                    word: token
                };
            }
        }

        const relevancia = moderarPertinencia(value, publication);

        if (relevancia.action !== "allow") {
            return relevancia;
        }

        return {
            action: "allow",
            category: null,
            word: null
        };

    } catch (error) {
        console.error("[MODERATION]", error);
        // Si falla la moderacion, el comentario no se publica.
        return {
            action: "review",
            category: "moderation_error",
            word: null
        };
    }
}

function esApropiado(value, publication = {}) {
    const resultado = moderateContent(value, publication);

    return {
        ok: resultado.action === "allow",
        ...resultado
    };
}

module.exports = {
    moderateContent,
    esApropiado,
    normalize
};