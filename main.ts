// SKYWARD — the entry's hand-in program (Node 22, standard library only).
//
// The game itself lives in ./game: index.html and the ES modules beside it, plain static files a
// desktop browser opens offline with no library and no network request. This program packages the
// entry the way make.fun's grader expects: it copies game/ and screenshots/ from this folder into
// the output folder (MAKEFUN_OUTPUT_DIR outside the grader, /output inside it) and writes
// dossier.json there with buildDossier from the vendored make.fun library, so the judge receives the
// game's source text and the real screenshots of it.
//
// Run it by hand with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// or play it locally with `node serve.ts` and open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps, mirrored from the kit's reference gate: text of the dossier at most 160
// KiB, at most 4 screenshots of at most 256 KiB each, and game/ within 993 files and 48 MiB with
// every path at most 1000 bytes. Going over any of them is refused here before submission.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  mkdirSync(out, { recursive: true });

  // The playable game: index.html plus its modules, copied whole.
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });

  // The screenshots the judge looks at: the cover flight frame, the title, victory and defeat.
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }

  // The dossier: game source text, vendored-file list and screenshots, built by the library the
  // gate rebuilds it with, so the two agree byte for byte.
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`Skyward handed in: ${out}/dossier.json written.`);
}

try {
  handIn();
} catch (error) {
  if (error instanceof DossierError) {
    console.error(`Skyward could not build its dossier: ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
