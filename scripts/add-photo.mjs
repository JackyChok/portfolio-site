// Usage: node scripts/add-photo.mjs <input> <name>   writes public/photos/<name>.jpg and a small copy, public/thumbs/<name>.jpg
// HEIC (what an iPhone saves) is not supported: export the photo as JPEG first.
// Turns the picture upright, caps it at 1600px wide and drops all hidden data (sharp keeps none unless asked).
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const [input, name] = process.argv.slice(2);
if (!input || !/^[A-Za-z0-9_-]+$/.test(name ?? "")) {
  console.error("Usage: node scripts/add-photo.mjs <input> <name>  (name: letters, digits, - and _ only; HEIC is not supported, export it as JPEG first)");
  process.exit(1);
}
const dir = new URL("../public/photos/", import.meta.url);
mkdirSync(dir, { recursive: true });
const out = fileURLToPath(new URL(`${name}.jpg`, dir));
await sharp(input).rotate().resize({ width: 1600, withoutEnlargement: true }).jpeg({ quality: 82 }).toFile(out);
// the small copy the rings and the gallery show: at least 480px on its short side, so no gallery layout has to stretch it
const small = new URL("../public/thumbs/", import.meta.url);
mkdirSync(small, { recursive: true });
await sharp(out).resize({ width: 480, height: 480, fit: "outside", withoutEnlargement: true }).jpeg({ quality: 74 }).toFile(fileURLToPath(new URL(`${name}.jpg`, small)));
console.log(out);
