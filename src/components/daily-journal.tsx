import { useState, type FormEvent, type ReactNode } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useQueryClient, useSuspenseInfiniteQuery } from '@tanstack/react-query';
import { Save, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getSleep, getFood, saveSleep, saveFood, deleteSleep, deleteFood } from '@/lib/daily-journal.functions';
import { displayDate, localDate, sleepMinutes, sleepInputSchema, foodInputSchema } from '@/lib/daily-journal';

function HistoryItem({ date, details, busy, onEdit, onDelete }: { date: string; details: ReactNode; busy: boolean; onEdit: () => void; onDelete: () => Promise<boolean> }) {
  const [confirm, setConfirm] = useState(false);
  return <article className="soft-card p-5">
    <div className="flex items-start justify-between gap-3">
      <time dateTime={date} className="text-sm font-semibold">{displayDate(date)}</time>
      <div className="flex shrink-0 gap-1">
        <Button type="button" size="icon" variant="ghost" title="Исправить запись" aria-label="Исправить запись" disabled={busy} onClick={onEdit}><Pencil /></Button>
        <Button type="button" size="icon" variant="ghost" title="Удалить запись" aria-label="Удалить запись" disabled={busy} onClick={() => setConfirm(true)}><Trash2 /></Button>
      </div>
    </div>
    <div className="mt-3 break-words text-sm leading-7">{details}</div>
    {confirm && <div className="mt-4 flex flex-wrap items-center gap-2"><span className="text-sm">Удалить навсегда?</span><Button type="button" size="sm" variant="destructive" disabled={busy} onClick={() => { void onDelete().then((deleted) => { if (deleted) setConfirm(false); }); }}>Удалить</Button><Button type="button" size="sm" variant="ghost" disabled={busy} onClick={() => setConfirm(false)}>Отмена</Button></div>}
  </article>;
}
function Layout({ form, history, status, next }: { form: ReactNode; history: ReactNode; status: string; next: ReactNode }) {
  return <><div className="grid gap-10 lg:grid-cols-2"><div>{form}<p className="mt-5 text-xs leading-6 text-muted-foreground">Записи доступны только в твоём аккаунте. Они не передаются ИИ или психологам.</p></div><section><h3 className="mb-6 text-xl font-semibold">История по датам</h3><div className="space-y-4">{history}</div>{next}</section></div><p className="mt-5 text-sm text-accent" role="status">{status}</p></>;
}
export function SleepJournal({ userId }: { userId: string }) {
  const key = ['sleep-journal', userId];
  const query = useSuspenseInfiniteQuery({ queryKey: key, queryFn: ({ pageParam }) => getSleep({ data: { page: pageParam } }), initialPageParam: 0, getNextPageParam: (last, pages) => last.length === 50 ? pages.length : undefined });
  const client = useQueryClient();
  const save = useServerFn(saveSleep); const remove = useServerFn(deleteSleep);
  const [date, setDate] = useState(() => localDate());
  const [hours, setHours] = useState(''); const [minutes, setMinutes] = useState('0');
  const [id, setId] = useState<string | null>(null); const [busy, setBusy] = useState(false); const [status, setStatus] = useState('');
  const entries = query.data.pages.flat();
  const reset = () => { setId(null); setDate(localDate()); setHours(''); setMinutes('0'); };
  async function submit(event: FormEvent) {
    event.preventDefault(); setStatus('');
    let data;
    try { data = sleepInputSchema.parse({ ...(id ? { id } : {}), entry_date: date, duration_minutes: sleepMinutes(Number(hours), Number(minutes)) }); }
    catch { setStatus('Проверь дату, часы и минуты сна.'); return; }
    setBusy(true);
    try { await save({ data }); reset(); await client.invalidateQueries({ queryKey: key }); setStatus('Запись сна сохранена'); }
    catch { setStatus('Не удалось сохранить сон. При исправлении дата не должна совпадать с другой записью. Попробуй ещё раз.'); }
    finally { setBusy(false); }
  }
  async function deleteOne(entryId: string) {
    setBusy(true); setStatus('');
    try { await remove({ data: { id: entryId } }); if (id === entryId) reset(); await client.invalidateQueries({ queryKey: key }); setStatus('Запись удалена'); return true; }
    catch { setStatus('Не удалось удалить запись. Попробуй ещё раз.'); return false; }
    finally { setBusy(false); }
  }
  return <Layout status={status} form={<form onSubmit={submit} className="space-y-5" aria-label="Запись сна">
    <h3 className="text-xl font-semibold">{id ? 'Исправить сон' : 'Новая запись сна'}</h3>
    <label className="block text-sm">Дата<input className="field mt-2" type="date" required value={date} disabled={busy} onChange={e => setDate(e.target.value)} /></label>
    <fieldset disabled={busy}><legend className="mb-2 text-sm">Фактический сон</legend><div className="grid grid-cols-2 gap-3">
      <label className="text-sm">Часы<input type="number" className="field mt-2" min={0} max={24} step={1} required value={hours} onChange={e => setHours(e.target.value)} /></label>
      <label className="text-sm">Минуты<input type="number" className="field mt-2" min={0} max={59} step={1} required value={minutes} onChange={e => setMinutes(e.target.value)} /></label>
    </div></fieldset>
    <p className="text-xs text-muted-foreground">Одна запись на дату. Повторное сохранение за эту дату заменит длительность сна.</p>
    <div className="flex flex-wrap gap-2"><Button variant="hero" disabled={busy}><Save />{busy ? 'Сохраняем…' : 'Сохранить сон'}</Button>{id && <Button type="button" variant="outline" disabled={busy} onClick={reset}>Отмена</Button>}</div>
  </form>} history={entries.length ? entries.map(entry => <HistoryItem key={entry.id} date={entry.entry_date} busy={busy} details={<p>{Math.floor(entry.duration_minutes / 60)} ч {entry.duration_minutes % 60} мин</p>} onEdit={() => { setId(entry.id); setDate(entry.entry_date); setHours(String(Math.floor(entry.duration_minutes / 60))); setMinutes(String(entry.duration_minutes % 60)); setStatus(''); }} onDelete={() => deleteOne(entry.id)} />) : <p className="py-6 text-sm text-muted-foreground">Здесь появятся твои записи сна.</p>} next={query.hasNextPage && <Button type="button" className="mt-5" variant="outline" disabled={query.isFetchingNextPage || busy} onClick={() => { void query.fetchNextPage(); }}>Показать ещё</Button>} />;
}
export function FoodJournal({ userId }: { userId: string }) {
  const key = ['food-journal', userId];
  const query = useSuspenseInfiniteQuery({ queryKey: key, queryFn: ({ pageParam }) => getFood({ data: { page: pageParam } }), initialPageParam: 0, getNextPageParam: (last, pages) => last.length === 50 ? pages.length : undefined });
  const client = useQueryClient(); const save = useServerFn(saveFood); const remove = useServerFn(deleteFood);
  const [date, setDate] = useState(() => localDate()); const [time, setTime] = useState(''); const [meal, setMeal] = useState(''); const [note, setNote] = useState('');
  const [id, setId] = useState<string | null>(null); const [busy, setBusy] = useState(false); const [status, setStatus] = useState('');
  const entries = query.data.pages.flat();
  const reset = () => { setId(null); setDate(localDate()); setTime(''); setMeal(''); setNote(''); };
  async function submit(event: FormEvent) {
    event.preventDefault(); setStatus('');
    const result = foodInputSchema.safeParse({ ...(id ? { id } : {}), entry_date: date, entry_time: time || null, meal, note });
    if (!result.success) { setStatus('Проверь дату, укажи время или приём пищи и напиши, что ты ел(а) или пил(а).'); return; }
    setBusy(true);
    try { await save({ data: result.data }); reset(); await client.invalidateQueries({ queryKey: key }); setStatus('Запись питания сохранена'); }
    catch { setStatus('Не удалось сохранить питание. Попробуй ещё раз.'); }
    finally { setBusy(false); }
  }
  async function deleteOne(entryId: string) {
    setBusy(true); setStatus('');
    try { await remove({ data: { id: entryId } }); if (id === entryId) reset(); await client.invalidateQueries({ queryKey: key }); setStatus('Запись удалена'); return true; }
    catch { setStatus('Не удалось удалить запись. Попробуй ещё раз.'); return false; }
    finally { setBusy(false); }
  }
  return <Layout status={status} form={<form onSubmit={submit} className="space-y-5" aria-label="Запись питания">
    <h3 className="text-xl font-semibold">{id ? 'Исправить питание' : 'Новая запись питания'}</h3>
    <label className="block text-sm">Дата<input className="field mt-2" type="date" required disabled={busy} value={date} onChange={e => setDate(e.target.value)} /></label>
    <label className="block text-sm">Время<input className="field mt-2" type="time" disabled={busy} value={time} onChange={e => setTime(e.target.value)} /></label>
    <label className="block text-sm">Приём пищи<input className="field mt-2" maxLength={100} placeholder="Например, завтрак" disabled={busy} value={meal} onChange={e => setMeal(e.target.value)} /></label>
    <label className="block text-sm">Что ты ел(а) или пил(а)?<textarea className="field mt-2 min-h-32" required maxLength={3000} rows={4} disabled={busy} value={note} onChange={e => setNote(e.target.value)} /></label>
    <div className="flex flex-wrap gap-2"><Button variant="hero" disabled={busy}><Save />{busy ? 'Сохраняем…' : 'Сохранить питание'}</Button>{id && <Button type="button" variant="outline" disabled={busy} onClick={reset}>Отмена</Button>}</div>
  </form>} history={entries.length ? entries.map(entry => <HistoryItem key={entry.id} date={entry.entry_date} busy={busy} details={<><p className="text-muted-foreground">{[entry.entry_time?.slice(0, 5), entry.meal].filter(Boolean).join(' · ')}</p><p className="whitespace-pre-wrap">{entry.note}</p></>} onEdit={() => { setId(entry.id); setDate(entry.entry_date); setTime(entry.entry_time?.slice(0, 5) ?? ''); setMeal(entry.meal); setNote(entry.note); setStatus(''); }} onDelete={() => deleteOne(entry.id)} />) : <p className="py-6 text-sm text-muted-foreground">Здесь появятся твои записи питания.</p>} next={query.hasNextPage && <Button type="button" className="mt-5" variant="outline" disabled={query.isFetchingNextPage || busy} onClick={() => { void query.fetchNextPage(); }}>Показать ещё</Button>} />;
}