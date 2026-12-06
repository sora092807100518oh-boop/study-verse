import { useEffect, useMemo, useState } from "react";
import { BookOpenText, Clock3, Languages, RefreshCw, Search, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

type Level = "basic" | "standard" | "advanced";
const labels: Record<Level, string> = { basic: "基本", standard: "標準", advanced: "応用" };
type GeneratedLesson = { level: Level; body: string; translation: string; quizzes: Array<{ question: string; choices: string[]; answer: number; explanation: string }>; wordCount: number };
type GeneratedArticle = { id: number; sourceName: string; publishDay: string; title: string; summary: string; lessons: GeneratedLesson[] };

export function NewsTrainingPanel({ embedded = false, onClose }: { embedded?: boolean; onClose?: () => void }) {
  const [open, setOpen] = useState(embedded);
  // Older isolated component tests and preview mocks may not expose newly added
  // routers yet. In that case the optional feature should stay invisible rather
  // than preventing the existing AI training workspace from rendering.
  const newsTraining = trpc.newsTraining;
  if (!newsTraining) return null;
  const today = newsTraining.today.useQuery(undefined, { enabled: false, retry: false, staleTime: 60_000 });
  const generateLevel = newsTraining.generateLevel.useMutation();
  const [articleId, setArticleId] = useState<number | null>(null);
  const articleQuery = newsTraining.article.useQuery({ articleId: articleId ?? 1 }, { enabled: Boolean(articleId), retry: false });
  const features = trpc.account?.features?.useQuery(undefined, { retry: false });
  const archive = newsTraining.archive.useQuery(undefined, { enabled: open && features?.data?.premium === true, retry: false, staleTime: 60_000 });
  const studySets = trpc.studySets?.list?.useQuery(undefined, { enabled: Boolean(features?.data?.premium), retry: false });
  const sendToStudySet = newsTraining.sendToStudySet?.useMutation?.();
  const [generatedArticle, setGeneratedArticle] = useState<GeneratedArticle | null>(null);
  const [showLevels, setShowLevels] = useState(false);
  const article = generatedArticle ?? articleQuery.data ?? today.data;
  const [level, setLevel] = useState<Level>("basic");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [selectedWord, setSelectedWord] = useState("");
  const [targetStudySetId, setTargetStudySetId] = useState("");
  const dictionary = newsTraining.dictionary.useQuery({ word: selectedWord || "word" }, { enabled: Boolean(selectedWord) && features?.data?.premium === true, retry: false });
  const record = newsTraining.record.useMutation();
  const lesson = article?.lessons?.find(item => item.level === level);
  const elapsed = startedAt ? Math.max(1, Math.round((Date.now() - startedAt) / 1000)) : 0;
  const correct = lesson?.quizzes.reduce((sum, quiz, index) => sum + (answers[index] === quiz.answer ? 1 : 0), 0) ?? 0;
  useEffect(() => { if (open && article && !startedAt) setStartedAt(Date.now()); }, [open, article, startedAt]);
  const selectableWords = useMemo(() => lesson?.body.match(/[A-Za-z][A-Za-z'-]*/g) ?? [], [lesson]);
  const chooseLevel = async (item: Level) => {
    setLevel(item); setAnswers({}); setSubmitted(false); setShowLevels(false);
    try {
      const result = await generateLevel.mutateAsync({ level: item });
      setGeneratedArticle(result);
      setStartedAt(Date.now());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "記事の生成に失敗しました。Gemini APIキーを確認してください。");
    }
  };
  const submit = async () => {
    if (!article || !lesson || !startedAt) return;
    try {
      const result = await record.mutateAsync({ articleId: article.id, level, elapsedSeconds: Math.max(1, Math.round((Date.now() - startedAt) / 1000)), wordCount: lesson.wordCount, correctCount: correct });
      setSubmitted(true);
      toast.success(`答え合わせ完了。WPMは${result.wpm}です。`);
    } catch (error) { toast.error(error instanceof Error ? error.message : "学習記録を保存できませんでした。"); }
  };
  const sendSelectedWord = async () => {
    if (!sendToStudySet || !targetStudySetId || !selectedWord || !dictionary.data?.meaning) return;
    try {
      await sendToStudySet.mutateAsync({ savedStudySetId: Number(targetStudySetId), front: selectedWord, back: dictionary.data.meaning });
      toast.success("単語カードへ追加しました。");
      setTargetStudySetId("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "単語カードへ追加できませんでした。");
    }
  };
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="glass-card flex w-full items-center gap-3 rounded-[24px] p-4 text-left"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-cyan-300/15 text-cyan-200"><BookOpenText className="h-5 w-5" /></span><span className="min-w-0 flex-1"><b className="block text-sm">Today's Topic</b><span className="mt-1 block text-xs text-slate-400">ニュースで3段階の英文教材を学びます。</span></span><Sparkles className="h-4 w-4 text-violet-200" /></button>;
  return <section className="glass-card rounded-[26px] p-4">
    <div className="flex items-start justify-between gap-3"><div><p className="eyebrow">today's topic</p><h2 className="mt-1 text-lg font-extrabold">Today's Topic</h2><p className="mt-1 text-xs text-slate-400">基本・標準・応用を順番に保存。記事を開いた時だけ時間を測ります。</p><p className="mt-2 text-xs font-bold text-cyan-200">{features?.data?.premium ? "今月は無制限" : `今月あと${features?.data?.topicDaysRemaining ?? 0}回`}</p></div><button type="button" onClick={() => { setOpen(false); onClose?.(); }} className="rounded-xl border border-white/10 px-3 py-2 text-xs">メニューに戻る</button></div>
    {!article && !showLevels && <button type="button" onClick={() => setShowLevels(true)} className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-cyan-300 py-4 text-sm font-extrabold text-slate-950"><Sparkles className="h-4 w-4" />記事を生成</button>}
    {showLevels && <div className="mt-5 rounded-2xl border border-cyan-200/15 bg-cyan-300/[.06] p-4"><p className="text-sm font-bold text-cyan-100">学習レベルを選択してください</p><p className="mt-1 text-xs text-slate-400">選択したレベルの記事だけをGeminiで生成します。</p><div className="mt-3 grid grid-cols-3 gap-2">{(Object.keys(labels) as Level[]).map(item => <button key={item} type="button" onClick={() => void chooseLevel(item)} disabled={generateLevel.isPending} className="rounded-xl bg-cyan-300 py-3 text-xs font-bold text-slate-950 disabled:opacity-50">{generateLevel.isPending && level === item ? "生成中…" : labels[item]}</button>)}</div></div>}
    {generateLevel.isError && <p className="mt-3 rounded-2xl bg-rose-400/10 p-4 text-xs text-rose-100">記事を生成できませんでした。Gemini APIキー・DB・RSS設定を確認してください。</p>}
    {article && <>
      <div className="mt-4 rounded-2xl border border-cyan-200/15 bg-cyan-300/[.06] p-4"><p className="text-[10px] font-bold text-cyan-200">{article.sourceName} ・ {article.publishDay}</p><h3 className="mt-2 text-base font-extrabold">{article.title}</h3><p className="mt-2 text-xs leading-5 text-slate-300">{article.summary}</p></div>
      <div className="mt-3 grid grid-cols-3 gap-2">{(Object.keys(labels) as Level[]).map(item => <button key={item} type="button" onClick={() => void chooseLevel(item)} disabled={generateLevel.isPending} className={`rounded-xl py-2.5 text-xs font-bold ${level === item ? "bg-cyan-300 text-slate-950" : "bg-white/[.06] text-slate-300"} disabled:opacity-50`}>{generateLevel.isPending && level === item ? "生成中…" : labels[item]}</button>)}</div>
      {lesson && <div className="mt-4 rounded-2xl bg-slate-950/25 p-4"><div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-400"><span>{lesson.wordCount}語</span><span><Clock3 className="mr-1 inline h-3 w-3" />経過 {elapsed}秒</span><span><Languages className="mr-1 inline h-3 w-3" />単語をタップして意味を確認</span></div><p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-100">{selectableWords.map((word, index) => <button key={`${word}-${index}`} type="button" onClick={() => { setSelectedWord(word); setTargetStudySetId(""); }} className="mr-1 border-b border-dotted border-cyan-200/40 hover:text-cyan-200">{word}</button>)}</p><details className="mt-4 rounded-xl bg-white/[.04] p-3"><summary className="cursor-pointer text-xs font-bold">日本語訳を表示</summary><p className="mt-3 whitespace-pre-wrap text-xs leading-6 text-slate-300">{lesson.translation}</p></details></div>}
      {lesson && <div className="mt-3 space-y-3"><p className="text-sm font-bold">4択クイズ（3問）</p>{lesson.quizzes.map((quiz, index) => <div key={quiz.question} className="rounded-2xl bg-white/[.04] p-3"><p className="text-xs font-bold">第{index + 1}問：{quiz.question}</p><div className="mt-2 grid gap-2 sm:grid-cols-2">{quiz.choices.map((choice, choiceIndex) => <button key={choice} type="button" onClick={() => setAnswers(prev => ({ ...prev, [index]: choiceIndex }))} className={`rounded-xl border px-3 py-2 text-left text-xs ${answers[index] === choiceIndex ? "border-cyan-200 bg-cyan-300/15 text-cyan-100" : "border-white/10 bg-slate-950/20"}`}>{choice}</button>)}</div>{submitted && <p className={`mt-2 text-xs ${answers[index] === quiz.answer ? "text-cyan-200" : "text-rose-200"}`}>{answers[index] === quiz.answer ? "正解" : `正解：${quiz.choices[quiz.answer]}`}　{quiz.explanation}</p>}</div>)}<button type="button" onClick={() => void submit()} disabled={record.isPending || Object.keys(answers).length !== 3} className="w-full rounded-xl bg-violet-300 py-3 text-sm font-bold text-slate-950 disabled:opacity-50">{record.isPending ? "保存中…" : "答え合わせしてWPMを保存"}</button>{submitted && <p className="rounded-xl bg-cyan-300/10 p-3 text-center text-xs text-cyan-100">読解語数 {lesson.wordCount}語 ・ 正答数 {correct}/3 ・ 経過 {elapsed}秒 ・ WPM {Math.round(lesson.wordCount / Math.max(elapsed / 60, 1 / 60))}</p>}</div>}
      {selectedWord && <div className="mt-3 rounded-2xl border border-amber-200/20 bg-amber-300/[.06] p-3"><div className="flex items-center gap-2"><Search className="h-4 w-4 text-amber-200" /><b className="text-sm">{selectedWord}</b><button type="button" onClick={() => { setSelectedWord(""); setTargetStudySetId(""); }} className="ml-auto text-xs">閉じる</button></div><p className="mt-2 text-xs leading-5 text-amber-50">{!features?.data?.premium ? "単語辞書はプレミアム機能です。ショップで解放できます。" : dictionary.isLoading ? "辞書を検索しています…" : dictionary.data?.meaning ?? "固有名詞・辞書未登録の可能性があります"}</p>{features?.data?.premium && <div className="mt-3 border-t border-amber-100/10 pt-3"><p className="text-[11px] text-amber-100/80">この単語を既存の単語カードへ追加</p><div className="mt-2 flex gap-2"><select value={targetStudySetId} onChange={event => setTargetStudySetId(event.target.value)} className="min-w-0 flex-1 rounded-xl bg-slate-950/40 px-3 py-2 text-xs"><option value="">単語カードを選択</option>{(studySets?.data ?? []).map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select><button type="button" disabled={!targetStudySetId || !dictionary.data?.meaning || sendToStudySet?.isPending} onClick={() => void sendSelectedWord()} className="rounded-xl bg-amber-200 px-3 py-2 text-xs font-bold text-slate-950 disabled:opacity-50">{sendToStudySet?.isPending ? "送信中…" : "送る"}</button></div>{!(studySets?.data ?? []).length && <p className="mt-2 text-[11px] text-amber-100/70">送信先の単語カードがありません。先に単語カードを作成してください。</p>}</div>}{!features?.data?.premium && <p className="mt-3 text-[11px] text-amber-100/80">単語カードへ送る機能はプレミアム機能です。ショップで解放できます。</p>}</div>}
      <details className="mt-4"><summary className="cursor-pointer text-xs font-bold text-cyan-200">過去7日分の記事</summary><div className="mt-2 space-y-2">{(archive.data ?? []).filter(Boolean).map(item => <button key={item!.id} type="button" onClick={() => { setArticleId(item!.id); setStartedAt(Date.now()); setSubmitted(false); }} className="block w-full rounded-xl bg-white/[.04] p-3 text-left text-xs"><span className="text-slate-500">{item!.publishDay}</span><span className="ml-2 font-bold">{item!.title}</span></button>)}</div><button type="button" onClick={() => { setArticleId(null); setStartedAt(Date.now()); }} className="mt-2 text-xs text-cyan-200"><RefreshCw className="mr-1 inline h-3 w-3" />今日の記事に戻る</button></details>
    </>}
  </section>;
}
