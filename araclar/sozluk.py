"""Sözlük listeleriyle (sozluk/*.dic, LibreOffice) çalışır.

  python -I araclar/sozluk.py aday <dil> ANA ANA ...   -> her ana kelimenin harflerinden çıkan sözlük kelimeleri
  python -I araclar/sozluk.py denetle                   -> veri/*.txt içinde sözlükte olmayan kelimeler
"""
import collections
import glob
import os
import sys

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def buyut(kelime, dil):
    if dil == "tr":
        kelime = kelime.replace("i", "İ").replace("ı", "I")
    return kelime.upper()


def oku(dil):
    sozluk = set()
    with open(os.path.join(KOK, "sozluk", f"{dil}.dic"), encoding="utf-8", errors="ignore") as dosya:
        for satir in dosya:
            kelime = satir.split("/")[0].split("\t")[0].split(" ")[0].strip()
            # Büyük harfle başlayanlar özel ad ya da kısaltmadır.
            if 2 <= len(kelime) <= 7 and kelime.isalpha() and kelime[0].islower():
                sozluk.add(buyut(kelime, dil))
    return sozluk


def aday(dil, analar):
    sozluk = oku(dil)
    for ana in analar:
        ana = buyut(ana, dil)
        harfler = collections.Counter(ana)
        alt = sorted(
            (k for k in sozluk if k != ana and not collections.Counter(k) - harfler),
            key=lambda k: (-len(k), k),
        )
        print(f"{ana}{'' if ana in sozluk else ' (yok)'}: {' '.join(alt)}")


def denetle():
    sozlukler = {}
    sorun = 0
    for yol in sorted(glob.glob(os.path.join(KOK, "veri", "*.txt"))):
        dil = os.path.basename(yol).split("-")[0]
        sozluk = sozlukler.setdefault(dil, oku(dil))
        with open(yol, encoding="utf-8") as dosya:
            yok = [s.split("|")[0] for s in dosya if "|" in s and buyut(s.split("|")[0], dil) not in sozluk]
        sorun += len(yok)
        if yok:
            print(f"{os.path.basename(yol)}: sözlükte yok: {', '.join(yok)}")
    print(f"Sözlükte olmayan kelime: {sorun}")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    if sys.argv[1] == "aday":
        aday(sys.argv[2], sys.argv[3:])
    else:
        denetle()
