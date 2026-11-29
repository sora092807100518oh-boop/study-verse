import React, { useEffect, useMemo, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { ArrowLeft, BrainCircuit, Sparkles, Trophy } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { scheduleAutoReview } from "@/lib/auto-review";
import { NewsTrainingPanel } from "@/components/NewsTrainingPanel";

type Subject = "英単語" | "漢字";
type SelectWord = {
  id: number;
  front: string;
  back: string;
  reading: string | null;
};
type TrainingMode = "topic" | "ai_select" | null;

export function AiSelectWorkspace({
  onBack,
  premiumAccess = true,
}: {
  onBack: () => void;
  premiumAccess?: boolean;
}) {
  const [subject, setSubject] = useState<Subject>("英単語");
  const subjectLabel = subject === "漢字" ? "その他" : subject;
  const [started, setStarted] = useState(false);
  const [trainingMode, setTrainingMode] = useState<TrainingMode>(null);
  const [selectedWordbookId, setSelectedWordbookId] = useState<number | null>(
    null
  );
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [result, setResult] = useState({ known: 0, review: 0 });
  const [isSaving, setIsSaving] = useState(false);
  const [swipeExit, setSwipeExit] = useState<
    "left" | "right" | "up" | "down" | null
  >(null);
  const [swipePreview, setSwipePreview] = useState<
    "left" | "right" | "up" | "down" | null
  >(null);
  const [autoReviewMode, setAutoReviewMode] = useState(() => {
    try {
      return window.localStorage.getItem("studyverse-auto-review") === "on";
    } catch {
      return false;
    }
  });
  useEffect(() => {
    if (!premiumAccess) setAutoReviewMode(false);
  }, [premiumAccess]);
  const savingRef = useRef(false);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const didDrag = useRef(false);
  const swipeTimer = useRef<number | null>(null);
  const cardX = useMotionValue(0);
  const cardRotate = useTransform(cardX, [-420, 0, 420], [-12, 0, 12]);
  const cardY = useMotionValue(0);
  const utils = trpc.useUtils();
  const wordbooks = trpc.wordbooks.list.useQuery(
    { subject: subject === "英単語" ? "english" : "kanji" },
    {
      retry: false,
      staleTime: 5 * 60_000,
      gcTime: 15 * 60_000,
      refetchOnWindowFocus: false,
    }
  );
  const recordAnswer = trpc.learning.recordAnswer.useMutation();
  const completeAiSelect = trpc.learning.completeAiSelect.useMutation();
  const saveLearningSession = trpc.learning.saveLearningSession.useMutation();
  const learningSessionRef = useRef<{ id: string; startedAt: Date } | null>(
    null
  );
  const words = useMemo<SelectWord[]>(() => {
    const selectedBook =
      (wordbooks.data ?? []).find(book => book.id === selectedWordbookId) ??
      null;
    const candidates = [
      ...(selectedBook
        ? selectedBook.words
        : (wordbooks.data ?? []).flatMap(book => book.words)),
    ];
    const count = Math.min(10, candidates.length);
    for (let index = 0; index < count; index += 1) {
      const choice =
        index + Math.floor(Math.random() * (candidates.length - index));
      [candidates[index], candidates[choice]] = [
        candidates[choice]!,
        candidates[index]!,
      ];
    }
    return candidates.slice(0, count);
  }, [wordbooks.data, subject, selectedWordbookId]);
  const word = words[index] ?? {
    id: 0,
    front: "準備中",
    back: "単語帳に単語を登録してください。",
    reading: null,
  };

  const start = () => {
    if (!premiumAccess) {
      toast.info("この機能はプレミアム機能です。ショップで解放できます。");
      return;
    }
    if (!words.length)
      return toast.error("この科目の単語帳に、先に単語を登録してください。");
    setStarted(true);
    setIndex(0);
    setFlipped(false);
    setSwipeExit(null);
    setSwipePreview(null);
    setResult({ known: 0, review: 0 });
    learningSessionRef.current = {
      id: crypto.randomUUID(),
      startedAt: new Date(),
    };
  };
  const answer = async (rating: "right" | "left" | "up" | "down") => {
    const isCorrect = rating === "right" || rating === "up";
    if (savingRef.current || !words.length) return;
    savingRef.current = true;
    setIsSaving(true);
    try {
      await recordAnswer.mutateAsync({
        wordId: word.id,
        mode: "ai_select",
        isCorrect,
      });
      setResult(current => ({
        known: current.known + (isCorrect ? 1 : 0),
        review: current.review + (isCorrect ? 0 : 1),
      }));
      if (premiumAccess && autoReviewMode) {
        scheduleAutoReview(
          word.id,
          rating === "up"
            ? "instant"
            : rating === "right"
              ? "known"
              : rating === "down"
                ? "slow"
                : "review"
        );
      }
      if (index + 1 >= words.length) {
        const session = learningSessionRef.current;
        learningSessionRef.current = null;
        if (session) {
          const completedAt = new Date();
          await saveLearningSession.mutateAsync({
            clientSessionId: session.id,
            startedAt: session.startedAt,
            completedAt,
            focusSeconds: Math.max(
              1,
              Math.round(
                (completedAt.getTime() - session.startedAt.getTime()) / 1000
              )
            ),
            source: "ai_select",
          });
        }
        await completeAiSelect.mutateAsync({
          subject: subject === "英単語" ? "english" : "kanji",
        });
        await utils.monster.dashboard.invalidate();
        setStarted(false);
        setIndex(words.length);
        toast.success("AIトレーニングの学習記録を保存しました。");
      } else {
        setIndex(current => current + 1);
        setFlipped(false);
        setSwipeExit(null);
        setSwipePreview(null);
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "回答を保存できませんでした。"
      );
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };
  useEffect(
    () => () => {
      if (swipeTimer.current) window.clearTimeout(swipeTimer.current);
    },
    []
  );
  useEffect(() => {
    cardX.set(0);
    cardY.set(0);
    pointerStart.current = null;
    didDrag.current = false;
    setSwipePreview(null);
  }, [index, cardX, cardY]);
  const swipe = (rating: "right" | "left" | "up" | "down") => {
    if (isSaving || savingRef.current) return;
    pointerStart.current = null;
    setSwipePreview(rating);
    setSwipeExit(rating);
    const horizontal = rating === "right" ? 760 : rating === "left" ? -760 : 0;
    const vertical = rating === "up" ? -760 : rating === "down" ? 760 : 0;
    void Promise.all([
      animate(cardX, horizontal, { duration: 0.3, ease: [0.23, 1, 0.32, 1] }),
      animate(cardY, vertical, { duration: 0.3, ease: [0.23, 1, 0.32, 1] }),
    ]);
    void answer(rating);
  };
  const pointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (isSaving) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    pointerStart.current = { x: event.clientX, y: event.clientY };
    didDrag.current = false;
    cardX.set(0);
    cardY.set(0);
  };
  const pointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (pointerStart.current === null || isSaving) return;
    const dx = event.clientX - pointerStart.current.x;
    const dy = event.clientY - pointerStart.current.y;
    if (Math.hypot(dx, dy) > 8) didDrag.current = true;
    const distance = Math.max(Math.abs(dx), Math.abs(dy));
    if (distance >= 24) {
      const axis =
        Math.abs(dx) >= Math.abs(dy)
          ? dx > 0
            ? "right"
            : "left"
          : dy > 0
            ? "down"
            : "up";
      setSwipePreview(axis);
      if (distance >= 58) {
        swipe(axis);
        return;
      }
    } else setSwipePreview(null);
    cardX.set(dx);
    cardY.set(dy);
  };
  const pointerUp = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (pointerStart.current === null) return;
    const dx = event.clientX - pointerStart.current.x;
    const dy = event.clientY - pointerStart.current.y;
    pointerStart.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    if (Math.max(Math.abs(dx), Math.abs(dy)) >= 58) {
      const rating =
        Math.abs(dx) >= Math.abs(dy)
          ? dx > 0
            ? "right"
            : "left"
          : dy > 0
            ? "down"
            : "up";
      swipe(rating);
    } else {
      setSwipePreview(null);
      void animate(cardX, 0, { type: "spring", stiffness: 520, damping: 32 });
      void animate(cardY, 0, { type: "spring", stiffness: 520, damping: 32 });
    }
  };

  if (index >= words.length && words.length)
    return (
      <div className="px-4 pb-28 pt-6">
        <button
          onClick={onBack}
          className="mb-5 inline-flex items-center gap-1 text-xs font-bold text-cyan-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          ホームへ戻る
        </button>
        <section className="glass-card rounded-[30px] p-6 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-amber-300/13 text-amber-200">
            <Trophy className="h-8 w-8" />
          </div>
          <p className="eyebrow mt-5">learning complete</p>
          <h1 className="mt-2 text-2xl font-extrabold">
            AIセレクトを記録しました
          </h1>
          <p className="mt-3 text-sm text-slate-300">
            覚えた：<b className="text-cyan-200">{result.known}</b>　見直し：
            <b className="text-violet-200">{result.review}</b>
          </p>
          <button
            onClick={() => {
              setIndex(0);
              setFlipped(false);
              setResult({ known: 0, review: 0 });
            }}
            className="mt-6 w-full rounded-xl bg-cyan-300 py-3 text-sm font-bold text-slate-950"
          >
            もう一度セレクトする
          </button>
        </section>
      </div>
    );
  if (!started)
    return (
      <div className="space-y-4 px-4 pb-28 pt-5">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1 text-xs font-bold text-cyan-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          ホームへ戻る
        </button>
        <section className="theme-ai-hero ai-select-hero relative overflow-hidden rounded-[24px] border border-violet-200/15 p-5 text-center">
          <Sparkles className="absolute -right-3 -top-3 h-16 w-16 text-cyan-100/10" />
          <p className="eyebrow">learning workspace</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-[-.05em]">
            AIトレーニング
          </h1>
          <p className="mt-2 text-xs leading-5 text-slate-200">
            学びたいメニューを選択してください。
          </p>
        </section>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTrainingMode("topic")}
            className={`rounded-[22px] border p-4 text-left transition ${trainingMode === "topic" ? "border-cyan-200 bg-cyan-300/15 text-cyan-50" : "border-cyan-200/15 bg-slate-950/25 text-slate-100"}`}
          >
            <p className="text-base font-extrabold">Today's Topic</p>
            <p className="mt-1 text-[11px] leading-4 text-slate-400">ニュースで英文を読む</p>
          </button>
          <button
            type="button"
            onClick={() => setTrainingMode("ai_select")}
            className={`rounded-[22px] border p-4 text-left transition ${trainingMode === "ai_select" ? "border-violet-200 bg-violet-300/15 text-violet-50" : "border-violet-200/15 bg-slate-950/25 text-slate-100"}`}
          >
            <p className="text-base font-extrabold">AI Select 10</p>
            <p className="mt-1 text-[11px] leading-4 text-slate-400">10語をカードで学ぶ</p>
          </button>
        </div>
        {trainingMode === "topic" && <NewsTrainingPanel embedded onClose={() => setTrainingMode(null)} />}
        {trainingMode === "ai_select" && <section className="glass-card ai-select-panel rounded-[24px] p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-bold">1分で設定</p>
            <span className="rounded-full bg-cyan-300/10 px-2.5 py-1 text-[10px] font-bold text-cyan-100">
              最大10語
            </span>
          </div>
          <p className="mt-3 text-xs font-bold">科目</p>
          <div className="mt-4 grid grid-cols-2 rounded-xl bg-slate-950/35 p-1">
            {(["英単語", "漢字"] as Subject[]).map(item => (
              <button
                key={item}
                onClick={() => {
                  setSubject(item);
                  setIndex(0);
                }}
                className={`rounded-lg py-2.5 text-sm font-bold ${subject === item ? "bg-white text-slate-950" : "text-slate-400"}`}
              >
                {item === "漢字" ? "その他" : item}
              </button>
            ))}
          </div>
          <label className="mt-4 block text-xs font-bold">
            単語帳
            <select
              aria-label="AIトレーニングの出題単語帳"
              value={selectedWordbookId ?? "all"}
              onChange={event => {
                const next =
                  event.target.value === "all"
                    ? null
                    : Number(event.target.value);
                setSelectedWordbookId(next);
                setIndex(0);
              }}
              className="mt-2 w-full rounded-xl border border-white/12 bg-slate-950/35 px-3 py-3 text-sm text-white"
            >
              <option value="all">すべての単語帳から</option>
              {(wordbooks.data ?? []).map(book => (
                <option key={book.id} value={book.id}>
                  {book.title}（{book.words.length}語）
                </option>
              ))}
            </select>
          </label>
          <div className="mt-5 rounded-2xl bg-slate-950/30 p-4">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-300/12 text-cyan-100">
                <BrainCircuit className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold">出題数</p>
                <p className="mt-1 text-xs text-slate-400">
                  {wordbooks.isLoading
                    ? "単語帳を読み込んでいます…"
                    : words.length
                      ? `${words.length}語を出題します。`
                      : "登録済みの単語がありません。"}
                </p>
              </div>
            </div>
          </div>
          <button
            disabled={wordbooks.isLoading || !words.length}
            onClick={start}
            className="mt-4 w-full rounded-xl bg-cyan-300 py-3.5 text-sm font-bold text-slate-950 disabled:opacity-60"
          >
            このセットを始める
          </button>
        </section>}
      </div>
    );
  return (
    <div className="px-4 pb-28 pt-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="eyebrow">
            ai select · {index + 1} / {words.length}
          </p>
          <p className="mt-1 text-sm text-slate-300">
            タップで答えを確認。4方向にスワイプして判定します。
          </p>
        </div>
        <button
          onClick={() => {
            const session = learningSessionRef.current;
            learningSessionRef.current = null;
            if (session) {
              const completedAt = new Date();
              void saveLearningSession.mutateAsync({
                clientSessionId: session.id,
                startedAt: session.startedAt,
                completedAt,
                focusSeconds: Math.max(
                  1,
                  Math.round(
                    (completedAt.getTime() - session.startedAt.getTime()) / 1000
                  )
                ),
                source: "ai_select",
              });
            }
            setStarted(false);
            setFlipped(false);
          }}
          disabled={isSaving}
          className="text-xs text-slate-400 disabled:opacity-50"
        >
          終了する
        </button>
      </div>
      <div className="relative mx-auto h-[min(70vh,650px)] max-w-md">
        <div className="absolute inset-x-6 top-5 h-[calc(100%-20px)] rounded-[28px] bg-white/15" />
        <div className="absolute inset-x-3 top-2 h-[calc(100%-12px)] rounded-[28px] bg-white/35" />
        <motion.button
          key={`${word.id}-${index}`}
          whileTap={{ scale: 0.985 }}
          onPointerDown={pointerDown}
          onPointerMove={pointerMove}
          onPointerUp={pointerUp}
          onPointerCancel={() => {
            pointerStart.current = null;
            didDrag.current = false;
            void animate(cardX, 0, {
              type: "spring",
              stiffness: 520,
              damping: 32,
            });
            void animate(cardY, 0, {
              type: "spring",
              stiffness: 520,
              damping: 32,
            });
          }}
          style={{ x: cardX, y: cardY, rotate: cardRotate }}
          animate={{ opacity: swipeExit ? 0.08 : 1 }}
          onClick={() => {
            if (!isSaving && !swipeExit && !didDrag.current)
              setFlipped(value => !value);
            didDrag.current = false;
          }}
          aria-label="AIセレクトカードをスワイプ"
          className="absolute inset-x-0 top-0 flex h-full w-full touch-none select-none cursor-grab flex-col justify-between rounded-[28px] bg-[#fbfcff] p-6 text-left text-slate-950 shadow-[0_24px_48px_rgba(0,0,0,.3)] active:cursor-grabbing"
        >
          {swipePreview && (
            <div
              className={`pointer-events-none absolute z-20 text-6xl font-black opacity-45 ${swipePreview === "right" ? "right-7 top-1/2 -translate-y-1/2 text-emerald-500" : swipePreview === "left" ? "left-7 top-1/2 -translate-y-1/2 text-rose-500" : swipePreview === "up" ? "left-1/2 top-7 -translate-x-1/2 text-violet-500" : "bottom-7 left-1/2 -translate-x-1/2 text-amber-500"}`}
            >
              {swipePreview === "right"
                ? "◯"
                : swipePreview === "left"
                  ? "×"
                  : swipePreview === "up"
                    ? "◎"
                    : "△"}
            </div>
          )}
          <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400">
            <span>{subjectLabel}</span>
            <span>{flipped ? "answer" : "question"}</span>
          </div>
          <div className="my-auto text-center">
            <p className="text-4xl font-extrabold tracking-[-.05em]">
              {flipped ? word.back : word.front}
            </p>
          </div>
          <div className="space-y-2 text-center">
            <p className="text-xs text-slate-400">
              {swipeExit ? "次のカードへ…" : "右：◯　左：×　上：◎　下：△"}
            </p>
            <p className="text-[10px] text-slate-400">タップで答えを表示</p>
          </div>
        </motion.button>
      </div>
    </div>
  );
}
