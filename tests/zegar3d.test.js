import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import i18n from "../src/_data/i18n.js";
import { TRASA } from "../src/assets/js/modules/zegar3d.js";
import {
  TARCZE, DZWONKI, NODUS_SRODKOWY, liniaGodziny, punktLinii, wewnatrz, cienPunktu, lokalnyZENU, wektorENU
} from "../src/assets/js/modules/zegar3d-geometria.js";

// Model 3D zegara wilanowskiego: linie liczone z tych samych nodusów, które
// rzucają cień w scenie, i wycieczka zgodna w obu językach.
const odl = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

describe("geometria zegara wilanowskiego", () => {
  for (const tarcza of TARCZE) {
    it(`${tarcza.id}: każda podpisana godzina ma linię, która przechodzi przez pole`, () => {
      for (const n of tarcza.godziny) {
        const w = liniaGodziny(tarcza.nodus, tarcza.rachuba, n).filter((p) => wewnatrz(p, tarcza.pole));
        expect(w.length, `godzina ${n}`).toBeGreaterThan(2);
      }
    });
  }
  it("w zimowe południe cień nodusu środkowego leży na linii XII", () => {
    const d = -23.44;
    const cien = cienPunktu(NODUS_SRODKOWY, lokalnyZENU(wektorENU(d, 0)));
    const naLinii = punktLinii(NODUS_SRODKOWY, "rowne", 12, d);
    expect(odl(cien, naLinii)).toBeLessThan(1e-9);
  });
  it("w letnie południe godzina 16 lewej tarczy i 8 prawej wypadają nad dzwonkami", () => {
    const [, lewa, prawa] = TARCZE;
    const l = punktLinii(lewa.nodus, lewa.rachuba, 16, 23.44);
    const p = punktLinii(prawa.nodus, prawa.rachuba, 8, 23.44);
    expect(Math.abs(l[0] - DZWONKI.lewy[0])).toBeLessThan(0.35);
    expect(Math.abs(p[0] - DZWONKI.prawy[0])).toBeLessThan(0.35);
    expect(l[1]).toBeGreaterThan(DZWONKI.lewy[1]);
    expect(p[1]).toBeGreaterThan(DZWONKI.prawy[1]);
  });
});

describe("wycieczka po modelu zegara", () => {
  it("tyle samo przystanków w kodzie, po polsku i po angielsku", () => {
    expect(i18n.pl.z3d.wycieczka).toHaveLength(TRASA.length);
    expect(i18n.en.z3d.wycieczka).toHaveLength(TRASA.length);
  });
  for (const j of ["pl", "en"]) {
    const plik = `_site/assets/teksty/zegar3d-${j}.json`;
    it.skipIf(!existsSync(plik))(`${plik}: napisy wycieczki zgodne ze źródłem`, () => {
      const n = JSON.parse(readFileSync(plik, "utf8"));
      expect(n.wycieczka).toEqual(i18n[j].z3d.wycieczka);
      expect(n.miesiace).toHaveLength(12);
    });
  }
  for (const strona of ["_site/pl/gnomon/index.html", "_site/en/gnomon/index.html"]) {
    it.skipIf(!existsSync(strona))(`${strona}: moduł, spis przystanków i oznaczenie`, () => {
      const t = readFileSync(strona, "utf8");
      expect(t).toContain('data-modul="zegar3d"');
      expect(t).toMatch(/nasze: model 3D|ours: 3D model/);
      expect(t).toContain('id="z3Spis"');
    });
  }
});
