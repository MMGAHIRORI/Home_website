import sharp from "sharp";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";

const out = path.resolve("public/images");
await mkdir(out, { recursive: true });
await mkdir(path.resolve("public/brand"), { recursive: true });

// Remove development previews.
for (const file of [
  "_preview-gurug-crop.webp",
  "_preview-gurug-square.webp",
  "_preview-dsc.webp",
  "_preview-dsc-detail.webp",
  "_preview-aarti.webp",
  "_preview-banner.webp",
  "_test-text.jpg",
]) {
  await rm(path.join(out, file), { force: true });
}

const gurug = "GURUG.jpeg";
const aarti = "AARTI DARSHAN.jpeg";
const banner = "BANNER.jpeg";
const dsc = "DSC_1353 - Copy.JPG.jpeg";

// The supplied memorial portrait has a decorative border and caption. Crop
// inside the border so the website never edits the photograph itself.
await sharp(gurug)
  .extract({ left: 122, top: 110, width: 820, height: 1030 })
  .resize(1000, 1250, { fit: "cover", position: "top" })
  .webp({ quality: 88, effort: 5 })
  .toFile(path.join(out, "portrait-shiv-giri.webp"));

await sharp(gurug)
  .extract({ left: 122, top: 110, width: 820, height: 820 })
  .resize(900, 900, { fit: "cover", position: "top" })
  .webp({ quality: 88, effort: 5 })
  .toFile(path.join(out, "portrait-shiv-giri-square.webp"));

await sharp(aarti)
  .resize(1024, 1536, { fit: "cover" })
  .webp({ quality: 86, effort: 5 })
  .toFile(path.join(out, "darshan-aarti.webp"));

await sharp(aarti)
  .resize(560, 840, { fit: "cover" })
  .webp({ quality: 82, effort: 5 })
  .toFile(path.join(out, "darshan-aarti-card.webp"));

// The full aarti poster also carries a schedule and personal social handles.
// Use a detail of the sacred aarti setup itself: the trishul, decorated
// Shivling, crown, flowers and diya. This keeps the published image authentic
// without republishing third-party promotional text.
await sharp(aarti)
  .extract({ left: 0, top: 525, width: 350, height: 550 })
  .resize(700, 1120, { fit: "cover", position: "center" })
  .webp({ quality: 88, effort: 5 })
  .toFile(path.join(out, "aarti-detail.webp"));

await sharp(banner)
  .resize(1494, 273, { fit: "cover" })
  .webp({ quality: 90, effort: 5 })
  .toFile(path.join(out, "festival-invitation.webp"));

// A respectful detail crop from the supplied photograph, used as a textile
// texture rather than identifying the person pictured.
await sharp(dsc)
  .extract({ left: 420, top: 4120, width: 3100, height: 1860 })
  .resize(1400, 840, { fit: "cover" })
  .webp({ quality: 84, effort: 5 })
  .toFile(path.join(out, "seva-detail.webp"));

// Favicons and install icons from the vector mark.
const icon = path.resolve("public/brand/favicon.svg");
for (const [name, size] of [
  ["favicon-32.png", 32],
  ["icon-192.png", 192],
  ["icon-512.png", 512],
  ["apple-icon.png", 180],
]) {
  await sharp(icon, { density: 600 })
    .resize(size, size)
    .png()
    .toFile(path.join(path.resolve("public/brand"), name));
}

await sharp(icon, { density: 600 }).resize(48, 48).png().toFile("app-icon.png");

// Circular Ashram emblem PNG for email headers and social previews.
await sharp(path.resolve("public/brand/logo-mark.svg"), { density: 600 })
  .resize(192, 192)
  .png()
  .toFile(path.join(path.resolve("public/brand"), "logo-mark.png"));

console.log("Prepared image assets.");

