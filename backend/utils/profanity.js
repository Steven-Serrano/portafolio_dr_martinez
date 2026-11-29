"use strict";

const GROserias = [
  "mierda","mierdero","mierdoso","mierdosa","mrd","mrda",
  "puta","putas","puto","putos","putica","putazo","putear",
  "puteria","pt","pta","pts",
  "joder","jodido","jodida","jodidos","jodidas","joda","jodete",
  "fuck","fucking","fucked","shit","bitch","asshole",
  "cabron","cabrones","cabrona","cabronada",
  "coño","coño","cojones",
  "verga","vergazo","vergota","vergon","vrg",
  "pendejo","pendeja","pendejos","pendejas","pendejada","pendejadas",
  "idiota","idiotas","imbecil","imbeciles",
  "estupido","estupida","estupidos","estupidas",
  "culero","culera","culeros","culeras",
  "culo","culos","culazo",
  "cagar","cagada","cagado","cagando",
  "carajo","carajos",
  "malparido","malparida","malparidos","malparidas",
  "hijueputa","hijueputas","hijueputazo","hijuepucha",
  "gonorrea","gonorreas","gonorreico",
  "marica","maricas","maricon","maricones","maricada","maricadas",
  "pirobo","piroba","pirobas","pirobitos",
  "chimba","chimbada","chimbadas","chimbo","chimbos",
  "mamaguevo","mamaguevos","mamagüevos",
  "hp","hdp","hpta","hpt","hptas","hijp","hijuep","hijuept",
  "mk","mka","mks","mkr","mkas",
  "qlo","ql","klo",
  "pich","picha","pichas","pichar","pichazo",
  "nepe","nepes",
  "chupap","chupada","chupado",
  "zorra","zorras","zorron",
  "perra","perras","perro","perros",
  "bastardo","bastarda","bastardos",
  "rata","ratas",
  "asqueroso","asquerosa",
  "desgraciado","desgraciada",
  "maldito","maldita","malditos","malditas",

  // Abreviaciones
  "mrda","mrd","mierd","pta","pt","put",
  "cbrn","cbron","cabn","vrg","vga","gnorrea",
  "marik","mrc","marc","piro","p1ro",
  "hpta","hp","hdp","hijp","hijuep","hijuept",
  "malpr","malp","pndjo","pndja","pdjo","pdja",
  "qler","qlr","cul","cag","carj","coj",
  "kbr","kabron","kbron","fck","fuk","sh1t","b1tch"
];

const LISTA_BLANCA = [
  "fractura","fracturas","diagnostico","diagnosticos",
  "yeso","ferula","cirugia","anestesia",
  "paciente","pacientes","consulta","consultas",
  "tratamiento","tratamientos","rehabilitacion",
  "hueso","huesos","musculo","musculos",
  "articulacion","articulaciones","tendon","tendones",
  "ligamento","ligamentos","dolor","dolores",
  "inflamacion","infeccion","infecciones","lesion","lesiones",
  "radiografia","radiografias","ecografia","ecografias",
  "resonancia","resonancias","ortopedia","traumatologia",
  "pediatria","muerte","muerto","muerta","morir","matar",
  "ano","anos","anomalía","anomalía",
  "esperanza","empedrado","hermano","hermanos",
  "hermana","hermanas","anatomia","anatomico","anatomica",
  "analisis","canal","canales"
];

function normalizar(texto) {
  return String(texto)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function reducirRepeticiones(texto) {
  return texto.replace(/([a-z])\1+/g, "$1");
}

function normalizarLeet(texto) {
  return texto
    .replace(/1/g, "i")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/0/g, "o")
    .replace(/5/g, "s")
    .replace(/7/g, "t");
}

function prepararToken(token) {
  let resultado = normalizar(token);
  resultado = normalizarLeet(resultado);
  resultado = resultado.replace(/[^a-z0-9]/g, "");
  resultado = reducirRepeticiones(resultado);
  return resultado;
}

const PALABRAS_PROHIBIDAS = new Set(
  GROserias.map(prepararToken).filter(Boolean)
);

const PALABRAS_PROTEGIDAS = new Set(
  LISTA_BLANCA.map(prepararToken).filter(Boolean)
);

function detectarToken(token) {
  const original = normalizar(token);

  if (PALABRAS_PROTEGIDAS.has(original)) {
    return null;
  }

  const preparado = prepararToken(token);

  if (!preparado) return null;

  if (PALABRAS_PROTEGIDAS.has(preparado)) {
    return null;
  }

  if (PALABRAS_PROHIBIDAS.has(preparado)) {
    return preparado;
  }

  return null;
}

function obtenerTokens(texto) {
  return normalizar(texto).match(/[a-z0-9]+(?:[^a-z0-9\s]+[a-z0-9]+)*/g) || [];
}

function detectarLetrasSeparadas(texto) {
  const tokens = normalizar(texto)
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  for (let i = 0; i < tokens.length; i++) {
    const grupo = tokens.slice(i, i + 6);

    if (grupo.length < 2) continue;

    const letras = grupo.filter(token => /^[a-z]$/.test(token));

    if (letras.length < 2) continue;

    const combinado = letras.join("");
    const detectado = detectarToken(combinado);

    if (detectado) return detectado;
  }

  return null;
}

function esApropiado(texto) {
  try {
    if (typeof texto !== "string" || !texto.trim()) {
      return { ok: true };
    }

    const contenido = texto.slice(0, 10000);
    const tokens = obtenerTokens(contenido);

    for (const token of tokens) {
      const detectado = detectarToken(token);

      if (detectado) {
        return {
          ok: false,
          palabra: detectado
        };
      }
    }

    const separado = detectarLetrasSeparadas(contenido);

    if (separado) {
      return {
        ok: false,
        palabra: separado
      };
    }

    return { ok: true };

  } catch (error) {
    console.error("[Profanity Filter] Error:", error);
    return { ok: true };
  }
}

module.exports = {
  esApropiado,
  normalizar,
  prepararToken
};

// ============================================================
// PRUEBAS
// Ejecutar: node backend/utils/profanity.js
// ============================================================

if (require.main === module) {
  const pruebas = [
    ["Como estas doc?", true],
    ["Mi hijo tiene una fractura de radio", true],
    ["El yeso le duele un poco", true],
    ["Cuando es la cita de control?", true],
    ["Mi hermano mayor", true],
    ["Esperanza de vida", true],
    ["El empedrado de la calle", true],
    ["Hay que matar el dolor", true],
    ["La anomalía fue detectada", true],
    ["La cirugía salió bien", true],

    ["Pta mrda de portafolio", false],
    ["Eres un hijueputa", false],
    ["m.r.d.a", false],
    ["puuuta", false],
    ["hdp", false],
    ["que verga", false],
    ["marica", false],
    ["cabron", false],
    ["M I E R D A", false],
    ["p-u-t-a", false],
    ["h d p", false],
    ["mierddda", false],
    ["P1R0B0", false]
  ];

  let exitos = 0;
  let fallidos = 0;

  console.log("\n===== PRUEBAS DEL FILTRO =====\n");

  for (const [texto, esperado] of pruebas) {
    const resultado = esApropiado(texto);
    const correcto = resultado.ok === esperado;

    if (correcto) {
      exitos++;
      console.log("OK:", texto);
    } else {
      fallidos++;
      console.log("FALLO:", texto);
      console.log("Esperado:", esperado);
      console.log("Recibido:", resultado);
    }
  }

  console.log("\nResultados:", exitos, "correctas,", fallidos, "fallidas");

  if (fallidos > 0) {
    process.exitCode = 1;
  }
}
