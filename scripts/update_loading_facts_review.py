from pathlib import Path
p=Path('server/db.ts'); s=p.read_text()
s=s.replace('const DEFAULT_STUDY_FACTS = [\n  "短い時間でも、毎日続けると記憶が定着しやすくなります。",\n  "思い出せなかったカードほど、次の復習で大きな伸びしろになります。",\n  "答えを見る前に、まず数秒だけ思い出す時間を作ってみましょう。",\n  "学習の合間に少し休むと、集中力を保ちやすくなります。",\n  "覚えた単語を例文の中で使うと、意味を思い出す手がかりが増えます。",\n];', '''const DEFAULT_STUDY_FACTS = [
  { title: "継続のコツ", content: "短い時間でも、毎日続けると記憶が定着しやすくなります。" },
  { title: "復習のヒント", content: "思い出せなかったカードほど、次の復習で大きな伸びしろになります。" },
  { title: "思い出す時間", content: "答えを見る前に、まず数秒だけ思い出す時間を作ってみましょう。" },
  { title: "休憩も学習", content: "学習の合間に少し休むと、集中力を保ちやすくなります。" },
  { title: "例文で覚える", content: "覚えた単語を例文の中で使うと、意味を思い出す手がかりが増えます。" },
];
type StudyFact = { title: string; content: string };''')
s=s.replace('export async function getStudyFacts() {', 'export async function getStudyFacts(): Promise<StudyFact[]> {')
s=s.replace('''    if (Array.isArray(parsed)) {
      const facts = parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0).map(item => item.trim()).slice(0, 100);
      return facts.length ? facts : DEFAULT_STUDY_FACTS;
    }''', '''    if (Array.isArray(parsed)) {
      const facts = parsed.map((item): StudyFact | null => {
        if (typeof item === "string" && item.trim()) return { title: "豆知識", content: item.trim() };
        if (item && typeof item === "object" && typeof item.title === "string" && typeof item.content === "string" && item.content.trim()) return { title: item.title.trim() || "豆知識", content: item.content.trim() };
        return null;
      }).filter((item): item is StudyFact => Boolean(item)).slice(0, 100);
      return facts.length ? facts : DEFAULT_STUDY_FACTS;
    }''')
s=s.replace('export async function saveStudyFacts(userId: number, facts: string[]) {', 'export async function saveStudyFacts(userId: number, facts: StudyFact[]) {')
s=s.replace('''  const next = facts.map(item => item.trim()).filter(Boolean).slice(0, 100);''', '''  const next = facts.map(item => ({ title: item.title.trim() || "豆知識", content: item.content.trim() })).filter(item => item.content).slice(0, 100);''')
p.write_text(s)

p=Path('server/routers.ts'); s=p.read_text()
s=s.replace('z.object({ facts: z.array(z.string().trim().min(1).max(300)).min(1).max(100) })', 'z.object({ facts: z.array(z.object({ title: z.string().trim().max(100), content: z.string().trim().min(1).max(300) })).min(1).max(100) })')
p.write_text(s)

