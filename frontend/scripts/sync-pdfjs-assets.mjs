import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const srcBase = path.join(rootDir, 'node_modules', 'pdfjs-dist');
const dstBase = path.join(rootDir, 'public', 'pdfjs');

if (!fs.existsSync(srcBase)) {
  console.warn('[sync-pdfjs] pdfjs-dist not found yet, skipping asset sync.');
  process.exit(0);
}

fs.mkdirSync(path.join(dstBase, 'cmaps'), { recursive: true });
fs.mkdirSync(path.join(dstBase, 'standard_fonts'), { recursive: true });

fs.copyFileSync(
  path.join(srcBase, 'build', 'pdf.worker.min.mjs'),
  path.join(dstBase, 'pdf.worker.min.mjs'),
);

for (const folder of ['cmaps', 'standard_fonts']) {
  const fromDir = path.join(srcBase, folder);
  const toDir = path.join(dstBase, folder);
  for (const entry of fs.readdirSync(fromDir)) {
    const srcFile = path.join(fromDir, entry);
    if (fs.statSync(srcFile).isFile()) {
      fs.copyFileSync(srcFile, path.join(toDir, entry));
    }
  }
}

console.log('[sync-pdfjs] Synced pdf.worker.min.mjs, cmaps, and standard_fonts to public/pdfjs/.');
