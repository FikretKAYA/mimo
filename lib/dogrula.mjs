import { diz } from "./bulmaca.mjs";

const ALANLAR = ["kelime", "ipucu", "hedef", "cumle", "cumle_anadil"];
export const EN_AZ_KELIME = 3;
export const EN_COK_KELIME = 6;
export const EN_COK_HARF = 7;

export const buyut = (metin, anadil) => metin.trim().toLocaleUpperCase(anadil);

/** Kelime, çarktaki harflerden (her harf bir kez) kurulabiliyor mu? */
export function kurulabilir(kelime, harfler) {
  const kalan = [...harfler];
  return [...kelime].every((h) => {
    const i = kalan.indexOf(h);
    if (i < 0) return false;
    kalan.splice(i, 1);
    return true;
  });
}

/**
 * Yapay zekadan gelen aday listesini oynanabilir bölüme çevirir.
 * Kurulamayan, eksik ya da yinelenen kelimeler atılır; bölüm kurulamazsa null döner.
 */
export function bolumHazirla(anaKelime, adaylar, { anadil, kullanilan = new Set() }) {
  const harfler = buyut(anaKelime, anadil);
  if (!/^\p{L}+$/u.test(harfler) || harfler.length > EN_COK_HARF) return null;

  const uygun = new Map();
  for (const aday of adaylar) {
    if (!ALANLAR.every((a) => typeof aday[a] === "string" && aday[a].trim())) continue;
    const kelime = buyut(aday.kelime, anadil);
    if (kelime.length < 2 || !/^\p{L}+$/u.test(kelime)) continue;
    if (kullanilan.has(kelime) || uygun.has(kelime) || !kurulabilir(kelime, harfler)) continue;
    uygun.set(kelime, { ...aday, kelime });
  }

  const secilen = [...uygun.keys()].sort((a, b) => b.length - a.length).slice(0, EN_COK_KELIME + 3);
  if (secilen.length < EN_AZ_KELIME) return null;
  const yerler = diz(secilen).slice(0, EN_COK_KELIME);
  if (yerler.length < EN_AZ_KELIME) return null;

  return { harfler, kelimeler: yerler.map((y) => ({ ...uygun.get(y.kelime), ...y })) };
}
