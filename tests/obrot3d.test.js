import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as C from "../src/assets/js/modules/obrot3d/rzeka.js";
import * as A from "../src/assets/js/modules/obrot3d/eksperyment.js";
import * as B from "../src/assets/js/modules/obrot3d/glob.js";
import { SCENY, CZAS } from "../src/assets/js/modules/obrot3d.js";

const trasy = JSON.parse(readFileSync("src/assets/dane/obrot3d-wycieczka.json", "utf8"));

describe("modele 3D Obrotu Ziemi", () => {
  it("perła: 9 łokci wraca do pyska, 20 łokci kończy 2 łokcie na zachód", () => {
    const g = C.createModel();
    C.setUklad(g, "ryba");
    const odstep = () => (g.getObjectByName("Fish").position.x - g.getObjectByName("Pearl").position.x) / C.L;
    C.setPhase(g, 1, 9);
    expect(Math.abs(odstep())).toBeLessThan(0.01);
    C.setPhase(g, 1, 20);
    expect(odstep()).toBeCloseTo(2, 1);
    C.setPhase(g, 0.5, 20);
    expect(g.getObjectByName("Pearl").position.y / C.L).toBeCloseTo(10, 0);
  });

  it("prędkość gruntu na 52° N to około 286 m/s", () => {
    expect(B.speed(52)).toBeGreaterThan(285);
    expect(B.speed(52)).toBeLessThan(288);
  });

  it("wszystkie sceny budują się bez przeglądarki i znają warianty przystanków", () => {
    const moduly = { eksperyment: A, glob: B, rzeka: C };
    for (const s of SCENY) {
      const g = moduly[s].createModel();
      expect(trasy[s]).toHaveLength(6);
      for (const p of trasy[s]) {
        expect(p.pl.t && p.pl.o && p.en.t && p.en.o).toBeTruthy();
        expect(p.cel).toHaveLength(3);
        expect(p.kamera).toHaveLength(3);
        for (const n of p.ukryj) expect(g.getObjectByName(n)).toBeTruthy();
      }
    }
    expect(new Set(trasy.eksperyment.map((p) => p.wariant))).toEqual(new Set(["kochanski", "stoi", "ptolemeusz", "dzis"]));
    expect(CZAS[2]).toBe(C.duration);
  });

  it("strony mają zakładkę modeli z notką o założeniach", () => {
    for (const p of ["src/pl/obrot.njk", "src/en/earth-rotation.njk"]) {
      const s = readFileSync(p, "utf8");
      expect(s).toMatch(/modele3d: true/);
      expect(s).toMatch(/przyrzady\/obrot3d\.njk/);
    }
  });
});
