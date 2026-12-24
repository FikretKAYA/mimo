const EN_BUYUK = 8;

/**
 * Kelimeleri çengel bulmaca gibi dizer. Kesişemeyen kelime atlanır.
 * Birkaç farklı sırayı dener; en çok kelime, sonra en küçük alan kazanır.
 */
export function diz(kelimeler, deneme = 60, rastgele = tohumlu(7)) {
  let enIyi = null;
  const uzundan = [...kelimeler].sort((a, b) => b.length - a.length);
  for (let d = 0; d < deneme; d++) {
    const sira = d === 0 ? uzundan : [uzundan[0], ...karistir(uzundan.slice(1), rastgele)];
    const sonuc = yerlestir(sira);
    if (!enIyi || sonuc.yerler.length > enIyi.yerler.length
      || (sonuc.yerler.length === enIyi.yerler.length && sonuc.alan < enIyi.alan)) {
      enIyi = sonuc;
    }
  }
  return enIyi.yerler;
}

function yerlestir(sira) {
  const hucre = new Map();
  const yerler = [];
  let bekleyen = [...sira];
  let ilerledi = true;
  yaz(hucre, yerler, { kelime: bekleyen.shift(), satir: 0, sutun: 0, yon: "h" });
  while (ilerledi) {
    ilerledi = false;
    for (const kelime of [...bekleyen]) {
      const aday = enIyiYer(hucre, yerler, kelime);
      if (aday) {
        yaz(hucre, yerler, aday);
        bekleyen = bekleyen.filter((k) => k !== kelime);
        ilerledi = true;
      }
    }
  }
  const k = sinirlar(yerler);
  return {
    alan: (k.altS - k.ustS) * (k.altC - k.ustC),
    yerler: yerler.map((y) => ({ ...y, satir: y.satir - k.ustS, sutun: y.sutun - k.ustC })),
  };
}

function enIyiYer(hucre, yerler, kelime) {
  let en = null;
  for (const [anahtar, harf] of hucre) {
    const [r, c] = anahtar.split(",").map(Number);
    for (let i = 0; i < kelime.length; i++) {
      if (kelime[i] !== harf) continue;
      for (const yon of ["h", "v"]) {
        const aday = { kelime, satir: r - (yon === "v" ? i : 0), sutun: c - (yon === "h" ? i : 0), yon };
        if (!uygun(hucre, aday)) continue;
        const k = sinirlar([...yerler, aday]);
        const boy = k.altS - k.ustS;
        const en_ = k.altC - k.ustC;
        const alan = boy * en_;
        if (boy <= EN_BUYUK && en_ <= EN_BUYUK && (!en || alan < en.alan)) en = { ...aday, alan };
      }
    }
  }
  if (!en) return null;
  const { alan, ...yer } = en;
  return yer;
}

function uygun(hucre, { kelime, satir, sutun, yon }) {
  const [dr, dc] = yon === "h" ? [0, 1] : [1, 0];
  const dolu = (r, c) => hucre.has(`${r},${c}`);
  if (dolu(satir - dr, sutun - dc) || dolu(satir + dr * kelime.length, sutun + dc * kelime.length)) return false;
  let kesisen = 0;
  for (let i = 0; i < kelime.length; i++) {
    const r = satir + dr * i;
    const c = sutun + dc * i;
    if (dolu(r, c)) {
      // Aynı yönde üst üste binen kelime: önceki ya da sonraki hücre de doluysa reddet.
      if (hucre.get(`${r},${c}`) !== kelime[i] || (i > 0 && dolu(r - dr, c - dc))) return false;
      kesisen++;
    } else if (dolu(r + dc, c + dr) || dolu(r - dc, c - dr)) {
      return false;
    }
  }
  return kesisen > 0 && kesisen < kelime.length;
}

function yaz(hucre, yerler, yer) {
  [...yer.kelime].forEach((h, i) => {
    hucre.set(`${yer.satir + (yer.yon === "v" ? i : 0)},${yer.sutun + (yer.yon === "h" ? i : 0)}`, h);
  });
  yerler.push(yer);
}

function sinirlar(yerler) {
  return {
    ustS: Math.min(...yerler.map((y) => y.satir)),
    ustC: Math.min(...yerler.map((y) => y.sutun)),
    altS: Math.max(...yerler.map((y) => y.satir + (y.yon === "v" ? y.kelime.length : 1))),
    altC: Math.max(...yerler.map((y) => y.sutun + (y.yon === "h" ? y.kelime.length : 1))),
  };
}

function karistir(dizi, rastgele) {
  const d = [...dizi];
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(rastgele() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

/** Aynı kelime listesi her seferinde aynı bulmacayı versin diye sabit tohumlu sayı üreteci. */
function tohumlu(tohum) {
  let s = tohum;
  return () => (s = (s * 48271) % 2147483647) / 2147483647;
}
