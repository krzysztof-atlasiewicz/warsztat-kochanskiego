import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import i18n from "../src/_data/i18n.js";
import { TRASA, stanWahadla, ZACISK } from "../src/assets/js/modules/swieca3d.js";
import { dlugoscWahadla } from "../src/assets/js/modules/miary.js";

describe("model 3D: świeca i wahadło", () => {
  it("drgnięcie nr 1 zaczyna każde wahnięcie, a wahadło jest wtedy w skrajnym położeniu", () => {
    const tau = 0.125, n = 4;
    for (let k = 0; k < 5; k++) {
      const w = stanWahadla(k * n * tau, tau, n);
      expect(w.nr).toBe(1);
      expect(Math.abs(w.kat)).toBeCloseTo(0.14, 9);
    }
    expect(stanWahadla(3.5 * tau, tau, n).nr).toBe(4);
    expect(stanWahadla(2 * tau, tau, n).kat).toBeCloseTo(0, 9);
  });

  it("najdłuższe wahadło z suwaka mieści się pod zaciskiem nad podłogą", () => {
    expect(dlugoscWahadla(6 * 0.2) + 0.03).toBeLessThan(ZACISK[1]);
  });

  it("tyle samo przystanków w kodzie, po polsku i po angielsku", () => {
    expect(i18n.pl.s3d.wycieczka).toHaveLength(TRASA.length);
    expect(i18n.en.s3d.wycieczka).toHaveLength(TRASA.length);
  });

  for (const strona of ["_site/pl/miary/index.html", "_site/en/universal-measures/index.html"]) {
    it.skipIf(!existsSync(strona))(`${strona}: zakładka modelu, moduł i zastrzeżenie`, () => {
      const t = readFileSync(strona, "utf8");
      expect(t).toContain('id="z-modele"');
      expect(t).toContain('data-modul="swieca3d"');
      expect(t).toMatch(/Model jest nasz|The model is ours/);
    });
  }
});
