import {writeFile} from "node:fs/promises";
import {campusPlaces} from "../src/data/places.js";
import {buildPlaceImageInventory} from "../src/data/placeImages.js";

const quote = value => '"' + String(value ?? "").replaceAll('"','""') + '"';
const rows = buildPlaceImageInventory(campusPlaces);
const header = ["id","name","kind","coordinate_state","image_status","source_page"].join(",");
const csv = [header, ...rows.map(row => [row.id,row.name,row.kind,row.coordinateState,row.imageStatus,row.sourcePage].map(quote).join(","))].join("\\n") + "\\n";
await writeFile(new URL("../docs/PLACE_IMAGE_INVENTORY.csv", import.meta.url), csv, "utf8");
console.log('Generated image inventory for ' + rows.length + ' active FUTO MAPS records.');
