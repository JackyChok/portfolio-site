import { existsSync, globSync } from "node:fs";
import sharp from "sharp";
import { expect, test } from "vitest";
import { posts } from "../content/posts";
import { thumb } from "../lib/posts";

// no picture that is served may carry location, camera or timestamps
for (const f of globSync("public/**/*.{jpg,jpeg,png,webp}"))
  test(f, async () => {
    const { exif, xmp, iptc } = await sharp(f).metadata();
    expect({ exif, xmp, iptc }).toEqual({ exif: undefined, xmp: undefined, iptc: undefined });
  });

test("nothing is served that the check above does not read", () => {
  const files = globSync("public/**/*", { withFileTypes: true }).filter((f) => f.isFile() && !f.name.startsWith(".")); // .DS_Store
  expect(files.map((f) => `${f.parentPath}/${f.name}`).filter((f) => !/\.(jpg|jpeg|png|webp)$/.test(f))).toEqual([]);
});

test("every picture a post names is there", () => {
  for (const photo of posts.flatMap((p) => p.photos)) expect(existsSync(`public${photo}`), photo).toBe(true);
});

test("every picture has its small copy, and no small copy is left without its picture", () => {
  const names = (dir: string) => globSync(`public/${dir}/*.jpg`).map((f) => f.split("/").pop()).sort();
  expect(names("thumbs")).toEqual(names("photos"));
  for (const photo of posts.flatMap((p) => p.photos)) expect(existsSync(`public${thumb(photo)}`), photo).toBe(true);
});
