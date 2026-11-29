import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { resolveTheme, THEME_KEY, type Theme } from '@/lib/theme';

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('dark');
  useEffect(() => {
    setTheme(resolveTheme(document.documentElement.dataset['theme'] ?? null));
    const sync = (event: StorageEvent) => {
      if (event.key !== THEME_KEY && event.key !== null) return;
      const next = resolveTheme(event.newValue);
      document.documentElement.dataset['theme'] = next;
      setTheme(next);
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  const label = theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему';
  return <Button type="button" variant="ghost" size="icon" className="size-11 shrink-0" aria-label={label} title={label} onClick={() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset['theme'] = next;
    setTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch { /* Theme still works without storage. */ }
  }}>{theme === 'dark' ? <Sun /> : <Moon />}</Button>;
}