#!/usr/bin/env node
// Uploads the background-music library to R2 (bucket my-letter-audio, keys music/<id>.mp3).
// Usage: node scripts/upload-music.mjs <music-dir> [--remote] [--local] [--only=id1,id2]
//   <music-dir> holds manifest.json and tracks/<id>.mp3. Defaults to both --remote and --local.
// Re-runnable: each put overwrites the object with the same bytes.
import { readFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const dir = args.find((a) => !a.startsWith('--'));
if (!dir) {
	console.error(
		'usage: node scripts/upload-music.mjs <music-dir> [--remote] [--local] [--only=a,b]'
	);
	process.exit(1);
}
let targets = ['remote', 'local'].filter((t) => args.includes(`--${t}`));
if (!targets.length) targets = ['remote', 'local'];
const only = args
	.find((a) => a.startsWith('--only='))
	?.slice(7)
	.split(',');

const manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'));
const tracks = only ? manifest.filter((t) => only.includes(t.id)) : manifest;
const failed = [];
let ok = 0;
for (const target of targets) {
	for (const t of tracks) {
		if (!/^[a-z0-9-]+$/.test(t.id)) throw new Error(`bad id ${t.id}`);
		const file = resolve(dir, t.file);
		if (!existsSync(file)) {
			failed.push(`${target}:${t.id} (missing file)`);
			continue;
		}
		const r = spawnSync(
			'npx',
			[
				'wrangler',
				'r2',
				'object',
				'put',
				`my-letter-audio/music/${t.id}.mp3`,
				`--file=${file}`,
				'--content-type=audio/mpeg',
				`--${target}`
			],
			{ stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' }
		);
		if (r.status === 0) {
			ok++;
			console.log(`✓ ${target} music/${t.id}.mp3`);
		} else {
			failed.push(`${target}:${t.id}`);
			console.error(`✗ ${target} ${t.id}\n${r.stderr || r.stdout}`);
		}
	}
}
console.log(
	`\n${ok} uploaded, ${failed.length} failed${failed.length ? ': ' + failed.join(', ') : ''}`
);
process.exit(failed.length ? 1 : 0);
