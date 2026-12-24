// Lightweight gallery thumbnails plus larger, on-demand full-screen previews.
// The original uploads remain unchanged. No image is preloaded on map startup.
import {readdir,mkdir,writeFile,stat} from "node:fs/promises";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import sharp from "sharp";
const input=new URL("../public/place-images/",import.meta.url);
const output=new URL("../dist/place-image-previews/",import.meta.url);
const thumbnailOutput=new URL("../dist/place-image-thumbnails/",import.meta.url);
await Promise.all([mkdir(output,{recursive:true}),mkdir(thumbnailOutput,{recursive:true})]);
const files=(await readdir(input)).filter(file=>/\.(jpe?g|png|webp)$/i.test(file));
const thumbnailLimit=36*1024;
async function tinyThumbnail(source){
  // Keep useful detail while ensuring even complex photos stay small.
  for(const [size,quality] of [[480,65],[480,55],[400,52],[320,48],[256,42]]){
    const bytes=await sharp(source).rotate().resize({width:size,height:size,fit:"inside",withoutEnlargement:true}).webp({quality}).toBuffer();
    if(bytes.length<=thumbnailLimit)return bytes;
  }
  return sharp(source).rotate().resize({width:192,height:192,fit:"inside",withoutEnlargement:true}).webp({quality:38}).toBuffer();
}
let thumbBytes=0,previewBytes=0,maxThumbnail=0;
for(let i=0;i<files.length;i+=4){
  await Promise.all(files.slice(i,i+4).map(async file=>{
    const source=join(fileURLToPath(input),file),name=file+".webp";
    const thumbnail=await tinyThumbnail(source);
    await writeFile(join(fileURLToPath(thumbnailOutput),name),thumbnail);
    const previewPath=join(fileURLToPath(output),name);
    await sharp(source).rotate().resize({width:1200,height:1200,fit:"inside",withoutEnlargement:true}).webp({quality:82}).toFile(previewPath);
    thumbBytes+=thumbnail.length;previewBytes+=(await stat(previewPath)).size;
    maxThumbnail=Math.max(maxThumbnail,thumbnail.length);
  }));
}
if(maxThumbnail>thumbnailLimit)throw Error("A gallery thumbnail exceeds the weak-network limit.");
console.log("Prepared "+files.length+" thumbnails and full-screen previews. Gallery bytes: "+thumbBytes+" vs "+previewBytes+" full-preview bytes; largest thumbnail: "+maxThumbnail+" bytes.");
