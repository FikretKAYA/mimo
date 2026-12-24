import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { bolumTopla, kullanilanKelimeler, listeOku, paketKaydet } from "../lib/paket.mjs";

const bolumler = JSON.parse(fs.readFileSync(new URL("../ornek/cevap.json", import.meta.url), "utf8")).bolumler;

test("yetersiz yanıtta en çok üç tur dener ve aynı bölümü iki kez almaz", async () => {
  let tur = 0;
  const sonuc = await bolumTopla({ adet: 2, anadil: "tr", kullanilan: [], iste: async () => { tur++; return bolumler; } });
  assert.equal(tur, 3);
  assert.equal(sonuc.length, 1);
});

test("paket var olanın üzerine yazmaz ve kullanılan kelimeleri bildirir", async () => {
  const klasor = fs.mkdtempSync(path.join(os.tmpdir(), "mimo-"));
  const b = await bolumTopla({ adet: 1, anadil: "tr", kullanilan: [], iste: async () => bolumler });
  const ilk = paketKaydet(klasor, { anadil: "tr", dil: "fr", seviye: "A1", bolumler: b });
  const ikinci = paketKaydet(klasor, { anadil: "tr", dil: "fr", seviye: "A1", bolumler: b });
  assert.deepEqual([ilk.id, ikinci.id], ["tr-fr-a1", "tr-fr-a1-2"]);
  assert.equal(ilk.denetlendi, false);
  assert.equal(listeOku(klasor).length, 2);
  assert.ok(kullanilanKelimeler(klasor, "tr", "fr").includes("MASAL"));
  fs.rmSync(klasor, { recursive: true });
});
