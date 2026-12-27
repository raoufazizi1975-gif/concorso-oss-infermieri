(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
/* Solo URL http/https o ancore interne: esc() da solo non blocca "javascript:". */
function safeUrl(u){u=String(u||"").trim();return /^(https?:\/\/|#|\/)/i.test(u)?u:"#"}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
/* Domanda valida: testo, almeno 2 opzioni, indice corretto dentro le opzioni.
   Le domande malformate vengono scartate invece di rompere quiz/simulazione. */
function domandaValida(q){
  return !!q&&typeof q.domanda==="string"&&q.domanda.trim()&&Array.isArray(q.opzioni)&&q.opzioni.length>=2&&
    q.opzioni.every(function(o){return typeof o==="string"})&&
    Number.isInteger(q.corretta)&&q.corretta>=0&&q.corretta<q.opzioni.length;
}
function bancaValida(lista){return (Array.isArray(lista)?lista:[]).filter(domandaValida)}
/* Copia della domanda con opzioni mescolate (posizione corretta non memorizzabile).
   lettereOriginali conserva la lettera della traccia ufficiale (concorsi veri). */
function mescolaOpzioni(q){
  var ordine=shuffle(q.opzioni.map(function(_,i){return i}));
  var copia={};for(var k in q)copia[k]=q[k];
  copia.opzioni=ordine.map(function(i){return q.opzioni[i]});
  copia.lettereOriginali=ordine;
  copia.corretta=ordine.indexOf(q.corretta);
  return copia;
}

var BANCHE={OSS:bancaValida(window.DOMANDE_OSS),Infermieri:bancaValida(window.DOMANDE_INFERMIERI)};
var VERI=(Array.isArray(window.DOMANDE_CONCORSI_VERI)?window.DOMANDE_CONCORSI_VERI:[])
  .filter(function(q){return !!q&&typeof q.domanda==="string"&&Array.isArray(q.opzioni)&&q.opzioni.length>=2})
  .map(function(q){
    /* Una domanda "verificata" senza chiave valida va trattata come da verificare:
       mai assegnare punteggio con una chiave assente o fuori range. */
    return (q.verificata&&!domandaValida(q))?Object.assign({},q,{verificata:false,corretta:null}):q;
  });
var CONCORSI=Array.isArray(window.CONCORSI_VERI)?window.CONCORSI_VERI:[];

/* Contatori veri dai dati (ogni elemento è opzionale: niente crash se manca) */
function setText(id,testo){var el=$(id);if(el)el.textContent=testo}
setText("stat-domande",(BANCHE.OSS.length+BANCHE.Infermieri.length+VERI.length));
setText("stat-veri",VERI.length);
setText("stat-lezioni",(Array.isArray(window.LEZIONI)?window.LEZIONI:[]).length);
setText("count-oss",BANCHE.OSS.length+" domande disponibili");
setText("count-infermieri",BANCHE.Infermieri.length+" domande disponibili");
setText("anno",new Date().getFullYear());

/* Lezioni: l.testo è HTML dei nostri dati (formattazione voluta), il resto è escapato. */
var ll=$("lezioni-list");
if(ll)(Array.isArray(window.LEZIONI)?window.LEZIONI:[]).forEach(function(l){
  if(!l)return;
  var d=document.createElement("details");d.className="lesson";
  d.innerHTML="<summary>"+esc(l.percorso)+" — "+esc(l.titolo)+"</summary><div>"+(typeof l.testo==="string"?l.testo:"")+"</div>";
  ll.appendChild(d);
});

/* Materie */
function materie(percorso){
  var set={};(BANCHE[percorso]||[]).forEach(function(q){if(q.materia)set[q.materia]=1});return Object.keys(set).sort();
}
function fillMaterie(){
  var sel=$("quiz-materia"),percorso=$("quiz-percorso");
  if(!sel||!percorso)return;
  var precedente=sel.value;
  sel.innerHTML='<option value="">Tutte le materie</option>';
  materie(percorso.value).forEach(function(m){var o=document.createElement("option");o.value=m;o.textContent=m;sel.appendChild(o)});
  /* Se la materia scelta esiste ancora nel nuovo percorso, la manteniamo. */
  if(precedente&&materie(percorso.value).indexOf(precedente)>=0)sel.value=precedente;
}
if($("quiz-percorso"))$("quiz-percorso").addEventListener("change",fillMaterie);
fillMaterie();

/* Progressi localStorage: valori sempre ripuliti (corrotto/manomesso => numeri sani) */
function numeroSano(v){v=Math.floor(Number(v));return isFinite(v)&&v>0?v:0}
function loadProgress(){
  var p;
  try{p=JSON.parse(localStorage.getItem("concorsocare-progressi"))}catch(e){p=null}
  if(!p||typeof p!=="object"||Array.isArray(p))p={};
  ["OSS","Infermieri"].forEach(function(k){
    var v=(p[k]&&typeof p[k]==="object"&&!Array.isArray(p[k]))?p[k]:{};
    var totale=numeroSano(v.totale),corrette=Math.min(numeroSano(v.corrette),totale);
    p[k]={corrette:corrette,totale:totale};
  });
  return p;
}
function saveProgress(p){try{localStorage.setItem("concorsocare-progressi",JSON.stringify(p))}catch(e){}}
/* Conteggio per singola risposta, una volta sola: così abbandonare un quiz a metà
   non perde le risposte date e la schermata finale non può contare due volte. */
function registraProgresso(percorso,ok){
  if(percorso!=="OSS"&&percorso!=="Infermieri")return;
  var p=loadProgress();
  p[percorso].totale++;if(ok)p[percorso].corrette++;
  saveProgress(p);showProgress();
}
function showProgress(){
  var el=$("quiz-progressi");if(!el)return;
  var p=loadProgress(),parts=[];
  ["OSS","Infermieri"].forEach(function(k){if(p[k].totale)parts.push(k+": "+p[k].corrette+"/"+p[k].totale+" risposte corrette ("+Math.round(100*p[k].corrette/p[k].totale)+"%)")});
  el.textContent=parts.length?("I tuoi progressi su questo dispositivo — "+parts.join(" · ")):"Nessun progresso salvato ancora su questo dispositivo.";
}
showProgress();

/* Quiz allenamento */
var quiz=null;
function startQuiz(percorso){
  var selP=$("quiz-percorso"),selM=$("quiz-materia"),box=$("quiz-box");
  if(!selP||!box)return;
  if(percorso==="OSS"||percorso==="Infermieri"){selP.value=percorso;fillMaterie()}
  var p=selP.value,m=selM?selM.value:"";
  var pool=(BANCHE[p]||[]).filter(function(q){return !m||q.materia===m});
  if(!pool.length){box.innerHTML="<p>Nessuna domanda disponibile per questa selezione.</p>";return}
  quiz={percorso:p,domande:shuffle(pool).slice(0,10).map(mescolaOpzioni),i:0,corrette:0,risposto:false};
  renderQuiz();
  var sezione=document.getElementById("quiz");
  if(sezione)sezione.scrollIntoView({behavior:"smooth"});
}
function renderQuiz(){
  var box=$("quiz-box");if(!box||!quiz)return;
  if(quiz.i>=quiz.domande.length){
    var quota=quiz.domande.length?quiz.corrette/quiz.domande.length:0;
    box.innerHTML="<h3 tabindex=\"-1\" id=\"quiz-fine\">Quiz finito: "+quiz.corrette+" su "+quiz.domande.length+" corrette</h3>"+
      "<p>"+(quota>=0.8?"Ottimo lavoro: prova una simulazione d'esame.":quota>=0.5?"Buona base: ripassa le spiegazioni e riprova.":"Continua ad allenarti materia per materia, senza fretta.")+"</p>"+
      '<div class="cta-row"><button class="btn" id="quiz-again">Nuovo quiz</button><a class="btn secondary" href="#simulazione">Vai alla simulazione</a></div>';
    $("quiz-again").addEventListener("click",function(){startQuiz()});
    $("quiz-fine").focus();
    return;
  }
  var q=quiz.domande[quiz.i];quiz.risposto=false;
  var html='<div class="meta"><span>'+esc(quiz.percorso)+" · "+esc(q.materia)+'</span><span>Domanda '+(quiz.i+1)+" di "+quiz.domande.length+" · Corrette: "+quiz.corrette+"</span></div>"+
    '<div class="progress" role="progressbar" aria-label="Avanzamento quiz" aria-valuemin="0" aria-valuemax="'+quiz.domande.length+'" aria-valuenow="'+quiz.i+'"><i style="width:'+Math.round(100*quiz.i/quiz.domande.length)+'%"></i></div>'+
    "<h3 tabindex=\"-1\" id=\"quiz-domanda\">"+esc(q.domanda)+"</h3><div class=\"options\" role=\"group\" aria-label=\"Opzioni di risposta\">";
  q.opzioni.forEach(function(o,idx){html+='<button class="opt" data-idx="'+idx+'">'+esc(o)+"</button>"});
  html+='</div><div id="quiz-feedback" aria-live="polite"></div>';
  box.innerHTML=html;
  Array.prototype.forEach.call(box.querySelectorAll(".opt"),function(btn){
    btn.addEventListener("click",function(){
      if(quiz.risposto)return;quiz.risposto=true;
      var idx=+btn.getAttribute("data-idx"),ok=idx===q.corretta;
      if(ok)quiz.corrette++;
      registraProgresso(quiz.percorso,ok);
      Array.prototype.forEach.call(box.querySelectorAll(".opt"),function(b){
        b.disabled=true;var bi=+b.getAttribute("data-idx");
        if(bi===q.corretta)b.classList.add("correct");else if(bi===idx)b.classList.add("wrong");
      });
      $("quiz-feedback").innerHTML='<div class="feedback '+(ok?"ok":"bad")+'"><strong>'+(ok?"Risposta corretta.":"Risposta sbagliata.")+"</strong> "+esc(q.spiegazione)+'</div>'+
        '<button class="btn" id="quiz-next">'+(quiz.i+1<quiz.domande.length?"Avanti →":"Vedi il risultato")+"</button>";
      var next=$("quiz-next"),avanzato=false;
      next.addEventListener("click",function(){
        if(avanzato)return;avanzato=true;next.disabled=true; /* doppio clic: non salta domande */
        quiz.i++;renderQuiz();
        var h=$("quiz-domanda")||$("quiz-fine");if(h)h.focus();
      });
      next.focus();
    });
  });
}
if($("quiz-start"))$("quiz-start").addEventListener("click",function(){startQuiz()});
Array.prototype.forEach.call(document.querySelectorAll("[data-start-quiz]"),function(b){
  b.addEventListener("click",function(){startQuiz(b.getAttribute("data-start-quiz"))});
});

/* Simulazione esame: nessuna correzione durante la prova.
   Timer basato su scadenza reale (Date.now): le schede in background non regalano
   minuti, e riavviare ferma sempre l'intervallo precedente (niente doppi timer). */
var sim=null;
function fmt(s){s=Math.max(0,Math.floor(s));var m=Math.floor(s/60),r=s%60;return (m<10?"0":"")+m+":"+(r<10?"0":"")+r}
function secondiRimasti(){return sim?Math.max(0,Math.ceil((sim.scadenza-Date.now())/1000)):0}
function startSim(){
  var sel=$("sim-percorso"),box=$("sim-box");
  if(!sel||!box)return;
  if(sim&&sim.timer)clearInterval(sim.timer);
  var p=sel.value;
  var pool=shuffle(BANCHE[p]||[]).slice(0,20);
  if(pool.length<20){sim=null;box.innerHTML="<p>Domande insufficienti per una simulazione completa.</p>";return}
  sim={percorso:p,domande:pool.map(mescolaOpzioni),i:0,risposte:new Array(20).fill(-1),
       scadenza:Date.now()+20*60*1000,timer:null,finita:false,avvisatoUltimoMinuto:false};
  /* Il box è aria-live in pagina: senza spegnerlo, il timer verrebbe annunciato
     ogni secondo. Annunciamo solo ultimo minuto e fine prova. */
  box.setAttribute("aria-live","off");
  var mioSim=sim;
  sim.timer=setInterval(function(){
    if(sim!==mioSim||mioSim.finita)return;
    var rimasti=secondiRimasti(),t=$("sim-timer");
    if(t){t.textContent=fmt(rimasti);if(rimasti<=60)t.classList.add("low")}
    if(rimasti<=60&&rimasti>0&&!mioSim.avvisatoUltimoMinuto){
      mioSim.avvisatoUltimoMinuto=true;
      var avviso=$("sim-avviso");if(avviso)avviso.textContent="Ultimo minuto: controlla le risposte e consegna.";
    }
    if(rimasti<=0)finishSim(true);
  },250);
  renderSim();
}
function renderSim(focusOpzione){
  var box=$("sim-box");if(!box||!sim||sim.finita)return;
  var q=sim.domande[sim.i];
  var html='<div class="meta"><span>Simulazione '+esc(sim.percorso)+'</span><span>Domanda '+(sim.i+1)+' di 20</span><span class="timer'+(secondiRimasti()<=60?" low":"")+'" id="sim-timer" role="timer" aria-label="Tempo rimasto">'+fmt(secondiRimasti())+"</span></div>"+
    '<div class="progress" role="progressbar" aria-label="Avanzamento simulazione" aria-valuemin="0" aria-valuemax="20" aria-valuenow="'+sim.i+'"><i style="width:'+Math.round(100*sim.i/20)+'%"></i></div>'+
    "<h3 tabindex=\"-1\" id=\"sim-domanda\">"+esc(q.domanda)+"</h3><div class=\"options\" role=\"group\" aria-label=\"Opzioni di risposta\">";
  q.opzioni.forEach(function(o,idx){
    html+='<button class="opt'+(sim.risposte[sim.i]===idx?" sel":"")+'" data-idx="'+idx+'" aria-pressed="'+(sim.risposte[sim.i]===idx)+'">'+esc(o)+"</button>";
  });
  html+='</div><div class="cta-row">';
  if(sim.i>0)html+='<button class="btn secondary" id="sim-prev">← Indietro</button>';
  if(sim.i<19)html+='<button class="btn" id="sim-next">Avanti →</button>';
  html+='<button class="btn secondary" id="sim-finish">Consegna la prova</button></div>'+
    '<p class="small">Risposte date: '+sim.risposte.filter(function(r){return r>=0}).length+' su 20. La correzione arriva solo alla consegna.</p>'+
    '<p class="small" id="sim-avviso" aria-live="polite"></p>';
  box.innerHTML=html;
  Array.prototype.forEach.call(box.querySelectorAll(".opt"),function(btn){
    btn.addEventListener("click",function(){
      if(sim.finita)return;
      sim.risposte[sim.i]=+btn.getAttribute("data-idx");
      renderSim(+btn.getAttribute("data-idx")); /* il focus resta sull'opzione scelta */
    });
  });
  var prev=$("sim-prev"),next=$("sim-next");
  if(prev)prev.addEventListener("click",function(){if(sim.i>0){sim.i--;renderSim();var h=$("sim-domanda");if(h)h.focus()}});
  if(next)next.addEventListener("click",function(){if(sim.i<19){sim.i++;renderSim();var h=$("sim-domanda");if(h)h.focus()}});
  $("sim-finish").addEventListener("click",function(){
    if(!sim||sim.finita)return;
    var mancanti=sim.risposte.filter(function(r){return r<0}).length;
    var msg=mancanti?("Hai "+mancanti+" domande senza risposta. Consegnare lo stesso? La consegna è definitiva.")
                    :"Consegnare la prova? La consegna è definitiva.";
    if(!window.confirm(msg))return;
    if(sim.finita)return; /* il tempo può scadere mentre il dialogo è aperto */
    finishSim(false);
  });
  if(typeof focusOpzione==="number"){
    var scelto=box.querySelector('.opt[data-idx="'+focusOpzione+'"]');
    if(scelto)scelto.focus();
  }
}
function finishSim(scaduto){
  if(!sim||sim.finita)return;sim.finita=true;
  if(sim.timer)clearInterval(sim.timer);
  var corrette=0,perMateria={};
  sim.domande.forEach(function(q,i){
    var materia=q.materia||"Senza materia";
    perMateria[materia]=perMateria[materia]||{ok:0,tot:0};perMateria[materia].tot++;
    if(sim.risposte[i]===q.corretta){corrette++;perMateria[materia].ok++}
  });
  /* La simulazione consegnata conta una sola volta nei progressi (guardia finita). */
  var p=loadProgress();
  if(p[sim.percorso]){p[sim.percorso].corrette+=corrette;p[sim.percorso].totale+=sim.domande.length;saveProgress(p);showProgress()}
  var html="<h3 tabindex=\"-1\" id=\"sim-fine\">Simulazione "+(scaduto?"terminata per tempo scaduto":"consegnata")+": "+corrette+" su 20 corrette</h3>";
  html+="<h4>Analisi per materia</h4><table><thead><tr><th>Materia</th><th>Corrette</th></tr></thead><tbody>";
  Object.keys(perMateria).sort().forEach(function(m){html+="<tr><td>"+esc(m)+"</td><td>"+perMateria[m].ok+" / "+perMateria[m].tot+"</td></tr>"});
  html+="</tbody></table><h4>Correzione con spiegazioni</h4>";
  sim.domande.forEach(function(q,i){
    var data=sim.risposte[i],ok=data===q.corretta;
    html+='<div class="review-item"><p><strong>'+(i+1)+". "+esc(q.domanda)+"</strong> <span class=\"badge\">"+esc(q.materia)+"</span></p>"+
      "<p>La tua risposta: "+(data>=0?esc(q.opzioni[data]):"<em>nessuna</em>")+(ok?" ✅":" ❌")+"<br>Risposta corretta: <strong>"+esc(q.opzioni[q.corretta])+"</strong></p>"+
      "<p class=\"small\">"+esc(q.spiegazione)+"</p></div>";
  });
  html+='<div class="cta-row"><button class="btn" id="sim-again">Nuova simulazione</button><a class="btn secondary" href="#lezioni">Ripassa le lezioni</a></div>';
  var box=$("sim-box");if(!box)return;
  box.innerHTML=html;
  $("sim-again").addEventListener("click",startSim);
  var sezione=document.getElementById("simulazione");
  if(sezione)sezione.scrollIntoView({behavior:"smooth"});
  var fine=$("sim-fine");if(fine)fine.focus();
}
if($("sim-start"))$("sim-start").addEventListener("click",startSim);

/* Domande da concorsi veri: punteggio SOLO sulle domande con chiave ufficiale
   verificata e valida; quelle da verificare non contano mai. */
var veriQuiz=null;
function concorsoById(id){for(var i=0;i<CONCORSI.length;i++)if(CONCORSI[i]&&CONCORSI[i].id===id)return CONCORSI[i];return null}
function veriFiltered(){
  var cat=$("veri-categoria")?$("veri-categoria").value:"",prof=$("veri-profilo")?$("veri-profilo").value:"";
  return VERI.filter(function(q){var c=concorsoById(q.concorsoId);return c&&(!cat||c.categoria===cat)&&(!prof||c.profilo===prof)});
}
function renderVeriCards(){
  var box=$("veri-cards");if(!box)return;
  var cat=$("veri-categoria")?$("veri-categoria").value:"",prof=$("veri-profilo")?$("veri-profilo").value:"";
  var list=CONCORSI.filter(function(c){return c&&(!cat||c.categoria===cat)&&(!prof||c.profilo===prof)});
  var pool=veriFiltered(),ver=pool.filter(function(q){return q.verificata}).length;
  setText("veri-count",pool.length+" domande caricate con questi filtri: "+ver+" con risposta ufficiale verificata, "+(pool.length-ver)+" da verificare (senza punteggio).");
  box.innerHTML=list.map(function(c){
    var qs=VERI.filter(function(q){return q.concorsoId===c.id});
    var v=qs.filter(function(q){return q.verificata}).length;
    return '<article class="card"><span class="badge">'+esc(c.categoria==="A"?"Sanitari":"RSA / anziani")+' · '+esc(c.profilo)+'</span>'+
    '<h3>'+esc(c.ente)+'</h3><p class="meta">'+esc(c.citta)+' · '+esc(c.data)+'</p>'+
    '<p>'+qs.length+' domande caricate ('+v+' con chiave ufficiale'+(qs.length-v?', '+(qs.length-v)+' da verificare':'')+').</p>'+
    '<p class="small">'+esc(c.note)+'</p><p><a href="'+esc(safeUrl(c.fonte))+'" rel="noopener" target="_blank">'+esc(c.fonteLabel)+' →</a></p>'+
    '<button class="btn secondary" data-veri-concorso="'+esc(c.id)+'">Esercitati su questo concorso</button></article>';
  }).join("")||'<p>Nessun concorso con questi filtri.</p>';
  Array.prototype.forEach.call(box.querySelectorAll("[data-veri-concorso]"),function(b){
    b.addEventListener("click",function(){startVeri(VERI.filter(function(q){return q.concorsoId===b.getAttribute("data-veri-concorso")}))});
  });
}
function startVeri(pool){
  pool=(pool||veriFiltered()).filter(function(q){return concorsoById(q.concorsoId)});
  var box=$("veri-box");if(!box)return;
  if(!pool.length){box.innerHTML="<p>Nessuna domanda per questa selezione.</p>";return}
  veriQuiz={domande:shuffle(pool).map(mescolaOpzioni),i:0,corrette:0,verificate:0,risposto:false};
  renderVeri();
  var sezione=document.getElementById("concorsi-veri");
  if(sezione)sezione.scrollIntoView({behavior:"smooth"});
}
function renderVeri(){
  var box=$("veri-box");if(!box||!veriQuiz)return;
  if(veriQuiz.i>=veriQuiz.domande.length){
    box.innerHTML="<h3 tabindex=\"-1\" id=\"veri-fine\">Esercitazione finita</h3><p>"+
      (veriQuiz.verificate
        ?"Domande con chiave ufficiale: "+veriQuiz.corrette+" corrette su "+veriQuiz.verificate+"."
        :"In questa selezione non c'erano domande con chiave ufficiale, quindi nessun punteggio.")+
      " Le domande «da verificare» non contano nel punteggio.</p>"+
      '<button class="btn" id="veri-again">Nuova esercitazione</button>';
    $("veri-again").addEventListener("click",function(){startVeri()});
    $("veri-fine").focus();
    return;
  }
  var q=veriQuiz.domande[veriQuiz.i],c=concorsoById(q.concorsoId);veriQuiz.risposto=false;
  if(!c){veriQuiz.i++;renderVeri();return}
  var html='<div class="meta"><span>'+esc(c.ente)+' · '+esc(c.citta)+' · '+esc(c.data)+'</span><span>Domanda '+(veriQuiz.i+1)+' di '+veriQuiz.domande.length+'</span></div>'+
  '<p><span class="badge">'+esc(c.categoriaLabel)+'</span> <span class="badge">'+esc(c.profilo)+'</span> '+(q.verificata?'<span class="badge">Risposta ufficiale</span>':'<span class="badge">Risposta da verificare</span>')+'</p>'+
  "<h3 tabindex=\"-1\" id=\"veri-domanda\">"+esc(q.domanda)+'</h3><div class="options" role="group" aria-label="Opzioni di risposta">';
  /* Opzioni mescolate, ma la lettera resta quella della traccia ufficiale. */
  q.opzioni.forEach(function(o,idx){
    var lettera=String.fromCharCode(65+(q.lettereOriginali?q.lettereOriginali[idx]:idx));
    html+='<button class="opt" data-idx="'+idx+'">'+lettera+') '+esc(o)+'</button>';
  });
  html+='</div><div id="veri-feedback" aria-live="polite"></div>'+
    '<p class="small">Opzioni mescolate a ogni tentativo; le lettere sono quelle della traccia ufficiale. Fonte ufficiale: <a href="'+esc(safeUrl(c.fonte))+'" rel="noopener" target="_blank">'+esc(c.fonteLabel)+'</a></p>';
  box.innerHTML=html;
  Array.prototype.forEach.call(box.querySelectorAll(".opt"),function(btn){
    btn.addEventListener("click",function(){
      if(veriQuiz.risposto)return;veriQuiz.risposto=true;
      var idx=+btn.getAttribute("data-idx");
      Array.prototype.forEach.call(box.querySelectorAll(".opt"),function(b){
        b.disabled=true;var bi=+b.getAttribute("data-idx");
        if(q.verificata&&bi===q.corretta)b.classList.add("correct");
        else if(bi===idx)b.classList.add(q.verificata?"wrong":"sel");
      });
      var fb;
      if(q.verificata){
        veriQuiz.verificate++;var ok=idx===q.corretta;if(ok)veriQuiz.corrette++;
        var letteraCorretta=String.fromCharCode(65+(q.lettereOriginali?q.lettereOriginali[q.corretta]:q.corretta));
        fb='<div class="feedback '+(ok?"ok":"bad")+'"><strong>'+(ok?"Corretta.":"Sbagliata.")+'</strong> Risposta ufficiale: <strong>'+letteraCorretta+') '+esc(q.opzioni[q.corretta])+'</strong><br><span class="small">Spiegazione ConcorsoCare: '+esc(q.spiegazione)+'</span></div>';
      }else{
        fb='<div class="feedback"><strong>Risposta da verificare.</strong> La fonte ufficiale non pubblica la chiave per questa domanda, quindi non assegniamo punteggio. Confronta il ragionamento con la traccia ufficiale.</div>';
      }
      $("veri-feedback").innerHTML=fb+'<button class="btn" id="veri-next">'+(veriQuiz.i+1<veriQuiz.domande.length?"Avanti →":"Vedi il risultato")+'</button>';
      var next=$("veri-next"),avanzato=false;
      next.addEventListener("click",function(){
        if(avanzato)return;avanzato=true;next.disabled=true;
        veriQuiz.i++;renderVeri();
        var h=$("veri-domanda")||$("veri-fine");if(h)h.focus();
      });
      next.focus();
    });
  });
}
if($("veri-categoria")){
  $("veri-categoria").addEventListener("change",renderVeriCards);
  if($("veri-profilo"))$("veri-profilo").addEventListener("change",renderVeriCards);
  if($("veri-start"))$("veri-start").addEventListener("click",function(){startVeri()});
  renderVeriCards();
}
})();
