import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { DILLER, bolumTopla, kullanilanKelimeler, paketKaydet } from "./lib/paket.mjs";

const { values: a } = parseArgs({
  options: {
    anadil: { type: "string", default: "tr" },
    dil: { type: "string", default: "fr" },
    seviye: { type: "string", default: "A1" },
    bolum: { type: "string", default: "5" },
    ornek: { type: "boolean", default: false },
  },
});

const adet = Number(a.bolum);
if (!DILLER[a.anadil] || !DILLER[a.dil] || a.anadil === a.dil || !/^[ABC][12]$/i.test(a.seviye) || !(adet >= 1 && adet <= 20)) {
  console.error(`Kullanım: node uret.mjs --dil fr --seviye A1 --bolum 5 [--anadil tr] [--ornek]
Diller: ${Object.keys(DILLER).join(", ")} · seviye: A1-C2 · bölüm: 1-20`);
  process.exit(1);
}

const kok = import.meta.dirname;
// --ornek: yapay zekayı çağırmadan, deneme verisiyle akışı çalıştırır ve public dışına yazar.
const klasor = a.ornek ? path.join(kok, "ornek", "cikti") : path.join(kok, "public", "paketler");

let iste;
if (a.ornek) {
  iste = async () => JSON.parse(fs.readFileSync(path.join(kok, "ornek", "cevap.json"), "utf8")).bolumler;
} else {
  const { istemci } = await import("./lib/yapayzeka.mjs");
  iste = istemci()({ anadil: a.anadil, dil: a.dil, seviye: a.seviye.toUpperCase() });
}

try {
  const bolumler = await bolumTopla({ adet, anadil: a.anadil, kullanilan: kullanilanKelimeler(klasor, a.anadil, a.dil), iste });
  if (!bolumler.length) throw new Error("Oynanabilir bölüm çıkmadı; yeniden deneyin.");
  const paket = paketKaydet(klasor, { anadil: a.anadil, dil: a.dil, seviye: a.seviye.toUpperCase(), bolumler });
  console.log(`${path.join(klasor, paket.id + ".json")} yazıldı: ${bolumler.length}/${adet} bölüm.
Yayından önce bu dili bilen biri denetlemeli (dosyada "denetlendi": false).`);
} catch (hata) {
  console.error("Paket üretilemedi:", hata.message);
  if (/authentication|apiKey|authToken|401/i.test(hata.message)) console.error("Yapay zeka girişi yok. README'deki 'Yapay zeka girişi' bölümüne bakın.");
  process.exit(1);
}
