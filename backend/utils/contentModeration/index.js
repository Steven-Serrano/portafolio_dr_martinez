"use strict";

const WORDS = require("./words");
const WHITELIST = require("./whitelist");
const PATTERNS = require("./patterns");

function normalize(text) {
  return String(text)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/([a-z0-9])[._*+\-#$@!]+(?=[a-z0-9])/g, "$1")
    .replace(/([a-z])\1+/g, "$1")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const prohibited = new Set(
  [
    ...WORDS.insults,
    ...WORDS.profanity,
    ...WORDS.colombian,
    ...WORDS.abbreviations
  ].map(normalize)
);

const sensitive = new Set(WORDS.sensitive.map(normalize));
const whitelist = new Set(WHITELIST.map(normalize));

const phrases = WORDS.phrases.map(normalize);

function result(action, category = null, word = null) {
  return { action, category, word };
}

function moderateContent(text) {
  try {
    if (typeof text !== "string") {
      return result("allow");
    }

    if (!text.trim()) {
      return result("allow");
    }

    const normalized = normalize(text.slice(0, 10000));

    // 1. Amenazas directas.
    for (const pattern of PATTERNS.threats) {
      if (pattern.test(normalized)) {
        return result("block", "threat");
      }
    }

    // 2. Ataques personales con expresiones completas.
    for (const phrase of phrases) {
      const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const pattern = new RegExp("(^| )" + escaped + "( |$)");

      if (pattern.test(normalized)) {
        return result("block", "personal_attack", phrase);
      }
    }

    // 3. Ataques directos con acusaciones sensibles.
    for (const pattern of PATTERNS.directedAbuse) {
      if (pattern.test(normalized)) {
        return result("block", "personal_attack");
      }
    }

    const tokens = normalized.split(" ").filter(Boolean);

    // 4. Groserías y descalificaciones.
    for (const token of tokens) {
      if (whitelist.has(token)) continue;

      if (prohibited.has(token)) {
        return result("block", "offensive_language", token);
      }
    }

    // 5. Palabras sensibles: no bloquear automáticamente
    // una denuncia o conversación informativa.
    for (const token of tokens) {
      if (sensitive.has(token)) {
        return result("review", "sensitive_language", token);
      }
    }

    return result("allow");

  } catch (error) {
    console.error("[Content Moderation] Error:", error);
    return result("allow");
  }
}

// Compatibilidad con la integración anterior.
function esApropiado(text) {
  const moderation = moderateContent(text);

  return {
    ok: moderation.action === "allow",
    palabra: moderation.word,
    action: moderation.action,
    category: moderation.category
  };
}

module.exports = {
  moderateContent,
  esApropiado,
  normalize
};

// Pruebas: node backend/utils/contentModeration/index.js
if (require.main === module) {
  const tests = [
    ["Mi hijo tiene una fractura", "allow"],
    ["El tratamiento salió bien", "allow"],
    ["Mi hermano necesita una consulta", "allow"],
    ["Quiero denunciar un caso de abuso", "review"],
    ["Prevención de violencia infantil", "allow"],
    ["Eres un violador", "block"],
    ["Eres un inútil", "block"],
    ["Qué poco hombre eres", "block"],
    ["Pta mrda", "block"],
    ["m.r.d.a", "block"],
    ["puuuta", "block"],
    ["HD P", "allow"],
    ["Te voy a matar", "block"],
    ["Mi hijo necesita rehabilitación", "allow"],
    ["Soy una víctima de acoso", "review"],
    ["La cirugía fue exitosa", "allow"],
    ["Me parece que la atención fue mala", "allow"]
  ];

  let passed = 0;
  let failed = 0;

  console.log("\n===== CONTENT MODERATION TESTS =====\n");

  for (const [text, expected] of tests) {
    const actual = moderateContent(text).action;
    const ok = actual === expected;

    if (ok) {
      passed++;
      console.log("PASS:", text);
    } else {
      failed++;
      console.log("FAIL:", text, "| esperado:", expected, "| recibido:", actual);
    }
  }

  console.log("\nResultado:", passed, "/", tests.length);
  console.log("Fallidas:", failed);

  if (failed > 0) process.exitCode = 1;
}
