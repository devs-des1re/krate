const BODY = `var d=document,r=d.documentElement,C='data-sidebar-collapsed',O='data-sidebar-open',v,back;
try{v=localStorage.getItem(k)}catch(e){}
if(v==='1'||v!=='0'&&f)r.setAttribute(C,'');
function q(s){return d.querySelector('[data-krate-sidebar] '+s)}
function s(){var c=q('[data-sidebar-collapse]'),m=q('[data-sidebar-menu]'),p=q('[data-sidebar-panel]'),o=r.hasAttribute(O);
if(c)c.setAttribute('aria-expanded',String(!r.hasAttribute(C)));
if(m)m.setAttribute('aria-expanded',String(o));
if(p)['role','aria-modal','aria-label'].forEach(function(n,i){o?p.setAttribute(n,['dialog','true',p.getAttribute('data-label')][i]):p.removeAttribute(n)})}
function open(o){if(o===r.hasAttribute(O))return;r.toggleAttribute(O,o);s();if(o){back=d.activeElement;var c=q('[data-sidebar-close]');c&&c.focus()}else if(back){back.isConnected&&back.focus();back=null}}
d.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
if(t.closest('[data-sidebar-collapse]')){var c=r.toggleAttribute(C);try{localStorage.setItem(k,c?'1':'0')}catch(x){}s()}
else if(t.closest('[data-sidebar-menu]'))open(true);
else if(r.hasAttribute(O)){if(!t.closest('[data-sidebar-panel]')){e.preventDefault();e.stopPropagation();open(false)}else if(t.closest('[data-sidebar-close],a[href]'))open(false)}},true);
d.addEventListener('keydown',function(e){if(!r.hasAttribute(O))return;
if(e.key==='Escape')open(false);
else if(e.key==='Tab'){var p=q('[data-sidebar-panel]'),l=p?[].filter.call(p.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]'),function(x){return !x.disabled&&x.tabIndex>=0&&x.getClientRects().length}):[],a=l[0],z=l[l.length-1],h=d.activeElement;
if(!a)return;
if(!p.contains(h)||h===(e.shiftKey?a:z)){e.preventDefault();(e.shiftKey?z:a).focus()}}});
matchMedia('(min-width: 768px)').addEventListener('change',function(e){if(e.matches)open(false)});
d.addEventListener('DOMContentLoaded',s);
addEventListener('krate:navigate-end',function(){open(false);s()})`;

export function sidebarScript(storageKey: string, collapsed: boolean): string {
  return `(function(k,f){${BODY}})(${JSON.stringify(storageKey).replace(/</g, '\\u003c')},${collapsed})`;
}
