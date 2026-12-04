// Turns full-size originals in photos-original/ into web-sized copies.
//
// To add a photo:
//   1. Drop the original .jpg into frontend/photos-original/
//   2. Add its name (without .jpg) to src/photoList.js
//   3. Run `npm run photos` from frontend/
//
// Outputs public/photos/<name>-1200.webp (grid) and <name>-2400.webp (full
// screen), plus src/photoMeta.json with each photo's aspect ratio.
// Already-generated files are skipped, so re-running is cheap.

const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const SRC = path.join(__dirname, "..", "photos-original");
const OUT = path.join(__dirname, "..", "public", "photos");
const META = path.join(__dirname, "..", "src", "photoMeta.json");
const SIZES = [1200, 2400];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const meta = {};
  const files = fs.readdirSync(SRC).filter((f) => /\.jpe?g$/i.test(f)).sort();

  for (const file of files) {
    const name = file.replace(/\.jpe?g$/i, "");
    const input = path.join(SRC, file);
    // .rotate() applies EXIF orientation so dimensions match what's displayed.
    const { width, height } = await sharp(input).rotate().toBuffer({ resolveWithObject: true }).then((r) => r.info);
    meta[name] = { width, height };

    for (const size of SIZES) {
      const out = path.join(OUT, `${name}-${size}.webp`);
      if (fs.existsSync(out)) continue;
      await sharp(input)
        .rotate()
        .resize({ width: Math.min(size, width), withoutEnlargement: true })
        .webp({ quality: size === 1200 ? 78 : 82 })
        .toFile(out);
      console.log(`${path.basename(out)}  ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
    }
  }

  fs.writeFileSync(META, JSON.stringify(meta, null, 2) + "\n");
  console.log(`Wrote ${files.length} entries to src/photoMeta.json`);
})();
