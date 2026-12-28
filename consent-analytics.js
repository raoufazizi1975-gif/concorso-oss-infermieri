/* ConcorsoCare Google tag - solo dopo consenso analytics */
(function(){
'use strict';
var TAG_ID='GTM-KFQFLJ43', GA_ID='G-JYW76DMZ04', KEY='cc-consenso-analytics-v1', loaded=false;
window.dataLayer=window.dataLayer||[];
function gtag(){window.dataLayer.push(arguments);}
window.gtag=window.gtag||gtag;
gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});
function scelta(){try{return localStorage.getItem(KEY);}catch(e){return null;}}
function salva(v){try{localStorage.setItem(KEY,v);}catch(e){}}
function carica(){
 if(loaded) return; loaded=true;
 gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 var s=document.createElement('script'); s.async=true; s.src='https://www.googletagmanager.com/gtm.js?id='+TAG_ID; document.head.appendChild(s);
 var g=document.createElement('script'); g.async=true; g.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID; document.head.appendChild(g);
 gtag('js',new Date()); gtag('config',GA_ID);
 document.addEventListener('click',function(e){
   var a=e.target.closest&&e.target.closest('a[href^="#"],a[href$=".html"]'); if(!a)return;
   var dest=(a.getAttribute('href')||'').split('?')[0].slice(0,80);
   if(dest) gtag('event','apertura_sezione',{sezione:dest});
 },true);
}
function banner(){
 var old=document.getElementById('cc-cookie-banner'); if(old)old.remove();
 var b=document.createElement('section'); b.id='cc-cookie-banner'; b.setAttribute('role','dialog'); b.setAttribute('aria-label','Scelta cookie statistici');
 b.innerHTML='<div><strong>Cookie statistici</strong><p>Usiamo Google Tag solo se accetti, per capire visite e sezioni usate. CV, storie, risposte quiz e dati personali non vengono inviati a Google. Puoi rifiutare e usare tutto il sito.</p></div><div class="cc-cookie-azioni"><button type="button" id="cc-cookie-rifiuta">Rifiuta</button><button type="button" id="cc-cookie-accetta">Accetta statistiche</button><a href="cookie.html">Dettagli</a></div>';
 document.body.appendChild(b);
 document.getElementById('cc-cookie-accetta').onclick=function(){salva('granted');b.remove();carica();mostraGestisci();};
 document.getElementById('cc-cookie-rifiuta').onclick=function(){salva('denied');b.remove();mostraGestisci();};
}
function mostraGestisci(){
 if(document.getElementById('cc-cookie-gestisci'))return;
 var m=document.createElement('button');m.id='cc-cookie-gestisci';m.type='button';m.textContent='Gestisci cookie';
 m.onclick=function(){banner();};document.body.appendChild(m);
}
function init(){var v=scelta(); if(v==='granted'){carica();mostraGestisci();} else if(v==='denied'){mostraGestisci();} else banner();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
