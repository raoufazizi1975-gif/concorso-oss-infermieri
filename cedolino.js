/* ConcorsoCare — Quanto ti devono davvero? Custode del cedolino.
   Calcolo 100% locale: nessun dato lascia il dispositivo. */
(function(){
'use strict';
var PROFILI={
 infermiere:{label:'Infermiere — Sanità pubblica',tabAnnuo:24918.93,indFissa:87.79,indLabel:'Specificità infermieristica',arrTab25:50.50,arrTab26:101.10,arrInd26:93.35},
 oss:{label:'OSS — Sanità pubblica (area Operatori)',tabAnnuo:21545.34,indFissa:43.51,indLabel:'Tutela del malato',arrTab25:43.70,arrTab26:87.40,arrInd26:58.50},
 ossSenior:{label:'OSS senior / assistente infermiere (area Assistenti)',tabAnnuo:22961.79,indFissa:46.40,indLabel:'Tutela del malato',arrTab25:46.60,arrTab26:93.20,arrInd26:62.40}
};
function n(id){var e=document.getElementById(id);if(!e)return 0;var v=parseFloat(String(e.value).replace(/\./g,'').replace(',','.'));return isFinite(v)&&v>0?v:0;}
function eur(v){return v.toLocaleString('it-IT',{style:'currency',currency:'EUR'});}
function calcola(p,i){
 var quota=Math.min(100,Math.max(1,i.partTime||100))/100;
 var tabMese=p.tabAnnuo/12*quota;
 var indFissa=p.indFissa*quota;
 var turno=i.giornateTurno*2.07+i.oreNotte*4.00+i.oreFestive*2.55+i.oreReperibilita*1.80+i.giornateUO*5.00;
 var oraBase=(p.tabAnnuo/12+i.differenziali)*13/12/156;
 var straord=i.straordDiurno*oraBase*1.15+i.straordNotteFestivo*oraBase*1.30+i.straordNotteFestivo2*oraBase*1.50;
 var attesoMese=tabMese+indFissa+turno+straord;
 var arretrati=(p.arrTab25*13+p.arrTab26*13+p.arrInd26*12)*quota*(i.mesiServizio/24)-i.ivc-i.arretratiPagati;
 return{tabMese:tabMese,indFissa:indFissa,turno:turno,oraBase:oraBase,straord:straord,attesoMese:attesoMese,arretrati:arretrati};
}
function segnale(diff){
 var a=Math.abs(diff);
 if(a<=1)return['🟢','Coerente: differenza entro 1 €.'];
 if(a<=10)return['🟡','Da controllare: arrotondamenti, assenze, decorrenze o contratto integrativo.'];
 return['🔴','Differenza importante da verificare con ufficio personale, sindacato o consulente del lavoro.'];
}
function salva(){
 try{var d={};document.querySelectorAll('#cedolino input,#cedolino select').forEach(function(e){d[e.id]=e.value;});localStorage.setItem('concorsocare-cedolino',JSON.stringify(d));}catch(e){}
}
function carica(){
 try{var d=JSON.parse(localStorage.getItem('concorsocare-cedolino')||'{}');Object.keys(d).forEach(function(id){var e=document.getElementById(id);if(e)e.value=d[id];});}catch(e){}
}
function render(){
 var out=document.getElementById('ced-risultato');if(!out)return;
 var sel=document.getElementById('ced-profilo');var p=PROFILI[sel?sel.value:'oss']||PROFILI.oss;
 var i={partTime:n('ced-parttime')||100,giornateTurno:n('ced-giornate'),oreNotte:n('ced-notte'),oreFestive:n('ced-festive'),oreReperibilita:n('ced-reperibilita'),giornateUO:n('ced-uo'),differenziali:n('ced-differenziali'),straordDiurno:n('ced-straord-diurno'),straordNotteFestivo:n('ced-straord-nf'),straordNotteFestivo2:n('ced-straord-nf2'),mesiServizio:Math.min(24,n('ced-mesi')||24),ivc:n('ced-ivc'),arretratiPagati:n('ced-arretrati-pagati')};
 var r=calcola(p,i);var dichiarato=n('ced-dichiarato');var diff=dichiarato-r.attesoMese;var s=segnale(diff);
 var html='<h3>Il tuo controllo — '+p.label+'</h3><table class="dati"><tbody>'
 +'<tr><td>Tabellare mensile atteso</td><td><strong>'+eur(r.tabMese)+'</strong></td></tr>'
 +'<tr><td>'+p.indLabel+' attesa</td><td><strong>'+eur(r.indFissa)+'</strong></td></tr>'
 +'<tr><td>Turni/notti/festivi/reperibilità attesi</td><td><strong>'+eur(r.turno)+'</strong></td></tr>'
 +'<tr><td>Straordinario atteso (ora base '+eur(r.oraBase)+')</td><td><strong>'+eur(r.straord)+'</strong></td></tr>'
 +'<tr><td><strong>Totale lordo atteso del mese</strong></td><td><strong>'+eur(r.attesoMese)+'</strong></td></tr>';
 if(dichiarato>0)html+='<tr><td>Totale lordo dichiarato in busta</td><td>'+eur(dichiarato)+'</td></tr><tr><td>Differenza</td><td><strong>'+eur(diff)+'</strong> '+s[0]+'</td></tr>';
 html+='</tbody></table>';
 if(dichiarato>0)html+='<p>'+s[0]+' '+s[1]+'</p>';
 html+='<div class="avviso"><strong>Arretrati CCNL 2025-2027 (simulazione, ipotesi non ancora firmata definitivamente al 27 dicembre 2026):</strong> valore teorico lordo <strong>'+eur(Math.max(0,r.arretrati))+'</strong> dopo IVC e arretrati già pagati dichiarati. Non è un importo promesso: dipende da firma definitiva, mesi in servizio, part-time e voci già percepite.</div>'
 +'<p class="small">Valori CCNL Sanità 2022-2024 ARAN: turno 2,07 €/giornata, notte 4,00 €/ora, festivo 2,55 €/ora, reperibilità 1,80 €/ora, UO particolari 5,00 €/giornata; straordinario +15% / +30% / +50%. Contratto integrativo aziendale può aumentare alcune voci. Controllo orientativo locale, non consulenza del lavoro.</p>'
 +'<p><button class="btn secondary" type="button" id="ced-copia">Copia riepilogo da portare al sindacato</button> <button class="btn secondary" type="button" id="ced-ics">Promemoria mensile (.ics)</button></p>';
 out.innerHTML=html;
 var copia=document.getElementById('ced-copia');
 if(copia)copia.addEventListener('click',function(){
  var txt='ConcorsoCare — controllo cedolino\nProfilo: '+p.label+'\nTotale lordo atteso: '+eur(r.attesoMese)+'\nDichiarato in busta: '+(dichiarato?eur(dichiarato):'non inserito')+'\nDifferenza: '+(dichiarato?eur(diff):'-')+'\nArretrati teorici CCNL 2025-2027: '+eur(Math.max(0,r.arretrati))+'\nDocumenti da portare: cedolino, cartellino turni, contratto individuale, contratto integrativo aziendale.';
  if(navigator.clipboard)navigator.clipboard.writeText(txt);
  copia.textContent='Copiato ✓';
 });
 var ics=document.getElementById('ced-ics');
 if(ics)ics.addEventListener('click',function(){
  var body='BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//ConcorsoCare//Cedolino//IT\r\nBEGIN:VEVENT\r\nUID:cedolino-concorsocare@concorsi-oss-infermieri.it\r\nDTSTAMP:20261227T090000Z\r\nDTSTART:20270127T180000\r\nRRULE:FREQ=MONTHLY\r\nSUMMARY:Controlla il cedolino su ConcorsoCare\r\nDESCRIPTION:Confronta turni\\, notti\\, festivi e straordinari con la busta paga: https://www.concorsi-oss-infermieri.it/#cedolino\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n';
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/calendar'}));a.download='controllo-cedolino-concorsocare.ics';a.click();
 });
 salva();
}
function init(){
 if(!document.getElementById('cedolino'))return;
 carica();
 document.querySelectorAll('#cedolino input,#cedolino select').forEach(function(e){e.addEventListener('input',render);e.addEventListener('change',render);});
 render();
}
if(typeof module!=='undefined'&&module.exports){module.exports={PROFILI:PROFILI,calcola:calcola,segnale:segnale};}
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();}
})();
