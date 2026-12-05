import assert from "node:assert/strict";
import {createRegionalBlurClipPath} from "../src/lib/regionalBlur.js";

const normalNorthUp=createRegionalBlurClipPath(200,100,{
 nw:{x:20,y:10},ne:{x:180,y:10},se:{x:170,y:90},sw:{x:30,y:90}
});
assert.ok(normalNorthUp.startsWith("polygon(evenodd, "));
assert.ok(normalNorthUp.includes("10% 10%"));
assert.ok(normalNorthUp.includes("90% 10%"));
assert.ok(normalNorthUp.includes("85% 90%"));
assert.ok(normalNorthUp.includes("15% 90%"));

// Rotated quadrilateral crosses the viewport edges. The clip keeps its true
// shape instead of clamping it into overlapping horizontal/vertical strips.
const rotated=createRegionalBlurClipPath(200,100,{
 nw:{x:60,y:-10},ne:{x:210,y:40},se:{x:140,y:120},sw:{x:-10,y:70}
});
assert.ok(rotated.startsWith("polygon(evenodd, "));
const rotatedPoints=["30% -10%","-5% 70%","70% 120%","105% 40%"];
let previous=-1;
for(const point of rotatedPoints){
 const index=rotated.indexOf(point);
 assert.ok(index>previous,"Rotated ring point missing or out of order: "+point);
 previous=index;
}

// Invalid dimensions or corners must safely produce an empty clip.
assert.equal(createRegionalBlurClipPath(0,100,{}),"polygon(0% 0%, 0% 0%, 0% 0%)");
assert.equal(createRegionalBlurClipPath(100,100,{nw:{x:NaN,y:0}}),"polygon(0% 0%, 0% 0%, 0% 0%)");

console.log("Regional blur verification passed: small pan region, even-odd cut-out and rotation-safe boundary geometry.");
