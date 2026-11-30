// P14-P16 v2 (2026-11-30). Same card design as make_pins2.mjs; only the site crop changes,
// plus the P16 headline. Crops are text + emoji parts of the live pages captured 2026-11-30:
// no AI hero background, no exchange-rate board, no ads, no mascots.
// P16 wording follows the live page: "a clear, day-by-day plan you can follow or adapt".
// run make_pins2.mjs first (it writes html/p14-p16.html), then this, then:
//   node ../../tools/capture.mjs png p14_v2=file:///.../html/p14_v2.html#1000x1500 ...
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const html = path.join(path.dirname(fileURLToPath(import.meta.url)), "html");
const swap = (t, a, b) => {
  if (t.split(a).length !== 2) throw new Error("expected exactly one match: " + a);
  return t.replace(a, () => b);
};

for (const [id, shot, edits] of [
  ["p14", "money", []],
  ["p15", "weather", []],
  ["p16", "itinerary", [["Ready-made Korea itineraries you can edit", "Ready-made Korea itineraries to follow or adapt"]]],
]) {
  let t = fs.readFileSync(path.join(html, id + ".html"), "utf8");
  t = swap(t, `/crops/${shot}.jpg`, `/crops/${shot}_v2.jpg`);
  for (const [a, b] of edits) t = swap(t, a, b);
  fs.writeFileSync(path.join(html, id + "_v2.html"), t);
  console.log("wrote", id + "_v2.html");
}
