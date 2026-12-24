// Build optimized, EXIF-oriented WebP previews. Originals stay in public/place-images.
import {readdir,mkdir} from "node:fs/promises";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import sharp from "sharp";
const input=new URL("../public/place-images/",import.meta.url);
const output=new URL("../dist/place-image-previews/",import.meta.url);
await mkdir(output,{recursive:true});
const files=(await readdir(input)).filter(file=>/\.(jpe?g|png|webp)$/i.test(file));
for(let i=0;i<files.length;i+=4){
  await Promise.all(files.slice(i,i+4).map(async file=>{
    await sharp(join(fileURLToPath(input),file))
      .rotate().resize({width:1200,height:1200,fit:"inside",withoutEnlargement:true})
      .webp({quality:82}).toFile(join(fileURLToPath(output),file+".webp"));
  }));
}
console.log("Optimized "+files.length+" uploaded image files for mobile gallery display.");
