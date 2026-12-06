import { ENV } from "./_core/env";

type ScanImage = { mimeType: string; data: string };
export type ScannedWordPair = { word: string; meaning: string };
const GEMINI_MODEL = "gemini-3.5-flash-lite";

function cleanWord(value: string) {
  return value.replace(/^\s*(?:\d+|[.)\-])\s*/, "").replace(/\[[^\]]*\]|\([^)]*\)/g, "").replace(/[^A-Za-z][^A-Za-z' -]*$/g, "").replace(/\s+/g, " ").trim();
}
function cleanMeaning(value: string) {
  return value.replace(/^\s*(?:\d+|[.)\-])\s*/, "").replace(/\[[^\]]*\]/g, "").replace(/[|•·]+/g, " ").replace(/\s+/g, " ").trim();
}
function parseJson(text: string): { pairs?: Array<{ word?: unknown; meaning?: unknown }> } {
  const stripped = text.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
  return JSON.parse(stripped) as { pairs?: Array<{ word?: unknown; meaning?: unknown }> };
}

export async function scanWordbookImages(images: ScanImage[]) {
  if (!ENV.geminiApiKey) throw new Error("GEMINI_API_KEYが設定されていません");
  if (images.length < 1 || images.length > 10) throw new Error("画像は1〜10枚で指定してください");
  const parts = [
    { text: 'You are an OCR editor for an English vocabulary book. Read every visible English headword and its Japanese meaning from all page images. Pair each English word with the closest correct Japanese meaning, preserve important spelling, and ignore page numbers, parts of speech marks, examples, headings, and unrelated text. Return JSON only in this exact shape: {"pairs":[{"word":"...","meaning":"..."}]}. Do not invent a pair when either side is unreadable. Remove duplicate pairs across pages.' },
    ...images.flatMap(image => [
      { inline_data: { mime_type: image.mimeType, data: image.data } },
    ]),
  ];
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(ENV.geminiApiKey)}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { temperature: 0.1, responseMimeType: "application/json" } }),
    });
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 800);
      throw new Error(`Gemini API error ${response.status}: ${detail}`);
    }
    const payload = await response.json() as any;
    const text = payload.candidates?.[0]?.content?.parts?.map((part: any) => part.text ?? "").join("") ?? "";
    try {
      const parsed = parseJson(text);
      const pairs: ScannedWordPair[] = [];
      for (const raw of parsed.pairs ?? []) {
        const word = typeof raw.word === "string" ? cleanWord(raw.word) : "";
        const meaning = typeof raw.meaning === "string" ? cleanMeaning(raw.meaning) : "";
        if (!/^[A-Za-z][A-Za-z' -]*$/.test(word) || !meaning || !/[\u3040-\u30ff\u3400-\u9fff]/.test(meaning)) continue;
        if (!pairs.some(pair => pair.word.toLowerCase() === word.toLowerCase() && pair.meaning === meaning)) pairs.push({ word, meaning });
      }
      if (!pairs.length) throw new Error("単語ペアが見つかりませんでした");
      return pairs;
    } catch (error) {
      if (attempt === 3) throw new Error(`Gemini出力検証失敗: ${String(error)}`);
    }
  }
  throw new Error("単語帳の読み取りに失敗しました");
}
