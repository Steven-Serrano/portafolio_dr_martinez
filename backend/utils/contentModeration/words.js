"use strict";

// Insultos, groserias y descalificaciones personales.
// Las listas son editables y se comparan por palabras completas.

module.exports = {
  insults: [
    "idiota", "imbecil", "estupido", "estupida",
    "inutil", "fracasado", "fracasada",
    "patetico", "patetica", "ridiculo", "ridicula",
    "despreciable", "miserable", "basura",
    "escoria", "incompetente", "mediocre",
    "payaso", "payasa", "baboso", "babosa",
    "tarado", "tarada", "retrasado", "retrasada",
    "malnacido", "malnacida", "desgraciado",
    "desgraciada", "perro", "perra", "rata",
    "cerdo", "cerda", "animal", "bestia",
    "cobarde", "cobardes", "patan", "ignorante"
  ],

  profanity: [
    "mierda", "mierdero", "mierdoso",
    "puta", "puto", "putas", "putos",
    "hijueputa", "hijueputas", "gonorrea",
    "marica", "maricon", "pirobo", "piroba",
    "verga", "pendejo", "pendeja",
    "culero", "culera", "culo", "carajo",
    "cabron", "cabrona", "cojones",
    "joder", "cagar", "malparido", "malparida",
    "chimba", "chimbo", "zorra", "perra",
    "fuck", "fucking", "shit", "bitch", "asshole"
  ],

  colombian: [
    "sapo", "sapa", "lampara", "gonorrea",
    "sietemil", "carechimba", "careverga",
    "hpta", "hijuepucha", "malparido",
    "maricada", "maricadas", "pirobo",
    "chupamedias", "mamerto", "mamerta"
  ],

  abbreviations: [
    "mrda", "mrd", "pta", "pt", "hdp",
    "hp", "hpta", "hpt", "hijuep",
    "cbrn", "vrg", "pndjo", "pndja",
    "ql", "qlo", "mk", "mka", "mks",
    "fck", "fuk", "sh1t", "b1tch",
    "kbron", "marik", "piro"
  ],

  // Palabras que requieren contexto para determinar
  // si son ataques o referencias informativas.
  sensitive: [
    "violador", "violadora", "violadores",
    "pervertido", "pervertida",
    "abusador", "abusadora", "abusadores",
    "acosador", "acosadora", "acosadores",
    "depredador", "depredadora",
    "pedofilo", "pedofila",
    "agresor", "agresora",
    "degenerado", "degenerada"
  ],

  // Expresiones completas de ataque personal.
  phrases: [
    "poco hombre",
    "no eres un hombre",
    "no vales nada",
    "no sirves para nada",
    "eres una basura",
    "eres una escoria",
    "eres un fracaso",
    "eres un inutil",
    "eres un imbecil",
    "eres un idiota",
    "eres un estupido",
    "eres un desgraciado",
    "eres un malparido",
    "eres un hijueputa",
    "eres una gonorrea",
    "eres un pervertido",
    "eres una pervertida",
    "eres un violador",
    "eres una violadora",
    "eres un abusador",
    "eres una abusadora",
    "eres un acosador",
    "eres una acosadora",
    "eres un degenerado",
    "eres una degenerada",
    "te odio",
    "das asco",
    "me das asco",
    "ojala te mueras",
    "ojala te maten"
  ]
};
