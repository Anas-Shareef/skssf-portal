import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('src');
const ALLOWED_FILES = new Set([
  path.join(ROOT, 'index.css'),
  path.join(ROOT, 'components', 'charts', 'chartTheme.ts'),
]);

const FORBIDDEN = [
  /#0000ff/gi,
  /#ff00ff/gi,
  /#00ff00/gi,
  /#00a651/gi,
  /\bmagenta\b/gi,
  /\bfuchsia\b/gi,
  /#6366f1/gi,
  /#8b5cf6/gi,
  /#a855f7/gi,
  /#0d172a/gi,
  /#3b82f6/gi,
  /SKSSF_LOGO/g,
];

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (/\.(ts|tsx|css)$/.test(entry.name)) acc.push(full);
  }
  return acc;
}

const files = walk(ROOT);
const violations = [];

for (const file of files) {
  if (ALLOWED_FILES.has(file)) continue;
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split(/\r?\n/);
  lines.forEach((line, idx) => {
    for (const pattern of FORBIDDEN) {
      pattern.lastIndex = 0;
      if (pattern.test(line)) {
        violations.push(`${path.relative(process.cwd(), file)}:${idx + 1} matched ${pattern}`);
      }
    }
  });
}

if (violations.length > 0) {
  console.error('Forbidden color / legacy brand literals found:');
  violations.forEach((v) => console.error('  -', v));
  process.exit(1);
}

console.log(`Color & brand guard passed across ${files.length} source files.`);
