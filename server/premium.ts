import { and, eq, gt, sql } from "drizzle-orm";
import { getDb } from "./db";
import { ENV } from "./_core/env";
import { marketCoinTransactions, premiumEntitlements, shopProducts, shopPurchases, todayTopicUsage, users } from "../drizzle/schema";

const defaultProducts = [
  { code: "free_trial", name: "無料お試しパック", description: "7日間＋AI読み取り解放＋プレミアム機能", price: 0, durationDays: 7, deckSlots: 0, bonusCoins: 0, includesPremium: true, includesAiScan: true },
  { code: "trial", name: "お試しパック", description: "7日間＋追加デッキ枠（各5個）＋プレミアム機能", price: 300, durationDays: 7, deckSlots: 5, bonusCoins: 0, includesPremium: true, includesAiScan: false },
  { code: "standard", name: "定番パック", description: "30日間＋追加デッキ枠（各10個）＋AI読み取り＋おまけ50コイン＋プレミアム機能", price: 1000, durationDays: 30, deckSlots: 10, bonusCoins: 50, includesPremium: true, includesAiScan: true },
  { code: "bundle", name: "まとめパック", description: "90日間＋追加デッキ枠（各15個）＋AI読み取り＋おまけ250コイン＋プレミアム機能", price: 2500, durationDays: 90, deckSlots: 15, bonusCoins: 250, includesPremium: true, includesAiScan: true },
  { code: "slots_s", name: "追加パックS", description: "追加デッキ枠（各5個）", price: 100, durationDays: null, deckSlots: 5, bonusCoins: 0, includesPremium: false, includesAiScan: false },
  { code: "slots_m", name: "追加パックM", description: "追加デッキ枠（各10個）", price: 200, durationDays: null, deckSlots: 10, bonusCoins: 0, includesPremium: false, includesAiScan: false },
  { code: "slots_l", name: "追加パックL", description: "追加デッキ枠（各15個）", price: 300, durationDays: null, deckSlots: 15, bonusCoins: 0, includesPremium: false, includesAiScan: false },
] as const;

const tokyoParts = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  return Object.fromEntries(parts.filter(part => part.type !== "literal").map(part => [part.type, part.value]));
};
const tokyoDay = (date = new Date()) => { const p = tokyoParts(date); return `${p.year}-${p.month}-${p.day}`; };
const tokyoMonth = (date = new Date()) => tokyoDay(date).slice(0, 7);
const addDays = (date: Date, days: number) => new Date(date.getTime() + days * 86400000);

export async function ensureShopProducts() {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  for (const product of defaultProducts) {
    await db.insert(shopProducts).values(product).onDuplicateKeyUpdate({ set: { updatedAt: new Date() } });
  }
}

export async function getFeatureAccess(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const user = (await db.select({ role: users.role }).from(users).where(eq(users.id, userId)).limit(1))[0];
  const entitlement = (await db.select().from(premiumEntitlements).where(eq(premiumEntitlements.userId, userId)).limit(1))[0];
  const now = new Date();
  const premium = user?.role === "admin" || Boolean(entitlement?.premiumUntil && entitlement.premiumUntil > now);
  const aiScan = user?.role === "admin" || Boolean(entitlement?.aiScanUntil && entitlement.aiScanUntil > now);
  const usedThisMonth = (await db.select({ id: todayTopicUsage.id }).from(todayTopicUsage).where(and(eq(todayTopicUsage.userId, userId), eq(todayTopicUsage.monthKey, tokyoMonth())))).length;
  const premiumUntil = entitlement?.premiumUntil ?? null;
  const premiumExpiryNoticeDays = premiumUntil && premiumUntil > now
    ? Math.ceil((premiumUntil.getTime() - now.getTime()) / 86400000)
    : null;
  return { premium, aiScan, usedTodayTopicDays: usedThisMonth, topicDaysRemaining: premium ? null : Math.max(0, 7 - usedThisMonth), extraDeckSlots: entitlement?.extraDeckSlots ?? 0, premiumUntil, aiScanUntil: entitlement?.aiScanUntil ?? null, cancellationRequestedAt: entitlement?.cancellationRequestedAt ?? null, premiumExpiryNoticeDays: [1, 3, 7].includes(premiumExpiryNoticeDays ?? 0) ? premiumExpiryNoticeDays : null };
}

export async function requestPremiumCancellation(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const entitlement = (await db.select().from(premiumEntitlements).where(eq(premiumEntitlements.userId, userId)).limit(1))[0];
  if (!entitlement?.premiumUntil || entitlement.premiumUntil <= new Date()) throw new Error("PREMIUM_NOT_ACTIVE");
  const now = new Date();
  await db.update(premiumEntitlements).set({ premiumUntil: now, aiScanUntil: now, cancellationRequestedAt: now, updatedAt: now }).where(eq(premiumEntitlements.userId, userId));
  return getFeatureAccess(userId);
}

export async function consumeTodayTopicDay(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const access = await getFeatureAccess(userId);
  if (!access.premium && access.usedTodayTopicDays >= 7) throw new Error("TODAY_TOPIC_LIMIT_REACHED");
  await db.insert(todayTopicUsage).values({ userId, monthKey: tokyoMonth(), dayKey: tokyoDay() }).onDuplicateKeyUpdate({ set: { monthKey: tokyoMonth() } });
  return getFeatureAccess(userId);
}

export async function listShopProducts() {
  await ensureShopProducts();
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  return db.select().from(shopProducts).where(eq(shopProducts.active, true));
}

export async function listManageableShopProducts() {
  await ensureShopProducts();
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  return db.select().from(shopProducts);
}

