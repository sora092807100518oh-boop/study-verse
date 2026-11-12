from pathlib import Path
import re

# Login loading state, home review label, and cache invalidation after deletion.
home = Path("client/src/pages/Home.tsx")
s = home.read_text()
s = s.replace("  Store, Trophy, Trash2, UserRound, UsersRound, Volume2, WandSparkles, Wifi, X, Zap, Search, Coins,\n", "  Store, Trophy, Trash2, UserRound, UsersRound, Volume2, WandSparkles, Wifi, X, Zap, Search, Coins, Loader2,\n")
s = s.replace(
    '  const backgroundStyle = backgroundUrl ? { backgroundImage: `linear-gradient(112deg, rgba(250,252,255,.88), rgba(246,242,255,.68)), url("${backgroundUrl}")` } : undefined;\n  return <main className="login-canvas" style={backgroundStyle}>',
    '''  const backgroundStyle = backgroundUrl ? { backgroundImage: `linear-gradient(112deg, rgba(250,252,255,.88), rgba(246,242,255,.68)), url("${backgroundUrl}")` } : undefined;
  const beginOAuth = (handler: (intent: OAuthEntryIntent) => void) => {
    const code = classroom.trim();
    if (code && !isValidClassroomCode(code)) {
      toast.error("学校IDは英数字とハイフンで3〜32文字にしてください。");
      return;
    }
    setSubmitting(true);
    try {
      handler({ schoolId: code ? normalizeClassroomCode(code) : undefined });
    } catch (error) {
      setSubmitting(false);
      toast.error(error instanceof Error ? error.message : "ログインを開始できませんでした。");
    }
  };
  return <main className="login-canvas" style={backgroundStyle}>'''
)
old_login = re.compile(r'      \{!oauthUser \? <div className="mt-6">.*?</div> : <><div className="mt-5 rounded-2xl bg-violet-50', re.S)
new_login = '''      {!oauthUser ? <div className="mt-6"><p className="eyebrow">② account login</p><p className="mt-2 text-sm font-bold text-slate-700">アカウントでログイン</p><button type="button" disabled={submitting} onClick={() => beginOAuth(onGoogleLogin ?? onOAuthLogin)} className="login-primary mt-3 disabled:cursor-wait disabled:opacity-60">{submitting ? <><Loader2 className="h-4 w-4 animate-spin" />ログイン画面を開いています…</> : <>Googleでログイン <ArrowRight className="h-4 w-4" /></>}</button><p className="mt-3 text-[11px] leading-5 text-slate-500" aria-live="polite">{submitting ? "認証画面へ移動しています。少しお待ちください。" : "Googleの認証後、このStudyVerseへ戻ります。"}</p><button type="button" disabled={submitting} onClick={() => beginOAuth(onOAuthLogin)} className="mt-3 w-full rounded-2xl border border-violet-200 bg-white py-3 text-sm font-bold text-violet-700 disabled:cursor-wait disabled:opacity-60">{submitting ? <><Loader2 className="mr-1 inline h-4 w-4 animate-spin" />認証画面を開いています…</> : <>StudyVerse共通認証を使う</>}</button></div> : <><div className="mt-5 rounded-2xl bg-violet-50'''
if not old_login.search(s):
    raise SystemExit("LoginGate provider block not found")
s = old_login.sub(new_login, s, count=1)
s = s.replace('<b>復習</b><i>{reviewCount}語</i>', '<b>単語カードの復習</b><i>{reviewCount}語</i>')
s = s.replace(
    '  const refresh = async () => { await utils.wordbooks.list.invalidate(); };',
    '  const refresh = async () => { await Promise.all([utils.wordbooks.list.invalidate(), utils.learning?.dashboard?.invalidate?.(), utils.learning?.review?.invalidate?.()]); };'
)
s = s.replace('await utils.wordbooks.list.invalidate(); onClose(); toast.success("単語帳を削除しました。");', 'await refresh(); onClose(); toast.success("単語帳を削除しました。");')
home.write_text(s)

