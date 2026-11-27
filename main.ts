// DealScope entry for black-friday-deal-finder-01 (Node 22, standard library
// only). The site is this directory's app/ folder: plain static files a browser
// opens at app/index.html, its deals held in its own data.js, nothing loaded
// over the network. This program hands it in: it copies app/ and screenshots/
// from beside this file to /output and writes /output/dossier.json with the
// vendored make.fun library, which must stay byte for byte as the kit ships it.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Copy a directory tree, creating the destination first. cpSync alone would
// also create it, but an explicit mkdir keeps the intent readable and lets the
// screenshots copy below skip cleanly when the folder is absent.
function copyDir(src: string, dest: string): void {
  if (!existsSync(src)) return;
  mkdirSync(dest, { recursive: true });
  cpSync(src, dest, { recursive: true });
}

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
copyDir(join(here, 'app'), join(out, 'app'));
copyDir(join(here, 'screenshots'), join(out, 'screenshots'));

// The scorer's caps: only text_max_bytes shapes the bytes; the others refuse an
// entry the scorer would refuse (more than 4 screenshots or one over 256 KiB;
// more than 993 files and directories in app/ or 16 MiB of app files).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
