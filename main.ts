// Skyhook Run — an original sunset flight game (chase/cockpit views over a
// low-poly alpine coast, glowing skyhook rings, lit runway, full flight HUD),
// built for the make.fun best-flight-game bounty.
//
// Entry program (Node 22, standard library only): copies game/ and
// screenshots/ from beside this file to /output (MAKEFUN_OUTPUT_DIR outside
// the grader) and writes /output/dossier.json describing the entry. When the
// kit's vendor/makefun-game.ts is present it builds the dossier; otherwise a
// local summary with the same shape is written so the game can be checked
// offline. Serve locally with `node serve.ts`, or open game/index.html.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const vendorPath = join(here, 'vendor', 'makefun-game.ts');
if (existsSync(vendorPath)) {
  const vendor = await import('./vendor/makefun-game.ts');
  const caps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };
  writeFileSync(join(out, 'dossier.json'), vendor.buildDossier(out, caps));
} else {
  const list = (dir: string, prefix = ''): { path: string; bytes: number }[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const p = join(dir, e.name);
      return e.isDirectory() ? list(p, `${prefix}${e.name}/`)
        : [{ path: `${prefix}${e.name}`, bytes: statSync(p).size }];
    });
  const indexHtml = readFileSync(join(here, 'game', 'index.html'), 'utf8');
  const functions = [...indexHtml.matchAll(/function\s+([A-Za-z_$][\w$]*)/g)].map((m) => m[1]);
  const dossier = {
    title: 'Skyhook Run',
    summary: 'Original offline flight game: chase/cockpit views over a sunset alpine coast, '
      + 'thread glowing skyhook rings across three courses, then grease a low runway pass. '
      + 'HUD shows altitude, airspeed and heading; synthesised audio; keyboard and mouse.',
    controls: 'Mouse/arrows steer and pitch, W/S throttle, Shift boost, Space airbrake, '
      + 'C camera, P pause, R restart, M mute.',
    game_files: list(join(here, 'game')),
    screenshots: list(join(here, 'screenshots')),
    source_outline: { entry: 'game/index.html', functions },
  };
  writeFileSync(join(out, 'dossier.json'), JSON.stringify(dossier, null, 2));
}
console.log(`Skyhook Run handed in to ${out}`);
