import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, Clipboard, Coins, Crown, Link2, Share2, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

const BENEFIT = "200コイン＋3日間のプレミアム機能";

function formatExpiry(value: Date | string) {
  return new Date(value).toLocaleString("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function InvitePanel() {
  const siteUrl = trpc.market.invite.siteUrl.useQuery(undefined, { retry: false, staleTime: 60_000 });
  const current = trpc.market.invite.current.useQuery(undefined, { retry: false, staleTime: 60_000 });
  const create = trpc.market.invite.create.useMutation();
  const redeem = trpc.market.invite.redeem.useMutation();
  const [issued, setIssued] = useState<{ code: string; expiresAt: Date | string; maxUses: number } | null>(null);
  const [inviteCode, setInviteCode] = useState("");
  const [shareOpen, setShareOpen] = useState(false);
  useEffect(() => {
    if (current.data !== undefined) setIssued(current.data ?? null);
  }, [current.data]);
  const url = useMemo(() => siteUrl.data || (typeof window !== "undefined" ? window.location.origin : ""), [siteUrl.data]);
  const message = issued
    ? `【StudyVerse】への招待が届いています。\n新規登録時に以下のコードを入力すると、招待した方・された方の両方に【${BENEFIT}】が付与されます。\n■ 招待コード：【${issued.code}】\n■ 有効期限：【${formatExpiry(issued.expiresAt)}】まで（1回限り）\n▼ サイトはこちら\n${url}`
    : "";
  const issue = async () => {
    try {
      const result = await create.mutateAsync();
      setIssued(result);
      setShareOpen(false);
      toast.success("招待コードを発行しました。");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "招待コードを発行できませんでした。");
    }
  };
  const copy = async () => {
    if (!message) return;
    try {
      await navigator.clipboard.writeText(message);
      toast.success("招待文をコピーしました。");
    } catch {
      toast.error("コピーできませんでした。コードを手動でコピーしてください。");
    }
  };
  const applyInviteCode = async () => {
    try {
      await redeem.mutateAsync({ code: inviteCode });
      setInviteCode("");
      toast.success("招待が成立しました。200コインとプレミアム3日間を受け取りました。");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "招待コードを適用できませんでした。");
    }
  };
  return (
    <section className="invite-panel rounded-[24px] border border-amber-200/20 bg-gradient-to-br from-amber-300/[.12] via-violet-300/[.08] to-cyan-300/[.08] p-4 shadow-[0_12px_35px_rgba(15,23,42,.14)]">
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-amber-300/20 text-amber-200"><Sparkles className="h-5 w-5" /></div>
        <div className="min-w-0 flex-1"><p className="eyebrow">invite & earn</p><h2 className="mt-1 text-base font-extrabold">友達招待でコインゲット</h2><p className="mt-1 text-[11px] leading-5 text-slate-400">招待した方・された方の両方に200コインとプレミアム3日間。招待コードは発行から72時間有効で、最大3人まで使えます。</p></div>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-slate-950/20 p-3">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-100"><Link2 className="h-4 w-4" />招待する</div>
          <button type="button" onClick={() => void issue()} disabled={create.isPending} className="mt-3 w-full rounded-xl bg-amber-200 py-3 text-xs font-extrabold text-slate-950 disabled:opacity-50">{create.isPending ? "発行しています…" : "コードを発行"}</button>
          {issued && <div className="mt-3 rounded-xl bg-white/[.06] p-3"><div className="flex items-center gap-2"><code className="min-w-0 flex-1 truncate text-lg font-black tracking-[.14em] text-amber-100">{issued.code}</code><button type="button" onClick={() => void copy()} aria-label="招待文をコピー" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/10 text-cyan-100"><Clipboard className="h-4 w-4" /></button><button type="button" onClick={() => setShareOpen(value => !value)} aria-label="招待コードを共有" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-cyan-300 text-slate-950"><Share2 className="h-4 w-4" /></button></div><p className="mt-2 text-[10px] text-slate-400">有効期限：{formatExpiry(issued.expiresAt)}まで・残り{issued.maxUses}人</p>{shareOpen && <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/10 pt-3"><button type="button" onClick={() => void copy()} className="rounded-lg bg-white/10 px-2 py-2 text-[10px] font-bold">コードのコピー</button><a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="rounded-lg bg-black px-2 py-2 text-center text-[10px] font-bold text-white">Xに送る</a><a href={`https://line.me/R/msg/text/?${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="rounded-lg bg-[#06c755] px-2 py-2 text-center text-[10px] font-bold text-white">LINEに送る</a></div>}</div>}
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-950/20 p-3">
          <div className="flex items-center gap-2 text-xs font-bold text-cyan-100"><Crown className="h-4 w-4" />招待してもらう</div>
          <p className="mt-2 text-[11px] leading-5 text-slate-400">友達から届いたコードを入力すると、無料で特典を受け取れます。</p>
          <div className="mt-3 flex gap-2"><input aria-label="招待コード" value={inviteCode} onChange={event => setInviteCode(event.target.value.toUpperCase())} placeholder="SV-XXXXXXXXXX" className="min-w-0 flex-1 rounded-xl border border-white/12 bg-slate-950/35 px-3 py-3 text-sm tracking-[.08em]" /><button type="button" onClick={() => void applyInviteCode()} disabled={redeem.isPending || inviteCode.trim().length < 3} className="rounded-xl bg-cyan-300 px-3 py-2 text-xs font-extrabold text-slate-950 disabled:opacity-45">{redeem.isPending ? "適用中…" : "適用する"}</button></div>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2 text-[10px] text-slate-500"><Coins className="h-3.5 w-3.5 text-amber-200" />デッキ枠は増えません。招待特典は1コードにつき最大3回です。</div>
    </section>
  );
}

export function InvitePage({ onBack }: { onBack: () => void }) {
  return (
    <div className="space-y-4 px-4 pb-28 pt-5">
      <section className="glass-card rounded-[24px] p-4">
        <div className="flex items-start gap-3">
          <button type="button" onClick={onBack} aria-label="招待ページを閉じる" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-200">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <p className="eyebrow">invite friends</p>
            <h1 className="mt-1 text-xl font-extrabold">友達招待</h1>
            <p className="mt-1 text-xs leading-5 text-slate-400">招待コードを発行して、友達と一緒にStudyVerseを始めよう。</p>
          </div>
        </div>
      </section>
      <InvitePanel />
    </div>
  );
}
