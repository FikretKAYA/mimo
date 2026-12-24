import test from "node:test";
import assert from "node:assert/strict";
import { diz } from "../lib/bulmaca.mjs";
import { kurulabilir, bolumHazirla } from "../lib/dogrula.mjs";

const kayit = (kelime) => ({ kelime, ipucu: "i", hedef: "le x", cumle: "c.", cumle_anadil: "a." });

/** Izgarayı kurar ve yan yana gelen her harf dizisinin listedeki bir kelime olduğunu denetler. */
function diziler(yerler) {
  const hucre = new Map();
  for (const y of yerler) {
    [...y.kelime].forEach((h, i) => {
      const k = `${y.satir + (y.yon === "v" ? i : 0)},${y.sutun + (y.yon === "h" ? i : 0)}`;
      assert.ok(!hucre.has(k) || hucre.get(k) === h, `çakışan harf ${k}`);
      hucre.set(k, h);
    });
  }
  const bulunan = [];
  for (const [dr, dc] of [[0, 1], [1, 0]]) {
    for (const k of hucre.keys()) {
      let [r, c] = k.split(",").map(Number);
      if (hucre.has(`${r - dr},${c - dc}`)) continue;
      let s = "";
      while (hucre.has(`${r},${c}`)) { s += hucre.get(`${r},${c}`); r += dr; c += dc; }
      if (s.length > 1) bulunan.push(s);
    }
  }
  return bulunan.sort();
}

test("kesişen bulmaca yalnızca verilen kelimeleri oluşturur", () => {
  for (const liste of [["KALEM", "ELMA", "KALE", "EL"], ["KİTAP", "KAP", "AT", "İP"], ["DENİZ", "DİZ", "İZ"]]) {
    const yerler = diz(liste);
    assert.equal(yerler.length, liste.length);
    assert.deepEqual(diziler(yerler), [...liste].sort());
    assert.ok(yerler.every((y) => y.satir >= 0 && y.sutun >= 0));
  }
});

test("kesişemeyen kelime bulmacaya konmaz", () => {
  assert.deepEqual(diz(["AT", "SU"]).map((y) => y.kelime), ["AT"]);
});

test("harf sayısını aşan kelime kurulamaz", () => {
  assert.ok(kurulabilir("EL", "KALEM"));
  assert.ok(!kurulabilir("LALE", "KALEM"));
});

test("bölüm: uygunsuz ve yinelenen kelimeler ayıklanır, Türkçe İ doğru büyür", () => {
  const b = bolumHazirla("kitap", ["kitap", "kap", "at", "ip", "kap", "masa"].map(kayit), { anadil: "tr" });
  assert.equal(b.harfler, "KİTAP");
  assert.deepEqual(b.kelimeler.map((k) => k.kelime).sort(), ["AT", "KAP", "KİTAP", "İP"].sort());
});

test("üç kelimeden azı yerleşirse bölüm reddedilir", () => {
  assert.equal(bolumHazirla("su", ["su", "us"].map(kayit), { anadil: "tr" }), null);
});

test("eksik alanlı ya da daha önce kullanılmış kelime alınmaz", () => {
  const liste = [kayit("kalem"), kayit("elma"), { ...kayit("kale"), cumle: "" }, kayit("el"), kayit("kel")];
  const b = bolumHazirla("kalem", liste, { anadil: "tr", kullanilan: new Set(["EL"]) });
  assert.deepEqual(b.kelimeler.map((k) => k.kelime).sort(), ["ELMA", "KALEM", "KEL"]);
});
