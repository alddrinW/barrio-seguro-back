#!/usr/bin/env node
// Comprueba la documentación de web/docs:
//  1. Todo enlace relativo apunta a un archivo o carpeta que existe.
//  2. Si el enlace lleva #ancla, el título existe en el archivo destino.
//  3. Todo .md de backend/docs y backend/rules está listado en docs/backend/README.md.
// Sin dependencias. Uso, desde web/:  node scripts/check-docs-links.mjs
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const webDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repoDir = resolve(webDir, '..');
const docsDir = join(webDir, 'docs');
const backendIndex = join(docsDir, 'backend', 'README.md');

function walk(dir, ext) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : walk(full, ext);
    return full.endsWith(ext) ? [full] : [];
  });
}

// Misma regla de anclas que usa GitHub: minúsculas, sin signos, espacios a guiones.
function slug(title) {
  return title
    .replace(/[`*_]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .trim()
    .replace(/\s/g, '-');
}

function anchorsOf(file) {
  const text = readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '');
  const seen = new Map();
  const out = new Set();
  for (const m of text.matchAll(/^#{1,6}\s+(.+?)\s*#*\s*$/gm)) {
    const base = slug(m[1]);
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    out.add(n === 0 ? base : `${base}-${n}`);
  }
  return out;
}

const rel = (p) => relative(repoDir, p).split(sep).join('/');
const problems = [];
// La plantilla trae enlaces de ejemplo (imágenes que aún no existen): se omite.
const mdFiles = [...walk(docsDir, '.md'), join(webDir, 'README.md')].filter(
  (file) => !file.endsWith('PLANTILLA_FEATURE.md'),
);

for (const file of mdFiles) {
  const text = readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '');
  for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    const target = m[1];
    if (/^(https?:|mailto:|tel:)/i.test(target)) continue;
    const [pathPart, hash] = target.split('#');
    const dest = pathPart ? resolve(dirname(file), decodeURIComponent(pathPart)) : file;
    if (!existsSync(dest)) {
      problems.push(`${rel(file)}: enlace roto → ${target}`);
      continue;
    }
    if (hash && statSync(dest).isFile() && dest.endsWith('.md') && !anchorsOf(dest).has(decodeURIComponent(hash))) {
      problems.push(`${rel(file)}: ancla inexistente → ${target}`);
    }
  }
}

// Cobertura: todo documento del backend debe estar en el índice.
if (!existsSync(backendIndex)) {
  problems.push('Falta web/docs/backend/README.md');
} else {
  const indexText = readFileSync(backendIndex, 'utf8');
  const linked = new Set(
    [...indexText.matchAll(/\]\(([^)\s#]+)/g)].map((m) => resolve(dirname(backendIndex), m[1])),
  );
  const backendDocs = [
    ...walk(join(repoDir, 'backend', 'docs'), '.md'),
    ...walk(join(repoDir, 'backend', 'rules'), '.md'),
  ];
  for (const doc of backendDocs) {
    if (!linked.has(doc)) problems.push(`Documento del backend sin listar en docs/backend/README.md → ${rel(doc)}`);
  }
}

if (problems.length) {
  console.error(`✗ ${problems.length} problema(s) en la documentación:\n`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`✓ Documentación correcta: ${mdFiles.length} archivos revisados.`);
