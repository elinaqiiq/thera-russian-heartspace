import { describe, expect, it } from 'vitest';
import { foodInputSchema, localDate, sleepInputSchema, sleepMinutes } from '@/lib/daily-journal';
import { resolveTheme, themeBootstrap } from '@/lib/theme';

describe('Личный дневник', () => {
  it('использует локальную дату, а не UTC', () => {
    const local = new Date(2026, 10, 29, 0, 5);
    expect(localDate(local)).toBe('2026-11-29');
  });
  it('сохраняет фактические часы и минуты без округления', () => {
    expect(sleepMinutes(7, 35)).toBe(455);
    expect(sleepInputSchema.parse({ entry_date: '2026-11-29', duration_minutes: 455 }).duration_minutes).toBe(455);
    expect(() => sleepMinutes(7, 60)).toThrow();
    expect(() => sleepMinutes(24, 1)).toThrow();
  });
  it('проверяет реальные календарные даты на сервере', () => {
    expect(sleepInputSchema.safeParse({ entry_date: '2026-02-30', duration_minutes: 400 }).success).toBe(false);
    expect(sleepInputSchema.safeParse({ entry_date: '2028-02-29', duration_minutes: 400 }).success).toBe(true);
  });
  it('принимает питание со временем или приёмом пищи и свободным текстом', () => {
    const entry = { entry_date: '2026-11-29', entry_time: null, meal: 'Завтрак', note: 'Хлеб и чай' };
    expect(foodInputSchema.parse(entry).note).toBe('Хлеб и чай');
    expect(foodInputSchema.safeParse({ ...entry, meal: '', entry_time: '09:15' }).success).toBe(true);
    expect(foodInputSchema.safeParse({ ...entry, meal: '' }).success).toBe(false);
    expect(foodInputSchema.safeParse({ ...entry, note: ' ' }).success).toBe(false);
    expect(foodInputSchema.safeParse({ ...entry, entry_time: '25:10' }).success).toBe(false);
  });
});
describe('Тема', () => {
  it('по умолчанию тёмная, светлая только по сохранённому выбору', () => {
    expect(resolveTheme(null)).toBe('dark');
    expect(resolveTheme('invalid')).toBe('dark');
    expect(resolveTheme('light')).toBe('light');
  });
  it('применяет сохранённую тему синхронно и выдерживает недоступное хранилище', () => {
    const doc = { documentElement: { dataset: { theme: '' } } };
    const run = new Function('document', 'localStorage', themeBootstrap);
    run(doc, { getItem: () => 'light' });
    expect(doc.documentElement.dataset.theme).toBe('light');
    run(doc, { getItem: () => { throw new Error('blocked'); } });
    expect(doc.documentElement.dataset.theme).toBe('dark');
  });
});