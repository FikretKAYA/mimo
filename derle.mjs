// veri/<anadil>-<seviye>.txt dosyalarını oyunun okuduğu public/paketler/<anadil>-<seviye>.json dosyalarına çevirir.
// Satır: kelime|ipucu|çeviri1|cümle1|çeviri2|cümle2|anadil cümlesi   ("#ANAKELIME" yeni bölüm başlatır)
import fs from "node:fs";
import path from "node:path";
import { bolumHazirla, buyut } from "./lib/dogrula.mjs";

const HEDEFLER = { tr: ["fr", "en"], fr: ["tr", "en"], en: ["tr", "fr"] };
const kok = import.meta.dirname;
const hedefKlasor = path.join(kok, "public", "paketler");
fs.mkdirSync(hedefKlasor, { recursive: true });

let eksik = 0;
for (const dosya of fs.readdirSync(path.join(kok, "veri")).filter((d) => d.endsWith(".txt")).sort()) {
  const [anadil, seviye] = dosya.slice(0, -4).split("-");
  const [h1, h2] = HEDEFLER[anadil];
  const gruplar = [];
  for (const satir of fs.readFileSync(path.join(kok, "veri", dosya), "utf8").split(/\r?\n/)) {
    if (!satir.trim()) continue;
    if (satir.startsWith("#")) { gruplar.push({ ana: satir.slice(1).trim(), adaylar: [] }); continue; }
    const a = satir.split("|").map((x) => x.trim());
    if (a.length !== 7) { console.log(`${dosya}: hatalı satır: ${satir}`); continue; }
    const [kelime, ipucu, c1, s1, c2, s2, cumle_anadil] = a;
    gruplar.at(-1).adaylar.push({ kelime, ipucu, hedef: c1, cumle: s1, cumle_anadil, ceviri: { [h1]: [c1, s1], [h2]: [c2, s2] } });
  }
  const bolumler = [];
  for (const g of gruplar) {
    const b = bolumHazirla(g.ana, g.adaylar, { anadil });
    const giren = new Set(b?.kelimeler.map((k) => k.kelime));
    const atilan = g.adaylar.map((x) => buyut(x.kelime, anadil)).filter((k) => !giren.has(k));
    if (!b) { eksik++; console.log(`${dosya}: BÖLÜM ÇIKMADI ${g.ana}`); continue; }
    if (atilan.length) console.log(`${dosya}: ${g.ana} -> atılan: ${atilan.join(", ")}`);
    b.kelimeler = b.kelimeler.map(({ hedef, cumle, ...k }) => k);
    bolumler.push(b);
  }
  fs.writeFileSync(path.join(hedefKlasor, `${anadil}-${seviye}.json`), JSON.stringify({ anadil, seviye, bolumler }) + "\n");
  console.log(`${dosya}: ${bolumler.length} bölüm, ${bolumler.reduce((t, b) => t + b.kelimeler.length, 0)} kelime`);
}
console.log(`Çıkmayan bölüm: ${eksik}`);
