/* Freelankarx shared reveal and interaction polish */
(()=>{'use strict';
 const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const targets='.section-head,.service-card,.audience-card,.process-grid article,.featured-work,.studio-principles>div,.page-section-head,.service-detail,.engagement-card,.support-item,.about-panel,.principle,.founder-card,.case-study,.contact-option,.contact-form-panel,.faq-item,.price-table-wrap,.insight-card,.resource-card,.page-cta .container';
 const nodes=[...document.querySelectorAll(targets)];
 if(reduce||!('IntersectionObserver'in window)){nodes.forEach(n=>n.classList.add('is-visible'));return}
 const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(!entry.isIntersecting)return;entry.target.classList.add('is-visible');observer.unobserve(entry.target)})},{threshold:.10,rootMargin:'0px 0px -36px 0px'});
 nodes.forEach((node,index)=>{node.classList.add('fx-reveal');const siblingIndex=[...node.parentElement.children].filter(el=>el.matches(targets)).indexOf(node);node.style.setProperty('--fx-delay',Math.min(Math.max(siblingIndex,0),4)*85+'ms');observer.observe(node)});
})();