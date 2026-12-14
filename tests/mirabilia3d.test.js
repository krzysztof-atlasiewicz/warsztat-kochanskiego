import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";

// Model rysuje cyfry i ozdoby na płótnie; w Node podstawiamy płótno, które nic nie rysuje.
beforeAll(() => {
  const ctx = new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => ({ addColorStop() {} })), set: (o, k, v) => ((o[k] = v), true) });
  globalThis.Path2D ??= class { constructor(d) { this.d = d; } };
  globalThis.OffscreenCanvas ??= class { constructor(w, h) { this.width = w; this.height = h; } getContext() { return ctx; } };
});

const trasa = JSON.parse(readFileSync("src/assets/dane/mirabilia3d-wycieczka.json", "utf8"));

describe("model 3D Mirabilia", () => {
  it("czubek lilii obiega elipsę o półosiach d − r i d + r, z XII u góry i III po prawej", async () => {
    const Z = await import("../src/assets/js/modules/mirabilia3d/mirabilia.js");
    const { Vector3 } = await import("../src/assets/js/vendor/three/three.module.js");
    const g = Z.createModel();
    const r = Z.R * 1000;
    expect(r).toBe(18);
    for (const q of [4, 8.4]) {
      Z.setD(g, q);
      for (let h = 0; h < 12; h++) {
        Z.setPhase(g, h);
        g.updateMatrixWorld(true);
        const p = g.getObjectByName("Tip").getWorldPosition(new Vector3()).multiplyScalar(1000);
        const a = (2 * Math.PI * h) / 12;
        expect(p.x).toBeCloseTo((q - 1) * r * Math.sin(a), 6);
        expect(p.y).toBeCloseTo((q + 1) * r * Math.cos(a), 6);
      }
    }
    // d = 4r: półosie 54 i 90 mm, czyli 3 i 5 promieni, jak w przyrządzie.
    Z.setD(g, 4);
    Z.setPhase(g, 3); g.updateMatrixWorld(true);
    expect(g.getObjectByName("Tip").getWorldPosition(new Vector3()).x * 1000).toBeCloseTo(54, 6);
  });

  it("przystanki mają teksty PL i EN oraz znane części", async () => {
    const Z = await import("../src/assets/js/modules/mirabilia3d/mirabilia.js");
    const g = Z.createModel();
    expect(trasa).toHaveLength(7);
    for (const p of trasa) {
      expect(p.pl.t && p.pl.o && p.en.t && p.en.o).toBeTruthy();
      expect(p.cel).toHaveLength(3);
      expect(p.kamera).toHaveLength(3);
      for (const n of p.ukryj) expect(g.getObjectByName(n)).toBeTruthy();
    }
    for (const k of ["planety", "zodiak", "brak"]) expect(() => Z.setOzdoba(g, k)).not.toThrow();
  });

  it("zegarek pokazuje godziny od 12:00", async () => {
    const { zegarek } = await import("../src/assets/js/modules/mirabilia3d.js");
    expect(zegarek(0)).toBe("12:00");
    expect(zegarek(3.5)).toBe("03:30");
    expect(zegarek(11 + 59 / 60)).toBe("11:59");
  });

  it("strony mają zakładkę modelu z notką o założeniach", () => {
    for (const p of ["src/pl/mirabilia.njk", "src/en/mirabilia.njk"]) {
      const s = readFileSync(p, "utf8");
      expect(s).toMatch(/modele3d: true/);
      expect(s).toMatch(/przyrzady\/mirabilia3d\.njk/);
      expect(s).toMatch(/8[,.]4/);
    }
  });
});
