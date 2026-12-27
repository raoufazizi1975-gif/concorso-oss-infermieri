(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function safeUrl(u){u=String(u||"").trim();return /^(https?:\/\/|#|\/)/i.test(u)?u:"#"}
function domandaValida(q){
  return !!q&&typeof q.domanda==="string"&&Array.isArray(q.opzioni)&&q.opzioni.length>=2&&
    Number.isInteger(q.corretta)&&q.corretta>=0&&q.corretta<q.opzioni.length;
}

/* --- Domanda del giorno: stessa per tutti, cambia ogni giorno ---
   Indice da hash della data (non seed sequenziale: prima si attraversava
   tutta la banca OSS per settimane, poi tutta quella Infermieri).
   Opzioni mescolate in modo deterministico: stesso ordine per tutti quel
   giorno, posizione corretta non memorizzabile da un giorno all'altro.
   La risposta resta salvata solo su questo dispositivo per quel giorno. */
var box=$("domanda-giorno");
if(box){
  var oss=(Array.isArray(window.DOMANDE_OSS)?window.DOMANDE_OSS:[]).filter(domandaValida);
  var inf=(Array.isArray(window.DOMANDE_INFERMIERI)?window.DOMANDE_INFERMIERI:[]).filter(domandaValida);
  var pool=oss.concat(inf);
  if(!pool.length){
    box.innerHTML="<p>Domanda del giorno non disponibile al momento: allenati con un quiz completo.</p>";
  }else{
    var oggi=new Date();
    var chiaveGiorno=oggi.getFullYear()+"-"+(oggi.getMonth()+1)+"-"+oggi.getDate();
    var hash=2166136261;
    for(var hi=0;hi<chiaveGiorno.length;hi++){hash^=chiaveGiorno.charCodeAt(hi);hash=Math.imul(hash,16777619)}
    var indice=(hash>>>0)%pool.length;
    var qOriginale=pool[indice];
    var profilo=indice<oss.length?"OSS":"Infermieri";
    /* shuffle deterministico con PRNG seminato dall'hash del giorno */
    var seme=hash>>>0;
    function rnd(){seme=(Math.imul(seme,1664525)+1013904223)>>>0;return seme/4294967296}
    var ordine=qOriginale.opzioni.map(function(_,i){return i});
    for(var si=ordine.length-1;si>0;si--){var sj=Math.floor(rnd()*(si+1));var st=ordine[si];ordine[si]=ordine[sj];ordine[sj]=st}
    var q={materia:qOriginale.materia,domanda:qOriginale.domanda,spiegazione:qOriginale.spiegazione,
           opzioni:ordine.map(function(i){return qOriginale.opzioni[i]}),
           corretta:ordine.indexOf(qOriginale.corretta)};
    var html='<div class="meta"><span>'+profilo+" · "+esc(q.materia)+'</span><span>'+oggi.toLocaleDateString("it-IT",{day:"numeric",month:"long",year:"numeric"})+'</span></div><h3>'+esc(q.domanda)+'</h3><div class="options" role="group" aria-label="Opzioni domanda del giorno">';
    q.opzioni.forEach(function(o,i){html+='<button class="opt" data-i="'+i+'">'+esc(o)+"</button>"});
    html+='</div><div id="dg-feedback" aria-live="polite" tabindex="-1"></div><p class="small">Una domanda al giorno, gratis, senza registrazione. Domani ce n\u2019\u00e8 un\u2019altra: torna a trovarci o allenati subito con un quiz completo.</p>';
    box.innerHTML=html;
    var fatto=false;
    function mostraEsito(i,spostaFocus){
      if(fatto)return;fatto=true;
      var ok=i===q.corretta;
      Array.prototype.forEach.call(box.querySelectorAll(".opt"),function(x,j){
        x.disabled=true;
        if(j===q.corretta)x.classList.add("correct");else if(j===i)x.classList.add("wrong");
      });
      var fb=$("dg-feedback");
      fb.innerHTML='<div class="feedback '+(ok?"ok":"bad")+'"><strong>'+(ok?"Esatto!":"Non \u00e8 questa.")+"</strong> "+esc(q.spiegazione)+'</div><div class="cta-row"><a class="btn" href="#quiz">Continua con un quiz</a><a class="btn secondary" href="#concorsi-aperti">Vedi i concorsi aperti</a></div>';
      if(spostaFocus)fb.focus();
    }
    /* Ripristina la risposta già data oggi (ricaricare la pagina non azzera). */
    try{
      var salvata=JSON.parse(localStorage.getItem("concorsocare-domanda-giorno"));
      if(salvata&&salvata.data===chiaveGiorno&&salvata.domanda===q.domanda&&
         Number.isInteger(salvata.scelta)&&salvata.scelta>=0&&salvata.scelta<q.opzioni.length){
        mostraEsito(salvata.scelta,false);
      }
    }catch(e){}
    Array.prototype.forEach.call(box.querySelectorAll(".opt"),function(b){
      b.addEventListener("click",function(){
        if(fatto)return;
        var i=+b.getAttribute("data-i");
        try{localStorage.setItem("concorsocare-domanda-giorno",
          JSON.stringify({data:chiaveGiorno,domanda:q.domanda,scelta:i}))}catch(e){}
        mostraEsito(i,true);
      });
    });
  }
}

/* --- Concorsi aperti: solo scadenze future, con filtri ---
   Un concorso scaduto (o con ora di scadenza già passata oggi) esce da
   elenco, conteggi e calendario: la pagina non deve dire "aperto" a vuoto. */
var APERTI=Array.isArray(window.CONCORSI_APERTI)?window.CONCORSI_APERTI:[];
function scadenzaDate(c){
  if(!c||typeof c.scadenza!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(c.scadenza))return null;
  var ora=(typeof c.ora==="string"&&/^\d{1,2}:\d{2}$/.test(c.ora))?c.ora:"23:59";
  var d=new Date(c.scadenza+"T"+(ora.length===4?"0":"")+ora+":00");
  return isNaN(d)?null:d;
}
function apertiFuturi(){
  var adesso=new Date();
  return APERTI.filter(function(c){var d=scadenzaDate(c);return d&&d>adesso});
}
function fmtData(iso){var p=String(iso).split("-");return p.length===3?p[2]+"/"+p[1]+"/"+p[0]:esc(iso)}
function giorniA(iso){var o=new Date();o.setHours(0,0,0,0);var d=new Date(iso+"T00:00:00");return Math.round((d-o)/86400000)}
function dataAggiornamento(){
  var max="";
  APERTI.forEach(function(c){if(c&&typeof c.verificato==="string"&&c.verificato>max)max=c.verificato});
  return max?fmtData(max):null;
}
function filtriAperti(){
  return {profilo:$("aperti-profilo")?$("aperti-profilo").value:"",
          categoria:$("aperti-categoria")?$("aperti-categoria").value:""};
}
function apertiFiltrati(){
  var f=filtriAperti();
  return apertiFuturi()
    .filter(function(c){return(!f.profilo||c.profilo===f.profilo)&&(!f.categoria||c.categoria===f.categoria)})
    .sort(function(a,b){
      var da=scadenzaDate(a),db=scadenzaDate(b);
      if(da-db!==0)return da-db;
      return String(a.ente||"").localeCompare(String(b.ente||""),"it");
    });
}
function renderAperti(){
  var list=$("aperti-list");if(!list)return;
  var items=apertiFiltrati();
  var agg=dataAggiornamento();
  if($("aperti-count"))$("aperti-count").textContent=items.length+" concorsi ancora aperti in elenco"+
    (agg?" (verificati il "+agg+")":"")+". Verifica sempre scadenza e requisiti sul bando ufficiale prima di presentare domanda.";
  if(!items.length){
    list.innerHTML='<p>Nessun concorso ancora aperto in elenco per questi filtri (le scadenze passate vengono tolte in automatico). Controlla inPA: nuovi bandi escono ogni settimana.</p>';
    return;
  }
  list.innerHTML=items.map(function(c){
    var g=giorniA(c.scadenza);
    var badge=g===0?'<span class="badge badge-oggi">Scade oggi</span>':g<=7?'<span class="badge badge-presto">Scade tra '+g+(g===1?" giorno":" giorni")+'</span>':'<span class="badge">Aperto</span>';
    var posti=Number(c.posti);
    return '<article class="card">'+badge+'<h3>'+esc(c.ente)+'</h3>'+
      '<p class="meta"><span><strong>'+esc(c.profilo)+'</strong>'+(isFinite(posti)&&posti>0?' · '+posti+' post'+(posti===1?"o":"i"):"")+'</span><span>'+esc(c.citta)+'</span></p>'+
      '<p><strong>Scadenza: '+fmtData(c.scadenza)+(c.ora?" ore "+esc(c.ora):"")+'</strong>'+(c.note?" — "+esc(c.note):"")+'</p>'+
      '<p class="small">'+(c.categoria==="A"?"Sanitari: ospedali, USL, ASL, SSR":"RSA, case di riposo, ASP e strutture per anziani/invalidi")+'</p>'+
      '<a class="btn secondary" href="'+esc(safeUrl(c.fonte))+'" rel="noopener" target="_blank">Bando ufficiale \u2192</a></article>';
  }).join("");
}
if($("aperti-profilo"))$("aperti-profilo").addEventListener("change",renderAperti);
if($("aperti-categoria"))$("aperti-categoria").addEventListener("change",renderAperti);
renderAperti();
if($("stat-aperti"))$("stat-aperti").textContent=apertiFuturi().length;

/* --- Calendario scadenze .ics scaricabile ---
   Solo concorsi futuri e solo quelli dei filtri correnti; DTSTAMP, UID
   stabile e univoco, testo escapato secondo RFC 5545, righe ripiegate,
   promemoria 3 giorni e 1 giorno prima. */
Array.prototype.forEach.call(document.querySelectorAll("#aperti-ics,#aperti-ics-2"),function(icsBtn){
  icsBtn.addEventListener("click",function(){
    var items=apertiFiltrati();
    if(!items.length){
      window.alert("Nessuna scadenza futura con questi filtri: cambia i filtri e riprova.");
      return;
    }
    function pad(n){return (n<10?"0":"")+n}
    function dtStamp(d){
      return d.getUTCFullYear()+pad(d.getUTCMonth()+1)+pad(d.getUTCDate())+"T"+
        pad(d.getUTCHours())+pad(d.getUTCMinutes())+pad(d.getUTCSeconds())+"Z";
    }
    function escIcs(s){
      return String(s==null?"":s).replace(/\\/g,"\\\\").replace(/;/g,"\\;")
        .replace(/,/g,"\\,").replace(/\r?\n/g,"\\n");
    }
    function ripiega(riga){
      /* RFC 5545: righe max 75 ottetti, continuazione con spazio iniziale. */
      var out=[],corrente="",ottetti=0;
      for(var i=0;i<riga.length;i++){
        var ch=riga[i],n=ch.charCodeAt(0)<128?1:(ch.charCodeAt(0)<2048?2:3);
        if(ottetti+n>73){out.push(corrente);corrente=" ";ottetti=1}
        corrente+=ch;ottetti+=n;
      }
      out.push(corrente);
      return out;
    }
    function hashTesto(s){
      var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;
      return h.toString(36);
    }
    var stamp=dtStamp(new Date());
    var lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//ConcorsoCare//Scadenze concorsi//IT",
               "CALSCALE:GREGORIAN","METHOD:PUBLISH","X-WR-CALNAME:Scadenze concorsi ConcorsoCare"];
    items.forEach(function(c){
      var d=scadenzaDate(c);
      var slug=String(c.ente||"concorso").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40);
      var uid=slug+"-"+hashTesto([c.ente,c.profilo,c.citta,c.scadenza,c.ora,c.fonte].join("|"))+"@concorsi-oss-infermieri.it";
      lines.push("BEGIN:VEVENT","UID:"+uid,"DTSTAMP:"+stamp);
      if(c.ora&&/^\d{1,2}:\d{2}$/.test(c.ora)){
        var inizio=new Date(d.getTime()-60*60*1000); /* evento nell'ora prima della scadenza */
        function dtLocale(x){
          return x.getFullYear()+pad(x.getMonth()+1)+pad(x.getDate())+"T"+
            pad(x.getHours())+pad(x.getMinutes())+"00";
        }
        lines.push("DTSTART:"+dtLocale(inizio),"DTEND:"+dtLocale(d));
      }else{
        var giorno=c.scadenza.replace(/-/g,"");
        var dopo=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1);
        lines.push("DTSTART;VALUE=DATE:"+giorno,
          "DTEND;VALUE=DATE:"+dopo.getFullYear()+pad(dopo.getMonth()+1)+pad(dopo.getDate()));
      }
      lines.push(
        "SUMMARY:"+escIcs("Scadenza concorso "+c.profilo+" — "+c.ente+" ("+c.citta+")"),
        "DESCRIPTION:"+escIcs("Ultimo giorno per presentare domanda: "+fmtData(c.scadenza)+
          (c.ora?" ore "+c.ora:"")+". Verifica requisiti e modalità sul bando ufficiale: "+c.fonte),
        "URL:"+safeUrl(c.fonte),
        "BEGIN:VALARM","ACTION:DISPLAY","TRIGGER:-P3D",
        "DESCRIPTION:"+escIcs("Tra 3 giorni scade il concorso "+c.profilo+" — "+c.ente),"END:VALARM",
        "BEGIN:VALARM","ACTION:DISPLAY","TRIGGER:-P1D",
        "DESCRIPTION:"+escIcs("Domani scade il concorso "+c.profilo+" — "+c.ente+": presenta la domanda oggi"),"END:VALARM",
        "END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    var contenuto=lines.reduce(function(acc,r){return acc.concat(ripiega(r))},[]).join("\r\n")+"\r\n";
    var blob=new Blob([contenuto],{type:"text/calendar;charset=utf-8"});
    var a=document.createElement("a");
    a.href=URL.createObjectURL(blob);
    a.download="scadenze-concorsi-concorsocare.ics";
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(function(){URL.revokeObjectURL(a.href)},2000);
  });
});

/* --- Calcolatore stipendio indicativo ---
   Non più "74-80% del lordo" a spanne: modello trasparente su base annua
   (lordo mensile x 13 mensilità) con contributi dipendente ~9,19%, IRPEF
   2026 (23/33/43%), detrazione lavoro dipendente, taglio del cuneo /
   ulteriore detrazione e addizionali stimate in un intervallo. Il risultato
   è un netto medio mensile su 13 mensilità, arrotondato alle decine di euro
   per non fingere una precisione che non c'è. Resta una stima, non un cedolino. */
function parseImportoItaliano(v){
  var s=String(v==null?"":v).replace(/[€\s ]/g,"");
  if(!s)return NaN;
  if(s.indexOf(",")>=0)s=s.replace(/\./g,"").replace(",",".");
  else if(/^-?\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,""); /* 1.900 = millenovecento */
  var n=parseFloat(s);
  return isFinite(n)?n:NaN;
}
function stimaNettoMensile(lordo){
  var lordoAnnuo=lordo*13;
  var contributi=lordoAnnuo*0.0919;
  var imponibile=Math.max(0,lordoAnnuo-contributi);
  var irpefLorda=0.23*Math.min(imponibile,28000)+
    0.33*Math.max(0,Math.min(imponibile,50000)-28000)+
    0.43*Math.max(0,imponibile-50000);
  var detrazione;
  if(imponibile<=15000)detrazione=1955;
  else if(imponibile<=28000)detrazione=1910+1190*(28000-imponibile)/13000;
  else if(imponibile<=50000)detrazione=1910*(50000-imponibile)/22000;
  else detrazione=0;
  if(imponibile>=25000&&imponibile<=35000)detrazione+=65;
  /* Taglio del cuneo fiscale: somma esente fino a 20.000, poi ulteriore detrazione. */
  var sommaEsente=0,ulterioreDetrazione=0;
  if(imponibile<=20000){
    sommaEsente=imponibile*(imponibile<=8500?0.071:imponibile<=15000?0.053:0.048);
  }else if(imponibile<=32000)ulterioreDetrazione=1000;
  else if(imponibile<=40000)ulterioreDetrazione=1000*(40000-imponibile)/8000;
  var trattamentoIntegrativo=(imponibile<=15000&&irpefLorda>detrazione-75)?1200:0;
  var irpefNetta=Math.max(0,irpefLorda-detrazione-ulterioreDetrazione);
  function nettoConAddizionali(aliquota){
    return (lordoAnnuo-contributi-irpefNetta-imponibile*aliquota+sommaEsente+trattamentoIntegrativo)/13;
  }
  return {basso:nettoConAddizionali(0.030),alto:nettoConAddizionali(0.012)};
}
var calc=$("calc-btn");
function calcolaStipendio(){
  var input=$("calc-lordo"),out=$("calc-out");
  if(!out)return;
  var lordo=parseImportoItaliano(input?input.value:"");
  if(!isFinite(lordo)||lordo<=0){
    out.innerHTML="<p>Inserisci lo stipendio lordo mensile (tabellare + indennit\u00e0 fisse), per esempio 1900.</p>";
    return;
  }
  if(lordo>12000){
    out.innerHTML="<p>Questo sembra un lordo <strong>annuo</strong>, non mensile: dividi per 13 (circa "+
      Math.round(lordo/13).toLocaleString("it-IT")+" \u20ac al mese) e riprova.</p>";
    return;
  }
  var stima=stimaNettoMensile(lordo);
  function arrotonda10(n){return (Math.round(n/10)*10).toLocaleString("it-IT")}
  out.innerHTML="<p>Stima del netto medio mensile (su 13 mensilit\u00e0): <strong>circa "+
    arrotonda10(stima.basso)+" \u2013 "+arrotonda10(stima.alto)+" \u20ac</strong>, cio\u00e8 circa il "+
    Math.round(100*stima.basso/lordo)+"\u2013"+Math.round(100*stima.alto/lordo)+"% del lordo inserito.</p>"+
    "<p class=\"small\">Come \u00e8 calcolata: lordo mensile \u00d7 13, meno contributi dipendente circa 9,19%, "+
    "IRPEF 2026 (23/33/43%) con detrazione da lavoro dipendente e taglio del cuneo fiscale, "+
    "addizionali regionali/comunali stimate tra 1,2% e 3% (l'intervallo dipende da dove vivi). "+
    "Non include familiari a carico (alzano il netto), turni/notturni/festivi variabili, conguagli e "+
    "detrazioni rapportate ai giorni lavorati: la tredicesima netta \u00e8 in genere pi\u00f9 bassa della mensilit\u00e0 ordinaria. "+
    "Solo una stima orientativa, non un cedolino.</p>";
}
if(calc)calc.addEventListener("click",calcolaStipendio);
if($("calc-lordo"))$("calc-lordo").addEventListener("keydown",function(ev){
  if(ev.key==="Enter"){ev.preventDefault();calcolaStipendio()}
});
})();
