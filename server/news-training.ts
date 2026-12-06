import { and, desc, eq, gte, sql } from "drizzle-orm";
import { getDb } from "./db";
import { ENV } from "./_core/env";
import {
  newsArticles,
  newsDictionaryCache,
  newsLessons,
  newsRssHistory,
  newsStudyRecords,
} from "../drizzle/schema";

export type NewsLevel = "basic" | "standard" | "advanced";
export type NewsQuiz = { question: string; choices: string[]; answer: number; explanation: string };
export type NewsLesson = { id: number; level: NewsLevel; body: string; translation: string; quizzes: NewsQuiz[]; wordCount: number };

const FEEDS = [
  ["NPR", "https://feeds.npr.org/1001/rss.xml"],
  ["The Guardian", "https://www.theguardian.com/world/rss"],
  ["VOX", "https://www.vox.com/rss/index.xml"],
] as const;
const GEMINI_MODEL = "gemini-3.5-flash-lite";
const levelSpec: Record<NewsLevel, { min: number; max: number; target: string; label: string }> = {
  basic: { min: 150, max: 250, target: "150〜250語程度。短い段落を3〜4段落", label: "基本（中学・英検3級）" },
  standard: { min: 250, max: 600, target: "450〜600語程度。内容を詳しく説明する5〜7段落", label: "標準（共通テスト・英検2級）" },
  advanced: { min: 350, max: 800, target: "600〜800語程度。背景・因果関係・複数の視点を含む7〜10段落", label: "応用（難関私大・英検準1級）" },
};
const todayJst = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tokyo" }).format(new Date());
const cleanXml = (value: string) => value.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
const words = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
const topicKey = (title: string) => title.toLowerCase().replace(/[^a-z0-9ぁ-んァ-ヶ一-龠]+/g, " ").split(/\s+/).filter(Boolean).slice(0, 18).join(" ");

async function fetchFeed(name: string, url: string) {
  const response = await fetch(url, { headers: { "user-agent": "Worbit News Reader/1.0" } });
  if (!response.ok) throw new Error(`RSS取得失敗: ${name}`);
  const xml = await response.text();
  return Array.from(xml.matchAll(/<item[\s\S]*?<\/item>/gi)).map(item => {
    const raw = item[0];
    const title = cleanXml(raw.match(/<title[\s\S]*?>([\s\S]*?)<\/title>/i)?.[1] ?? "");
    const link = cleanXml(raw.match(/<link[\s\S]*?>([\s\S]*?)<\/link>/i)?.[1] ?? "");
    const description = cleanXml(raw.match(/<(?:description|content:encoded)[^>]*>([\s\S]*?)<\/(?:description|content:encoded)>/i)?.[1] ?? "");
    return { sourceName: name, sourceUrl: link, title, summary: description.slice(0, 1800), topicKey: topicKey(title) };
  }).filter(item => item.title && item.sourceUrl);
}

async function chooseArticle() {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const history = await db.select({ topicKey: newsRssHistory.topicKey, sourceUrl: newsRssHistory.sourceUrl }).from(newsRssHistory).orderBy(desc(newsRssHistory.usedAt)).limit(30);
  const seen = new Set(history.map(row => row.sourceUrl));
  const recentTopics = history.map(row => row.topicKey);
  const candidates = (await Promise.all(FEEDS.map(([name, url]) => fetchFeed(name, url).catch(() => [])))).flat();
  const candidate = candidates.find(item => !seen.has(item.sourceUrl) && !recentTopics.some(old => {
    const tokens = new Set(old.split(" "));
    const overlap = item.topicKey.split(" ").filter(token => tokens.has(token)).length;
    return overlap >= 3;
  })) ?? candidates.find(item => !seen.has(item.sourceUrl));
  if (!candidate) throw new Error("未使用のRSS記事が見つかりません");
  await db.insert(newsRssHistory).values(candidate).onDuplicateKeyUpdate({ set: { usedAt: new Date() } });
  return candidate;
}

