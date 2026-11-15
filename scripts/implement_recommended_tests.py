from pathlib import Path

p=Path('drizzle/schema.ts'); s=p.read_text()
s=s.replace('  practiceRating: mysqlEnum("practiceRating", ["known", "review", "instant", "slow"]).default("known").notNull(),\n  answeredAt:', '  practiceRating: mysqlEnum("practiceRating", ["known", "review", "instant", "slow"]).default("known").notNull(),\n  recommendedTestId: int("recommendedTestId"),\n  answeredAt:')
p.write_text(s)

p=Path('server/routers.ts'); s=p.read_text()
s=s.replace('practiceRating: z.enum(["known", "review", "instant", "slow"]).optional() })).mutation', 'practiceRating: z.enum(["known", "review", "instant", "slow"]).optional(), recommendedTestId: z.number().int().positive().optional() })).mutation')
p.write_text(s)

p=Path('server/db.ts'); s=p.read_text()
s=s.replace('input: { wordId?: number; mode: "practice" | "test" | "journal" | "ai_select"; isCorrect: boolean; practiceRating?: PracticeRating })', 'input: { wordId?: number; mode: "practice" | "test" | "journal" | "ai_select"; isCorrect: boolean; practiceRating?: PracticeRating; recommendedTestId?: number })')
s=s.replace('mode: input.mode, isCorrect: input.isCorrect, practiceRating });', 'mode: input.mode, isCorrect: input.isCorrect, practiceRating, recommendedTestId: input.recommendedTestId ?? null });')
old='''    const words = await db.select().from(vocabularyWords).where(eq(vocabularyWords.wordbookId, item.wordbookId)).orderBy(vocabularyWords.id);
    return { ...item, wordbookTitle: book.title, subject: book.subject, wordCount: words.length, words: words.slice(item.rangeStart - 1, item.rangeEnd) };'''
new='''    const words = await db.select().from(vocabularyWords).where(eq(vocabularyWords.wordbookId, item.wordbookId)).orderBy(vocabularyWords.id);
    const ranged = words.slice(item.rangeStart - 1, item.rangeEnd);
    // When fewer questions than the selected range are requested, choose a stable
    // pseudo-random subset so it remains the same for every learner and reload.
    const shuffled = [...ranged];
    let seed = (item.id * 1103515245 + 12345) >>> 0;
    for (let i = shuffled.length - 1; i > 0; i -= 1) { seed = (seed * 1664525 + 1013904223) >>> 0; const j = seed % (i + 1); [shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!]; }
    const selectedWords = item.questionCount < ranged.length ? shuffled.slice(0, item.questionCount) : ranged;
    const records = await db.select({ userId: studyRecords.userId, userName: users.name, isCorrect: studyRecords.isCorrect }).from(studyRecords).where(and(eq(studyRecords.recommendedTestId, item.id), eq(studyRecords.mode, "test")));
    const attemptMap = new Map<number, { userId: number; userName: string | null; correct: number; total: number }>();
    for (const record of records) { const current = attemptMap.get(record.userId) ?? { userId: record.userId, userName: record.userName, correct: 0, total: 0 }; current.total += 1; if (record.isCorrect) current.correct += 1; attemptMap.set(record.userId, current); }
    const attempts = [...attemptMap.values()].map(attempt => ({ ...attempt, accuracy: attempt.total ? Math.round((attempt.correct / attempt.total) * 100) : 0 }));
    return { ...item, wordbookTitle: book.title, subject: book.subject, wordCount: words.length, words: selectedWords, randomized: item.questionCount < ranged.length, attempts };'''
if old not in s: raise SystemExit('decorate block not found')
s=s.replace(old,new)
p.write_text(s)

