export const THEME_KEY = 'therapyai-theme';
export type Theme = 'dark' | 'light';
export function resolveTheme(value: string | null): Theme {
  return value === 'light' ? 'light' : 'dark';
}
// Synchronous head script: executed before styles/body paint; storage is optional.
export const themeBootstrap = `(()=>{let t='dark';try{if(localStorage.getItem('${THEME_KEY}')==='light')t='light'}catch{}document.documentElement.dataset.theme=t})()`;