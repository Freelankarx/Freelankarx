/* Freelankarx canonical mobile menu and footer year */
(()=>{'use strict';
 const toggle=document.querySelector('.fx-menu'),nav=document.querySelector('.fx-nav');
 if(toggle&&nav){
  const close=()=>{nav.classList.remove('is-open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open navigation');toggle.textContent='\u2630'};
  toggle.addEventListener('click',()=>{const open=!nav.classList.contains('is-open');nav.classList.toggle('is-open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');toggle.textContent=open?'\u00d7':'\u2630'});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  document.addEventListener('click',e=>{if(nav.classList.contains('is-open')&&!e.target.closest('.fx-header'))close()});
 }
 document.querySelectorAll('[data-fx-year]').forEach(el=>{el.textContent=String(new Date().getFullYear())});
})();
