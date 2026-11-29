import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { foodInputSchema, sleepInputSchema, journalIdSchema, journalPageSchema } from './daily-journal';

const privateResponse = () => setResponseHeader('Cache-Control', 'private, no-store');
export const getSleep = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).inputValidator(journalPageSchema).handler(async ({ data, context }) => {
  privateResponse();
  const { data: entries, error } = await context.supabase.from('sleep_entries').select('id, entry_date, duration_minutes').eq('user_id', context.userId).order('entry_date', { ascending: false }).range(data.page * 50, data.page * 50 + 49);
  if (error) throw new Error('Не удалось загрузить записи сна');
  return entries;
});
export const getFood = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).inputValidator(journalPageSchema).handler(async ({ data, context }) => {
  privateResponse();
  const { data: entries, error } = await context.supabase.from('food_entries').select('id, entry_date, entry_time, meal, note').eq('user_id', context.userId).order('entry_date', { ascending: false }).order('entry_time', { ascending: false, nullsFirst: false }).order('created_at', { ascending: false }).order('id', { ascending: false }).range(data.page * 50, data.page * 50 + 49);
  if (error) throw new Error('Не удалось загрузить записи питания');
  return entries;
});
export const saveSleep = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(sleepInputSchema).handler(async ({ data, context }) => {
  privateResponse();
  const { id, ...values } = data;
  const table = context.supabase.from('sleep_entries');
  const result = id
    ? await table.update(values).eq('id', id).eq('user_id', context.userId).select('id').single()
    : await table.upsert({ ...values, user_id: context.userId }, { onConflict: 'user_id,entry_date' }).select('id').single();
  if (result.error) throw new Error('Не удалось сохранить сон. Для каждой даты можно сохранить одну запись.');
  return { id: result.data.id };
});
export const saveFood = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(foodInputSchema).handler(async ({ data, context }) => {
  privateResponse();
  const { id, ...values } = data;
  const table = context.supabase.from('food_entries');
  const result = id
    ? await table.update(values).eq('id', id).eq('user_id', context.userId).select('id').single()
    : await table.insert({ ...values, user_id: context.userId }).select('id').single();
  if (result.error) throw new Error('Не удалось сохранить запись питания');
  return { id: result.data.id };
});
export const deleteSleep = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(journalIdSchema).handler(async ({ data, context }) => {
  privateResponse();
  const result = await context.supabase.from('sleep_entries').delete().eq('id', data.id).eq('user_id', context.userId).select('id').single();
  if (result.error) throw new Error('Не удалось удалить запись');
  return { ok: true };
});
export const deleteFood = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(journalIdSchema).handler(async ({ data, context }) => {
  privateResponse();
  const result = await context.supabase.from('food_entries').delete().eq('id', data.id).eq('user_id', context.userId).select('id').single();
  if (result.error) throw new Error('Не удалось удалить запись');
  return { ok: true };
});