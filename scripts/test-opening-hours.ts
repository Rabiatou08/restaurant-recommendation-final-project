import assert from "node:assert/strict";
import { evaluateOpeningHours } from "../src/server/openingHours";

const mondayTen = new Date("2026-07-20T10:00:00Z");
const mondayLate = new Date("2026-07-20T23:00:00Z");
const tuesdayNight = new Date("2026-07-21T02:00:00Z");

assert.equal(evaluateOpeningHours("24/7", mondayTen).openNow, true);
assert.equal(evaluateOpeningHours("0/7", mondayTen).openNow, true);
assert.equal(evaluateOpeningHours("Mo-Fr 09:00-22:00", mondayTen).openNow, true);
assert.equal(evaluateOpeningHours("Mo-Fr 09:00-22:00", mondayLate).openNow, false);
assert.equal(evaluateOpeningHours("Mo-Sa 18:00-05:00", tuesdayNight).openNow, true);
assert.equal(evaluateOpeningHours("11:30-15:00;18:00-23:00", mondayTen).openNow, false);
assert.equal(evaluateOpeningHours("11:30-15:00;18:00-23:00", mondayLate).openNow, false);
assert.equal(evaluateOpeningHours("Lundi au Samedi 12h à 03h", mondayTen).openNow, null);
assert.equal(evaluateOpeningHours("Mo-Su", mondayTen).openNow, null);

console.log("Interpréteur d’horaires : 9 cas validés.");
