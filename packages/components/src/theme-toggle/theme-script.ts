export type ThemeChoice = 'light' | 'dark' | 'system';

const BODY = `var d=document,r=d.documentElement,m=matchMedia('(prefers-color-scheme: dark)'),c;
function g(){try{c=localStorage.getItem(k)}catch(e){c=null}if(!/^(light|dark|system)$/.test(c))c=f}
function a(){r.setAttribute('data-theme',c==='system'?(m.matches?'dark':'light'):c);r.setAttribute('data-theme-choice',c);d.querySelectorAll('[data-krate-theme] input').forEach(function(i){i.checked=i.value===c})}
g();a();
m.addEventListener('change',a);
addEventListener('storage',function(e){if(e.key===k||e.key===null){g();a()}});
d.addEventListener('change',function(e){var i=e.target;if(i.closest&&i.closest('[data-krate-theme]')){c=i.value;try{localStorage.setItem(k,c)}catch(x){}a()}});
d.addEventListener('DOMContentLoaded',a);
addEventListener('krate:navigate-end',a)`;

export function themeScript(storageKey: string, defaultTheme: ThemeChoice): string {
  const key = JSON.stringify(storageKey).replace(/</g, '\\u003c');
  return `(function(k,f){${BODY}})(${key},${JSON.stringify(defaultTheme)})`;
}
