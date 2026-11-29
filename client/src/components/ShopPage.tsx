import { useEffect, useMemo, useState } from "react";
import {
  Ban,
  Check,
  Coins,
  Crown,
  Layers3,
  Loader2,
  Save,
  ScanLine,
  ShoppingBag,
  Sparkles,
  Tag,
  TimerReset,
} from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

type ShopPageProps = { onBack?: () => void };

function formatDate(value: Date | string | null | undefined) {
  if (!value) return "未解放";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "未解放";
  return date.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });
}

function priceLabel(price: number) {
  return price === 0 ? "無料" : `${price.toLocaleString("ja-JP")} コイン`;
}

function featureLine(product: {
  durationDays: number | null;
  deckSlots: number;
  includesAiScan: boolean;
  includesPremium: boolean;
  bonusCoins: number;
}) {
  const lines: string[] = [];
  if (product.durationDays) lines.push(`${product.durationDays}日間`);
  if (product.deckSlots) lines.push(`追加デッキ枠 各${product.deckSlots}個`);
  if (product.includesAiScan) lines.push("AI読み取り解放");
  if (product.includesPremium) lines.push("プレミアム機能");
  if (product.bonusCoins) lines.push(`おまけ ${product.bonusCoins}コイン`);
  return lines;
}

function AccessSummary({ access }: { access: any }) {
  return (
    <section className="glass-card rounded-[28px] border border-cyan-200/15 bg-cyan-300/[.06] p-4">
      <div className="flex items-start gap-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-cyan-300/15 text-cyan-100">
          <Crown className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-extrabold">現在の解放状況</h2>
            <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${access?.premium ? "bg-amber-300/20 text-amber-100" : "bg-white/10 text-slate-300"}`}>
              {access?.premium ? "プレミアム有効" : "通常ユーザー"}
            </span>
          </div>
          <p className="mt-1 text-xs leading-5 text-slate-400">
            プレミアム機能と追加デッキ枠はショップで解放できます。
          </p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-2xl bg-slate-950/30 p-3">
          <p className="text-[10px] text-slate-500">プレミアム期限</p>
          <p className="mt-1 text-xs font-bold text-slate-100">{access?.premium ? formatDate(access.premiumUntil) : "未解放"}</p>
        </div>
        <div className="rounded-2xl bg-slate-950/30 p-3">
          <p className="text-[10px] text-slate-500">AI読み取り</p>
          <p className="mt-1 text-xs font-bold text-slate-100">{access?.aiScan ? formatDate(access.aiScanUntil) : "未解放"}</p>
        </div>
        <div className="rounded-2xl bg-slate-950/30 p-3">
          <p className="text-[10px] text-slate-500">追加デッキ枠</p>
          <p className="mt-1 text-xs font-bold text-slate-100">各 {access?.extraDeckSlots ?? 0} 枠</p>
        </div>
        <div className="rounded-2xl bg-slate-950/30 p-3">
          <p className="text-[10px] text-slate-500">Today's Topic</p>
          <p className="mt-1 text-xs font-bold text-slate-100">{access?.topicDaysRemaining === null ? "無制限" : `残り${access?.topicDaysRemaining ?? 0}日`}</p>
        </div>
      </div>
    </section>
  );
}

export function ShopPage({ onBack }: ShopPageProps) {
  const products = trpc.shop.products.useQuery(undefined, {
    retry: false,
    staleTime: 30_000,
  });
  const access = trpc.account.features.useQuery(undefined, {
    retry: false,
    staleTime: 30_000,
  });
  const wallet = trpc.market.wallet.useQuery(undefined, {
    retry: false,
    staleTime: 15_000,
  });
  const buy = trpc.shop.buy.useMutation();
  const utils = trpc.useUtils();
  const [buyingId, setBuyingId] = useState<number | null>(null);

  const sortedProducts = useMemo(
    () => [...(products.data ?? [])].sort((a, b) => a.id - b.id),
    [products.data]
  );

  const purchase = async (productId: number, name: string) => {
    setBuyingId(productId);
    try {
      await buy.mutateAsync({ productId });
      await Promise.all([
        utils.account.features.invalidate(),
        utils.market.wallet.invalidate(),
        utils.shop.products.invalidate(),
      ]);
      toast.success(`${name}を購入しました。`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "購入できませんでした。");
    } finally {
      setBuyingId(null);
    }
  };

  return (
    <div className="space-y-4 px-4 pb-28 pt-5">
      <section className="glass-card overflow-hidden rounded-[28px] border border-violet-200/15 bg-gradient-to-br from-violet-400/[.13] via-slate-950/20 to-cyan-300/[.08] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow">unlock your studyverse</p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-[-.05em]">ショップ</h1>
            <p className="mt-2 max-w-xl text-xs leading-5 text-slate-300">
              プレミアム機能、AI読み取り、追加デッキ枠をコインで解放できます。追加デッキ枠は購入後も永続的に残ります。
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-amber-200/20 bg-amber-300/10 px-4 py-3 text-amber-100">
            <Coins className="h-5 w-5" />
            <div>
              <p className="text-[10px] text-amber-100/70">所持コイン</p>
              <p className="font-mono text-lg font-extrabold">{(wallet.data?.balance ?? 0).toLocaleString("ja-JP")}</p>
            </div>
          </div>
        </div>
      </section>

      <AccessSummary access={access.data} />

      {products.isLoading ? (
        <div className="glass-card grid min-h-40 place-items-center rounded-[28px] text-sm text-slate-400">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      ) : products.isError ? (
        <div className="glass-card rounded-[28px] p-5 text-sm text-rose-100">
          商品を読み込めませんでした。時間をおいて再読み込みしてください。
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {sortedProducts.map(product => {
            const currentPrice = product.salePrice ?? product.price;
            const discounted = product.salePrice !== null && product.salePrice < product.price;
            const insufficient = currentPrice > (wallet.data?.balance ?? 0);
            const features = featureLine(product);
            return (
              <article key={product.id} className={`glass-card relative flex flex-col rounded-[26px] p-4 ${product.includesPremium ? "border border-amber-200/15" : ""}`}>
                {product.saleLabel && discounted && (
                  <span className="absolute right-4 top-4 rounded-full bg-fuchsia-300/20 px-2.5 py-1 text-[10px] font-extrabold text-fuchsia-100">
                    {product.saleLabel}
                  </span>
                )}
                <div className="flex items-start gap-3">
                  <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${product.includesPremium ? "bg-amber-300/15 text-amber-100" : "bg-cyan-300/12 text-cyan-100"}`}>
                    {product.includesPremium ? <Crown className="h-5 w-5" /> : <Layers3 className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0 flex-1 pr-16">
                    <h2 className="text-base font-extrabold">{product.name}</h2>
                    <p className="mt-1 text-xs leading-5 text-slate-400">{product.description}</p>
                  </div>
                </div>
                <div className="mt-4 flex items-end justify-between gap-3">
                  <div>
                    {discounted && <p className="text-xs text-slate-500 line-through">{priceLabel(product.price)}</p>}
                    <p className="text-xl font-black text-amber-100">{priceLabel(currentPrice)}</p>
                  </div>
                  <button
                    type="button"
                    disabled={buyingId !== null || insufficient}
                    onClick={() => void purchase(product.id, product.name)}
                    className="rounded-xl bg-cyan-300 px-4 py-2.5 text-xs font-extrabold text-slate-950 transition hover:brightness-105 active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {buyingId === product.id ? "購入中…" : insufficient ? "コイン不足" : "購入する"}
                  </button>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {features.map(feature => (
                    <span key={feature} className="inline-flex items-center gap-1 rounded-full bg-white/[.06] px-2.5 py-1.5 text-[10px] font-semibold text-slate-300">
                      <Check className="h-3 w-3 text-cyan-200" /> {feature}
                    </span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
      <p className="px-1 text-[10px] leading-5 text-slate-500">
        購入後のプレミアム期限は現在の期限に加算されます。追加デッキ枠は単語帳・単語カードそれぞれに適用されます。
      </p>
    </div>
  );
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