p=Path('client/src/pages/Home.tsx'); s=p.read_text()
old='''function StudyFactsManager() {
  const utils = trpc.useUtils();
  const facts = trpc.siteConfig.studyFacts.useQuery(undefined, { retry: false });
  const save = trpc.siteConfig.saveStudyFacts.useMutation();
  const [draft, setDraft] = useState<string[]>([]);
  useEffect(() => { if (facts.data) setDraft(facts.data); }, [facts.data]);
  const update = (index: number, value: string) => setDraft(current => current.map((item, candidate) => candidate === index ? value : item));
  const add = () => setDraft(current => [...current, ""]);
  const remove = (index: number) => setDraft(current => current.filter((_, candidate) => candidate !== index));
  const submit = async () => {
    const next = draft.map(item => item.trim()).filter(Boolean);
    if (!next.length) return toast.error("豆知識を1件以上入力してください。");
    try { await save.mutateAsync({ facts: next }); await utils.siteConfig.studyFacts.invalidate(); toast.success("豆知識を保存しました。"); }
    catch (error) { toast.error(error instanceof Error ? error.message : "豆知識を保存できませんでした。"); }
  };
  return <section className="glass-card rounded-[26px] p-4"><div className="flex items-start gap-3"><div className="grid h-10 w-10 items-center rounded-xl bg-amber-300/15 text-amber-200"><Sparkles className="h-5 w-5" /></div><div><p className="eyebrow">study tips</p><h2 className="mt-1 text-lg font-bold">豆知識</h2><p className="mt-1 text-xs leading-5 text-slate-400">ログイン待機中にランダムで表示する短い学習ヒントです。</p></div></div><div className="mt-4 space-y-2">{draft.map((fact, index) => <div key={index} className="flex items-center gap-2"><input aria-label={`豆知識${index + 1}`} value={fact} onChange={event => update(index, event.target.value)} className="min-w-0 flex-1 rounded-xl border border-white/12 bg-slate-950/35 px-3 py-3 text-sm" placeholder="学習に役立つ豆知識" /><button type="button" onClick={() => remove(index)} className="rounded-xl border border-red-200/20 px-3 py-3 text-xs font-bold text-red-200">削除</button></div>)}</div><div className="mt-3 grid grid-cols-2 gap-2"><button type="button" onClick={add} className="rounded-xl border border-white/12 py-3 text-xs font-bold text-slate-200">＋追加</button><button type="button" onClick={() => void submit()} disabled={save.isPending} className="rounded-xl bg-cyan-300 py-3 text-xs font-bold text-slate-950 disabled:opacity-50">{save.isPending ? "保存中…" : "保存"}</button></div></section>;
}'''
start=s.index('function StudyFactsManager() {'); end=s.index('\nfunction AdminWorkspace', start)
new='''function StudyFactsManager() {
  const utils = trpc.useUtils();
  const facts = trpc.siteConfig.studyFacts.useQuery(undefined, { retry: false });
  const save = trpc.siteConfig.saveStudyFacts.useMutation();
  const [draft, setDraft] = useState<Array<{ title: string; content: string }>>([]);
  useEffect(() => { if (facts.data) setDraft(facts.data); }, [facts.data]);
  const update = (index: number, field: "title" | "content", value: string) => setDraft(current => current.map((item, candidate) => candidate === index ? { ...item, [field]: value } : item));
  const add = () => setDraft(current => [...current, { title: "", content: "" }]);
  const remove = (index: number) => setDraft(current => current.filter((_, candidate) => candidate !== index));
  const submit = async () => {
    const next = draft.map(item => ({ title: item.title.trim() || "豆知識", content: item.content.trim() })).filter(item => item.content);
    if (!next.length) return toast.error("豆知識を1件以上入力してください。");
    try { await save.mutateAsync({ facts: next }); await utils.siteConfig.studyFacts.invalidate(); toast.success("豆知識を保存しました。"); }
    catch (error) { toast.error(error instanceof Error ? error.message : "豆知識を保存できませんでした。"); }
  };
  return <section className="glass-card rounded-[26px] p-4"><div className="flex items-start gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-300/15 text-amber-200"><Sparkles className="h-5 w-5" /></div><div><p className="eyebrow">study tips</p><h2 className="mt-1 text-lg font-bold">豆知識</h2><p className="mt-1 text-xs leading-5 text-slate-400">ログイン待機中に表示する題名付きの学習ヒントです。</p></div></div><div className="mt-4 space-y-3">{draft.map((fact, index) => <div key={index} className="rounded-2xl border border-white/10 bg-slate-950/20 p-3"><div className="flex gap-2"><input aria-label={`豆知識${index + 1}の題名`} value={fact.title} onChange={event => update(index, "title", event.target.value)} className="min-w-0 flex-1 rounded-xl border border-white/12 bg-slate-950/35 px-3 py-2.5 text-sm" placeholder="題名" /><button type="button" onClick={() => remove(index)} className="rounded-xl border border-red-200/20 px-3 py-2 text-xs font-bold text-red-200">削除</button></div><input aria-label={`豆知識${index + 1}の内容`} value={fact.content} onChange={event => update(index, "content", event.target.value)} className="mt-2 w-full rounded-xl border border-white/12 bg-slate-950/35 px-3 py-2.5 text-sm" placeholder="内容" /></div>)}</div><div className="mt-3 grid grid-cols-2 gap-2"><button type="button" onClick={add} className="rounded-xl border border-white/12 py-3 text-xs font-bold text-slate-200">＋追加</button><button type="button" onClick={() => void submit()} disabled={save.isPending} className="rounded-xl bg-cyan-300 py-3 text-xs font-bold text-slate-950 disabled:opacity-50">{save.isPending ? "保存中…" : "保存"}</button></div></section>;
}'''
s=s[:start]+new+s[end:]
s=s.replace('function SessionRestoreScreen({ facts, onDisable }: { facts: string[]; onDisable: () => void }) {','function SessionRestoreScreen({ facts, onDisable }: { facts: Array<{ title: string; content: string }>; onDisable: () => void }) {')
s=s.replace('const [fact] = useState(() => facts[Math.floor(Math.random() * Math.max(facts.length, 1))] ?? "学習を続けることが、いちばんの近道です。");','const [fact] = useState(() => facts[Math.floor(Math.random() * Math.max(facts.length, 1))] ?? { title: "学習のヒント", content: "学習を続けることが、いちばんの近道です。" });')
s=s.replace('<p className="mt-4 text-lg leading-9 text-slate-100">{fact}</p>','<h2 className="mt-5 text-2xl font-extrabold tracking-tight text-amber-100">{fact.title}</h2><p className="mt-3 text-lg leading-9 text-slate-100">{fact.content}</p>')
s=s.replace('<section className="glass-card w-full max-w-lg rounded-[32px] p-8">','<section className="session-restore-screen w-full max-w-3xl">')
s=s.replace('<div className="mt-9 border-t border-white/10 pt-7"><div className="flex items-center justify-between"><p className="text-sm font-bold text-slate-300">準備しています</p>', '<div className="session-restore-progress"><div className="flex items-center justify-between"><p className="text-sm font-bold text-slate-300">準備しています</p>')
s=s.replace('const topTimerVisible=running&&showTopTimer&&page!=="home";', 'const topTimerVisible=running&&showTopTimer;')
s=s.replace('review: reviewCount > 0 ? wrapItem("review", "feature", <button type="button" className="home-feature feature-review" onClick={action(onOpenReview)}><span><RotateCcw/></span><b>単語カードの復習</b><i>{reviewCount}語</i></button>) : null,', 'review: wrapItem("review", "feature", <button type="button" className="home-feature feature-review" disabled={reviewCount === 0} onClick={action(onOpenReview)}><span><RotateCcw/></span><b>単語カードの復習</b><i>{reviewCount > 0 ? `${reviewCount}語` : "対象なし"}</i></button>),')
p.write_text(s)
