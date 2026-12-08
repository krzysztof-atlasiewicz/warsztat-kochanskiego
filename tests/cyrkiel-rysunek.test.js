import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { KOCHANSKI } from "../src/assets/js/modules/matematyka.js";

// Rysunek ma pokazywać tę samą konstrukcję co rachunek: odcinek BD krótszy od
// połowy obwodu, a nie dłuższy przez zaokrąglenie współrzędnych.
describe("rysunek cyrkla", () => {
  const s = readFileSync("src/_includes/przyrzady/cyrkiel.njk", "utf8");
  const k5 = s.match(/id="k5" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/).slice(1).map(Number);
  const r = Number(s.match(/id="k1" cx="[\d.]+" cy="[\d.]+" r="([\d.]+)"/)[1]);
  const bd = Math.hypot(k5[2] - k5[0], k5[3] - k5[1]);
  it("BD na rysunku jest krótszy od πr", () => expect(bd).toBeLessThan(Math.PI * r));
  it("BD na rysunku zgadza się ze wzorem do 0,001 jednostki", () => expect(Math.abs(bd - KOCHANSKI * r)).toBeLessThan(0.001));
});