function parseGeminiJson(text: string) {
  const stripped = text.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
  return JSON.parse(stripped) as { body: string; translation: string; quizzes: NewsQuiz[] };
}
async function generateLesson(source: { title: string; summary: string }, level: NewsLevel) {
  if (!ENV.geminiApiKey) throw new Error("GEMINI_API_KEYが設定されていません");
  const spec = levelSpec[level];
  const prompt = `You are an English teaching editor. Based only on this RSS item, create a ${spec.label} reading lesson. Return JSON only with keys body, translation, quizzes. Aim for ${spec.target}. The minimum validation length is ${spec.min} words, so do not produce an extremely short summary. Organize the body into the requested number of paragraphs, with natural transitions and enough detail for the level. Retain important proper nouns and explain relevant background, causes, effects, and viewpoints when appropriate. translation is a complete natural Japanese translation. quizzes must be exactly 3 four-choice questions: main idea, detail, inference. Each quiz has question, choices (exactly 4 strings), answer (0-3), explanation in Japanese. Never invent facts beyond the source.\nTITLE: ${source.title}\nSOURCE SUMMARY: ${source.summary}`;
  for (let attempt = 1; attempt <= 3; attempt++) {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(ENV.geminiApiKey)}`, {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature: 0.25, responseMimeType: "application/json" } }),
    });
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 800);
      throw new Error(`Gemini API error ${response.status}: ${detail}`);
    }
    const payload = await response.json() as any;
    const text = payload.candidates?.[0]?.content?.parts?.map((part: any) => part.text ?? "").join("") ?? "";
    try {
      const result = parseGeminiJson(text);
      if (!result.body || !result.translation || result.quizzes?.length !== 3 || result.quizzes.some(q => !q.question || q.choices?.length !== 4 || q.answer < 0 || q.answer > 3)) throw new Error("必須項目不足");
      const count = words(result.body);
      if (count < spec.min || count > spec.max) throw new Error(`語数不足: ${count}`);
      return { ...result, wordCount: count };
    } catch (error) {
      if (attempt === 3) throw new Error(`Gemini出力検証失敗: ${String(error)}`);
    }
  }
  throw new Error("生成に失敗しました");
}

export async function ensureTodayArticle() {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const day = todayJst();
  const existing = await db.select().from(newsArticles).where(eq(newsArticles.publishDay, day)).orderBy(desc(newsArticles.createdAt)).limit(1);
  const article = existing[0] ?? await (async () => {
    const source = await chooseArticle();
    await db.insert(newsArticles).values({ publishDay: day, ...source });
    return (await db.select().from(newsArticles).where(eq(newsArticles.sourceUrl, source.sourceUrl)).limit(1))[0]!;
  })();
  return article;
}

export async function ensureTodayLesson(level: NewsLevel) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const article = await ensureTodayArticle();
  const existing = (await db.select().from(newsLessons).where(and(eq(newsLessons.articleId, article.id), eq(newsLessons.level, level))).limit(1))[0];
  if (!existing) {
    const generated = await generateLesson(article, level);
    await db.insert(newsLessons).values({ articleId: article.id, level, body: generated.body, translation: generated.translation, quizJson: JSON.stringify(generated.quizzes), wordCount: generated.wordCount });
  }
  return getNewsById(article.id);
}

export async function ensureTodayNews() {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const article = await ensureTodayArticle();
  const lessons = await db.select().from(newsLessons).where(eq(newsLessons.articleId, article.id));
  for (const level of ["basic", "standard", "advanced"] as NewsLevel[]) {
    if (!lessons.some(lesson => lesson.level === level)) {
      const generated = await generateLesson(article, level);
      await db.insert(newsLessons).values({ articleId: article.id, level, body: generated.body, translation: generated.translation, quizJson: JSON.stringify(generated.quizzes), wordCount: generated.wordCount });
    }
  }
  return await getNewsById(article.id);
}

function mapLesson(row: typeof newsLessons.$inferSelect): NewsLesson {
  return { id: row.id, level: row.level, body: row.body, translation: row.translation, quizzes: JSON.parse(row.quizJson) as NewsQuiz[], wordCount: row.wordCount };
}
export async function getNewsById(articleId: number) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const article = (await db.select().from(newsArticles).where(eq(newsArticles.id, articleId)).limit(1))[0];
  if (!article) return null;
  const lessons = await db.select().from(newsLessons).where(eq(newsLessons.articleId, articleId));
  return { ...article, lessons: lessons.map(mapLesson) };
}
export async function listNewsArchive() {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const cutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const rows = await db.select().from(newsArticles).where(gte(newsArticles.createdAt, cutoff)).orderBy(desc(newsArticles.publishDay));
  return Promise.all(rows.map(row => getNewsById(row.id)));
}
export async function saveNewsStudyRecord(userId: number, input: { articleId: number; level: NewsLevel; elapsedSeconds: number; wordCount: number; correctCount: number }) {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const wpm = Math.max(0, Math.round(input.wordCount / Math.max(input.elapsedSeconds / 60, 1 / 60)));
  await db.insert(newsStudyRecords).values({ userId, ...input, wpm });
  const previous = await db.select().from(newsStudyRecords).where(and(eq(newsStudyRecords.userId, userId), sql`${newsStudyRecords.id} < LAST_INSERT_ID()`)).orderBy(desc(newsStudyRecords.createdAt)).limit(1);
  return { wpm, previousWpm: previous[0]?.wpm ?? null };
}
export async function lookupNewsWord(raw: string) {
  const lemma = raw.toLowerCase().replace(/[^a-z'-]/g, "").slice(0, 100);
  if (!lemma) return { lemma: raw, meaning: "固有名詞・辞書未登録の可能性があります" };
  const db = await getDb();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  const cached = (await db.select().from(newsDictionaryCache).where(eq(newsDictionaryCache.lemma, lemma)).limit(1))[0];
  if (cached) return cached;
  try {
    const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(lemma)}`);
    if (!response.ok) throw new Error("not-found");
    const data = await response.json() as any[];
    const meaning = data[0]?.meanings?.[0]?.definitions?.[0]?.definition;
    if (!meaning) throw new Error("not-found");
    await db.insert(newsDictionaryCache).values({ lemma, meaning }).onDuplicateKeyUpdate({ set: { meaning } });
    return { lemma, meaning };
  } catch {
    return { lemma, meaning: "固有名詞・辞書未登録の可能性があります" };
  }
}
export async function cleanupOldNews() {
  const db = await getDb();
  if (!db) return { deleted: 0 };
  const cutoff = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000);
  const old = await db.select({ id: newsArticles.id }).from(newsArticles).where(sql`${newsArticles.createdAt} < ${cutoff}`);
  for (const row of old) {
    await db.delete(newsLessons).where(eq(newsLessons.articleId, row.id));
    await db.delete(newsArticles).where(eq(newsArticles.id, row.id));
  }
  return { deleted: old.length };
}
