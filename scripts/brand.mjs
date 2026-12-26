import sharp from "sharp";
import { writeFile } from "node:fs/promises";

const image = sharp("assets/ashram-original.jpg").rotate();
const icon = size => image.clone().resize(size,size,{fit:"contain",background:"#fff8ea"})
  .ensureAlpha().png({palette:true,quality:93}).toBuffer();
const sizes = [16,32,48,64,128,256];
const header = Buffer.alloc(6+16*sizes.length);
header.writeUInt16LE(1,2);
header.writeUInt16LE(sizes.length,4);
const frames = await Promise.all(sizes.map(icon));
let offset = header.length;
frames.forEach((frame,index)=>{
  const i = 6+16*index;
  header[i] = header[i+1] = sizes[index]%256;
  header.writeUInt16LE(1,i+4);
  header.writeUInt16LE(32,i+6);
  header.writeUInt32LE(frame.length,i+8);
  header.writeUInt32LE(offset,i+12);
  offset += frame.length;
});
await writeFile("public/brand/favicon.ico",Buffer.concat([header,...frames]));
for(const [file,size] of Object.entries({"favicon-32":32,"icon-192":192,"icon-512":512,"apple-icon":180,"logo-mark":192})) {
  await writeFile("public/brand/"+file+".png",await icon(size));
}
await writeFile("app-icon.png",frames[2]);
await sharp(await icon(352)).extend({top:80,bottom:80,left:80,right:80,background:"#fff8ea"}).png().toFile("public/brand/maskable.png");
