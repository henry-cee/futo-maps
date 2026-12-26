import {readdir,writeFile} from "node:fs/promises";
const entries=await readdir(new URL("../dist/assets/",import.meta.url));
const assets=entries.filter(name=>/^[\w.-]+\.(?:js|mjs|css)$/.test(name)).map(name=>"./assets/"+name);
await writeFile(new URL("../dist/app-assets.json",import.meta.url),JSON.stringify(assets));
console.log("Prepared "+assets.length+" versioned app assets for repeat-load caching.");
