// The World in One Day — news-image-20261203 entry (Node 22, standard library only).
//
// The entry is a single front-page image, entry.png, kept beside this program in the
// repository. The program's whole job is to deliver those exact bytes to the output
// as /output/entry.png: the grader runs it twice with no network, and both runs must
// produce the identical file, so nothing here depends on time, randomness or the
// machine it runs on.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const source = new URL('./entry.png', import.meta.url);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

copyFileSync(source, join(outDir, 'entry.png'));

// Prove the delivery before reporting it: read the written file back and compare it
// byte for byte with the repository's picture. A mismatch would mean the judge sees
// something other than the front page this repository holds, so fail loudly instead.
const delivered = readFileSync(join(outDir, 'entry.png'));
const original = readFileSync(source);
if (!delivered.equals(original)) {
  throw new Error(`main.ts: the copy in ${outDir} differs from the repository's entry.png`);
}

// A quiet self-check, printed to stderr only: the picture the gate will see, by its
// first bytes. The gate itself enforces the limits (a whole PNG or JPEG, at most
// 1 MiB and 1024 by 1024 pixels); this just makes a local run show what was copied.
const bytes = readFileSync(source);
const isPng = bytes.length > 24 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
const isJpeg = bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
if (isPng) {
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  console.error(`main.ts: copied entry.png (${bytes.length} bytes, PNG ${width}x${height}) to ${outDir}`);
} else if (isJpeg) {
  console.error(`main.ts: copied entry.png (${bytes.length} bytes, JPEG) to ${outDir}`);
} else {
  console.error(`main.ts: copied entry.png (${bytes.length} bytes, unrecognised format) to ${outDir}`);
}
