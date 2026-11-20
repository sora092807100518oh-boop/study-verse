import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, ChevronLeft, ChevronRight, RotateCcw, X } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

const keyFor = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const countdownOptions = [14, 7, 5, 4, 3, 2, 1, 0];
const countdownKey = (event: { id: number; title: string; startsAt: Date | string }) => `studyverse-countdown:${event.id}:${event.title}:${new Date(event.startsAt).toISOString()}`;
const readCountdown = (event: { id: number; title: string; startsAt: Date | string }) => { try { return window.localStorage.getItem(countdownKey(event)) === "true"; } catch { return false; } };
const writeCountdown = (event: { id: number; title: string; startsAt: Date | string }, value: boolean) => { try { window.localStorage.setItem(countdownKey(event), String(value)); } catch { /* optional storage */ } };

export function LearningCalendar() {
  const [selected, setSelected] = useState<string | null>(null);
  const [viewDate, setViewDate] = useState(() => { const date = new Date(); return new Date(date.getFullYear(), date.getMonth(), 1); });
  const [showUpcoming, setShowUpcoming] = useState(false);
  const [eventTitle, setEventTitle] = useState("");
  const [eventTime, setEventTime] = useState("09:00");
  const [countdownEnabled, setCountdownEnabled] = useState(false);
  const [countdownNotice, setCountdownNotice] = useState<{ title: string; days: number } | null>(null);
  const [editingEvent, setEditingEvent] = useState<{ id: number; title: string; time: string } | null>(null);
  const utils = trpc.useUtils();
  const dashboard = trpc.calendar.dashboard.useQuery(undefined, { retry: false });
  const revive = trpc.calendar.useRevivalTicket.useMutation();
  const createEvent = trpc.classroom.calendar.create.useMutation();
  const updateEvent = trpc.classroom.calendar.updatePersonal.useMutation();
  const deleteEvent = trpc.classroom.calendar.deletePersonal.useMutation();
  const now = new Date();
  const year = viewDate.getFullYear(); const month = viewDate.getMonth();
  const first = new Date(year, month, 1); const leading = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate(); const slots = Math.ceil((leading + daysInMonth) / 7) * 7;
  const dayMap = useMemo(() => new Map((dashboard.data?.days ?? []).map(day => [day.dateKey, day])), [dashboard.data]);
  const selectedDay = selected ? dayMap.get(selected) : undefined;
  const futureEvents = dashboard.data?.futureEvents ?? [];
  const todayKey = keyFor(now);

  useEffect(() => {
    if (countdownNotice || !futureEvents.length) return;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    for (const event of futureEvents) {
      if (!readCountdown(event)) continue;
      const target = new Date(event.startsAt); target.setHours(0, 0, 0, 0);
      const days = Math.ceil((target.getTime() - today.getTime()) / 86_400_000);
      if (!countdownOptions.includes(days)) continue;
      const seenKey = `studyverse-countdown-seen:${event.id}:${keyFor(today)}`;
      try { if (window.localStorage.getItem(seenKey) === "true") continue; window.localStorage.setItem(seenKey, "true"); } catch { /* show once per mount */ }
      setCountdownNotice({ title: event.title, days });
      break;
    }
  }, [futureEvents, countdownNotice]);

  const useTicket = async () => { if (!selected) return; try { await revive.mutateAsync({ dateKey: selected }); await Promise.all([utils.calendar.dashboard.invalidate(), utils.learning.summary.invalidate()]); toast.success("お休みチケットを使いました。この日は「休」と表示され、連続学習日数が維持されます。"); } catch (error) { toast.error(error instanceof Error ? error.message : "お休みチケットを使えませんでした。"); } };
  const saveEditedEvent = async () => {
    if (!editingEvent) return;
    try { await updateEvent.mutateAsync({ calendarEventId: editingEvent.id, title: editingEvent.title.trim(), startsAt: new Date(`${selected}T${editingEvent.time}:00`) }); await utils.calendar.dashboard.invalidate(); setEditingEvent(null); toast.success("予定を更新しました。"); } catch (error) { toast.error(error instanceof Error ? error.message : "予定を更新できませんでした。"); }
  };
  const removeEvent = async (id: number) => {
    if (!window.confirm("この予定を削除しますか？")) return;
    try { await deleteEvent.mutateAsync({ calendarEventId: id }); await utils.calendar.dashboard.invalidate(); toast.success("予定を削除しました。"); } catch (error) { toast.error(error instanceof Error ? error.message : "予定を削除できませんでした。"); }
  };
  const saveEvent = async () => {
    if (!selected || !eventTitle.trim()) return toast.error("予定名を入力してください。");
    const startsAt = new Date(`${selected}T${eventTime}:00`);
    try {
      const created = await createEvent.mutateAsync({ title: eventTitle.trim(), startsAt, visibility: "personal" });
      const event = { id: Number(created.id), title: eventTitle.trim(), startsAt };
      writeCountdown(event, countdownEnabled);
      await utils.calendar.dashboard.invalidate(); setEventTitle(""); setCountdownEnabled(false);
      toast.success("予定を保存しました。");
    } catch (error) { toast.error(error instanceof Error ? error.message : "予定を保存できませんでした。"); }
  };
  const eventCountdown = (event: { id: number; title: string; startsAt: Date | string }) => {
    const target = new Date(event.startsAt); const start = new Date(); target.setHours(0, 0, 0, 0); start.setHours(0, 0, 0, 0);
    return Math.ceil((target.getTime() - start.getTime()) / 86_400_000);
  };
  return <>
    <section className="calendar-sheet-card glass-card overflow-hidden rounded-[28px] p-4"><div className="flex items-start justify-between gap-3"><div><p className="eyebrow">learning calendar</p><h2 className="mt-1 text-lg font-bold">{year}年 {month + 1}月</h2><p className="mt-1 text-xs text-slate-400">青：1分以上の学習　黄：予定　休：お休みチケット</p></div><div className="flex shrink-0 items-center gap-1"><button type="button" aria-label="前の月" onClick={() => setViewDate(current => new Date(current.getFullYear(), current.getMonth() - 1, 1))} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10"><ChevronLeft className="h-4 w-4" /></button><CalendarDays className="mx-1 h-5 w-5 text-cyan-200"/><button type="button" aria-label="次の月" onClick={() => setViewDate(current => new Date(current.getFullYear(), current.getMonth() + 1, 1))} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10"><ChevronRight className="h-4 w-4" /></button></div></div><div className="mt-4 grid grid-cols-7 text-center text-[10px] text-slate-400">{["月","火","水","木","金","土","日"].map(day => <span key={day}>{day}</span>)}</div><div className="mt-1 grid grid-cols-7 gap-1">{Array.from({ length: slots }, (_, index) => { const day = index - leading + 1; if (day < 1 || day > daysInMonth) return <span key={index} className="h-9"/>; const key = keyFor(new Date(year, month, day)); const item = dayMap.get(key); const isToday = key === todayKey; const hasStudy = (item?.focusSeconds ?? 0) >= 60; const hasEvent = Boolean(item?.events.length); const label = item?.revived ? "休" : String(day); const style = item?.revived ? "bg-slate-400/20 text-slate-200" : isToday ? "bg-cyan-400/20 text-cyan-100 ring-2 ring-cyan-300" : hasEvent ? "bg-amber-300 text-slate-950" : hasStudy ? "bg-cyan-300 text-slate-950" : "text-slate-400 hover:bg-white/10"; return <button key={key} onClick={() => { setSelected(key); setShowUpcoming(false); }} className={`mx-auto grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${style}`}>{label}</button>; })}</div>{selected && <div className="mt-4 rounded-2xl bg-slate-950/30 p-3"><p className="text-sm font-bold">{selected} の記録</p><p className="mt-2 text-xs text-slate-300">学習：{Math.floor((selectedDay?.focusSeconds ?? 0) / 60)}分　回答：{selectedDay?.answers ?? 0}問</p>{selectedDay?.events.map(event => <div key={event.id} className="mt-2 rounded-xl bg-amber-300/10 p-2"><div className="flex items-center gap-2"><p className="min-w-0 flex-1 text-xs text-amber-100">予定：{event.title}（{new Date(event.startsAt).toLocaleString("ja-JP")}）</p><button type="button" onClick={() => setEditingEvent({ id: event.id, title: event.title, time: new Date(event.startsAt).toTimeString().slice(0, 5) })} className="shrink-0 rounded-lg border border-white/15 px-2 py-1 text-[10px] font-bold">編集</button><button type="button" onClick={() => void removeEvent(event.id)} disabled={deleteEvent.isPending} className="shrink-0 rounded-lg border border-rose-200/20 px-2 py-1 text-[10px] font-bold text-rose-200">削除</button></div>{editingEvent?.id === event.id && <div className="mt-2 grid grid-cols-[minmax(0,1fr)_100px] gap-2"><input aria-label="編集する予定名" value={editingEvent.title} onChange={e => setEditingEvent(current => current ? { ...current, title: e.target.value } : current)} className="min-w-0 rounded-lg border border-white/12 bg-slate-950/35 px-2 py-2 text-xs"/><input aria-label="編集する予定時刻" type="time" value={editingEvent.time} onChange={e => setEditingEvent(current => current ? { ...current, time: e.target.value } : current)} className="rounded-lg border border-white/12 bg-slate-950/35 px-2 py-2 text-xs"/><button type="button" onClick={() => void saveEditedEvent()} disabled={updateEvent.isPending} className="col-span-2 rounded-lg bg-cyan-300 py-2 text-xs font-bold text-slate-950">保存</button></div>}</div>)}<div className="mt-3 border-t border-white/10 pt-3"><p className="text-xs font-bold text-cyan-100">この日に予定を追加</p><div className="mt-2 grid grid-cols-[minmax(0,1fr)_110px] gap-2"><input aria-label="予定名" value={eventTitle} onChange={event => setEventTitle(event.target.value)} placeholder="予定名" className="min-w-0 rounded-lg border border-white/12 bg-slate-950/35 px-2 py-2 text-xs" /><input aria-label="予定時刻" type="time" value={eventTime} onChange={event => setEventTime(event.target.value)} className="w-full rounded-lg border border-white/12 bg-slate-950/35 px-2 py-2 text-xs" /></div><label className="mt-3 flex items-center gap-2 rounded-lg border border-cyan-200/15 bg-cyan-300/5 p-2 text-xs font-bold text-cyan-100"><input type="checkbox" checked={countdownEnabled} onChange={event => setCountdownEnabled(event.target.checked)} />カウントダウンを表示する</label><p className="mt-1 text-[10px] text-slate-400">2週間前・1週間前・5〜1日前に通知します。</p><button type="button" onClick={() => void saveEvent()} disabled={createEvent.isPending} className="mt-2 w-full rounded-lg bg-cyan-300 py-2 text-xs font-bold text-slate-950 disabled:opacity-50">{createEvent.isPending ? "保存しています…" : "予定を保存"}</button></div>{!selectedDay?.revived && <button disabled={revive.isPending || !(dashboard.data?.revivalTickets ?? 0)} onClick={() => void useTicket()} className="mt-3 rounded-lg border border-amber-200/25 px-3 py-2 text-xs font-bold text-amber-100 disabled:opacity-40"><RotateCcw className="mr-1 inline h-3.5 w-3.5"/>お休みチケットを使う（残り {dashboard.data?.revivalTickets ?? 0}枚）</button>}</div>}<button onClick={() => { setShowUpcoming(value => !value); setSelected(null); }} className="mt-4 w-full rounded-xl border border-white/12 py-3 text-xs font-bold">今後の予定を{showUpcoming ? "閉じる" : "見る"}</button>{showUpcoming && <div className="mt-3 space-y-2">{futureEvents.length ? futureEvents.map(event => <div key={event.id} className="rounded-xl bg-amber-300/10 p-3 text-xs"><b>{event.title}</b><span className="ml-2 text-slate-400">{new Date(event.startsAt).toLocaleString("ja-JP")}</span>{readCountdown(event) && <span className="ml-2 text-cyan-200">（あと{eventCountdown(event)}日）</span>}</div>) : <p className="rounded-xl bg-slate-950/30 p-3 text-xs text-slate-400">今後の予定はありません。</p>}</div>}</section>
    {countdownNotice && createPortal(<div className="fixed inset-0 z-[90] grid place-items-center bg-blue-600 p-6 text-white" role="dialog" aria-modal="true" aria-label="予定のカウントダウン"><section className="w-full max-w-2xl text-center"><button type="button" onClick={() => setCountdownNotice(null)} className="absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-xl bg-white/15" aria-label="カウントダウンを閉じる"><X className="h-5 w-5"/></button><p className="text-xl font-bold tracking-widest">カウントダウン</p><h2 className="mt-8 text-4xl font-black leading-tight sm:text-6xl">{countdownNotice.title}</h2><p className="mt-6 text-3xl font-extrabold sm:text-5xl">{countdownNotice.days === 0 ? "本日" : `あと${countdownNotice.days}日`}</p><button type="button" onClick={() => setCountdownNotice(null)} className="mt-12 rounded-2xl bg-white px-12 py-4 text-lg font-black text-blue-700 shadow-xl">わかった</button></section></div>, document.body)}
  </>;
}
