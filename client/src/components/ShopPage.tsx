import { useEffect, useMemo, useState } from "react";
import { Check, Coins, Crown, Layers3, Loader2, Save, ShoppingBag, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { InvitePanel } from "@/components/InvitePanel";

type ShopPageProps = { onBack?: () => void };
type ShopTab = "other" | "coins";

function formatDate(value: Date | string | null | undefined) {
  if (!value) return "未解放";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "未解放";
  return date.toLocaleDateString("ja-JP", { year: "numeric", month: "numeric", day: "numeric" });
}
function priceLabel(price: number) { return price === 0 ? "無料" : `${price.toLocaleString("ja-JP")} コイン`; }
function featureLine(product: { durationDays: number | null; deckSlots: number; includesAiScan: boolean; includesPremium: boolean; bonusCoins: number }) {
  const lines: string[] = [];
  if (product.durationDays) lines.push(`${product.durationDays}日間`);
  if (product.deckSlots) lines.push(`追加デッキ枠 各${product.deckSlots}個（永続）`);
  if (product.includesAiScan) lines.push("AI読み取り解放");
  if (product.includesPremium) lines.push("プレミアム機能");
  if (product.bonusCoins) lines.push(`おまけ ${product.bonusCoins}コイン`);
  return lines;
}
const premiumFeatures = [
  ["学習モード", "特訓モード・繰り返しモード・続きからを利用できます。"],
  ["AIトレーニング", "Today's Topicを無制限で利用でき、過去7日分の記事も確認できます。"],
  ["単語カード", "一覧モード、単語音声、英文タップ辞書からの単語カード送信を利用できます。"],
  ["スマート学習", "スマート通知と自動復習モードを利用できます。"],
  ["AI単語帳スキャン", "購入商品に含まれる場合、画像から単語と意味を読み取れます。"],
] as const;
function AccessSummary({ access }: { access: any }) {
  return <section className="rounded-2xl border border-white/10 bg-slate-950/25 p-3"><div className="flex flex-wrap items-center gap-2 text-xs"><Crown className="h-4 w-4 text-amber-200" /><b>{access?.premium ? "プレミアム有効" : "通常ユーザー"}</b><span className="text-slate-500">期限 {access?.premium ? formatDate(access.premiumUntil) : "未解放"}</span><span className="text-slate-500">AI読み取り {access?.aiScan ? "解放中" : "未解放"}</span><span className="text-slate-500">追加枠 各{access?.extraDeckSlots ?? 0}</span><span className="ml-auto font-bold text-cyan-200">Today's Topic {access?.premium ? "無制限" : `残り${access?.topicDaysRemaining ?? 0}回`}</span></div></section>;
}

export function ShopPage({ onBack }: ShopPageProps) {
  const products = trpc.shop.products.useQuery(undefined, { retry: false, staleTime: 30_000 });
  const access = trpc.account.features.useQuery(undefined, { retry: false, staleTime: 30_000 });
  const wallet = trpc.market.wallet.useQuery(undefined, { retry: false, staleTime: 15_000 });
  const buy = trpc.shop.buy.useMutation();
  const cancelPremium = trpc.account.cancelPremium.useMutation();
  const utils = trpc.useUtils();
  const [tab, setTab] = useState<ShopTab>("other");
  const [buyingId, setBuyingId] = useState<number | null>(null);
  const [confirmProduct, setConfirmProduct] = useState<any>(null);
  const [confirmCancellation, setConfirmCancellation] = useState(false);
  const [openFeature, setOpenFeature] = useState<number | null>(null);
  const sortedProducts = useMemo(() => [...(products.data ?? [])].sort((a, b) => a.id - b.id), [products.data]);
  const premiumPackBlocked = Boolean(access.data?.premiumUntil && new Date(access.data.premiumUntil).getTime() > Date.now());
  const purchase = async (product: any) => {
    setBuyingId(product.id);
    try {
      await buy.mutateAsync({ productId: product.id });
      await Promise.all([utils.account.features.invalidate(), utils.market.wallet.invalidate(), utils.shop.products.invalidate()]);
      toast.success(`${product.name}を購入しました。期限・追加枠を反映しました。`);
      setConfirmProduct(null);
    } catch (error) { toast.error(error instanceof Error ? error.message : "購入できませんでした。"); }
    finally { setBuyingId(null); }
  };
  const requestCancellation = async () => {
    try {
      await cancelPremium.mutateAsync();
      await utils.account.features.invalidate();
      setConfirmCancellation(false);
      toast.success("プレミアムを解約しました。プレミアム機能を停止しました。");
    } catch (error) { toast.error(error instanceof Error ? error.message : "解約に失敗しました。"); }
  };
  return <div className="space-y-4 px-4 pb-28 pt-5">
    <section className="glass-card market-header rounded-[24px] p-4"><div className="flex items-center justify-between gap-3"><div><p className="eyebrow">study store</p><h1 className="mt-1 text-xl font-extrabold tracking-[-.04em]">ショップ</h1><p className="mt-1 text-[11px] text-slate-400">プレミアムと学習に役立つ商品</p></div><span aria-label={`所持マーケットコイン ${wallet.data?.balance ?? 0}`} className="inline-flex shrink-0 items-center gap-1 rounded-2xl bg-amber-300/15 px-3 py-2 text-xs font-extrabold text-amber-200"><Coins className="h-4 w-4" />{wallet.data?.balance ?? 0}</span></div></section>
    <AccessSummary access={access.data} />
    <InvitePanel />
    {access.data?.premium && access.data?.premiumUntil && <section className="rounded-2xl border border-rose-200/20 bg-rose-50 p-3 text-slate-800"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-extrabold">プレミアムの解約</p><p className="mt-1 text-[11px] leading-5 text-slate-600">解約すると、確認後すぐにプレミアム機能とAI読み取りが停止します。追加デッキ枠は永続購入分として残ります。</p></div><button type="button" disabled={cancelPremium.isPending} onClick={() => setConfirmCancellation(true)} className="rounded-xl border border-rose-300 px-3 py-2 text-xs font-extrabold text-rose-700 disabled:opacity-50">解約する</button></div></section>}
    <div className="grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-slate-950/20 p-1"><button type="button" onClick={() => setTab("other")} className={`rounded-xl py-2.5 text-xs font-extrabold ${tab === "other" ? "bg-cyan-300 text-slate-950" : "text-slate-400"}`}><Sparkles className="mr-1 inline h-3.5 w-3.5" />その他</button><button type="button" onClick={() => setTab("coins")} className={`rounded-xl py-2.5 text-xs font-extrabold ${tab === "coins" ? "bg-amber-200 text-slate-950" : "text-slate-400"}`}><Coins className="mr-1 inline h-3.5 w-3.5" />コイン</button></div>
    {tab === "coins" ? <section className="rounded-2xl border border-amber-200/15 bg-amber-300/[.06] p-6 text-center"><Coins className="mx-auto h-8 w-8 text-amber-200" /><h2 className="mt-3 text-base font-extrabold">コイン購入</h2><p className="mt-2 text-xs leading-5 text-slate-400">コイン購入ページを準備中です。購入方法は今後追加します。</p></section> : products.isLoading ? <div className="grid min-h-40 place-items-center rounded-2xl border border-white/10 bg-slate-950/20 text-sm text-slate-400"><Loader2 className="h-5 w-5 animate-spin" /></div> : products.isError ? <div className="rounded-2xl border border-rose-200/20 bg-rose-400/10 p-4 text-sm text-rose-100">商品を読み込めませんでした。</div> : <>
      <div className="grid gap-3 md:grid-cols-2">{sortedProducts.map(product => { const currentPrice = product.salePrice ?? product.price; const discounted = product.salePrice !== null && product.salePrice < product.price; const insufficient = currentPrice > (wallet.data?.balance ?? 0); const blockedByActivePremium = Boolean(product.durationDays && premiumPackBlocked); const features = featureLine(product); return <article key={product.id} className={`relative flex flex-col rounded-2xl border p-4 ${blockedByActivePremium ? "border-slate-300 bg-slate-200/85 text-slate-500" : product.includesPremium ? "border-amber-200 bg-white text-slate-900" : "border-slate-200 bg-white text-slate-900"}`}>{product.saleLabel && discounted && <span className="absolute right-3 top-3 rounded-full bg-fuchsia-100 px-2 py-1 text-[10px] font-extrabold text-fuchsia-700">{product.saleLabel}</span>}<div className="flex items-start gap-3"><div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${product.includesPremium ? "bg-amber-100 text-amber-700" : "bg-cyan-50 text-cyan-700"}`}>{product.includesPremium ? <Crown className="h-5 w-5" /> : <Layers3 className="h-5 w-5" />}</div><div className="min-w-0 flex-1 pr-12"><h2 className="text-sm font-extrabold">{product.name}</h2></div></div><div className="mt-4 flex items-end justify-between gap-3"><div>{discounted && <p className="text-xs text-slate-500 line-through">{priceLabel(product.price)}</p>}<p className="text-lg font-black text-amber-700">{priceLabel(currentPrice)}</p></div><button type="button" disabled={buyingId !== null || insufficient || blockedByActivePremium} onClick={() => setConfirmProduct(product)} className="rounded-xl bg-cyan-300 px-3 py-2.5 text-xs font-extrabold text-slate-950 disabled:cursor-not-allowed disabled:opacity-45">{blockedByActivePremium ? "期限中" : product.code === "free_trial" ? "無料で受け取る" : insufficient ? "コイン不足" : "購入する"}</button></div><div className="mt-3 flex flex-wrap gap-1.5">{features.map(feature => <span key={feature} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1.5 text-[10px] font-semibold text-slate-700"><Check className="h-3 w-3 text-cyan-600" />{feature}</span>)}</div></article>; })}</div>
      <section className="rounded-2xl border border-violet-200/15 bg-violet-300/[.06] p-4"><div className="flex items-center gap-2"><Crown className="h-4 w-4 text-amber-200" /><h2 className="text-sm font-extrabold">プレミアム機能</h2></div><div className="mt-2 divide-y divide-white/10">{premiumFeatures.map(([title, description], index) => <div key={title}><button type="button" onClick={() => setOpenFeature(openFeature === index ? null : index)} className="flex w-full items-center justify-between py-2.5 text-left text-xs font-bold"><span>・{title}</span><span className="text-cyan-200">{openFeature === index ? "−" : "＋"}</span></button>{openFeature === index && <p className="pb-3 pl-3 text-[11px] leading-5 text-slate-400">{description}</p>}</div>)}</div></section>
    </>}
    {confirmProduct && <div className="fixed inset-0 z-[100] grid place-items-center bg-slate-950/55 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true"><div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-[#f8fbff] p-5 text-slate-900 shadow-2xl"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold text-cyan-700">購入確認</p><h2 className="mt-1 text-lg font-extrabold">{confirmProduct.name}</h2></div><button type="button" aria-label="閉じる" onClick={() => setConfirmProduct(null)} className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"><X className="h-4 w-4" /></button></div><p className="mt-3 text-sm text-slate-700">{confirmProduct.description}</p><div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"><div className="flex justify-between"><span>支払額</span><b className="text-amber-700">{priceLabel(confirmProduct.salePrice ?? confirmProduct.price)}</b></div><p className="mt-2 text-slate-600">購入後は期限・追加デッキ枠が反映されます。よろしいですか？</p></div><div className="mt-4 grid grid-cols-2 gap-2"><button type="button" onClick={() => setConfirmProduct(null)} className="rounded-xl border border-slate-300 py-3 text-xs font-bold text-slate-700">キャンセル</button><button type="button" disabled={buyingId !== null} onClick={() => void purchase(confirmProduct)} className="rounded-xl bg-cyan-300 py-3 text-xs font-extrabold text-slate-950">{buyingId === confirmProduct.id ? "購入中…" : "確認して購入"}</button></div></div></div>}
    {confirmCancellation && <div className="fixed inset-0 z-[100] grid place-items-center bg-slate-950/60 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true" aria-label="プレミアム解約確認"><div className="w-full max-w-sm rounded-2xl border border-rose-200 bg-white p-5 text-slate-900 shadow-2xl"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold text-rose-600">解約確認</p><h2 className="mt-1 text-lg font-extrabold">プレミアムを解約しますか？</h2></div><button type="button" aria-label="解約確認を閉じる" onClick={() => setConfirmCancellation(false)} className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"><X className="h-4 w-4" /></button></div><p className="mt-4 text-sm leading-6 text-slate-700">確認すると、プレミアム機能とAI読み取りがすぐに停止します。追加デッキ枠は永続購入分のため、そのまま残ります。</p><div className="mt-4 grid grid-cols-2 gap-2"><button type="button" onClick={() => setConfirmCancellation(false)} className="rounded-xl border border-slate-300 py-3 text-xs font-bold text-slate-700">戻る</button><button type="button" disabled={cancelPremium.isPending} onClick={() => void requestCancellation()} className="rounded-xl bg-rose-500 py-3 text-xs font-extrabold text-white disabled:opacity-50">{cancelPremium.isPending ? "解約中…" : "解約する"}</button></div></div></div>}
  </div>;
}

type Draft = {
  price: string;
  salePrice: string;
  saleLabel: string;
  saleEnabled: boolean;
  active: boolean;
};

export function ShopAdminPanel() {
  const products = trpc.shop.manage.useQuery(undefined, { retry: false, staleTime: 15_000 });
  const update = trpc.shop.update.useMutation();
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});

  useEffect(() => {
    if (!products.data) return;
    setDrafts(current => {
      const next = { ...current };
      for (const product of products.data) {
        if (!next[product.id]) {
          next[product.id] = {
            price: String(product.price),
            salePrice: product.salePrice === null ? "" : String(product.salePrice),
            saleLabel: product.saleLabel ?? "期間限定",
            saleEnabled: product.salePrice !== null,
            active: product.active,
          };
        }
      }
      return next;
    });
  }, [products.data]);

  const save = async (productId: number) => {
    const draft = drafts[productId];
    if (!draft) return;
    const price = Number(draft.price);
    const salePrice = draft.saleEnabled && draft.salePrice.trim() ? Number(draft.salePrice) : null;
    if (!Number.isInteger(price) || price < 0) return toast.error("通常価格は0以上の整数で入力してください。");
    if (salePrice !== null && (!Number.isInteger(salePrice) || salePrice < 0 || salePrice >= price)) return toast.error("セール価格は通常価格より安く設定してください。");
    try {
      await update.mutateAsync({
        productId,
        price,
        salePrice,
        saleLabel: draft.saleEnabled ? draft.saleLabel.trim() || "期間限定" : null,
        active: draft.active,
      });
      await products.refetch();
      toast.success("ショップ商品を更新しました。");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "商品を更新できませんでした。");
    }
  };

  if (products.isLoading)
    return <section className="glass-card grid min-h-32 place-items-center rounded-[26px] text-sm text-slate-400"><Loader2 className="h-5 w-5 animate-spin" /></section>;
  if (products.isError)
    return <section className="glass-card rounded-[26px] p-4 text-sm text-rose-100">ショップ商品を読み込めませんでした。</section>;

  return (
    <section className="glass-card rounded-[26px] p-4">
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-fuchsia-300/12 text-fuchsia-100"><ShoppingBag className="h-5 w-5" /></div>
        <div>
          <p className="text-sm font-bold">ショップ商品</p>
          <p className="mt-1 text-xs leading-5 text-slate-400">通常価格、セール設定、販売停止を商品ごとに保存できます。</p>
        </div>
      </div>
      <div className="mt-5 space-y-3">
        {(products.data ?? []).map(product => {
          const draft = drafts[product.id];
          if (!draft) return null;
          return (
            <article key={product.id} className="rounded-2xl border border-white/10 bg-slate-950/25 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-bold">{product.name}</p>
                  <p className="mt-1 text-[11px] leading-5 text-slate-500">{product.description}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${draft.active ? "bg-emerald-300/15 text-emerald-100" : "bg-rose-300/15 text-rose-100"}`}>
                  {draft.active ? "販売中" : "販売停止"}
                </span>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <label className="text-xs font-bold text-slate-200">通常価格
                  <input inputMode="numeric" value={draft.price} onChange={event => setDrafts(current => ({ ...current, [product.id]: { ...draft, price: event.target.value.replace(/\D/g, "") } }))} className="mt-2 w-full rounded-xl border border-white/12 bg-slate-950/35 px-3 py-3 font-mono text-sm" />
                </label>
                <label className="flex items-end gap-2 text-xs font-bold text-slate-200">
                  <span className="flex-1">セール価格
                    <input disabled={!draft.saleEnabled} inputMode="numeric" value={draft.salePrice} onChange={event => setDrafts(current => ({ ...current, [product.id]: { ...draft, salePrice: event.target.value.replace(/\D/g, "") } }))} className="mt-2 w-full rounded-xl border border-white/12 bg-slate-950/35 px-3 py-3 font-mono text-sm disabled:opacity-40" />
                  </span>
                  <button type="button" onClick={() => setDrafts(current => ({ ...current, [product.id]: { ...draft, saleEnabled: !draft.saleEnabled } }))} className={`mb-0 rounded-xl px-3 py-3 text-xs font-bold ${draft.saleEnabled ? "bg-fuchsia-300 text-slate-950" : "border border-white/12 text-slate-300"}`}>{draft.saleEnabled ? "セールON" : "セールOFF"}</button>
                </label>
                <label className="text-xs font-bold text-slate-200">セールラベル
                  <input disabled={!draft.saleEnabled} value={draft.saleLabel} onChange={event => setDrafts(current => ({ ...current, [product.id]: { ...draft, saleLabel: event.target.value } }))} placeholder="例：期間限定" className="mt-2 w-full rounded-xl border border-white/12 bg-slate-950/35 px-3 py-3 text-sm disabled:opacity-40" />
                </label>
                <label className="flex items-center gap-3 rounded-xl border border-white/10 px-3 py-3 text-xs font-bold text-slate-200">
                  <input type="checkbox" checked={draft.active} onChange={event => setDrafts(current => ({ ...current, [product.id]: { ...draft, active: event.target.checked } }))} className="h-4 w-4 accent-cyan-300" />
                  販売する（オフで販売停止）
                </label>
              </div>
              <button type="button" disabled={update.isPending} onClick={() => void save(product.id)} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2.5 text-xs font-extrabold text-slate-950 disabled:opacity-50"><Save className="h-4 w-4" /> 保存</button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
