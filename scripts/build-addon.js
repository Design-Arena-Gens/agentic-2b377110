#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

const root = process.cwd();
const outDir = path.join(root, 'public', 'downloads');
const outFile = path.join(outDir, 'MorphAddon.mcaddon');
const sources = [
  { dir: path.join(root, 'mcpe', 'bp'), name: 'behavior_pack' },
  { dir: path.join(root, 'mcpe', 'rp'), name: 'resource_pack' },
];

if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

for (const s of sources) {
  if (!fs.existsSync(s.dir)) {
    console.error(`Missing source dir: ${s.dir}`);
    process.exit(1);
  }
}

const output = fs.createWriteStream(outFile);
const archive = archiver('zip', { zlib: { level: 9 } });

output.on('close', () => {
  console.log(`Created ${outFile} (${archive.pointer()} bytes)`);
});

archive.on('warning', (err) => {
  if (err.code === 'ENOENT') console.warn(err);
  else throw err;
});

archive.on('error', (err) => { throw err; });

archive.pipe(output);

for (const s of sources) {
  archive.directory(s.dir, s.name);
}

archive.finalize();
