import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { strzal, PERLA, OMEGA } from "../src/assets/js/modules/obrot.js";

const st = (x) => x * Math.PI / 180;

describe("Obrót Ziemi: kula wystrzelona pionowo", () => {
  it("200 m/s na 52°: około 5 m na zachód, 2 km w górę, 41 s lotu", () => {
    const s = strzal(200, st(52));
    expect(s.zachod).toBeCloseTo(4.98, 2);
    expect(s.wysokosc).toBeCloseTo(2038.7, 0);
    expect(s.czas).toBeCloseTo(40.77, 1);
  });

  it("odchylenie rośnie z sześcianem prędkości i znika na biegunie", () => {
    const a = strzal(100, st(52)), b = strzal(200, st(52));
    expect(b.zachod / a.zachod).toBeCloseTo(8, 10);
    expect(strzal(200, st(90)).zachod).toBeCloseTo(0, 10);
    expect(strzal(200, 0).zachod).toBeGreaterThan(b.zachod);
  });

  it("wzór zgadza się z całkowaniem ruchu w układzie obracającym się", () => {
    // Siła Coriolisa w płaszczyźnie wschód–pion (x na wschód, z w górę).
    const phi = st(52), v0 = 200, g = 9.81, dt = 1e-3;
    let x = 0, z = 0, vx = 0, vz = v0;
    const c = 2 * OMEGA * Math.cos(phi);
    while (z >= 0) {
      const ax = -c * vz, az = -g + c * vx;
      vx += ax * dt; vz += az * dt; x += vx * dt; z += vz * dt;
    }
    expect(-x).toBeCloseTo(strzal(v0, phi).zachod, 1);
  });

  it("liczby perły z druku: 9 łokci bez znosu, 20 łokci 2 łokcie na zachód (s. 324)", () => {
    expect(PERLA.glebokosc).toBe(10);
    expect(PERLA.rzuty).toEqual({ 9: 0, 20: 2 });
  });
});

describe("karta Na lekcję do Obrotu Ziemi", () => {
  it("odpowiedzi zgadzają się z modelem", () => {
    const karta = readFileSync("src/pl/na-lekcje.njk", "utf8").split('id="obrot"')[1].split("</article>")[0];
    const pl = (x, n) => x.toFixed(n).replace(".", ",");
    const s = strzal(200, st(52)), t = strzal(100, st(52));
    expect(karta).toContain(`${pl(s.wysokosc / 1000, 2)} kilometra`);
    expect(karta).toContain(`${pl(s.zachod, 1)} metra`);
    expect(karta).toContain(`${s.predkoscGruntu.toFixed(0)} metrów na sekundę`);
    expect(karta).toContain(`${pl(s.przesuniecieGruntu / 1000, 1)} kilometra`);
    expect(karta).toContain(`${pl(t.zachod, 2)} metra`);
  });
});