export async function updateShopProduct(input: { productId: number; price?: number; salePrice?: number | null; saleLabel?: string | null; active?: boolean }) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const product = (await db.select({ price: shopProducts.price }).from(shopProducts).where(eq(shopProducts.id, input.productId)).limit(1))[0];
  if (!product) throw new Error("SHOP_PRODUCT_NOT_FOUND");
  const nextPrice = input.price ?? product.price;
  if (input.salePrice !== undefined && input.salePrice !== null && input.salePrice >= nextPrice) throw new Error("SHOP_SALE_PRICE_INVALID");
  const changes: Record<string, unknown> = { updatedAt: new Date() };
  if (input.price !== undefined) changes.price = input.price;
  if (input.salePrice !== undefined) changes.salePrice = input.salePrice;
  if (input.saleLabel !== undefined) changes.saleLabel = input.saleLabel;
  if (input.active !== undefined) changes.active = input.active;
  await db.update(shopProducts).set(changes as any).where(eq(shopProducts.id, input.productId));
  return (await db.select().from(shopProducts).where(eq(shopProducts.id, input.productId)).limit(1))[0];
}

export async function purchaseShopProduct(userId: number, productId: number) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  try {
    await db.transaction(async tx => {
    const product = (await tx.select().from(shopProducts).where(and(eq(shopProducts.id, productId), eq(shopProducts.active, true))).limit(1))[0];
    if (!product) throw new Error("SHOP_PRODUCT_NOT_FOUND");
    const currentEntitlement = (await tx.select().from(premiumEntitlements).where(eq(premiumEntitlements.userId, userId)).limit(1))[0];
    if (product.durationDays && currentEntitlement?.premiumUntil && currentEntitlement.premiumUntil > new Date()) {
      throw new Error("PREMIUM_PACK_ACTIVE");
    }
    if (product.code === "free_trial") {
      const alreadyPurchased = (await tx.select({ id: shopPurchases.id }).from(shopPurchases).where(and(eq(shopPurchases.userId, userId), eq(shopPurchases.productId, productId))).limit(1))[0];
      if (alreadyPurchased) throw new Error("SHOP_ALREADY_PURCHASED");
    }
    const price = product.salePrice ?? product.price;
    if (price) {
      const debit = await tx.update(users).set({ marketCoins: sql`${users.marketCoins} - ${price}` }).where(and(eq(users.id, userId), sql`${users.marketCoins} >= ${price}`));
      const affectedRows = Array.isArray(debit) ? Number((debit[0] as { affectedRows?: number } | undefined)?.affectedRows ?? 0) : 0;
      if (affectedRows !== 1) throw new Error("MARKET_COIN_INSUFFICIENT");
    }
    const current = currentEntitlement;
    const now = new Date();
    const baseUntil = current?.premiumUntil && current.premiumUntil > now ? current.premiumUntil : now;
    const nextPremiumUntil = product.durationDays ? addDays(baseUntil, product.durationDays) : current?.premiumUntil ?? null;
    const baseAiUntil = current?.aiScanUntil && current.aiScanUntil > now ? current.aiScanUntil : now;
    const nextAiUntil = product.includesAiScan && product.durationDays ? addDays(baseAiUntil, product.durationDays) : current?.aiScanUntil ?? null;
    await tx.insert(premiumEntitlements).values({ userId, premiumUntil: product.includesPremium ? nextPremiumUntil : current?.premiumUntil ?? null, cancellationRequestedAt: product.includesPremium ? null : current?.cancellationRequestedAt ?? null, aiScanUntil: product.includesAiScan ? nextAiUntil : current?.aiScanUntil ?? null, extraDeckSlots: (current?.extraDeckSlots ?? 0) + product.deckSlots }).onDuplicateKeyUpdate({ set: { premiumUntil: product.includesPremium ? nextPremiumUntil : current?.premiumUntil ?? null, cancellationRequestedAt: product.includesPremium ? null : current?.cancellationRequestedAt ?? null, aiScanUntil: product.includesAiScan ? nextAiUntil : current?.aiScanUntil ?? null, extraDeckSlots: (current?.extraDeckSlots ?? 0) + product.deckSlots, updatedAt: new Date() } });
    if (product.bonusCoins) await tx.update(users).set({ marketCoins: sql`${users.marketCoins} + ${product.bonusCoins}` }).where(eq(users.id, userId));
    const purchase = await tx.insert(shopPurchases).values({ userId, productId, pricePaid: price, purchaseKey: product.code === "free_trial" ? `free_trial:${userId}:${productId}` : null });
    if (price) {
      const purchaseId = Number((purchase as any)[0]?.insertId ?? Date.now());
      await tx.insert(marketCoinTransactions).values({ userId, amount: -price, type: "market_purchase", referenceKey: `shop:${productId}:${userId}:${purchaseId}` });
    }
    });
  } catch (error) {
    if ((error as { code?: string } | null)?.code === "ER_DUP_ENTRY") throw new Error("SHOP_ALREADY_PURCHASED");
    throw error;
  }
  return getFeatureAccess(userId);
}

export const premiumErrorMessage = (code: string) => code === "TODAY_TOPIC_LIMIT_REACHED" ? "Today's Topicは通常ユーザーの場合、1か月に7日分まで利用できます。" : code === "MARKET_COIN_INSUFFICIENT" ? "コインが不足しています。" : code === "SHOP_PRODUCT_NOT_FOUND" ? "商品が見つかりません。" : code === "SHOP_ALREADY_PURCHASED" ? "無料お試しパックは1回だけ受け取れます。" : code === "PREMIUM_PACK_ACTIVE" ? "期限付きパックは、現在のプレミアム期限が終了するまで購入できません。" : code === "PREMIUM_NOT_ACTIVE" ? "現在有効なプレミアム期限がありません。" : code === "SHOP_SALE_PRICE_INVALID" ? "セール価格は通常価格より安く設定してください。" : code;
