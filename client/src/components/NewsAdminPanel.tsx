import { useState } from "react";
import { DatabaseZap, Newspaper, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

export function NewsAdminPanel() {
  const [message, setMessage] = useState("");
  const generate = trpc.newsTraining.generateNow.useMutation();
  const cleanup = trpc.newsTraining.cleanup.useMutation();
  const runGenerate = async () => {
    try {
      const result = await generate.mutateAsync();
      setMessage(`${result?.publishDay ?? "今日"}の記事と3レベル教材を保存しました。`);
      toast.success("ニュース教材を生成しました。");
    } catch (error) { toast.error(error instanceof Error ? error.message : "生成に失敗しました。"); }
  };
  const runCleanup = async () => {
    try {
      const result = await cleanup.mutateAsync();
      setMessage(`${result.deleted}件の8日以上前の記事を整理しました。`);
      toast.success("古い記事を整理しました。");
    } catch (error) { toast.error(error instanceof Error ? error.message : "整理に失敗しました。"); }
  };
  return <section className="glass-card rounded-[26px] p-4"><div className="flex items-start gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-300/12 text-cyan-100"><Newspaper className="h-5 w-5" /></div><div><p className="eyebrow">news training control</p><h2 className="mt-1 text-lg font-bold">ニュース教材設定</h2><p className="mt-1 text-xs leading-5 text-slate-400">公開RSSから未使用記事を選び、基本→標準→応用の順にGeminiで一度だけ生成します。教材は外部DBへ保存されます。</p></div></div><div className="mt-4 grid gap-2 sm:grid-cols-2"><button type="button" onClick={() => void runGenerate()} disabled={generate.isPending} className="flex items-center justify-center gap-2 rounded-xl bg-cyan-300 py-3 text-xs font-bold text-slate-950 disabled:opacity-50"><RefreshCw className={`h-4 w-4 ${generate.isPending ? "animate-spin" : ""}`} />{generate.isPending ? "3レベルを生成中…" : "今日の記事を手動生成"}</button><button type="button" onClick={() => void runCleanup()} disabled={cleanup.isPending} className="flex items-center justify-center gap-2 rounded-xl border border-rose-200/25 py-3 text-xs font-bold text-rose-100 disabled:opacity-50"><Trash2 className="h-4 w-4" />{cleanup.isPending ? "整理中…" : "8日以上前を整理"}</button></div><div className="mt-3 grid gap-2 sm:grid-cols-3"><div className="rounded-xl bg-white/[.04] p-3"><p className="text-[10px] text-slate-500">RSSフィード</p><p className="mt-1 text-xs font-bold">NPR・The Guardian・VOX</p></div><div className="rounded-xl bg-white/[.04] p-3"><p className="text-[10px] text-slate-500">自動実行</p><p className="mt-1 text-xs font-bold">/api/scheduled/news-training</p></div><div className="rounded-xl bg-white/[.04] p-3"><p className="text-[10px] text-slate-500">保持期間</p><p className="mt-1 text-xs font-bold">当日を含む7日</p></div></div>{message && <p className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-300/10 p-3 text-xs text-emerald-100"><DatabaseZap className="h-4 w-4" />{message}</p>}<p className="mt-3 text-[10px] leading-4 text-slate-500">Gemini APIキーはブラウザへ送らず、サーバー環境変数 GEMINI_API_KEY だけを使用します。</p></section>;
}
