import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";

beforeAll(() => {
  const ctx = new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => ({ addColorStop() {} })), set: (o, k, v) => ((o[k] = v), true) });
  globalThis.OffscreenCanvas ??= class { constructor(w, h) { this.width = w; this.height = h; } getContext() { return ctx; } };
});

const trasa = JSON.parse(readFileSync("src/assets/dane/wnetrze3d-wycieczka.json", "utf8"));
const model = () => import("../src/assets/js/modules/maszyna3d/wnetrze.js");

describe("model 3D wnętrza maszyny Leibniza (Stein 2016)", () => {
  it("walec schodkowy: przy cyfrze d koło odbierające dosięga dokładnie d zębów", async () => {
    const M = await model();
    for (let d = 0; d <= 9; d++) expect(M.zeby(d)).toBe(d);
    for (let k = 1; k < 9; k++) expect(M.dlugoscZeba(k)).toBeGreaterThan(M.dlugoscZeba(k + 1));
  });

  it("dodawanie z przeniesieniami w trybie Lehmanna zawsze daje sumę", async () => {
    const M = await model();
    for (let a = 0; a < 99999; a += 913) for (const b of [1, 9, 99, 4567, 99999 - a]) {
      if (a + b > 99999) continue;
      const { stan } = M.obrot(M.nowyStan(a), b, "lehmann");
      expect(M.wartosc(stan)).toBe(a + b);
      expect(M.niedokonczone(stan)).toBe(0);
    }
  });

  it("w trybie Leibniza 9999 + 1 urywa łańcuch po dwóch przeniesieniach, obrót na pusto kończy", async () => {
    const M = await model();
    const r = M.obrot(M.nowyStan(9999), 1, "leibniz");
    expect(M.wartosc(r.stan)).toBe(9000);
    expect(r.stan.zawieszone).toEqual([0, 0, 0, 1, 0]);
    const p = M.obrot(r.stan, 0, "leibniz");
    expect(M.wartosc(p.stan)).toBe(10000);
    expect(M.niedokonczone(p.stan)).toBe(0);
    // 345 + 67 = 412: dwa przeniesienia po sobie wystarczają.
    expect(M.wartosc(M.obrot(M.nowyStan(345), 67, "leibniz").stan)).toBe(412);
  });

  it("w trybie Leibniza obroty na pusto zawsze w końcu dają poprawną sumę", async () => {
    const M = await model();
    for (let a = 0; a < 99999; a += 1111) for (const b of [1, 11, 111, 8889]) {
      if (a + b > 99999) continue;
      let s = M.obrot(M.nowyStan(a), b, "leibniz").stan, n = 0;
      while (M.niedokonczone(s) && n++ < 5) s = M.obrot(s, 0, "leibniz").stan;
      expect(M.wartosc(s)).toBe(a + b);
    }
  });

  it("animacja obrotu kończy się stanem z obliczenia", async () => {
    const M = await model();
    const g = M.createModel();
    M.ustaw(g, { liczba: 9999, nastawa: 1, tryb: "leibniz" }, true);
    M.krec(g);
    for (let i = 0; i < 400 && M.odczyt(g).kreci; i++) M.animuj(g, 1 / 60);
    expect(M.odczyt(g)).toMatchObject({ cyfry: "09000", zawieszone: 1, kreci: false });
    M.nastaw(g, 0, true); M.krec(g); M.animuj(g, 0.016, true);
    expect(M.odczyt(g)).toMatchObject({ cyfry: "10000", zawieszone: 0 });
  });

  it("wycieczka: dziewięć przystanków, ostatni ze słowami Kochańskiego", async () => {
    const M = await model();
    expect(trasa).toHaveLength(9);
    const wynik = trasa.filter((p) => p.obrot).map((p) => {
      const s = M.nowyStan(p.liczba); for (const z of p.zawieszone) s.zawieszone[z] = 1;
      return M.wartosc(M.obrot(s, p.nastawa, p.tryb).stan);
    });
    expect(wynik).toEqual([345, 412, 9000, 10000, 10000]);
    expect(trasa.at(-1).pl.o).toContain("Kent");
    for (const p of trasa) expect(p.pl.t && p.pl.o && p.en.t && p.en.o).toBeTruthy();
  });

  it("opis stanu i strony", async () => {
    const { opisStanu } = await import("../src/assets/js/modules/wnetrze3d.js");
    const t = { stan: "{c}|{n}|{t}", trybLeibniz: "L", trybLehmann: "H", wisi: "w{z}", poza: "poza" };
    expect(opisStanu(t, { cyfry: "09000", nastawa: 1, tryb: "leibniz", zawieszone: 1, utracone: 0, kreci: false })).toBe("09000|1|L w1");
    for (const f of ["src/pl/maszyna.njk", "src/en/calculating-machine.njk"]) {
      const s = readFileSync(f, "utf8");
      expect(s).toContain('{% include "przyrzady/wnetrze3d.njk" %}');
      expect(s).toContain('"stein-2016"');
    }
  });
});
