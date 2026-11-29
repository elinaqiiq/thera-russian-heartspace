import { z } from 'zod';

export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}, 'Укажи существующую дату');
export const sleepInputSchema = z.object({
  id: z.string().uuid().optional(),
  entry_date: dateSchema,
  duration_minutes: z.number().int().min(0).max(1440),
});
export const foodInputSchema = z.object({
  id: z.string().uuid().optional(),
  entry_date: dateSchema,
  entry_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).nullable(),
  meal: z.string().trim().max(100),
  note: z.string().trim().min(1).max(3000),
}).refine(v => Boolean(v.entry_time || v.meal), 'Укажи время или приём пищи');
export const journalPageSchema = z.object({ page: z.number().int().min(0).max(100000).default(0) });
export const journalIdSchema = z.object({ id: z.string().uuid() });
export function sleepMinutes(hours: number, minutes: number) {
  if (!Number.isInteger(hours) || !Number.isInteger(minutes) || hours < 0 || minutes < 0 || minutes > 59 || hours * 60 + minutes > 1440) throw new Error('Проверь часы и минуты');
  return hours * 60 + minutes;
}
export function displayDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}