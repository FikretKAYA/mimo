# Mimo ile kelime avı

Harf çarkından kelime bulunan dil öğrenme oyunu. Oyun `public/` içinde, sunucu kodu yok.
Adres: http://mimo.test (Herd).

## Bölüm ekleme

Bölümler elle yazılır: `veri/<anadil>-<seviye>.txt` (anadil: tr, fr, en), sonra:

    node derle.mjs

Satır: `kelime|ipucu|çeviri1|cümle1|çeviri2|cümle2|anadil cümlesi`; `#ANAKELIME` yeni bölüm başlatır.
Çeviri sırası: tr → fr, en · fr → tr, en · en → tr, fr. Derleyici harflere uymayan kelimeyi atar ve bildirir.

A1–C1 her anadilde en az 20 bölüm. Sözlük denetimi (LibreOffice listeleri `sozluk/` içine indirilir, depoya girmez):

    python -I araclar/sozluk.py denetle

Denetimde kalan kelimeler çoğunlukla çekimli biçimlerdir. Hiçbir bölüm henüz dili bilen biri tarafından denetlenmedi.

`uret.mjs` (yapay zeka API'siyle üretim) şimdilik kullanılmıyor; oyun onun yazdığı eski paket biçimini okumuyor.

## Test

    node --test

## Sırada

İnternete açma (statik barındırma), yanlış yapılan kelimelerin tekrarı, şarkı / hikâye bölümleri.
