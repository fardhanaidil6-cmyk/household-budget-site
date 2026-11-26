// HomeLedger entrypoint (Node 22, standard library only).
//
// The site is this repository's app/ folder: plain static files that any
// static server can serve, with app/index.html as the front door. Nothing
// it runs, styles or shows loads over the network. This program hands the
// site in: it copies app/ and screenshots/ from beside this file into
// /output (or $MAKEFUN_OUTPUT_DIR outside the grader's container) and
// writes /output/dossier.json with the vendored make.fun dossier builder,
// which is the summary the judge reads: the screenshots, the first load's
// files and bytes, and the site's own source. vendor/makefun-frontend.ts
// stays exactly as the kit shipped it, because the scorer rebuilds the
// dossier with its own copy and compares the two byte for byte.
//
// Run it locally like this:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the site itself with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const appDir = join(repoRoot, 'app');
const shotsDir = join(repoRoot, 'screenshots');

if (!existsSync(join(appDir, 'index.html'))) {
  throw new Error('app/index.html is missing: the site cannot be handed in without it');
}

mkdirSync(outputDir, { recursive: true });
cpSync(appDir, join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });
}

const shotNames = readdirSync(join(outputDir, 'screenshots')).filter((name) => !name.startsWith('.'));
if (shotNames.length < 3 || shotNames.length > 4) {
  throw new Error(`expected 3 or 4 screenshots, found ${shotNames.length}`);
}

// The dossier options below must stay exactly as the kit's gate expects
// (the scorer's own caps in reference/gate.json): only text_max_bytes
// shapes the bytes; the other caps refuse an entry the scorer would refuse
// (more than 4 screenshots or one over 256 KiB; more than 993 files and
// directories in app/ or 16 MiB of app files, which count beside /output's
// own 1000-entry cap together with screenshots/ and dossier.json).
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

console.log(`handed in: app/ + ${shotNames.length} screenshots + dossier.json -> ${outputDir}`);
