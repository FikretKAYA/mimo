import fs from "node:fs";
import path from "node:path";
import { bolumHazirla } from "./dogrula.mjs";

export const DILLER = { tr: "Türkçe", fr: "Fransızca", en: "İngilizce", de: "Almanca", es: "İspanyolca", it: "İtalyanca" };

/**
 * İstenen sayıda oynanabilir bölüm toplanana kadar (en çok üç tur) aday ister.
 * `iste` yapay zeka çağrısıdır: ({ adet, kullanilan }) => [{ anaKelime, kelimeler }]
 */
export async function bolumTopla({ adet, anadil, kullanilan, iste }) {
  const bolumler = [];
  const gorulen = new Set(kullanilan);
  for (let tur = 0; tur < 3 && bolumler.length < adet; tur++) {
    const eksik = adet - bolumler.length;
    const adaylar = await iste({ adet: Math.min(eksik + 2, 8), kullanilan: [...gorulen] });
    for (const aday of adaylar) {
      if (bolumler.length === adet) break;
      const bolum = bolumHazirla(aday.anaKelime, aday.kelimeler, { anadil, kullanilan: gorulen });
      if (!bolum) continue;
      bolum.kelimeler.forEach((k) => gorulen.add(k.kelime));
      bolumler.push(bolum);
    }
  }
  return bolumler;
}

const listeYolu = (klasor) => path.join(klasor, "liste.json");

export function listeOku(klasor) {
  return fs.existsSync(listeYolu(klasor)) ? JSON.parse(fs.readFileSync(listeYolu(klasor), "utf8")) : [];
}

export function kullanilanKelimeler(klasor, anadil, dil) {
  return listeOku(klasor)
    .filter((p) => p.anadil === anadil && p.dil === dil)
    .flatMap((p) => JSON.parse(fs.readFileSync(path.join(klasor, p.dosya), "utf8")).bolumler)
    .flatMap((b) => b.kelimeler.map((k) => k.kelime));
}

/** Paketi yazar ve listeye ekler; var olan paketin üzerine yazmaz. */
export function paketKaydet(klasor, { anadil, dil, seviye, bolumler }) {
  fs.mkdirSync(klasor, { recursive: true });
  const kok = `${anadil}-${dil}-${seviye}`.toLowerCase();
  let id = kok;
  for (let n = 2; fs.existsSync(path.join(klasor, `${id}.json`)); n++) id = `${kok}-${n}`;
  const paket = { id, anadil, dil, seviye, denetlendi: false, bolumler };
  fs.writeFileSync(path.join(klasor, `${id}.json`), JSON.stringify(paket, null, 2) + "\n");
  const liste = listeOku(klasor);
  liste.push({ id, anadil, dil, seviye, dosya: `${id}.json`, ad: `${DILLER[dil] ?? dil} ${seviye} (${id})` });
  fs.writeFileSync(listeYolu(klasor), JSON.stringify(liste, null, 2) + "\n");
  return paket;
}