p=Path('client/src/components/CardsWorkspace.tsx'); s=p.read_text()
s=s.replace('const [settingsKind, setSettingsKind] = useState<SessionKind>("practice"); const [settingsWords, setSettingsWords] = useState<Word[]>([]);', 'const [settingsKind, setSettingsKind] = useState<SessionKind>("practice"); const [settingsWords, setSettingsWords] = useState<Word[]>([]); const [recommendedTestId, setRecommendedTestId] = useState<number | undefined>(undefined);')
s=s.replace('const openSettings = (kind: SessionKind, selected: Word[], shouldRecord = true) => {', 'const openSettings = (kind: SessionKind, selected: Word[], shouldRecord = true, assignmentId?: number) => {')
s=s.replace('setSettingsKind(kind); setSettingsWords(selected); setSettingsShouldRecord(shouldRecord);', 'setSettingsKind(kind); setSettingsWords(selected); setRecommendedTestId(assignmentId); setSettingsShouldRecord(shouldRecord);')
s=s.replace('const startSession = (kind: SessionKind, selected: Word[], resume = false, shouldRecord = true) => {', 'const startSession = (kind: SessionKind, selected: Word[], resume = false, shouldRecord = true, assignmentId?: number) => {')
s=s.replace('setRecordingEnabled(shouldRecord); setFlipped(false);', 'setRecordingEnabled(shouldRecord); setRecommendedTestId(assignmentId); setFlipped(false);')
s=s.replace('startSession(settingsKind, selected, false, settingsShouldRecord);', 'startSession(settingsKind, selected, false, settingsShouldRecord, recommendedTestId);')
s=s.replace('record.mutateAsync({ wordId: answered.id, mode: mode === "test" ? "test" : "practice", isCorrect: rating !== "review", practiceRating: rating })', 'record.mutateAsync({ wordId: answered.id, mode: mode === "test" ? "test" : "practice", isCorrect: rating !== "review", practiceRating: rating, recommendedTestId: mode === "test" ? recommendedTestId : undefined })')
s=s.replace('openSettings("test", item.words)', 'openSettings("test", item.words, true, item.id)')
# keep non-assignment test actions from accidentally getting item id; undo common set action occurrence
s=s.replace('openSettings("test", set.words, true, item.id)', 'openSettings("test", set.words)')
p.write_text(s)

p=Path('client/src/pages/Home.tsx'); s=p.read_text()
s=s.replace('  if(!entered&&!authResolved)return <SessionRestoreScreen facts={studyFacts.data ?? []} onComplete={()=>setAuthResolved(true)}/>;', '  // Do not flash the loading screen before the login/start screen. The loading\n  //演出 is shown only after the user explicitly presses 始める or completes login.\n  if(false && !entered&&!authResolved)return <SessionRestoreScreen facts={studyFacts.data ?? []} onComplete={()=>setAuthResolved(true)}/>;')
p.write_text(s)

p=Path('client/src/components/ClassroomContentManager.tsx'); s=p.read_text()
# Add helper before manager
marker='export function RecommendedTestManager() {'
helper='''function remainingPeriodLabel(value: Date | string | null | undefined) {\n  if (!value) return "期間設定なし";\n  const diff = new Date(value).getTime() - Date.now();\n  if (diff <= 0) return "終了";\n  const days = Math.ceil(diff / 86_400_000);\n  return `あと${days}日で終了`;\n}\n\n'''
s=s.replace(marker, helper+marker)
old='''{test.availableUntil ? `・終了：${new Date(test.availableUntil).toLocaleString("ja-JP")}` : "・配信中"}</span></span><button onClick={() => void deleteTest'''
new='''{test.availableUntil ? `・終了：${new Date(test.availableUntil).toLocaleString("ja-JP")}（${remainingPeriodLabel(test.availableUntil)}）` : "・配信中"}{test.randomized ? "・範囲内からランダム出題" : "・範囲どおり出題"}</span>{(test.attempts ?? []).length > 0 && <span className="mt-2 block text-[10px] text-cyan-100">挑戦者：{(test.attempts ?? []).map(attempt => `${attempt.userName ?? `ユーザー${attempt.userId}`} ${attempt.accuracy}%`).join("、")}</span>}</span><button onClick={() => void deleteTest'''
if old not in s: raise SystemExit('manager list pattern not found')
s=s.replace(old,new)
p.write_text(s)

# migration
Path('drizzle/0034_recommended_test_id.sql').write_text('ALTER TABLE `studyRecords` ADD `recommendedTestId` int;\n')
