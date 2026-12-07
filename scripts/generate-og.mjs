import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const WIDTH = 1200;
const HEIGHT = 630;
const PORTRAIT = { left: 728, top: 64, width: 408, height: 510 };

await mkdir("public/brand", { recursive: true });

const archMask = Buffer.from(`
<svg width="${PORTRAIT.width}" height="${PORTRAIT.height}" xmlns="http://www.w3.org/2000/svg">
  <path d="M0 ${PORTRAIT.height} L0 228 C0 102 91 0 204 0 C317 0 ${PORTRAIT.width} 102 ${PORTRAIT.width} 228 L${PORTRAIT.width} ${PORTRAIT.height} Z" fill="#fff"/>
</svg>
`);

const portrait = await sharp("public/images/portrait-shiv-giri.webp")
  .resize(PORTRAIT.width, PORTRAIT.height, { fit: "cover", position: "top" })
  .composite([{ input: archMask, blend: "dest-in" }])
  .png()
  .toBuffer();

const logo = await sharp("public/brand/logo-mark.svg")
  .resize(152, 152)
  .png()
  .toBuffer();

const background = Buffer.from(`
<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="creamGlow" cx="16%" cy="18%" r="80%">
      <stop offset="0%" stop-color="#FFFCF5"/>
      <stop offset="58%" stop-color="#FFF8EA"/>
      <stop offset="100%" stop-color="#F6E8D1"/>
    </radialGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#EBCB8A"/>
      <stop offset="50%" stop-color="#D6A64F"/>
      <stop offset="100%" stop-color="#A97A28"/>
    </linearGradient>
    <pattern id="rays" width="1200" height="630" patternUnits="userSpaceOnUse">
      <g stroke="#D6A64F" stroke-width="1" opacity="0.16">
        ${Array.from({ length: 34 }, (_, i) => {
          const angle = (i * 360) / 34;
          return `<line x1="1200" y1="0" x2="${1200 - Math.cos((angle * Math.PI) / 180) * 900}" y2="${Math.sin((angle * Math.PI) / 180) * 900}" />`;
        }).join("")}
      </g>
    </pattern>
  </defs>

  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#creamGlow)"/>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#rays)" opacity="0.55"/>
  <circle cx="1120" cy="20" r="260" fill="none" stroke="#D6A64F" stroke-width="1.2" opacity="0.35"/>
  <circle cx="1120" cy="20" r="205" fill="none" stroke="#D6A64F" stroke-width="0.8" opacity="0.3"/>
  <circle cx="1090" cy="590" r="170" fill="#E87516" opacity="0.05"/>

  <text x="78" y="286" font-family="Nirmala UI, Noto Sans Devanagari, sans-serif" font-size="55" font-weight="700" fill="#702B2B">महर्षि मंगल गिरि</text>
  <text x="78" y="349" font-family="Nirmala UI, Noto Sans Devanagari, sans-serif" font-size="55" font-weight="700" fill="#702B2B">आश्रम</text>

  <text x="80" y="404" font-family="Georgia Pro, Georgia, serif" font-size="27" font-weight="600" fill="#702B2B">Maharshi Mangal Giri Ashram</text>
  <text x="80" y="441" font-family="Georgia Pro, Georgia, serif" font-size="19" fill="#6E6257">Ahirori  •  Hardoi  •  Uttar Pradesh</text>

  <line x1="80" y1="474" x2="470" y2="474" stroke="url(#gold)" stroke-width="1.4"/>
  <text x="80" y="505" font-family="Georgia Pro, Georgia, serif" font-size="13" letter-spacing="4.4" fill="#A97A28">OFFICIAL WEBSITE</text>
  <text x="80" y="553" font-family="Nirmala UI, Noto Sans Devanagari, sans-serif" font-size="17" fill="#6E6257">दर्शन • पूजा • कथा • सेवा</text>

  <path d="M${PORTRAIT.left - 14} ${PORTRAIT.top + PORTRAIT.height - 4} L${PORTRAIT.left - 14} ${PORTRAIT.top + 228} C${PORTRAIT.left - 14} ${PORTRAIT.top + 95} ${PORTRAIT.left + 90} ${PORTRAIT.top - 14} ${PORTRAIT.left + 204} ${PORTRAIT.top - 14} C${PORTRAIT.left + 318} ${PORTRAIT.top - 14} ${PORTRAIT.left + 422} ${PORTRAIT.top + 95} ${PORTRAIT.left + 422} ${PORTRAIT.top + 228} L${PORTRAIT.left + 422} ${PORTRAIT.top + PORTRAIT.height - 4} Z" fill="none" stroke="url(#gold)" stroke-width="2.4" opacity="0.9"/>
  <path d="M${PORTRAIT.left - 22} ${PORTRAIT.top + PORTRAIT.height + 6} L${PORTRAIT.left + 430} ${PORTRAIT.top + PORTRAIT.height + 6}" stroke="#D6A64F" stroke-width="1" opacity="0.5"/>
</svg>
`);

await sharp(background)
  .composite([
    { input: portrait, left: PORTRAIT.left, top: PORTRAIT.top },
    { input: logo, left: 78, top: 74 },
  ])
  .jpeg({ quality: 92, chromaSubsampling: "4:4:4" })
  .toFile("public/brand/og-cover.jpg");

console.log("Generated public/brand/og-cover.jpg");