cards = Path("client/src/components/CardsWorkspace.tsx")
s = cards.read_text()
s = s.replace(
    '  const active = words[index]; const showAnswer = direction === "question" ? flipped : !flipped;',
    '''  const reviewGroups = useMemo(() => {
    const groups = new Map<string, { wordbookId: number | null; title: string; words: Word[] }>();
    for (const word of review.data ?? []) {
      const key = typeof word.wordbookId === "number" ? String(word.wordbookId) : "unknown";
      const existing = groups.get(key);
      if (existing) existing.words.push(word);
      else groups.set(key, { wordbookId: typeof word.wordbookId === "number" ? word.wordbookId : null, title: word.wordbookTitle || "単語帳未設定", words: [word] });
    }
    return Array.from(groups.values());
  }, [review.data]);
  const active = words[index]; const showAnswer = direction === "question" ? flipped : !flipped;'''
)
old_review = re.compile(r'  if \(mode === "reviewChoose"\) return .*?;\n  if \(mode === "settings"\)', re.S)
new_review = '''  if (mode === "reviewChoose") return <div className="space-y-4 px-4 pb-28 pt-5"><section className="glass-card rounded-[28px] p-5"><p className="eyebrow">review route</p><h1 className="mt-2 text-2xl font-bold">復習をはじめる</h1><p className="mt-2 text-xs leading-5 text-slate-400">復習対象を単語帳ごとに分けています。各単語帳の「練習」または「テスト」から開始できます。</p></section>{review.isLoading ? <p className="rounded-2xl bg-white/[.045] p-4 text-sm text-slate-400">復習対象を読み込んでいます…</p> : reviewGroups.length ? reviewGroups.map(group => <section key={group.wordbookId ?? group.title} className="glass-card rounded-[26px] p-4"><div className="flex items-start justify-between gap-3"><div><p className="eyebrow">review cards</p><h2 className="mt-1 text-lg font-bold">{group.title}の単語カードの復習</h2></div><span className="shrink-0 rounded-full bg-violet-300/15 px-2.5 py-1 text-[10px] font-bold text-violet-100">{group.words.length}語</span></div><div className="mt-4 grid grid-cols-2 gap-3"><button onClick={() => openSettings("practice", group.words)} className="rounded-2xl bg-cyan-300 py-3.5 text-sm font-bold text-slate-950"><BookOpen className="mr-1 inline h-4 w-4"/>練習</button><button onClick={() => openSettings("test", group.words)} className="rounded-2xl border border-violet-200/30 bg-violet-300/10 py-3.5 text-sm font-bold text-violet-100"><Target className="mr-1 inline h-4 w-4"/>テスト</button></div></section>) : <p className="rounded-2xl bg-white/[.045] p-4 text-sm text-slate-400">現在、復習対象の単語はありません。</p>}<button onClick={() => setMode("choose")} className="w-full text-xs text-slate-400">単語カード一覧へ戻る</button></div>;
  if (mode === "settings")'''
if not old_review.search(s):
    raise SystemExit("reviewChoose block not found")
s = old_review.sub(new_review, s, count=1)
s = s.replace('間違えた単語だけを復習する', '単語カードの復習を開く')
cards.write_text(s)

# Keep deleted words from leaving historical records that can reappear in stale caches.
db = Path("server/db.ts")
s = db.read_text()
s = s.replace(
    '  await db.delete(vocabularyWordNotes).where(eq(vocabularyWordNotes.wordId, vocabularyWordId));\n  await db.delete(vocabularyWords).where(eq(vocabularyWords.id, vocabularyWordId));',
    '  await db.delete(vocabularyWordNotes).where(eq(vocabularyWordNotes.wordId, vocabularyWordId));\n  await db.delete(studyRecords).where(eq(studyRecords.wordId, vocabularyWordId));\n  await db.delete(vocabularyWords).where(eq(vocabularyWords.id, vocabularyWordId));',
    1,
)
s = s.replace(
    '  if (wordIds.length) await db.delete(vocabularyWordNotes).where(inArray(vocabularyWordNotes.wordId, wordIds.map(word => word.id)));\n  await db.delete(vocabularyWords).where(eq(vocabularyWords.wordbookId, wordbookId));',
    '  if (wordIds.length) {\n    const ids = wordIds.map(word => word.id);\n    await db.delete(vocabularyWordNotes).where(inArray(vocabularyWordNotes.wordId, ids));\n    await db.delete(studyRecords).where(inArray(studyRecords.wordId, ids));\n  }\n  await db.delete(vocabularyWords).where(eq(vocabularyWords.wordbookId, wordbookId));',
    1,
)
old_review_db = re.compile(r'export async function listReviewWords\(userId: number\) \{.*?\n\}\n\nexport async function getLearningDashboard', re.S)
new_review_db = '''export async function listReviewWords(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const records = await db.select({ id: studyRecords.id, wordId: studyRecords.wordId, isCorrect: studyRecords.isCorrect, practiceRating: studyRecords.practiceRating, answeredAt: studyRecords.answeredAt }).from(studyRecords).where(and(eq(studyRecords.userId, userId), isNotNull(studyRecords.wordId))).orderBy(desc(studyRecords.answeredAt), desc(studyRecords.id)).limit(300);
  const latestByWord = new Map<number, { isCorrect: boolean; practiceRating: PracticeRating; answeredAt: Date }>();
  for (const record of records) if (record.wordId !== null && !latestByWord.has(record.wordId)) latestByWord.set(record.wordId, { isCorrect: record.isCorrect, practiceRating: record.practiceRating, answeredAt: record.answeredAt });
  const reviewIds = Array.from(latestByWord.entries()).filter(([, latest]) => !latest.isCorrect || latest.practiceRating === "review" || latest.practiceRating === "slow").map(([wordId]) => wordId);
  if (!reviewIds.length) return [];
  const visibleBooks = await listVisibleWordbooks(userId);
  const wordsById = new Map(visibleBooks.flatMap(book => book.words.map(word => [word.id, { ...word, wordbookId: book.id, wordbookTitle: book.title, subject: book.subject }] as const)));
  return reviewIds.map(wordId => {
    const word = wordsById.get(wordId);
    if (!word) return null;
    return { ...word, practiceRating: latestByWord.get(wordId)?.practiceRating ?? "review", missedAt: latestByWord.get(wordId)?.answeredAt ?? new Date(0) };
  }).filter((word): word is NonNullable<typeof word> => Boolean(word));
}

export async function getLearningDashboard'''
if not old_review_db.search(s):
    raise SystemExit("listReviewWords block not found")
s = old_review_db.sub(new_review_db, s, count=1)
db.write_text(s)
PY
python3 scripts/patch_review_and_login.py
rm scripts/patch_review_and_login.py