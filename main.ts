// main.ts — the entry point the make.fun harness runs.
// Copies game/ and screenshots/ into the output directory and writes the
// dossier the judges read, using make.fun's own library (vendor/).
//
// The copy is hand-rolled on purpose: it normalizes permissions as it
// goes (directories 755, files 644), never touches the output directory
// itself, and simply overwrites files that are already there — so running
// it twice over the same output, even output left read-only by a previous
// run, produces exactly the same bytes.

import { chmodSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Write one output file with normalized permissions. If a previous run
// left the file read-only, restore its write bit first (the file is ours,
// inside the output directory) and write again.
function writeNormalized(to: string, data: Buffer | Uint8Array): void {
  try {
    writeFileSync(to, data, { mode: 0o644 });
  } catch {
    try {
      chmodSync(to, 0o644);
    } catch {
      // Nothing to chmod (the file may not exist); the retry reports it.
    }
    writeFileSync(to, data, { mode: 0o644 });
  }
}

function copyTree(fromDir: string, toDir: string): void {
  mkdirSync(toDir, { recursive: true, mode: 0o755 });
  const names = readdirSync(fromDir).sort();
  for (const name of names) {
    const from = join(fromDir, name);
    const to = join(toDir, name);
    const info = statSync(from);
    if (info.isDirectory()) {
      copyTree(from, to);
    } else if (info.isFile()) {
      writeNormalized(to, readFileSync(from));
    }
  }
}

copyTree(join(here, 'game'), join(outDir, 'game'));
copyTree(join(here, 'screenshots'), join(outDir, 'screenshots'));

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeNormalized(join(outDir, 'dossier.json'), dossier);
