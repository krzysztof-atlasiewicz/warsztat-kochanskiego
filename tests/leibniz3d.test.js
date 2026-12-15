import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";

// Model rysuje cyfry na płótnie; w Node podstawiamy płótno, które nic nie rysuje.
beforeAll(() => {
  const ctx = new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => ({ addColorStop() {} })), set: (o, k, v) => ((o[k] = v), true) });
  globalThis.OffscreenCanvas ??= class { constructor(w, h) { this.width = w; this.height = h; } getContext() { return ctx; } };
});

const trasa = JSON.parse(readFileSync("src/assets/dane/leibniz3d-wycieczka.json", "utf8"));
const model = () => import("../src/assets/js/modules/maszyna3d/leibniz.js");
const krec = (M, g, k) => { M.obroc(g, k); for (let i = 0; i < 2000 && M.odczyt(g).kreci; i++) M.animuj(g, 1 / 60); for (let i = 0; i < 300; i++) M.animuj(g, 1 / 60); };

describe("model 3D maszyny Leibniza według Leupolda (1727)", () => {
  it("przykład Leupolda: 1709 razy 365 daje kolejno 8545, 111085 i 623785", async () => {
    const M = await model();
    const p = M.przebieg(1709, 365);
    expect(p.map((x) => [x.s, x.k, x.po])).toEqual([[0, 5, 8545], [1, 6, 111085], [2, 3, 623785]]);
    for (let a = 1; a < 99999999; a = a * 7 + 3) for (const b of [1, 9, 365, 4096, 99999])
      if (M.dopuszczalne(a, b)) expect(M.przebieg(a, b).at(-1).po).toBe(a * b);
  });

  it("dwanaście okienek, osiem tarcz, wózek przesuwa się o najwyżej cztery miejsca", async () => {
    const M = await model();
    expect([M.MIEJSCA, M.NASTAWY, M.PRZESUNIECIA]).toEqual([12, 8, 4]);
    expect(M.dopuszczalne(99999999, 9999)).toBe(true);
    expect(M.dopuszczalne(99999999, 99999)).toBe(false); // iloczyn ponad dwanaście cyfr
    expect(M.dopuszczalne(1, 100000)).toBe(false);
  });

  it("tarcza jedności wózka stoi pod okienkiem a, po przesunięciu o s miejsc pod okienkiem s + 1", async () => {
    const M = await model();
    const g = M.createModel();
    for (let s = 0; s <= 4; s++) {
      M.ustaw(g, { a: 1709, s }, true);
      for (let j = 0; j < M.NASTAWY; j++) expect(M.xTarczy(g, j)).toBeCloseTo(M.xOkienka(j + s), 10);
    }
  });

  it("obrót koła z kołkiem w otworze k dodaje mnożną k razy; kołek staje przy czopie", async () => {
    const M = await model();
    const g = M.createModel();
    M.ustaw(g, { a: 1709, s: 0, wynik: 0 }, true);
    krec(M, g, 5);
    expect(M.odczyt(g).okienka).toBe("000000008545");
    M.ustaw(g, { a: 1709, s: 1, wynik: 8545 }, true);
    krec(M, g, 6);
    expect(M.odczyt(g).okienka).toBe("000000111085");
    M.ustaw(g, { a: 1709, s: 2, wynik: 111085 }, true);
    krec(M, g, 3);
    expect(M.odczyt(g)).toMatchObject({ wynik: 623785, okienka: "000000623785", nastawy: "00001709", s: 2, kolek: 3, kreci: false });
    const krag = g.getObjectByName("KragK");
    const kat = M.katCyfry(3) + krag.rotation.z;
    expect(kat).toBeCloseTo(Math.PI / 2 - Math.PI / 10, 10); // pół działki obok czopu u góry
    // Bez animacji (ograniczony ruch) wynik ten sam.
    M.ustaw(g, { a: 1709, s: 0, wynik: 0 }, true);
    M.obroc(g, 5); M.animuj(g, 0.016, true);
    expect(M.odczyt(g).wynik).toBe(8545);
  });

  it("wycieczka: najpierw całość, potem części, potem trzy kroki przykładu", async () => {
    const M = await model();
    expect(trasa).toHaveLength(10);
    expect(trasa[0].czesc).toBeNull();
    expect(trasa.slice(1, 5).map((p) => p.czesc)).toEqual(["nieruchoma", "wozek", "tarcza", "kolo"]);
    const kroki = trasa.filter((p) => p.obrot);
    expect(kroki.map((p) => [p.s, p.obrot, p.wynik])).toEqual([[0, 5, 0], [1, 6, 8545], [2, 3, 111085]]);
    // Rycina: wózek cofnięty o dwa miejsca, na tarczach 1709, w okienkach 111085.
    expect(trasa[0]).toMatchObject({ a: 1709, s: 2, wynik: 111085, zrobione: 2 });
    for (const p of trasa) {
      expect(p.pl.t && p.pl.o && p.en.t && p.en.o).toBeTruthy();
      expect(M.dopuszczalne(p.a, p.b)).toBe(true);
      if (!p.obrot) expect(p.zrobione).toBeGreaterThan(0);
    }
  });

  it("opis stanu podaje położenie wózka, kołek, okienka i ile cyfr mnożnika zostało", async () => {
    const { opisStanu } = await import("../src/assets/js/modules/leibniz3d.js");
    const t = { stan: "{p}|{kolek}|{w}", kolek: "k{k}", bezKolka: "bez", gotowe: "{a}×{b}={z}", dalej: "zostało {n}" };
    expect(opisStanu(t, { s: 2, kolek: 3, wynik: 623785, kreci: false }, 1709, 365, 3)).toBe("3|k3|623 785 1709×365=623 785");
    expect(opisStanu(t, { s: 0, kolek: null, wynik: 0, kreci: false }, 1709, 365, 0)).toBe("1|bez|0 zostało 3");
    expect(opisStanu(t, { s: 1, kolek: 6, wynik: 111085, kreci: false }, 1709, 365, 2, "en")).toBe("2|k6|111,085 zostało 1");
  });

  it("strony PL i EN mają model w zakładce „Modele 3D” ze źródłem Leupolda", () => {
    for (const f of ["src/pl/maszyna.njk", "src/en/calculating-machine.njk"]) {
      const s = readFileSync(f, "utf8");
      expect(s).toContain('{% include "przyrzady/leibniz3d.njk" %}');
      expect(s).toContain('"leupold-1727"');
    }
    expect(JSON.parse(readFileSync("src/_data/zrodla.json", "utf8"))["leupold-1727"].rok).toBe(1727);
  });
});
