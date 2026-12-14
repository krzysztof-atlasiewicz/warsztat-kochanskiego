#!/usr/bin/env python3
"""Płaskorzeźby zegara wilanowskiego z fotografii Marka Smolaka (2011).

Wejście: plik „Wilanów Palace, sundial.jpg” z Wikimedia Commons (2848 × 1179 px,
CC BY-SA 3.0 PL). Wyjście w src/assets/modele/zegar-wilanow/:
  rzezby.jpg   — wycinki fotografii (tekstura),
  glebia.png   — R: wysokość nad ścianą (0–255 → 0–glebokosc), G: maska,
  rzezby.json  — położenie każdego wycinka na zdjęciu i w atlasie.

Wysokość jest nasza: kształt bryły z odległości od obrysu (zaokrąglony brzeg,
płaskie wnętrze) plus drobny relief z jasności. To przybliżenie płaskorzeźby
widzianej od frontu, nie pomiar.

Użycie: python3 scripts/plaskorzezba-zegara.py ŚCIEŻKA_DO_ZDJĘCIA
Wymaga: numpy, scipy, opencv-python-headless.
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from scipy import ndimage as nd

WYJSCIE = Path(__file__).resolve().parent.parent / "src/assets/modele/zegar-wilanow"
KROK = 3  # co ile pikseli zdjęcia wierzchołek siatki (zapisane w JSON)

# Wycinki w pikselach zdjęcia 2848 px: (x0, y0, x1, y1), części bryły
# i czy brać płytki relief tła (girlandy, wstęgi, muszle) z maski barwnej.
# Część: ("w", wielokąt w pikselach wycinka, głębokość [m], promień brzegu [px])
#        ("k", środek x, y, r0, r1, głębokość, promień) — koło lub pierścień.
# Obrysy postaci wyznaczone na oko z fotografii. BEZ_TLA: prostokąty wycinka,
# z których nie bierzemy reliefu tła (pas ściany w cieniu gzymsu).
WYCINKI = {
    "Saturn": ((936, 196, 1836, 652), True, [
        ("k", 465, 255, 0, 152, 0.03, 8),
        ("k", 465, 255, 134, 160, 0.07, 10),
        ("w", [(300, 175), (345, 180), (360, 230), (355, 300), (340, 370), (300, 400), (240, 420), (170, 430), (100, 430), (40, 420),
               (15, 410), (60, 380), (110, 330), (170, 280), (230, 230), (270, 195)], 0.15, 40),
        ("w", [(505, 165), (540, 160), (575, 180), (585, 230), (580, 280), (540, 265), (510, 240), (500, 200)], 0.12, 30),
        ("w", [(415, 160), (450, 155), (478, 172), (483, 215), (478, 240), (520, 245), (560, 262), (600, 290), (650, 320), (700, 345),
               (740, 370), (775, 390), (780, 410), (755, 418), (715, 405), (670, 390), (620, 375), (590, 365), (560, 370), (560, 395),
               (540, 425), (370, 425), (345, 400), (350, 380), (345, 340), (350, 300), (365, 265), (400, 240), (395, 205), (400, 175)], 0.34, 70),
    ]),
    "MedallionWest": ((44, 196, 444, 624), True, [
        ("k", 200, 255, 0, 130, 0.02, 6),
        ("k", 200, 255, 126, 166, 0.06, 14),
        ("w", [(130, 170), (165, 155), (215, 160), (240, 190), (248, 235), (245, 280), (235, 300), (240, 340), (250, 375), (170, 380),
               (100, 370), (90, 340), (110, 310), (135, 290), (130, 250), (120, 210)], 0.13, 32),
    ]),
    "MedallionEast": ((2336, 196, 2736, 624), True, [
        ("k", 200, 255, 0, 130, 0.02, 6),
        ("k", 200, 255, 126, 166, 0.06, 14),
        ("w", [(160, 175), (200, 165), (240, 180), (265, 210), (255, 240), (240, 270), (250, 300), (285, 330), (290, 370), (200, 385),
               (130, 380), (125, 350), (150, 300), (170, 265), (160, 235), (155, 200)], 0.13, 32),
    ]),
    "PuttoNW": ((210, 606, 430, 776), False, [
        ("w", [(165, 40), (185, 30), (195, 50), (185, 85), (165, 80)], 0.08, 10),
        ("w", [(90, 12), (130, 10), (150, 30), (150, 60), (160, 75), (175, 95), (200, 125), (205, 145), (150, 150), (100, 150), (30, 145),
               (10, 130), (20, 110), (60, 90), (85, 80), (85, 40)], 0.24, 40),
    ]),
    "PuttoW": ((564, 666, 776, 824), False, [
        ("w", [(0, 40), (55, 40), (60, 90), (15, 95)], 0.08, 10),
        ("w", [(150, 40), (195, 35), (200, 80), (160, 95)], 0.08, 10),
        ("w", [(70, 15), (110, 10), (140, 25), (140, 60), (150, 85), (150, 110), (130, 130), (80, 135), (55, 120), (55, 90), (65, 70),
               (65, 35)], 0.24, 40),
    ]),
    "PuttoE": ((2036, 666, 2216, 824), False, [
        ("w", [(115, 55), (160, 50), (170, 85), (130, 100)], 0.08, 10),
        ("w", [(20, 15), (50, 8), (95, 15), (115, 45), (110, 70), (120, 100), (105, 135), (55, 140), (40, 110), (35, 80), (15, 55)], 0.24, 40),
    ]),
    "PuttoNE": ((2330, 606, 2570, 784), False, [
        ("w", [(10, 50), (50, 45), (50, 95), (20, 95)], 0.08, 10),
        ("w", [(115, 45), (150, 40), (160, 75), (130, 90)], 0.08, 10),
        ("w", [(55, 15), (100, 12), (120, 35), (120, 70), (150, 95), (210, 120), (225, 150), (160, 160), (80, 150), (55, 130), (45, 95),
               (55, 60)], 0.24, 40),
    ]),
    "PuttoSW": ((872, 866, 1040, 1096), False, [
        ("w", [(15, 25), (45, 10), (75, 15), (85, 40), (80, 75), (95, 110), (110, 145), (150, 170), (155, 185), (140, 215), (130, 230),
               (115, 225), (115, 205), (100, 190), (60, 190), (35, 160), (25, 120), (20, 90), (10, 60)], 0.26, 40),
    ]),
    "PuttoSE": ((1756, 856, 1936, 1096), False, [
        ("w", [(20, 20), (70, 10), (105, 25), (105, 60), (100, 85), (110, 120), (120, 150), (145, 175), (160, 210), (165, 235), (140, 240),
               (120, 215), (95, 190), (80, 180), (70, 170), (50, 140), (45, 100), (30, 80), (15, 55)], 0.26, 40),
    ]),
}


BEZ_TLA = {
    "Saturn": [(0, 0, 380, 82), (560, 0, 900, 82), (0, 0, 900, 8), (0, 0, 12, 456), (886, 0, 900, 456)],
    "MedallionWest": [(0, 0, 150, 68), (250, 0, 400, 68), (0, 0, 8, 428), (386, 0, 400, 428)],
    "MedallionEast": [(0, 0, 150, 68), (250, 0, 400, 68), (0, 0, 8, 428), (386, 0, 400, 428)],
}


# Putta: środek i promień głowy w pikselach wycinka (z fotografii, na oko).
GLOWY = {"PuttoNW": (117, 52, 40), "PuttoW": (103, 47, 40), "PuttoE": (74, 55, 40),
         "PuttoNE": (82, 58, 40), "PuttoSW": (53, 47, 40), "PuttoSE": (70, 50, 40)}


def putto(wyc, czesci, glowa, drobne):
    """Putto: obrys dociągnięty do krawędzi na zdjęciu (GrabCut od wielokątów),
    tułów o przekroju półkola, głowa jak kula, skrzydła płaskie."""
    hh, ww = wyc.shape[:2]
    wiel = np.zeros((hh, ww), np.uint8)
    skrz = np.zeros((hh, ww), np.uint8)
    for cz in czesci:
        cv2.fillPoly(wiel, [np.array(cz[1], np.int32)], 1)
        if cz[2] <= 0.1:
            cv2.fillPoly(skrz, [np.array(cz[1], np.int32)], 1)
    m = np.full((hh, ww), cv2.GC_BGD, np.uint8)
    m[cv2.dilate(wiel, np.ones((25, 25), np.uint8)) > 0] = cv2.GC_PR_BGD
    m[wiel > 0] = cv2.GC_PR_FGD
    m[cv2.erode(wiel, np.ones((15, 15), np.uint8)) > 0] = cv2.GC_FGD
    cv2.grabCut(wyc, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 8, cv2.GC_INIT_WITH_MASK)
    ref = ((m == 1) | (m == 3)) & (cv2.dilate(wiel, np.ones((25, 25), np.uint8)) > 0)
    # Żółte tło (parapet, rama okna, złota frędzla) nie należy do putta.
    lab = cv2.cvtColor(wyc, cv2.COLOR_BGR2LAB).astype(np.int16)
    ref &= ~((lab[..., 2] > 160) & (lab[..., 0] > 120))
    ref = nd.binary_opening(ref, iterations=1)
    ref = nd.binary_fill_holes(ref)
    skrzydla = ref & (skrz > 0)
    tulow = ref & ~skrzydla
    d = nd.distance_transform_edt(tulow)
    prof = np.sqrt(1 - (1 - np.clip(d / 55, 0, 1)) ** 2).astype(np.float32)
    h = cv2.GaussianBlur(prof, (0, 0), 2) * 0.2 * tulow
    cx, cy, r = glowa
    yy, xx = np.mgrid[0:hh, 0:ww]
    q = 1 - ((xx - cx) ** 2 + (yy - cy) ** 2) / r ** 2
    kula = (0.08 + 0.18 * np.sqrt(np.clip(q, 0, 1))) * (q > 0) * tulow
    h = np.maximum(h, kula)
    ds = nd.distance_transform_edt(skrzydla)
    h = np.where(skrzydla, np.sqrt(np.clip(ds / 12, 0, 1)) * 0.05, h)
    h = h + drobne * 0.06 * tulow
    return np.clip(h, 0, 0.27) * ref, ref, 0.27


def maska(lab, grad, prog, rozszerz):
    """Tło: gładkie płaty o barwie ściany, bordowa tkanina, ochrowe pola."""
    l, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    sciana = (np.abs(a - 130) < 4) & (np.abs(b - 136) < 6)
    kraw = nd.binary_dilation(grad > prog * 1.6, iterations=rozszerz)
    tkanina = a > 139
    pole = (b > 145) & (a > 131) & (l > 150) & (grad < prog * 1.5)
    przej = (((grad < prog) & sciana) | tkanina | pole) & ~kraw
    etyk, n = nd.label(przej)
    brzeg = set(np.unique(np.concatenate([etyk[0], etyk[-1], etyk[:, 0], etyk[:, -1]]))) - {0}
    wielk = nd.sum(przej, etyk, range(1, n + 1))
    duze = {i + 1 for i, v in enumerate(wielk) if v > 0.015 * przej.size}
    fg = ~np.isin(etyk, list(brzeg | duze))
    fg = nd.binary_dilation(nd.binary_opening(fg, iterations=2), iterations=2)
    dziury = nd.binary_fill_holes(fg) & ~fg
    ed, nh = nd.label(dziury)
    if nh:
        male = [i + 1 for i, v in enumerate(nd.sum(dziury, ed, range(1, nh + 1))) if v < 0.002 * fg.size]
        fg |= np.isin(ed, male)
    et, n = nd.label(fg)
    wielk = nd.sum(fg, et, range(1, n + 1))
    return np.isin(et, [i + 1 for i, v in enumerate(wielk) if v > 0.004 * fg.size])


def main(sciezka):
    zdj = cv2.imread(sciezka)
    if zdj is None or zdj.shape[1] != 2848:
        sys.exit("oczekiwane zdjęcie 2848 px szerokości (Commons, Marek Smolak 2011)")
    WYJSCIE.mkdir(parents=True, exist_ok=True)
    # Pakowanie półkowe do atlasu o szerokości 1024 px.
    W, x, y, wiersz = 1024, 0, 0, 0
    miejsca = {}
    for nazwa, ((x0, y0, x1, y1), *_r) in WYCINKI.items():
        w, h = x1 - x0, y1 - y0
        if x + w > W:
            x, y, wiersz = 0, y + wiersz + 2, 0
        miejsca[nazwa] = (x, y)
        x += w + 2
        wiersz = max(wiersz, h)
    H = y + wiersz
    kolor = np.zeros((H, W, 3), np.uint8)
    glebia = np.zeros((H, W, 3), np.uint8)
    meta = {"zrodlo": "Marek Smolak, Wilanów Palace, sundial, 2011, CC BY-SA 3.0 PL",
            "zrodloUrl": "https://commons.wikimedia.org/wiki/File:Wilan%C3%B3w_Palace,_sundial.jpg",
            "licencja": "CC BY-SA 3.0 PL, https://creativecommons.org/licenses/by-sa/3.0/pl/",
            "zmiany": "Postacie wycięte z tła (rzezby.jpg); mapa wysokości i maska obliczone "
                      "z obrysu i jasności postaci (glebia.png). Oba pliki udostępnione "
                      "na licencji CC BY-SA 3.0 PL.",
            "szerokoscZdjecia": 2848, "krok": KROK, "atlas": [W, H], "wycinki": {}}
    for nazwa, ((x0, y0, x1, y1), tlo, czesci) in WYCINKI.items():
        wyc = zdj[y0:y1, x0:x1]
        hh, ww = wyc.shape[:2]
        lab = cv2.cvtColor(cv2.GaussianBlur(wyc, (5, 5), 0), cv2.COLOR_BGR2LAB).astype(np.float32)
        L = lab[..., 0]
        jasnosc = L / 255.0
        drobne = np.clip(cv2.GaussianBlur(jasnosc, (0, 0), 1.2) - cv2.GaussianBlur(jasnosc, (0, 0), 8), -0.2, 0.2)
        h = np.zeros((hh, ww), np.float32)
        siatka = np.zeros((hh, ww), bool)
        if tlo:
            grad = np.hypot(cv2.Sobel(L, cv2.CV_32F, 1, 0), cv2.Sobel(L, cv2.CV_32F, 0, 1)) / 8
            hojna = maska(lab, grad, 1.6, 4)
            scisla = maska(lab, grad, 4, 3) & hojna
            # Gładkie płaty ściany zostają poza siatką: barwa ściany na zdjęciu
            # różni się od tynku w modelu, więc widać byłoby łaty.
            # Płaty o barwie ściany i bez faktury (odchylenie jasności w oknie
            # 15 px poniżej 2) to ściana, nawet jeśli maska ich nie odcięła.
            sr = cv2.blur(L, (15, 15)); od = np.sqrt(np.maximum(cv2.blur(L * L, (15, 15)) - sr * sr, 0))
            gladkie = (od < 2.0) & (np.abs(lab[..., 1] - 130) < 4) & (np.abs(lab[..., 2] - 136) < 7)
            tlo_m = nd.binary_dilation(scisla & ~nd.binary_dilation(gladkie, iterations=2), iterations=3) & hojna
            et, n = nd.label(tlo_m)
            if n:
                tlo_m = np.isin(et, [i + 1 for i, v in enumerate(nd.sum(tlo_m, et, range(1, n + 1))) if v > 150])
            for bx0, by0, bx1, by1 in BEZ_TLA.get(nazwa, []):
                tlo_m[by0:by1, bx0:bx1] = False
            plyt = cv2.GaussianBlur(scisla.astype(np.float32), (0, 0), 3) * 0.025
            h = np.maximum(h, np.maximum(plyt, 0.004) * tlo_m)
            siatka |= tlo_m
        if nazwa in GLOWY:
            h, siatka, maks = putto(wyc, czesci, GLOWY[nazwa], drobne)
        for cz in ([] if nazwa in GLOWY else czesci):
            m = np.zeros((hh, ww), np.uint8)
            if cz[0] == "w":
                _, pkt, gl, promien = cz
                cv2.fillPoly(m, [np.array(pkt, np.int32)], 1)
            else:
                _, cx, cy, r0, r1, gl, promien = cz
                cv2.circle(m, (cx, cy), r1, 1, -1)
                if r0:
                    cv2.circle(m, (cx, cy), r0, 0, -1)
            m = m.astype(bool)
            odl = nd.distance_transform_edt(m)
            ksz = np.sqrt(np.clip(odl / promien, 0, 1)).astype(np.float32)
            ksz = cv2.GaussianBlur(ksz, (0, 0), max(1.0, promien / 8)) * m
            czh = ksz * gl + drobne * gl * 0.25 * (ksz > 0.1)
            h = np.where(m, np.maximum(h, czh), h)
            siatka |= m
        if nazwa not in GLOWY:
            maks = max(cz[-2] for cz in czesci)
        h = np.clip(h, 0, maks) * siatka
        ax, ay = miejsca[nazwa]
        kolor[ay:ay + hh, ax:ax + ww] = wyc
        glebia[ay:ay + hh, ax:ax + ww, 2] = np.round(h / maks * 255).astype(np.uint8)
        glebia[ay:ay + hh, ax:ax + ww, 1] = siatka.astype(np.uint8) * 255
        meta["wycinki"][nazwa] = {"zdjecie": [x0, y0, x1, y1], "atlas": [ax, ay], "glebokosc": maks,
                                 "krok": 2 if nazwa in GLOWY else KROK}
    cv2.imwrite(str(WYJSCIE / "rzezby.jpg"), kolor, [cv2.IMWRITE_JPEG_QUALITY, 86])
    cv2.imwrite(str(WYJSCIE / "glebia.png"), glebia, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    (WYJSCIE / "rzezby.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"atlas {W}×{H}, {len(WYCINKI)} wycinków → {WYJSCIE}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "")
