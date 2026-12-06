(function(){
const app=document.getElementById("app");
const drug=id=>DB.farmaci.find(f=>f.id===id);
const sym=id=>DB.sintomi.find(s=>s.id===id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");

/* sintomo che contiene un quadro: preferisce quello corrente */
const has=(s,qid)=>!!s&&s.quadri.some(k=>k.id===qid);
const symOf=(qid,sid)=>has(sym(sid),qid)?sid:(DB.sintomi.find(s=>has(s,qid))||{}).id;

/* testo con link e marcatori */
function rich(t,sid){
  return esc(t)
   .replace(/\[\[q:([\w-]+)\|([^\]]+)\]\]/g,(m,q,l)=>{const o=symOf(q,sid);return o?`<a href="#/s/${o}/q/${q}">${l}</a>`:l})
   .replace(/\[\[([\w-]+)(?:\|([^\]]+))?\]\]/g,(m,id,l)=>{const d=drug(id);return d?`<a href="#/f/${id}">${l||d.nome.toLowerCase()}</a>`:(l||id)})
   .replace(/\{v\}/g,'<span class="ver" title="Non riscontrato nelle fonti consultate">da verificare</span>');
}
const ul=(a,sid)=>`<ul>${a.map(x=>`<li>${rich(x,sid)}</li>`).join("")}</ul>`;
const sources=ids=>!ids||!ids.length?'<p class="muted small">Nessuna fonte consultata per questa sezione.</p>':
 `<ul class="small">${ids.map(i=>{const f=DB.fonti[i];return `<li><a href="${esc(f.u)}" target="_blank" rel="noopener">${esc(f.n)}</a> <span class="muted">(${esc(f.a)})</span> ${f.it?'<span class="tag">IT</span>':""}</li>`}).join("")}</ul>`;

/* ---------- ricerca ---------- */
const STOP=new Set("di del della dei con senza da e ed il la lo le gli un una al alla nel nella nelle negli per mal ha ho paziente pz molto anni che non dopo quando fare faccio sente".split(" "));
const words=s=>norm(s).split(/[^a-z0-9]+/).filter(w=>w.length>2&&!STOP.has(w));
const hit=(w,phrase)=>words(phrase).some(p=>p===w||(w.length>=4&&p.startsWith(w))||(p.length>=5&&w.startsWith(p.slice(0,-1))));
/* parole troppo generiche per indicare da sole un quadro */
const GENERICHE=new Set(["dolore","secca","contatto","area"]);
function search(q){
  const ws=words(q), used=new Set(), out={sintomi:[],quadri:[],farmaci:[],ignoti:[]};
  if(!ws.length)return out;
  const score=new Map(), trovati=new Map();
  DB.sintomi.forEach(s=>{
    const m=ws.filter(w=>s.sinonimi.some(x=>hit(w,x)));
    m.forEach(w=>used.add(w));
    score.set(s,m.length);
  });
  /* le parole che nominano un motivo di visita non bastano a indicare un quadro */
  const utili=ws.filter(w=>!DB.sintomi.some(s=>hit(w,s.nome)));
  DB.sintomi.forEach(s=>trovati.set(s,s.quadri.map(k=>({s,k,found:utili.filter(w=>[k.nome,...k.tag].some(x=>hit(w,x)))}))
    .filter(x=>x.found.some(w=>!GENERICHE.has(w)))));
  /* un quadro condiviso va sotto il motivo di visita più pertinente */
  const ordine=[...DB.sintomi].sort((a,b)=>score.get(b)-score.get(a)||trovati.get(b).length-trovati.get(a).length);
  const visti=new Set();
  ordine.forEach(s=>trovati.get(s).forEach(x=>{if(!visti.has(x.k)){visti.add(x.k);out.quadri.push(x);x.found.forEach(w=>used.add(w))}}));
  const nq=s=>out.quadri.filter(x=>x.s===s).length;
  out.sintomi=ordine.filter(s=>score.get(s)||nq(s));
  out.nominato=out.sintomi.find(s=>score.get(s));
  DB.farmaci.forEach(f=>{const m=ws.filter(w=>hit(w,f.nome)||hit(w,f.classe));if(m.length){out.farmaci.push(f);m.forEach(w=>used.add(w))}});
  /* a parità di parole: prima il motivo di visita nominato, poi i quadri di allarme */
  const urg=x=>x.k.cat.startsWith("Allarme")?1:0;
  out.quadri.sort((a,b)=>b.found.length-a.found.length||score.get(b.s)-score.get(a.s)||urg(b)-urg(a));
  out.ignoti=ws.filter(w=>!used.has(w)&&!(GENERICHE.has(w)&&used.size));
  return out;
}
const ALLARME=/sangue|emottisi|dispnea|affanno|fiato corto|non respira|soffoc|dolore toracico|dolore al petto|cianosi|confus|sincope|svenut|stridore|sbava|trisma|anafila|testicol|anuria|non urina/;
function resultsHTML(q){
  if(!q.trim())return "";
  const r=search(q), n=norm(q);
  let h="";
  if(ALLARME.test(n)){
    const s=r.nominato||sym("dispnea")||DB.sintomi[0];
    h+=`<div class="box rosso"><b>Hai inserito un possibile segno di allarme.</b> Controlla subito parametri e <a href="#/s/${s.id}/allarme">red flag (${s.nome.toLowerCase()})</a>.</div>`;
  }
  if(r.sintomi.length)h+=`<h2>Motivo di visita</h2><div class="grid">${r.sintomi.map(s=>`<a class="card" href="#/s/${s.id}"><h3>${s.icona} ${s.nome}</h3><span class="muted small">Percorso decisionale, red flag, diagnosi differenziali</span></a>`).join("")}</div>`;
  if(r.quadri.length)h+=`<h2>Quadri che condividono i termini inseriti</h2><p class="muted small">Ordinati per numero di parole corrispondenti: non è una probabilità diagnostica. Le negazioni (“senza febbre”) non vengono interpretate.</p><div class="grid">${r.quadri.slice(0,8).map(x=>`<a class="card" href="#/s/${x.s.id}/q/${x.k.id}"><h3>${x.k.nome}</h3><span class="tag">${x.k.cat}</span> <span class="muted small">${x.s.nome} · ${x.found.join(", ")}</span></a>`).join("")}</div>`;
  if(r.farmaci.length)h+=`<h2>Farmaci</h2><div class="chips" style="justify-content:flex-start">${r.farmaci.map(f=>`<a class="chip" href="#/f/${f.id}">💊 ${f.nome}</a>`).join("")}</div>`;
  if(r.ignoti.length)h+=`<p class="muted">Non ancora coperto: <b>${esc(r.ignoti.join(", "))}</b>. Motivi di visita disponibili: ${DB.sintomi.map(s=>s.nome.toLowerCase()).join(", ")}.</p>`;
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
const tabsFor=s=>TABS.filter(t=>t[0]!=="calcolatori"||(s.calcoli&&s.calcoli.length));
function symptom(s,tab){
  const tabs=tabsFor(s);if(!tabs.some(t=>t[0]===tab))tab="percorso";
  app.innerHTML=`<h1>${s.icona} ${s.nome} <span class="tag">adulto</span></h1><p class="muted">${s.intro}</p>
  <div class="tabs">${tabs.map(t=>`<a href="#/s/${s.id}/${t[0]}" class="${t[0]===tab?"on":""}">${t[1]}</a>`).join("")}</div><div id="t"></div>`;
  const t=document.getElementById("t");
  const cards=a=>`<div class="grid">${a.map(x=>`<div class="card"><h3>${x[0]}</h3>${ul(x[1],s.id)}</div>`).join("")}</div>`;
  ({percorso:()=>tree(s,t),mappa:()=>map(s,t),allarme:()=>flags(s,t),
    visita:()=>t.innerHTML=`<h2>Anamnesi mirata</h2>${cards(s.anamnesi)}<h2>Esame obiettivo</h2>${cards(s.esame)}<h2>Fonti</h2>${sources(s.fontiVisita)}`,
    diagnosi:()=>t.innerHTML=`<div class="grid">${s.quadri.map(k=>`<a class="card" href="#/s/${s.id}/q/${k.id}"><h3>${k.nome}</h3><span class="tag">${k.cat}</span></a>`).join("")}</div>`,
    calcolatori:()=>calcs(s,t)})[tab]();
}
function tree(s,el){
  const T=s.albero, p=trail[s.id]||(trail[s.id]=[]);
  const id=p.length?p[p.length-1].to:T.start, n=T.nodi[id];
  let h=p.length?`<ol class="path">${p.map(x=>`<li>${esc(x.q)} <b>${esc(x.a)}</b></li>`).join("")}</ol>`:"";
  if(n.d){
    h+=`<div class="card"><h2 style="margin-top:0">${esc(n.d)}</h2>${n.nota?`<p class="muted">${esc(n.nota)}</p>`:""}${n.aiuto?ul(s.redFlags,s.id):""}<div class="opts">${n.o.map((o,i)=>`<button data-i="${i}">${esc(o[0])} →</button>`).join("")}</div></div>`;
  }else{
    h+=`<div class="box ${n.tono}"><h2 style="margin-top:0">${esc(n.esito)}</h2>${ul(n.passi,s.id)}${n.calc?`<p><a href="#/s/${s.id}/calcolatori">Apri i calcolatori →</a></p>`:""}</div><h2>Approfondisci</h2><div class="grid">${n.q.map(q=>{const k=s.quadri.find(x=>x.id===q);return `<a class="card" href="#/s/${s.id}/q/${q}"><h3>${k.nome}</h3><span class="muted small">Test, terapia, quando inviare, fonti</span></a>`}).join("")}</div>`;
  }
  if(p.length)h+=`<div class="row"><button id="back">← Indietro</button><button id="reset">Ricomincia</button></div>`;
  el.innerHTML=h;
  el.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{const o=n.o[+b.dataset.i];p.push({q:n.d,a:o[0],to:o[1]});tree(s,el)});
  const bk=el.querySelector("#back");if(bk){bk.onclick=()=>{p.pop();tree(s,el)};el.querySelector("#reset").onclick=()=>{p.length=0;tree(s,el)}}
}
/* mappa a colpo d'occhio: i contenuti stanno in s.mappa */
function map(s,el){
  const M=s.mappa;
  const q=([id,l])=>`<a href="#/s/${symOf(id,s.id)}/q/${id}">${l}</a>`;
  el.innerHTML=`<div class="map">
  <div class="n head">${M.titolo}</div><div class="arr">↓</div>
  <div class="n rosso box" style="text-align:left"><b>1. Red flag?</b> ${rich(M.allarme,s.id)} (<a href="#/s/${s.id}/allarme">elenco</a>)</div><div class="arr">↓ no</div>
  <div class="n head">${M.domanda}</div><div class="arr">↓</div>
  <div class="cols">${M.colonne.map(c=>`<div class="col"><div class="n head">${esc(c[0])}</div>${c[1].map(x=>`<div class="n">${rich(x[0],s.id)}${(x[1]||[]).map(q).join("")}</div>`).join("")}</div>`).join("")}</div></div>
  <h2>Fonti</h2>${sources(M.fonti)}`;
}
const CAMPI={spo:"SpO₂ %",fr:"FR /min",fc:"FC /min",pas:"PA sistolica",pad:"PA diastolica",tc:"Temperatura °C"};
function flags(s,el){
  const P=s.parametri;
  el.innerHTML=`<div class="box rosso"><h3>Segni di allarme: spunta quelli presenti</h3>${s.redFlags.map(f=>`<label class="chk"><input type="checkbox"><span>${rich(f,s.id)}</span></label>`).join("")}</div><div id="fo" role="status"></div>
  <h2>Parametri</h2><div class="card"><div class="fields">
  ${Object.entries(CAMPI).map(([id,l])=>`<label>${l}<input type="number" id="${id}" step="any" inputmode="decimal"></label>`).join("")}
  </div><label class="chk"><input type="checkbox" id="conf"><span>Confusione di nuova insorgenza</span></label><div id="po" role="status"></div>
  <p class="muted small">${P.nota}</p></div>
  <h2>Fonti</h2>${sources(P.fonti)}`;
  const boxes=[...el.querySelectorAll(".rosso input")];
  boxes.forEach(b=>b.onchange=()=>{const n=boxes.filter(x=>x.checked).length;el.querySelector("#fo").innerHTML=n?`<div class="box rosso"><b>${n} segno/i di allarme: gestisci come urgenza (118 / PS).</b></div>`:""});
  const upd=()=>{
    const v={};
    Object.keys(CAMPI).forEach(i=>{const x=el.querySelector("#"+i).value,n=parseFloat(x.replace(",","."));v[i]=x===""||isNaN(n)?null:n});
    v.conf=el.querySelector("#conf").checked;
    const {r,a}=P.valuta(v);
    el.querySelector("#po").innerHTML=(r.length?`<div class="box rosso"><b>Allarme:</b>${ul(r,s.id)}</div>`:"")+(a.length?`<div class="box ambra"><b>Attenzione:</b>${ul(a,s.id)}</div>`:"");
  };
  el.querySelectorAll(".card input").forEach(i=>i.oninput=i.onchange=upd);
}
function calcs(s,el){
  const num=v=>String(v).replace(".",",").replace("-","−"), sign=v=>(v<0?"":"+")+num(v);
  el.innerHTML=s.calcoli.map(k=>{const c=DB.calcoli[k];return `<div class="card" data-c="${k}"><h3>${c.t}</h3>${c.i.map(i=>`<label class="chk"><input type="checkbox" value="${i[1]}"><span>${i[0]} <span class="muted">(${sign(i[1])})</span></span></label>`).join("")}<div class="out" role="status"></div><p class="muted small">${c.nota}</p>${sources(c.f)}</div>`}).join("");
  el.querySelectorAll("[data-c]").forEach(d=>{const c=DB.calcoli[d.dataset.c],up=()=>{const sel=[...d.querySelectorAll("input:checked")],n=sel.reduce((a,x)=>a+ +x.value,0),r=c.r(n,sel.length);d.querySelector(".out").innerHTML=`<div class="box ${r[0]}"><b>Punteggio ${num(n)}</b> · ${r[1]}</div>`};d.onchange=up;up()});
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
  const seen=new Set(), cita=o=>{const j=JSON.stringify(o);return j.includes("[["+f.id+"]]")||j.includes("[["+f.id+"|")};
  const used=DB.sintomi.flatMap(s=>s.quadri.filter(k=>!seen.has(k)&&cita(k)&&seen.add(k)).map(k=>`<a class="chip" href="#/s/${s.id}/q/${k.id}">${s.icona} ${k.nome}</a>`));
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
  if(p[0]==="s"&&sym(p[1])){const s=sym(p[1]);if(p[2]==="q"){const k=s.quadri.find(x=>x.id===p[3]);k?quadro(s,k):symptom(s,"diagnosi")}else symptom(s,p[2]||"percorso")}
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
