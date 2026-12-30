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

/* Analytics: set GA4_ID or CLARITY_ID after creating the property/project.
   Nothing loads until an ID is set AND the visitor accepts. Events queue
   in window.dataLayer either way so enquiry/CTA clicks are never lost. */
(()=>{'use strict';
 const GA4_ID='G-702ZQ97XWP',CLARITY_ID='';
 window.dataLayer=window.dataLayer||[];
 const track=(name,params)=>{window.dataLayer.push(Object.assign({event:name},params||{}));if(window.gtag)window.gtag('event',name,params||{});};
 window.fxTrack=track;
 document.addEventListener('fx:enquiry-sent',e=>track('generate_lead',{service:(e.detail||{}).service||''}));
 document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href')||'';
  if(h.includes('service=audit'))track('audit_cta_click',{page:location.pathname});
  else if(h.startsWith('https://wa.me/'))track('whatsapp_click',{page:location.pathname});
  else if(h.startsWith('mailto:'))track('email_click',{page:location.pathname});
  else if(h==='/contact/'||h.startsWith('/contact/?'))track('contact_click',{page:location.pathname});});
 if(!GA4_ID&&!CLARITY_ID)return;
 const load=()=>{if(GA4_ID){const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+GA4_ID;document.head.appendChild(s);window.gtag=function(){window.dataLayer.push(arguments)};window.gtag('js',new Date());window.gtag('config',GA4_ID,{anonymize_ip:true});}
  if(CLARITY_ID){window.clarity=window.clarity||function(){(window.clarity.q=window.clarity.q||[]).push(arguments)};const s=document.createElement('script');s.async=true;s.src='https://www.clarity.ms/tag/'+CLARITY_ID;document.head.appendChild(s);}};
 let consent=null;try{consent=localStorage.getItem('fx-analytics-consent')}catch(e){}
 if(consent==='granted'){load();return;}
 if(consent==='denied')return;
 const bar=document.createElement('div');bar.setAttribute('role','region');bar.setAttribute('aria-label','Analytics consent');
 bar.style.cssText='position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:520px;margin:auto;background:#141126;color:#f8f7ff;border:1px solid rgba(167,139,250,.5);border-radius:16px;padding:16px;font:14px/1.5 system-ui,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.35)';
 bar.innerHTML='<p style="margin:0 0 12px">We use analytics to see which pages help visitors enquire. No ads, no selling data. <a href="/legal/cookies.html" style="color:#67e8f9">Cookie policy</a></p>';
 const yes=document.createElement('button');yes.textContent='Accept analytics';yes.style.cssText='background:#7c3aed;color:#fff;border:0;border-radius:999px;padding:9px 16px;font-weight:700;cursor:pointer;margin-right:8px';
 const no=document.createElement('button');no.textContent='No thanks';no.style.cssText='background:transparent;color:#f8f7ff;border:1px solid rgba(255,255,255,.4);border-radius:999px;padding:9px 16px;cursor:pointer';
 const done=v=>{try{localStorage.setItem('fx-analytics-consent',v)}catch(e){}bar.remove();if(v==='granted')load();};
 yes.onclick=()=>done('granted');no.onclick=()=>done('denied');bar.append(yes,no);document.body.appendChild(bar);
})();
