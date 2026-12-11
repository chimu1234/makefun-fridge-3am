// One Image: The Fridge at 3 A.M.
// Three dumplings soak in a bamboo-steamer hot tub on a fridge shelf,
// cucumber slices over their eyes, under the fridge bulb's spotlight.
// Writes the bundled entry.png to $MAKEFUN_OUTPUT_DIR (fallback /output).

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const candidates = [join(here, "entry.png"), join(process.cwd(), "entry.png")];
const source = candidates.find((p) => existsSync(p));
if (!source) throw new Error("entry.png asset not found next to main.ts");

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "entry.png");
copyFileSync(source, dest);

// Verify after write: bytes on disk must match the asset exactly.
const written = readFileSync(dest);
const asset = readFileSync(source);
const hash = (b: Buffer) => createHash("sha256").update(b).digest("hex");
if (written.length !== asset.length || hash(written) !== hash(asset)) {
  throw new Error("written entry.png does not match the asset");
}
// Gate check: whole PNG, at most 1 MiB and 1024x1024.
const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (!PNG_SIG.every((b, i) => written[i] === b)) throw new Error("not a PNG");
const width = written.readUInt32BE(16);
const height = written.readUInt32BE(20);
if (width > 1024 || height > 1024) throw new Error(`too large: ${width}x${height}`);
if (written.length > 1048576) throw new Error(`too many bytes: ${written.length}`);
console.log(
  `wrote ${dest} (${statSync(dest).size} bytes, ${width}x${height}, sha256 ${hash(written)})`,
);
