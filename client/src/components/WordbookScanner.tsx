import { createWorker } from "tesseract.js";
import { Camera, Check, LoaderCircle, ScanLine, Trash2, Upload, X } from "lucide-react";
import React, { useRef, useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

type Pair = { id: string; word: string; meaning: string };
type OcrLine = { text: string; top: number; left: number; width: number; height: number };

const MAX_IMAGES = 10;

function cleanEnglish(value: string) {
  return value
    .replace(/^\s*(?:\d+|[.)-])\s*/, "")
    .replace(/\[[^\]]*\]|\([^)]*\)/g, "")
    .replace(/[^A-Za-z][^A-Za-z' -]*$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanJapanese(value: string) {
  return value
    .replace(/^\s*(?:\d+|[.)-])\s*/, "")
    .replace(/\[[^\]]*\]/g, "")
    .replace(/[|•·]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractPairs(lines: OcrLine[]): Pair[] {
  const result: Pair[] = [];
  const used = new Set<number>();
  const english = /[A-Za-z]{2,}/;
  const japanese = /[\u3040-\u30ff\u3400-\u9fff]/;

  const add = (word: string, meaning: string) => {
    const normalizedWord = cleanEnglish(word);
    const normalizedMeaning = cleanJapanese(meaning);
    if (!normalizedWord || !normalizedMeaning || !english.test(normalizedWord) || !japanese.test(normalizedMeaning)) return;
    if (result.some(pair => pair.word.toLowerCase() === normalizedWord.toLowerCase() && pair.meaning === normalizedMeaning)) return;
    result.push({ id: `${Date.now()}-${result.length}`, word: normalizedWord, meaning: normalizedMeaning });
  };

  lines.forEach((line, index) => {
    if (used.has(index)) return;
    const text = line.text.replace(/\s{2,}/g, " | ").trim();
    if (english.test(text) && japanese.test(text)) {
      const parts = text.split("|");
      const wordPart = parts.find(part => english.test(part)) ?? text;
      const meaningPart = parts.find(part => japanese.test(part) && !english.test(part)) ?? text.replace(wordPart, "");
      add(wordPart, meaningPart);
      used.add(index);
      return;
    }
    if (!english.test(text)) return;
    const next = lines[index + 1];
    if (next && japanese.test(next.text) && Math.abs(next.top - line.top) < Math.max(line.height * 3, 90)) {
      add(text, next.text);
      used.add(index);
      used.add(index + 1);
    }
  });
  return result;
}

async function readImage(worker: Awaited<ReturnType<typeof createWorker>>, image: File, onProgress: (value: number) => void) {
  const result = await worker.recognize(image, {}, { blocks: true });
  const lines: OcrLine[] = (result.data.blocks ?? []).flatMap(block =>
    block.paragraphs.flatMap(paragraph => paragraph.lines.map(line => ({
      text: line.text,
      top: line.bbox.y0,
      left: line.bbox.x0,
      width: line.bbox.x1 - line.bbox.x0,
      height: line.bbox.y1 - line.bbox.y0,
    })))
  );
  onProgress(100);
  return lines;
}

export function WordbookScanner({ onComplete }: { onComplete: () => Promise<unknown> | void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const scanMode = trpc.siteConfig.wordbookScanMode.useQuery(undefined, { retry: false, staleTime: 30_000 });
  const [images, setImages] = useState<File[]>([]);
  const [pairs, setPairs] = useState<Pair[]>([]);
  const [title, setTitle] = useState("スキャンした単語帳");
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<"idle" | "scanning" | "ready" | "saving">("idle");
  const createBook = trpc.wordbooks.create.useMutation();
  const addWord = trpc.wordbooks.addWord.useMutation();
  const utils = trpc.useUtils();
  const enabled = scanMode.data !== false;

  const selectImages = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []).filter(file => file.type.startsWith("image/"));
    if (selected.length > MAX_IMAGES) toast.error("画像は最大10枚まで選択できます。");
    setImages(selected.slice(0, MAX_IMAGES));
    setPairs([]);
    setStatus("idle");
    setProgress(0);
    event.target.value = "";
  };

  const scan = async () => {
    if (!enabled) return toast.error("現在、単語帳スキャンは使用できません。");
    if (!images.length) return toast.error("単語帳のページ画像を選択してください。");
    setStatus("scanning");
    setProgress(0);
    let worker: Awaited<ReturnType<typeof createWorker>> | undefined;
    try {
      worker = await createWorker("eng+jpn", 1, {
        logger: message => {
          if (message.status === "recognizing text") setProgress(Math.round((message.progress ?? 0) * 100));
        },
      });
      const allLines: OcrLine[] = [];
      for (let index = 0; index < images.length; index += 1) {
        const lines = await readImage(worker, images[index], value => setProgress(Math.round(((index + value / 100) / images.length) * 100)));
        allLines.push(...lines);
      }
      const found = extractPairs(allLines);
      setPairs(found);
      setStatus("ready");
      if (!found.length) toast.error("英単語と日本語訳を組み合わせられませんでした。写真を明るく撮り直してください。");
      else toast.success(`${found.length}件を読み取りました。内容を確認してください。`);
    } catch (error) {
      setStatus("idle");
      toast.error(error instanceof Error ? error.message : "OCRに失敗しました。");
    } finally {
      await worker?.terminate();
    }
  };

  const save = async () => {
    const validPairs = pairs.filter(pair => pair.word.trim() && pair.meaning.trim());
    if (!validPairs.length) return toast.error("保存する単語と日本語訳を1件以上入力してください。");
    setStatus("saving");
    try {
      const book = await createBook.mutateAsync({ title: title.trim() || "スキャンした単語帳", subject: "english", visibility: "private" });
      for (const pair of validPairs) {
        await addWord.mutateAsync({ wordbookId: book.id, front: pair.word.trim(), back: pair.meaning.trim(), source: "manual" });
      }
      await Promise.all([utils.wordbooks.list.invalidate(), utils.wordbooks.managed.invalidate?.()]);
      toast.success(`${validPairs.length}語の単語帳を作成しました。`);
      setImages([]);
      setPairs([]);
      setStatus("idle");
      await onComplete();
    } catch (error) {
      setStatus("ready");
      toast.error(error instanceof Error ? error.message : "単語帳を作成できませんでした。");
    }
  };

  return (
    <section className={`mt-4 rounded-2xl border border-dashed p-3 ${enabled ? "border-indigo-200/35 bg-indigo-400/[.08]" : "border-slate-400/20 bg-slate-500/10 grayscale"}`}>
      <div className="flex items-start gap-2">
        <ScanLine className={`mt-0.5 h-4 w-4 shrink-0 ${enabled ? "text-amber-200" : "text-slate-400"}`} />
        <div className="min-w-0"><p className="text-xs font-bold text-amber-50">スキャンで単語を追加</p><p className="mt-1 text-[11px] leading-4 text-slate-400">{enabled ? "カメラ撮影・画像選択に対応。最大10枚をTesseract.js（英語＋日本語）でこのブラウザ内だけで読み取ります。" : "現在は使用できません。管理画面の総合設定で再度オンにできます。"}</p></div>
      </div>
      {!enabled && <p className="mt-3 rounded-xl bg-slate-950/25 px-3 py-2 text-center text-xs font-bold text-slate-400">現在は使用できません</p>}
      <input ref={inputRef} type="file" accept="image/*" capture="environment" multiple aria-label="単語帳ページ画像を選ぶ" onChange={selectImages} disabled={!enabled} className="sr-only" />
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => inputRef.current?.click()} disabled={!enabled || status === "scanning" || status === "saving"} className="rounded-xl bg-indigo-400 px-2 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-indigo-950/20 transition hover:bg-indigo-300 disabled:opacity-50"><Camera className="mr-1 inline h-3.5 w-3.5" />撮影・画像を選ぶ</button>
        <button type="button" onClick={() => void scan()} disabled={!enabled || !images.length || status === "scanning" || status === "saving"} className="rounded-xl bg-fuchsia-400 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-fuchsia-950/20 transition hover:bg-fuchsia-300 disabled:opacity-50">{status === "scanning" ? <><LoaderCircle className="mr-1 inline h-3.5 w-3.5 animate-spin" />読み取り中 {progress}%</> : <><Upload className="mr-1 inline h-3.5 w-3.5" />まとめてスキャン</>}</button>
      </div>
      {images.length > 0 && <p className="mt-2 text-[11px] text-slate-400">{images.length}枚を選択中（最大{MAX_IMAGES}枚）</p>}
      {status === "scanning" && <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-amber-200 transition-all" style={{ width: `${progress}%` }} /></div>}
      {pairs.length > 0 && <div className="mt-3 rounded-xl bg-slate-950/35 p-3">
        <div className="flex items-center justify-between gap-2"><p className="text-xs font-bold text-amber-100">読み取り結果を確認・修正</p><span className="text-[10px] text-slate-400">{pairs.length}件</span></div>
        <input value={title} onChange={event => setTitle(event.target.value)} aria-label="スキャン単語帳の名前" placeholder="単語帳の名前" className="mt-2 w-full rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 text-xs" />
        <div className="mt-2 max-h-56 space-y-2 overflow-y-auto pr-1">{pairs.map((pair, index) => <div key={pair.id} className="grid grid-cols-[1fr_1fr_auto] gap-1.5"><input value={pair.word} aria-label={`英単語 ${index + 1}`} onChange={event => setPairs(current => current.map(item => item.id === pair.id ? { ...item, word: event.target.value } : item))} className="min-w-0 rounded-lg border border-white/10 bg-white/5 px-2 py-2 text-xs" /><input value={pair.meaning} aria-label={`日本語訳 ${index + 1}`} onChange={event => setPairs(current => current.map(item => item.id === pair.id ? { ...item, meaning: event.target.value } : item))} className="min-w-0 rounded-lg border border-white/10 bg-white/5 px-2 py-2 text-xs" /><button type="button" aria-label={`${index + 1}件目を削除`} onClick={() => setPairs(current => current.filter(item => item.id !== pair.id))} className="grid h-8 w-8 place-items-center rounded-lg text-red-200"><Trash2 className="h-3.5 w-3.5" /></button></div>)}</div>
        <button type="button" onClick={() => void save()} disabled={status === "saving"} className="mt-3 w-full rounded-xl bg-cyan-300 py-2.5 text-xs font-bold text-slate-950 disabled:opacity-60">{status === "saving" ? <><LoaderCircle className="mr-1 inline h-3.5 w-3.5 animate-spin" />単語帳を作成中…</> : <><Check className="mr-1 inline h-3.5 w-3.5" />この内容で単語帳を作成</>}</button>
        <button type="button" onClick={() => { setPairs([]); setStatus("idle"); }} className="mt-2 w-full text-[11px] text-slate-400"><X className="mr-1 inline h-3 w-3" />結果を破棄</button>
      </div>}
    </section>
  );
}
