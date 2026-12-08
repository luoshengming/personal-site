import { mkdir, readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const root = process.cwd();
const source = join(root, "src", "assets", "covers");
const output = join(root, "public", "media");
const ladder = [96, 160, 256, 360, 540, 768, 1024];

await rm(output, { recursive: true, force: true });
await mkdir(join(output, "covers"), { recursive: true });
await mkdir(join(output, "og"), { recursive: true });

for (const file of await readdir(source)) {
  if (!file.endsWith(".webp")) continue;
  const name = file.replace(/\.webp$/, "");
  const image = join(source, file);
  const { width = 0, height = 0 } = await sharp(image).metadata();
  const widths = [...ladder.filter((candidate) => candidate < width), width];

  for (const target of widths) {
    await sharp(image)
      .resize({ width: target, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(join(output, "covers", `${name}-${target}.webp`));
  }

  const scale = Math.min(1, width / 1200, height / 630);
  const ogWidth = Math.max(1, Math.floor(1200 * scale));
  const ogHeight = Math.max(1, Math.floor(630 * scale));
  await sharp(image)
    .resize(ogWidth, ogHeight, { fit: "cover" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(join(output, "og", `${name}.jpg`));
}

console.log("prepared cover variants and share images");
