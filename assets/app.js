(function(){
const app=document.getElementById("app");
const drug=id=>DB.farmaci.find(f=>f.id===id);
const sym=id=>DB.sintomi.find(s=>s.id===id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");

/* testo con link e marcatori */
function rich(t,sid){
  sid=sid||"tosse";
  return esc(t)
   .replace(/\[\[q:([\w-]+)\|([^\]]+)\]\]/g,(m,q,l)=>`<a href="#/s/${sid}/q/${q}">${l}</a>`)
   .replace(/\[\[([\w-]+)(?:\|([^\]]+))?\]\]/g,(m,id,l)=>{const d=drug(id);return d?`<a href="#/f/${id}">${l||d.nome.toLowerCase()}</a>`:(l||id)})
   .replace(/\{v\}/g,'<span class="ver" title="Non riscontrato nelle fonti consultate">da verificare</span>');
}
const ul=(a,sid)=>`<ul>${a.map(x=>`<li>${rich(x,sid)}</li>`).join("")}</ul>`;
const sources=ids=>!ids||!ids.length?'<p class="muted small">Nessuna fonte consultata per questa sezione.</p>':
 `<ul class="small">${ids.map(i=>{const f=DB.fonti[i];return `<li><a href="${esc(f.u)}" target="_blank" rel="noopener">${esc(f.n)}</a> <span class="muted">(${esc(f.a)})</span> ${f.it?'<span class="tag">IT</span>':""}</li>`}).join("")}</ul>`;

/* ---------- ricerca ---------- */
const STOP=new Set("di del della dei con senza da e ed il la lo le gli un una al alla nel nella per mal ha ho paziente pz molto anni che non dopo".split(" "));
const words=s=>norm(s).split(/[^a-z0-9]+/).filter(w=>w.length>2&&!STOP.has(w));
const hit=(w,phrase)=>words(phrase).some(p=>p===w||(w.length>=4&&p.startsWith(w))||(p.length>=5&&w.startsWith(p.slice(0,-1))));
/* parole troppo generiche per indicare da sole un quadro */
const GENERICHE=new Set(["dolore","secca","contatto","area"]);
function search(q){
  const ws=words(q), used=new Set(), out={sintomi:[],quadri:[],farmaci:[],ignoti:[]};
  if(!ws.length)return out;
  DB.sintomi.forEach(s=>{
    const m=ws.filter(w=>s.sinonimi.some(x=>hit(w,x)));
    s.quadri.forEach(k=>{
      const found=ws.filter(w=>!hit(w,s.nome)&&[k.nome,...k.tag].some(x=>hit(w,x)));
      if(!found.some(w=>!GENERICHE.has(w)))return;
      found.forEach(w=>used.add(w));
      out.quadri.push({s,k,found});
    });
    m.forEach(w=>used.add(w));
    if(m.length||out.quadri.some(x=>x.s===s))out.sintomi.push(s);
  });
  DB.farmaci.forEach(f=>{const m=ws.filter(w=>hit(w,f.nome)||hit(w,f.classe));if(m.length){out.farmaci.push(f);m.forEach(w=>used.add(w))}});
  /* a parità di parole, prima i quadri di allarme */
  const urg=x=>x.k.cat.startsWith("Allarme")?1:0;
  out.quadri.sort((a,b)=>b.found.length-a.found.length||urg(b)-urg(a));
  out.ignoti=ws.filter(w=>!used.has(w));
  return out;
}
function resultsHTML(q){
  if(!q.trim())return "";
  const r=search(q), n=norm(q);
  let h="";
  if(/sangue|emottisi|dispnea|affanno|fiato corto|dolore toracico|dolore al petto|cianosi|confus|sincope|stridore/.test(n))
    h+=`<div class="box rosso"><b>Hai inserito un possibile segno di allarme.</b> Controlla subito parametri e <a href="#/s/tosse/allarme">red flag</a>.</div>`;
  if(r.sintomi.length)h+=`<h2>Sintomo</h2><div class="grid">${r.sintomi.map(s=>`<a class="card" href="#/s/${s.id}"><h3>${s.icona} ${s.nome}</h3><span class="muted small">Percorso decisionale, red flag, diagnosi differenziali</span></a>`).join("")}</div>`;
  if(r.quadri.length)h+=`<h2>Quadri che condividono i termini inseriti</h2><p class="muted small">Ordinati per numero di parole corrispondenti: non è una probabilità diagnostica. Le negazioni (“senza febbre”) non vengono interpretate.</p><div class="grid">${r.quadri.slice(0,8).map(x=>`<a class="card" href="#/s/${x.s.id}/q/${x.k.id}"><h3>${x.k.nome}</h3><span class="tag">${x.k.cat}</span> <span class="muted small">${x.found.join(", ")}</span></a>`).join("")}</div>`;
  if(r.farmaci.length)h+=`<h2>Farmaci</h2><div class="chips" style="justify-content:flex-start">${r.farmaci.map(f=>`<a class="chip" href="#/f/${f.id}">💊 ${f.nome}</a>`).join("")}</div>`;
  if(r.ignoti.length)h+=`<p class="muted">Non ancora coperto: <b>${esc(r.ignoti.join(", "))}</b>. In questa versione è sviluppata solo la tosse.</p>`;
  return h;
}

/* ---------- pagine ---------- */
let query="";
function home(){
  app.innerHTML=`<div class="hero"><h1>Perché è qui il paziente?</h1>
  <form class="search" role="search"><input type="search" id="q" aria-label="Sintomi" placeholder="es. tosse, febbre, dolore toracico" autocomplete="off" value="${esc(query)}"><button class="pri">Cerca</button></form>
  <div class="chips">${DB.sintomi.map(s=>`<a class="chip" href="#/s/${s.id}">${s.icona} ${s.nome}</a>`).join("")}${DB.inArrivo.map(n=>`<span class="chip off" title="In arrivo">${n}</span>`).join("")}</div></div>
  <div id="res">${resultsHTML(query)}</div>`;
  const i=document.getElementById("q");
  i.oninput=()=>{query=i.value;document.getElementById("res").innerHTML=resultsHTML(query)};
  app.querySelector("form").onsubmit=e=>{e.preventDefault();const r=search(query);if(r.sintomi.length===1&&!r.quadri.length)location.hash="#/s/"+r.sintomi[0].id;i.blur()};
  if(window.matchMedia("(pointer:fine)").matches){i.focus();i.setSelectionRange(i.value.length,i.value.length)}
}

const TABS=[["percorso","Percorso"],["mappa","Mappa"],["allarme","Red flag e parametri"],["visita","Anamnesi ed EO"],["diagnosi","Diagnosi differenziali"],["calcolatori","Calcolatori"]];
const trail={};
function symptom(s,tab){
  app.innerHTML=`<h1>${s.icona} ${s.nome} <span class="tag">adulto</span></h1><p class="muted">${s.intro}</p>
  <div class="tabs">${TABS.map(t=>`<a href="#/s/${s.id}/${t[0]}" class="${t[0]===tab?"on":""}">${t[1]}</a>`).join("")}</div><div id="t"></div>`;
  const t=document.getElementById("t");
  ({percorso:()=>tree(s,t),mappa:()=>map(s,t),allarme:()=>flags(s,t),
    visita:()=>t.innerHTML=`<h2>Anamnesi mirata</h2><div class="grid">${s.anamnesi.map(a=>`<div class="card"><h3>${a[0]}</h3>${ul(a[1])}</div>`).join("")}</div><h2>Esame obiettivo</h2><div class="grid">${s.esame.map(a=>`<div class="card"><h3>${a[0]}</h3>${ul(a[1])}</div>`).join("")}</div><h2>Fonti</h2>${sources(["msd_tos","ers_cc","er_pac"])}`,
    diagnosi:()=>t.innerHTML=`<div class="grid">${s.quadri.map(k=>`<a class="card" href="#/s/${s.id}/q/${k.id}"><h3>${k.nome}</h3><span class="tag">${k.cat}</span></a>`).join("")}</div>`,
    calcolatori:()=>calcs(t)})[tab]();
}
function tree(s,el){
  const T=s.albero, p=trail[s.id]||(trail[s.id]=[]);
  const id=p.length?p[p.length-1].to:T.start, n=T.nodi[id];
  let h=p.length?`<ol class="path">${p.map(x=>`<li>${esc(x.q)} <b>${esc(x.a)}</b></li>`).join("")}</ol>`:"";
  if(n.d){
    h+=`<div class="card"><h2 style="margin-top:0">${esc(n.d)}</h2>${n.nota?`<p class="muted">${esc(n.nota)}</p>`:""}${n.aiuto?ul(s.redFlags):""}<div class="opts">${n.o.map((o,i)=>`<button data-i="${i}">${esc(o[0])} →</button>`).join("")}</div></div>`;
  }else{
    h+=`<div class="box ${n.tono}"><h2 style="margin-top:0">${esc(n.esito)}</h2>${ul(n.passi)}${n.calc?`<p><a href="#/s/${s.id}/calcolatori">Apri i calcolatori →</a></p>`:""}</div><h2>Approfondisci</h2><div class="grid">${n.q.map(q=>{const k=s.quadri.find(x=>x.id===q);return `<a class="card" href="#/s/${s.id}/q/${q}"><h3>${k.nome}</h3><span class="muted small">Test, terapia, quando inviare, fonti</span></a>`}).join("")}</div>`;
  }
  if(p.length)h+=`<div class="row"><button id="back">← Indietro</button><button id="reset">Ricomincia</button></div>`;
  el.innerHTML=h;
  el.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{const o=n.o[+b.dataset.i];p.push({q:n.d,a:o[0],to:o[1]});tree(s,el)});
  const bk=el.querySelector("#back");if(bk){bk.onclick=()=>{p.pop();tree(s,el)};el.querySelector("#reset").onclick=()=>{p.length=0;tree(s,el)}}
}
function map(s,el){
  const q=(id,l)=>`<a href="#/s/${s.id}/q/${id}">${l}</a>`;
  el.innerHTML=`<div class="map">
  <div class="n head">TOSSE nell'adulto</div><div class="arr">↓</div>
  <div class="n rosso box" style="text-align:left"><b>1. Red flag?</b> Sì → 118 / PS (<a href="#/s/${s.id}/allarme">elenco</a>) · Emottisi → ${q("emottisi","percorso dedicato")}</div><div class="arr">↓ no</div>
  <div class="n head">2. Da quanto dura?</div><div class="arr">↓</div>
  <div class="cols">
   <div class="col"><div class="n head">Acuta &lt;3 settimane</div>
    <div class="n">Febbre, crepitii, tachipnea${q("polmonite","Polmonite → CRB-65")}</div>
    <div class="n">Malattia nota che peggiora${q("asma","Asma")}${q("bpco","BPCO")}</div>
    <div class="n">Infezione vie aeree${q("urti","Vie superiori: no antibiotico")}${q("bronchite","Bronchite: non di routine")}</div>
    <div class="n">Non infettiva${q("rinite","Allergia")}${q("embolia","Embolia polmonare")}${q("scompenso","Scompenso")}</div></div>
   <div class="col"><div class="n head">Subacuta 3–8 settimane</div>
    <div class="n">Dopo infezione, in calo${q("post","Post-infettiva")}</div>
    <div class="n">Parossistica${q("pertosse","Pertosse")}</div>
    <div class="n">Sintomi sistemici${q("tbc","Tubercolosi")}</div>
    <div class="n">Altrimenti: come la cronica</div></div>
   <div class="col"><div class="n head">Cronica &gt;8 settimane</div>
    <div class="n">Prima: allarmi?${q("neoplasia","Neoplasia")}${q("tbc","TBC")}</div>
    <div class="n">Poi${q("ace","ACE-inibitore?")}Fumo: stop</div>
    <div class="n"><b>Rx torace + spirometria</b></div>
    <div class="n">Tratti trattabili${q("asma","Asma / eosinofilia")}${q("uacs","Scolo retronasale")}${q("mrge","Reflusso")}${q("bpco","BPCO")}</div>
    <div class="n">Nessuna risposta${q("refrattaria","Refrattaria → specialista")}</div></div>
  </div></div><h2>Fonti</h2>${sources(["nice120","ers_cc","er_pac","er_bro","gina"])}`;
}
function flags(s,el){
  el.innerHTML=`<div class="box rosso"><h3>Segni di allarme: spunta quelli presenti</h3>${s.redFlags.map(f=>`<label class="chk"><input type="checkbox"><span>${rich(f)}</span></label>`).join("")}</div><div id="fo" role="status"></div>
  <h2>Parametri</h2><div class="card"><div class="fields">
  ${[["spo","SpO₂ %"],["fr","FR /min"],["fc","FC /min"],["pas","PA sistolica"],["pad","PA diastolica"],["tc","Temperatura °C"]].map(f=>`<label>${f[1]}<input type="number" id="${f[0]}" step="any" inputmode="decimal"></label>`).join("")}
  </div><label class="chk"><input type="checkbox" id="conf"><span>Confusione di nuova insorgenza</span></label><div id="po" role="status"></div>
  <p class="muted small">Soglie tratte dalle schede polmonite e BPCO (Emilia-Romagna) e GINA. Valori nella norma non escludono la gravità; nel BPCO cronico valuta il basale.</p></div>
  <h2>Fonti</h2>${sources(["er_pac","er_bpco","gina","nice120","wells"])}`;
  const boxes=[...el.querySelectorAll(".rosso input")];
  boxes.forEach(b=>b.onchange=()=>{const n=boxes.filter(x=>x.checked).length;el.querySelector("#fo").innerHTML=n?`<div class="box rosso"><b>${n} segno/i di allarme: gestisci come urgenza (118 / PS).</b></div>`:""});
  const upd=()=>{
    const v=i=>{const x=el.querySelector("#"+i).value;return x===""?null:parseFloat(x.replace(",","."))};
    const r=[],a=[],S=v("spo"),F=v("fr"),C=v("fc"),P=v("pas"),D=v("pad"),T=v("tc");
    if(S!==null){if(S<92)r.push("SpO₂ <92%");else if(S<94)a.push("SpO₂ 92–93%: non compatibile con asma lieve")}
    if(F!==null){if(F>=30)r.push("FR ≥30/min");else if(F>=24)a.push("FR ≥24: criterio di gravità nella BPCO")}
    if(C!==null){if(C>130)r.push("FC >130/min {v}");else if(C<40)r.push("FC <40/min {v}");else if(C>100)a.push("FC >100: pesa nel Wells");else if(C>=95)a.push("FC ≥95: criterio di gravità nella BPCO")}
    if(P!==null&&P<90)r.push("PA sistolica <90");
    if(D!==null&&D<=60)a.push("PA diastolica ≤60: è un criterio del CRB-65±DS se sospetti polmonite");
    if(T!==null&&T>=38)a.push("Febbre ≥38 °C: considera polmonite");
    if(el.querySelector("#conf").checked)r.push("Confusione nuova");
    el.querySelector("#po").innerHTML=(r.length?`<div class="box rosso"><b>Allarme:</b>${ul(r)}</div>`:"")+(a.length?`<div class="box ambra"><b>Attenzione:</b>${ul(a)}</div>`:"");
  };
  el.querySelectorAll(".card input").forEach(i=>i.oninput=i.onchange=upd);
}
const CALC={
 crb:{t:"CRB-65±DS (polmonite)",f:["er_pac","nice250"],i:[["Comorbidità (cerebrovascolare, scompenso, malattia renale/epatica moderata-severa, neoplasia)",1],["SpO₂ periferica <90%",1],["Confusione di nuova insorgenza",1],["Frequenza respiratoria ≥30/min",1],["PA sistolica <90 o diastolica ≤60 mmHg",1],["Età ≥65 anni",1]],
   r:n=>n===0?["verde","Gestione domiciliare (se non ci sono altri allarmi)"]:n===1?["verde","Gestione domiciliare se non ci sono altri allarmi, con istruzioni di rientro (NICE: in alternativa invio)"]:n===2?["ambra","Valuta gestione ospedaliera (NICE: invio in ospedale)"]:["rosso","Gestione ospedaliera"],nota:"Per FR, pressione ed età sono usate le soglie del CRB-65 originale (NICE), più prudenti di quelle scritte nella scheda Emilia-Romagna (FR >30, diastolica <60, età >65). SpO₂ tra 90 e 92% non dà punti ma resta un segno da non ignorare."},
 wells:{t:"Wells (embolia polmonare)",f:["wells"],i:[["Segni/sintomi di TVP",3],["EP almeno tanto probabile quanto le alternative",3],["FC >100/min",1.5],["Immobilizzazione >3 giorni o chirurgia nelle ultime 4 settimane",1.5],["Pregressa TVP o EP",1.5],["Emottisi",1],["Neoplasia attiva (trattata negli ultimi 6 mesi o palliativa)",1]],
   r:n=>n<=4?["ambra","EP improbabile: serve D-dimero per escluderla; se non disponibile in tempi utili, invia"]:["rosso","EP probabile: invio in PS per angio-TC"],nota:"Un punteggio basso, senza D-dimero, non esclude l'embolia."},
 bpco:{t:"Gravità riacutizzazione BPCO",f:["er_bpco"],i:[["Dispnea VAS ≥5",1],["FR ≥24/min",1],["FC ≥95/min",1],["SpO₂ a riposo <92% o variazione ≥3% dal basale",1],["PCR ≥10 mg/L",1]],
   r:n=>n>=3?["ambra","Moderata o grave: steroide; valuta antibiotico e criteri di PS"]:n?["ambra","Non è lieve (non tutti i criteri sono nei limiti) ma non raggiunge i 3 su 5 di moderata-grave: decidi clinicamente"]:["verde","Se hai valutato tutti i criteri: lieve. Broncodilatatori; antibiotico non necessario"],nota:"Cianosi, confusione, peggioramento improvviso o ipossiemia marcata: PS indipendentemente dal punteggio. PaCO₂ >45 mmHg con pH <7,35 indica forma grave."}
};
function calcs(el){
  el.innerHTML=Object.entries(CALC).map(([k,c])=>`<div class="card" data-c="${k}"><h3>${c.t}</h3>${c.i.map(i=>`<label class="chk"><input type="checkbox" value="${i[1]}"><span>${i[0]} <span class="muted">(+${String(i[1]).replace(".",",")})</span></span></label>`).join("")}<div class="out" role="status"></div><p class="muted small">${c.nota}</p>${sources(c.f)}</div>`).join("");
  el.querySelectorAll("[data-c]").forEach(d=>{const c=CALC[d.dataset.c],up=()=>{const n=[...d.querySelectorAll("input:checked")].reduce((a,x)=>a+ +x.value,0),r=c.r(n);d.querySelector(".out").innerHTML=`<div class="box ${r[0]}"><b>Punteggio ${String(n).replace(".",",")}</b> · ${r[1]}</div>`};d.onchange=up;up()});
}
function quadro(s,k){
  const sec=(t,a,c)=>a?`<div class="card ${c||""}"><h3>${t}</h3>${ul(a,s.id)}</div>`:"";
  app.innerHTML=`<p class="small"><a href="#/s/${s.id}/diagnosi">← ${s.nome}: diagnosi differenziali</a></p><h1>${k.nome} <span class="tag">${k.cat}</span></h1>
  ${k.nota?`<div class="box ambra">${rich(k.nota)}</div>`:""}
  ${sec("Quando sospettarla",k.sospetta)}${sec("Test e valutazioni",k.test)}${sec("Gravità",k.gravita)}${sec("Fattori di rischio",k.fattori)}${sec("Cosa fare / terapia",k.terapia,"box blu")}${sec("Cosa evitare",k.evita)}${sec("Invio, follow-up, istruzioni di rientro",k.rientro)}
  <h2>Fonti</h2>${sources(k.fonti)}`;
}
function drugs(){
  app.innerHTML=`<h1>Farmaci</h1><div class="search" style="margin-left:0"><input type="search" id="fq" placeholder="Cerca principio attivo o classe" aria-label="Cerca farmaco"></div><div id="fl"></div>`;
  const draw=v=>{const n=norm(v);const l=DB.farmaci.filter(f=>norm(f.nome+" "+f.classe+" "+f.gruppo).includes(n));
    const g=[...new Set(l.map(f=>f.gruppo))];
    document.getElementById("fl").innerHTML=l.length?g.map(x=>`<h2>${x}</h2><div class="grid">${l.filter(f=>f.gruppo===x).map(f=>`<a class="card" href="#/f/${f.id}"><h3>${f.nome}</h3><span class="muted small">${f.classe}</span></a>`).join("")}</div>`).join(""):'<p class="muted">Nessun farmaco trovato.</p>'};
  document.getElementById("fq").oninput=e=>draw(e.target.value);draw("");
}
function drugPage(f){
  const sec=(t,a,c)=>a&&a.length?`<div class="${c||"card"}"><h3>${t}</h3>${ul(a)}</div>`:"";
  const used=DB.sintomi.flatMap(s=>s.quadri.filter(k=>JSON.stringify(k).includes("[["+f.id+"]]")||JSON.stringify(k).includes("[["+f.id+"|")).map(k=>`<a class="chip" href="#/s/${s.id}/q/${k.id}">${k.nome}</a>`));
  app.innerHTML=`<p class="small"><a href="#/farmaci">← Tutti i farmaci</a></p><h1>${f.nome}</h1><p class="muted">${f.classe}${f.aware?` · <span class="tag">AWaRe ${f.aware}</span>`:""} · adulto</p>
  ${sec("Da ricordare",f.chiave,"box ambra")}
  <div class="card"><h3>Posologia</h3><table>${f.posologia.map(p=>`<tr><td>${rich(p[0])}</td><td><b>${rich(p[1])}</b></td></tr>`).join("")}</table></div>
  ${sec("Indicazioni (in questo contesto)",f.indicazioni)}${sec("Controindicazioni",f.controindicazioni,"box rosso")}
  <div class="grid" style="margin-bottom:10px">${sec("Effetti indesiderati comuni",f.effetti_comuni)}${sec("Effetti gravi",f.effetti_gravi)}</div>
  ${sec("Interazioni principali",f.interazioni)}
  <div class="card"><h3>Popolazioni speciali</h3><table>${Object.entries(f.speciali).map(([a,b])=>`<tr><td>${a}</td><td>${rich(b)}</td></tr>`).join("")}</table></div>
  ${sec("Altre avvertenze",f.attenzione)}
  ${used.length?`<h2>Compare in</h2><div class="chips" style="justify-content:flex-start">${used.join("")}</div>`:""}
  <h2>Fonti</h2>${sources(f.fonti)}<p class="muted small">Sintesi non esaustiva. Prima di prescrivere controlla l'RCP aggiornato sulla Banca Dati Farmaci AIFA.</p>`;
}
function info(){
  app.innerHTML=`<h1>Info e fonti</h1><div class="card"><p>Contenuti controllati il <b>${DB.aggiornato}</b>. Le linee guida cambiano: la data accanto a ogni fonte dice quanto è recente.</p>
  <ul><li><span class="tag">IT</span> fonte italiana o in italiano.</li><li><span class="ver">da verificare</span> affermazione di pratica clinica non riscontrata nelle fonti consultate: controllala prima di usarla.</li><li>Solo adulti. Pediatria e dosi pediatriche non sono incluse.</li><li>Le fonti locali (Emilia-Romagna) vanno confrontate con i protocolli e le resistenze della tua ASL.</li></ul></div>
  <h2>Tutte le fonti</h2>${sources(Object.keys(DB.fonti))}`;
}
function route(){
  const p=location.hash.replace(/^#\/?/,"").split("/").filter(Boolean);
  let nav="home";
  if(p[0]==="s"&&sym(p[1])){const s=sym(p[1]);if(p[2]==="q"){const k=s.quadri.find(x=>x.id===p[3]);k?quadro(s,k):symptom(s,"diagnosi")}else symptom(s,TABS.some(t=>t[0]===p[2])?p[2]:"percorso")}
  else if(p[0]==="farmaci"){nav="farmaci";drugs()}
  else if(p[0]==="f"&&drug(p[1])){nav="farmaci";drugPage(drug(p[1]))}
  else if(p[0]==="info"){nav="info";info()}
  else home();
  document.querySelectorAll("[data-nav]").forEach(a=>a.classList.toggle("on",a.dataset.nav===nav));
  window.scrollTo(0,0);
}
window.addEventListener("hashchange",route);route();
if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
})();
