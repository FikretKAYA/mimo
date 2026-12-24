import Anthropic from "@anthropic-ai/sdk";
import { DILLER } from "./paket.mjs";

export const MODEL = "claude-opus-5-6";

const metin = { type: "string" };
const nesne = (properties) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });

const SEMA = nesne({
  bolumler: {
    type: "array",
    items: nesne({
      anaKelime: metin,
      kelimeler: {
        type: "array",
        items: nesne({ kelime: metin, ipucu: metin, hedef: metin, cumle: metin, cumle_anadil: metin }),
      },
    }),
  },
});

export function istemci() {
  const client = new Anthropic();

  return ({ anadil, dil, seviye }) => async ({ adet, kullanilan }) => {
    const A = DILLER[anadil] ?? anadil;
    const H = DILLER[dil] ?? dil;
    const cevap = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium", format: { type: "json_schema", schema: SEMA } },
      system: `Bir kelime bulmaca oyunu için içerik hazırlıyorsun. Oyuncunun anadili ${A}, öğrendiği dil ${H}, seviyesi CEFR ${seviye}.
Her bölümde oyuncuya bir "anaKelime"nin harfleri verilir (${A}, 4-7 harf) ve oyuncu bu harflerden ${A} kelimeler kurar.
Her bölüm için anaKelime dahil 6-9 kelime yaz. Her kelime yalnızca anaKelime'nin harflerinden kurulmalı; her harf en fazla anaKelime'de geçtiği sayıda kullanılabilir. Kelimeler sözlükte geçen, yalın haldeki gündelik ${A} kelimeler olmalı ve birbirleriyle ortak harf taşımalı.
Alanlar:
- kelime: ${A} kelime
- ipucu: kelimeyi söylemeden tarif eden, ${A} kısa bir soru
- hedef: ${H} karşılığı, dilde tanımlık varsa tanımlığıyla (ör. "le stylo")
- cumle: hedef kelimeyi içeren, ${seviye} seviyesinde kısa ve doğal bir ${H} cümle
- cumle_anadil: cumle'nin ${A} çevirisi`,
      messages: [{
        role: "user",
        content: `${adet} bölüm hazırla. Şu kelimeler daha önce kullanıldı, tekrar etme: ${kullanilan.join(", ") || "(yok)"}.`,
      }],
    });

    if (cevap.stop_reason !== "end_turn") {
      throw new Error(`Yapay zeka kullanılabilir bir yanıt vermedi (${cevap.stop_reason}).`);
    }
    return JSON.parse(cevap.content.filter((b) => b.type === "text").map((b) => b.text).join("")).bolumler;
  };
}
