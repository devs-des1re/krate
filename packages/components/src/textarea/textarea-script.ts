export const TEXTAREA_SCRIPT = `(function(){var d=document,native=window.CSS&&CSS.supports('field-sizing','content');
function u(t){if(!native&&t.hasAttribute('data-autogrow')){t.style.height='auto';t.style.height=t.scrollHeight+t.offsetHeight-t.clientHeight+'px'}
var c=t.getAttribute('data-count'),e=c&&d.getElementById(c);
if(e)[].forEach.call(e.childNodes,function(n){if(n.nodeType===3)n.nodeValue=t.value.length+(t.maxLength>0?' / '+t.maxLength:'')})}
function all(){[].forEach.call(d.querySelectorAll('textarea[data-autogrow],textarea[data-count]'),u)}
d.addEventListener('input',function(e){if(e.target.localName==='textarea')u(e.target)});
d.addEventListener('reset',function(){setTimeout(all)});
d.addEventListener('DOMContentLoaded',all);
addEventListener('krate:navigate-end',all)})()`;
