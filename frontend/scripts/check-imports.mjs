// Chequeo rapido: asegura que cada import named desde utils/constants exista.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(__dirname, '..', 'src');
const CONST = path.join(SRC, 'utils', 'constants.js');
const txt = fs.readFileSync(CONST, 'utf8');
const exported = new Set();
for (const m of txt.matchAll(/export\s+(?:async\s+)?(?:const|let|var|function)\s+([A-Za-z_$][\w$]*)/g)) exported.add(m[1]);
for (const m of txt.matchAll(/export\s*\{([^}]*)\}/g)) {
  for (const part of m[1].split(',')) {
    const p = part.trim(); if (!p) continue;
    if (/\bas\b/i.test(p)) exported.add(p.split(/\bas\b/i)[1].trim()); else exported.add(p);
  }
}
function walk(dir, out=[]) {
  for (const e of fs.readdirSync(dir, { withFileTypes:true })) {
    const fp = path.join(dir, e.name);
    if (e.isDirectory()) walk(fp, out);
    else if (/\.(jsx?|tsx?)$/.test(e.name)) out.push(fp);
  }
  return out;
}
let bad = 0;
for (const f of walk(SRC)) {
  const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*utils[/\\]constants['"]/g)) {
    for (const part of m[1].split(',')) {
      const name = part.split(/\bas\b/i)[0].trim();
      if (name && !exported.has(name)) { console.error(`ROTO ${path.relative(SRC,f)} pide '${name}'`); bad++; }
    }
  }
}
console.log(bad===0 ? '[check-imports] OK' : `[check-imports] ${bad} rotos`);
process.exit(bad===0?0:1);