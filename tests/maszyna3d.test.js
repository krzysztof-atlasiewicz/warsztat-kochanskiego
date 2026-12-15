import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";

// Model rysuje cyfry na płótnie; w Node podstawiamy płótno, które nic nie rysuje.
beforeAll(() => {
  const ctx = new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => ({ addColorStop() {} })), set: (o, k, v) => ((o[k] = v), true) });
  globalThis.OffscreenCanvas ??= class { constructor(w, h) { this.width = w; this.height = h; } getContext() { return ctx; } };
});

const trasa = JSON.parse(readFileSync("src/assets/dane/maszyna3d-wycieczka.json", "utf8"));
const model = () => import("../src/assets/js/modules/maszyna3d/paleczki.js");

describe("model 3D pałeczek Napiera", () => {
  it("komplet według Napiera: dziesięć pałeczek, ściany przeciwległe dają dziewięć, każda cyfra na czterech pałeczkach", async () => {
    const P = await model();
    expect(P.PALECZKI).toHaveLength(10);
    expect(P.W / P.L).toBeCloseTo(0.1, 12);
    const ile = new Array(10).fill(0);
    for (let i = 0; i < 10; i++) {
      const s = P.sciany(i);
      expect(s[0] + s[2]).toBe(9);
      expect(s[1] + s[3]).toBe(9);
      for (const d of s) ile[d]++;
    }
    expect(ile).toEqual(new Array(10).fill(4));
    // Szósta pałeczka z przystanku 2: 1, 3, 8, 6.
    expect(P.sciany(5)).toEqual([1, 3, 8, 6]);
  });

  it("dziesięć pałeczek układa każdą liczbę mniejszą od 11111, a 11111 nie", async () => {
    const P = await model();
    for (let n = 1; n < 11111; n++) {
      const d = P.dobierz(n);
      expect(d).not.toBeNull();
      expect(new Set(d.map((x) => x.paleczka)).size).toBe(d.length);
      for (const x of d) expect(P.sciany(x.paleczka)[x.sciana]).toBe(x.cyfra);
    }
    expect(P.dobierz(11111)).toBeNull();
  });

  it("odczyt wiersza na ukosach daje iloczyn; 347 × 6 = 2082 z jednym przeniesieniem", async () => {
    const P = await model();
    const w = P.wiersz(347, 6);
    expect(w.pola).toEqual([[1, 8], [2, 4], [4, 2]]);
    expect(w.ukosy).toEqual([[2], [4, 4], [2, 8], [1]]);
    expect(w.przeniesienia).toBe(1);
    expect(w.wartosc).toBe(2082);
    for (let a = 1; a < 3000; a += 7) for (let k = 1; k <= 9; k++) expect(P.wiersz(a, k).wartosc).toBe(a * k);
    expect(P.tablica(347)).toEqual([347, 694, 1041, 1388, 1735, 2082, 2429, 2776, 3123]);
  });

  it("ułożona pałeczka pokazuje na wierzchu potrzebną cyfrę, głową od patrzącego", async () => {
    const P = await model();
    for (let i = 0; i < 10; i++) for (let s = 0; s < 4; s++) {
      const r = P.cyfraNaWierzchu(i, P.orientacja(s));
      expect(r.sciana).toBe(s);
      expect(r.cyfra).toBe(P.sciany(i)[s]);
      expect(r.glowaOdPatrzacego).toBe(true);
    }
    const g = P.createModel();
    const u = P.ustaw(g, { a: 347, b: 26, krok: 1, tryb: "ulozone" }, true);
    expect(u.wiersz).toBe(6);
    expect(u.dobor.map((d) => d.cyfra)).toEqual([3, 4, 7]);
    const cele = P.cele(g);
    for (const d of u.dobor) expect(P.cyfraNaWierzchu(d.paleczka, cele[d.paleczka].q).cyfra).toBe(d.cyfra);
    // Pałeczki leżą obok siebie, od lewej w kolejności cyfr.
    const x = u.dobor.map((d) => cele[d.paleczka].poz.x);
    expect(x[1] - x[0]).toBeCloseTo(P.W, 9);
    expect(x[2] - x[1]).toBeCloseTo(P.W, 9);
  });

  it("przystanki mają teksty PL i EN, a liczby w tekstach zgadzają się z rachunkiem", async () => {
    const P = await model();
    expect(trasa).toHaveLength(7);
    for (const p of trasa) {
      expect(p.pl.t && p.pl.o && p.en.t && p.en.o).toBeTruthy();
      expect(p.cel).toHaveLength(3);
      expect(p.kamera).toHaveLength(3);
      expect(["komplet", "obrot", "ulozone"]).toContain(p.tryb);
    }
    expect(trasa[3].pl.o).toMatch(/2082/);
    expect(trasa[4].pl.o).toMatch(/9022/);
    expect(347 * 26).toBe(9022);
    expect(P.dobierz(trasa[6].a)).toBeNull();
  });

  it("opis kroku podaje pałeczki, odczyt i sumę", async () => {
    const P = await model();
    const { opisKroku } = await import("../src/assets/js/modules/maszyna3d.js");
    const t = { paleczki: "P: {lista}", paleczka: "{c}/{p}/{s}", zaMalo: "za mało", wybierzKrok: "suwak", odczyt: "{k}|{u}|{p}|{w}", suma: "{s}|{z}" };
    const o = opisKroku(t, P, 347, 26, 2, "pl");
    expect(o.paleczki).toBe("P: 3/3/2; 4/4/2; 7/2/4");
    expect(o.odczyt).toBe("2|4, 1+8, 6|0|694");
    expect(o.suma).toBe("9022|9022");
    expect(opisKroku(t, P, 34700, 26, 2, "pl").suma).toBe("902\u00a0200|902\u00a0200");
    expect(opisKroku(t, P, 11111, 26, 1).paleczki).toBe("za mało");
  });

  it("strony mają zakładkę modelu z notką o założeniach", () => {
    for (const p of ["src/pl/maszyna.njk", "src/en/calculating-machine.njk"]) {
      const s = readFileSync(p, "utf8");
      expect(s).toMatch(/modele3d: true/);
      expect(s).toMatch(/przyrzady\/maszyna3d\.njk/);
      expect(s).toMatch(/napier-1617/);
    }
  });
});
