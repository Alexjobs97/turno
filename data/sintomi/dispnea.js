/* SINTOMO: DISPNEA (adulto ≥18 anni). Alcuni quadri sono condivisi con il percorso della tosse. */
(function(){
const comune=id=>DB.sintomi.find(s=>s.id==="tosse").quadri.find(k=>k.id===id);

DB.sintomi.push({
id:"dispnea", nome:"Dispnea", icona:"💨",
sinonimi:["dispnea","affanno","fiato corto","mancanza di respiro","mancanza d'aria","fame d'aria","non respira","respirare","soffoco","soffocamento"],
intro:"Adulto con dispnea. Prima stabilità e parametri, poi la causa: polmone, cuore, altro. L'ansia è una diagnosi di esclusione.",

redFlags:[
 "SpO₂ <92% in aria ambiente (sotto 90% è grave)",
 "Dispnea a riposo, incapacità di completare le frasi, FR ≥30/min",
 "Muscoli accessori, scarso ingresso d'aria, torace silente",
 "Alterazione di coscienza, agitazione, confusione",
 "Cianosi",
 "Stridore, scialorrea, impossibilità a parlare o tossire (vie aeree)",
 "Orticaria o angioedema con broncospasmo, stridore o ipotensione (anafilassi)",
 "Dolore toracico o sincope",
 "Palpitazioni con instabilità",
 "PA sistolica <90 mmHg",
 "Murmure assente da un lato con ipotensione o giugulari turgide (pneumotorace iperteso)",
 "Ortopnea grave, espettorato schiumoso, crepitii diffusi (edema polmonare)"
],

anamnesi:[
 ["Tempo e andamento",["Esordio in secondi/minuti (pneumotorace, embolia, corpo estraneo, anafilassi), ore/giorni (polmonite, scompenso, asma, BPCO), settimane/mesi (interstizio, versamento, anemia)","A riposo o solo da sforzo? Quanto sforzo?","Peggiora da sdraiato? Sveglia di notte?","Episodi simili in passato?"]],
 ["Sintomi associati",["Dolore toracico (oppressivo o pleuritico)","Tosse, espettorato, sangue, febbre","Sibili","Palpitazioni, sincope","Edemi, aumento di peso, un polpaccio gonfio","Calo di peso, sudorazioni notturne","Formicolii periorali e alle mani (iperventilazione: solo dopo aver escluso il resto) {v}"]],
 ["Storia e terapia",["Asma, BPCO (SpO₂ abituale, O₂ domiciliare, inalatori)","Cardiopatia, scompenso, aritmie, ipertensione","TVP/EP, neoplasia, immobilizzazione, chirurgia, estrogeni, gravidanza o puerperio","Diabete, insufficienza renale","Allergie; nuovi farmaci o alimenti; punture di insetto"]],
 ["Esposizioni",["Fumo","Stufe, caldaie, bracieri; altri in casa con cefalea (monossido)","Polveri, fumi, inalazioni tossiche","Boccone o oggetto andato di traverso"]]
],

esame:[
 ["Parametri (sempre)",["SpO₂ (se normale non esclude l'embolia)","FR contata per 30–60 s","FC e ritmo, PA, temperatura","Stato di coscienza","Glicemia capillare {v}"]],
 ["Colpo d'occhio",["Parla a frasi? Postura obbligata, muscoli accessori","Cianosi, sudorazione, pallore","Orticaria, edema di labbra o lingua, stridore"]],
 ["Torace",["Sibili, espirio prolungato → asma / BPCO / scompenso","Crepitii focali → polmonite; bibasali → scompenso / interstiziopatia","Murmure ridotto e iperfonesi → pneumotorace","Murmure ridotto e ottusità → versamento","Torace silente → ostruzione critica"]],
 ["Cuore, collo, arti",["Soffi, terzo tono, ritmo irregolare","Giugulari turgide","Edemi; polpaccio dolente o asimmetrico","Polso paradosso >12 mmHg (es. asma grave, tamponamento)"]],
 ["Esami utili",["ECG","Rx torace","Emogasanalisi se disponibile","Emocromo, NT-proBNP; D-dimero secondo Wells"]]
],
fontiVisita:["msd_disp","gina","er_bpco","msd_pnx"],
calcoli:["wells","perc","crb","bpco"],

parametri:{
 nota:"O₂: in generale target 94–98%, 88–92% se rischio di ipercapnia (RCUK); nell'asma GINA indica 92–95%. Valori normali non escludono cause gravi (embolia, monossido, anemia).",
 fonti:["msd_disp","rcuk_ana","er_bpco","gina","hf_acuto","msd_epa","co"],
 valuta:v=>{
  const o=DB.soglie(v),{spo:S,fr:F,fc:C,pas:P,pad:D,tc:T}=v;
  if(S!==null){if(S<90)o.r.push("SpO₂ <90%: ipossiemia grave, ossigeno");else if(S>=92&&S<94)o.a.push("SpO₂ 92–93%: non compatibile con asma lieve")}
  if(F!==null&&F>25)o.a.push("FR >25: se scompenso acuto con distress e SpO₂ <90%, considera CPAP / ventilazione non invasiva");
  else if(F!==null&&F>=24)o.a.push("FR ≥24: criterio di gravità nella BPCO");
  if(C!==null&&C<=130){if(C>100)o.a.push("FC >100: pesa nel Wells e nel PERC");else if(C>=95)o.a.push("FC ≥95: criterio di gravità nella BPCO")}
  if(P!==null&&P>=90&&P<100)o.a.push("PA sistolica <100: segno preoccupante nell'edema polmonare");
  if(D!==null&&D<=60)o.a.push("PA diastolica ≤60: criterio del CRB-65 se sospetti polmonite");
  if(T!==null&&T>=38)o.a.push("Febbre ≥38 °C: considera polmonite");
  return o;
 }
},

mappa:{
 titolo:"DISPNEA nell'adulto",
 allarme:"Sì → 118, ossigeno, ABCDE · [[q:anafilassi|anafilassi]]? [[q:corpo-estraneo|soffocamento]]?",
 domanda:"2. Come è iniziata?",
 colonne:[
  ["Improvvisa (minuti)",[["Orticaria, edema, allergene",[["anafilassi","Anafilassi"]]],["Boccone o oggetto",[["corpo-estraneo","Ostruzione"]]],["Dolore pleuritico",[["embolia","Embolia"],["pnx","Pneumotorace"]]],["Dolore oppressivo, sudorazione",[["sca","Sindrome coronarica"]]],["Palpitazioni",[["aritmia","Aritmia"]]]]],
  ["Ore – giorni",[["Sibili, malattia nota",[["asma","Asma"],["bpco","BPCO"]]],["Febbre, crepitii focali",[["polmonite","Polmonite"]]],["Ortopnea, edemi",[["scompenso","Scompenso"]]],["Cefalea, più persone in casa",[["co","Monossido"]]],["Respiro profondo, torace libero",[["acidosi","Acidosi metabolica"]]]]],
  ["Settimane – mesi",[["Ortopnea, sforzo",[["scompenso","Scompenso"]]],["Fumatore",[["bpco","BPCO"]]],["Pallore, astenia",[["anemia","Anemia"]]],["Ottusità basale",[["versamento","Versamento"]]],["Crepitii ‘a velcro’",[["interstizio","Interstiziopatia"]]],["Solo dopo aver escluso il resto",[["ansia","Ansia"]]]]]
 ],
 fonti:["msd_disp","rcuk_ana","gina","er_bpco","er_pac"]
},

albero:{
 start:"allarme",
 nodi:{
  allarme:{d:"È instabile o ha almeno un segno di allarme?",aiuto:"redflags",o:[["Sì","emergenza"],["No","esordio"]]},
  emergenza:{d:"Cosa suggerisce la valutazione immediata?",nota:"Intanto: 118, ABCDE, saturimetro, posizione comoda, ossigeno.",o:[["Allergene, orticaria/angioedema, stridore o ipotensione","e_ana"],["Soffocamento: non riesce a parlare o tossire","e_soff"],["Sibili o torace silente","e_bronco"],["Ortopnea, crepitii diffusi, cardiopatia","e_epa"],["Dolore toracico","e_dt"],["Murmure assente da un lato","e_pnx"],["Non chiaro","e_emerg"]]},
  e_ana:{esito:"Anafilassi: adrenalina IM subito",tono:"rosso",passi:["[[adrenalina]] 500 mcg IM (0,5 ml di 1 mg/ml) nella coscia anterolaterale","118; rimuovi il trigger","Sdraiato (semiseduto se dispnoico; sul fianco sinistro in gravidanza); non farlo alzare","Ossigeno alla massima concentrazione con reservoir, poi titola a 94–98% (88–92% se rischio di ipercapnia); fluidi EV 500–1000 ml se ipotensione","Ripeti l'adrenalina dopo 5 minuti se persistono problemi di vie aeree, respiro o circolo","Antistaminico solo dopo; cortisonici non di routine"],q:["anafilassi"]},
  e_soff:{esito:"Ostruzione da corpo estraneo",tono:"rosso",passi:["Tosse efficace: incoraggialo a tossire","Tosse inefficace ma cosciente: 5 colpi dorsali, poi 5 compressioni addominali, alternando","Se perde coscienza: inizia la RCP","Chiama subito il 118"],q:["corpo-estraneo"]},
  e_bronco:{esito:"Broncospasmo grave",tono:"rosso",passi:["118","[[salbutamolo]] 6–10 puff con distanziatore (o 5 mg nebulizzati) ogni 20–30 min + [[ipratropio]]","[[prednisone]]: asma 40–50 mg (BPCO 30–40 mg)","Ossigeno: asma target 92–95%; BPCO a rischio di ipercapnia 88–92% {v}","Orticaria o allergene? È anafilassi: adrenalina"],q:["asma","bpco","anafilassi"]},
  e_epa:{esito:"Sospetto edema polmonare acuto",tono:"rosso",passi:["118, paziente seduto, accesso venoso, ECG","Ossigeno se SpO₂ <90%; CPAP / ventilazione non invasiva precoce se disponibile e FR >25","[[furosemide]] 40 mg EV (se già in terapia: doppio della dose orale giornaliera)","Nitrati EV considerabili se PA sistolica >110 mmHg, secondo competenza","Cerca la causa: sindrome coronarica, aritmia, crisi ipertensiva, infezione {v}"],q:["scompenso","sca","aritmia"]},
  e_dt:{esito:"Dispnea con dolore toracico",tono:"rosso",passi:["118; ECG a 12 derivazioni appena possibile","Sospetta sindrome coronarica: [[asa]] 160–325 mg masticati se non controindicato","Prima dell'antiaggregante chiediti se può essere una dissezione aortica {v}","Considera embolia (Wells) e pneumotorace"],q:["sca","embolia","pnx"]},
  e_pnx:{esito:"Sospetto pneumotorace",tono:"rosso",passi:["118, ossigeno","Iperteso (ipotensione, distress grave, giugulari turgide): diagnosi clinica, decompressione con ago 14–16G al 2° spazio intercostale sull'emiclaveare, da chi è formato","Se iperteso non aspettare la radiografia"],q:["pnx"]},
  e_emerg:{esito:"Instabile, causa non chiara",tono:"rosso",passi:["118 / PS","ABCDE, ossigeno titolato, accesso venoso, ECG, glicemia {v}","Ricorda embolia, tamponamento, acidosi metabolica, sepsi, monossido"],q:["embolia","acidosi","co","scompenso"]},

  esordio:{d:"Come è iniziata?",o:[["Improvvisa (secondi o minuti)","improvvisa"],["In ore o pochi giorni","acuta"],["Da settimane o mesi","cronica"]]},
  improvvisa:{d:"Quale quadro è più coerente?",o:[["Dolore pleuritico, tachicardia, fattori di rischio trombotico","e_ep"],["Dolore pleuritico da un lato e murmure ridotto","e_pnx2"],["Dolore oppressivo, sudorazione, rischio cardiovascolare","e_dt"],["Palpitazioni, polso irregolare o molto rapido","e_aritm"],["Nessuna spiegazione evidente","e_ep2"]]},
  e_ep:{esito:"Sospetta embolia polmonare",tono:"rosso",passi:["Calcola Wells; se il sospetto è basso, PERC","Wells ≤4: serve il D-dimero; >4: angio-TC","In guardia medica, se l'embolia non è esclusa → PS","Una SpO₂ normale non la esclude"],q:["embolia"],calc:"wells"},
  e_pnx2:{esito:"Sospetto pneumotorace",tono:"rosso",passi:["Invio in PS per Rx torace","Instabilità: 118"],q:["pnx"]},
  e_aritm:{esito:"Sospetta aritmia",tono:"rosso",passi:["ECG subito","Ipotensione, sincope, dolore toracico o scompenso: 118 {v}","Fibrillazione atriale di nuova insorgenza con dispnea: invio in PS {v}"],q:["aritmia","scompenso"]},
  e_ep2:{esito:"Dispnea improvvisa non spiegata",tono:"rosso",passi:["Non attribuirla all'ansia: nel dubbio invia in PS","ECG, SpO₂, calcolo di Wells"],q:["embolia","sca","ansia"],calc:"wells"},

  acuta:{d:"Cosa prevale?",o:[["Sibili, asma o BPCO","e_oss"],["Febbre, tosse, crepitii focali","e_cap"],["Ortopnea, edemi, rantoli basali","e_sc"],["Cefalea, nausea, capogiro, possibile fumo da stufe o caldaie","e_co"],["Respiro profondo e frequente, torace libero (diabete, rene)","e_acid"],["Nessuno di questi","e_altro"]]},
  e_oss:{d:"Asma o BPCO?",o:[["Asma","e_asma"],["BPCO","e_bpco"]]},
  e_asma:{esito:"Riacutizzazione asmatica",tono:"ambra",passi:["Classifica la gravità (SpO₂, FR, parola, PEF)","[[salbutamolo]] con distanziatore: lieve 4 puff; moderata 4–6 puff ogni 20–30 min fino a 3 volte","[[ipratropio]] se moderata o risposta scarsa","Moderata o grave: [[prednisone]] 40–50 mg per 5–7 giorni","Rivaluta entro 1 ora"],q:["asma"]},
  e_bpco:{esito:"Riacutizzazione di BPCO",tono:"ambra",passi:["Gravità (calcolatore) e criteri di PS","[[salbutamolo]] ± [[ipratropio]]","Moderata o grave: [[prednisone]] 30–40 mg/die per 5 giorni","Antibiotico solo con criteri di infezione batterica"],q:["bpco"],calc:"bpco"},
  e_cap:{esito:"Polmonite comunitaria → CRB-65±DS",tono:"ambra",passi:["0–1: domicilio · 2: valuta ospedale (NICE: invia) · ≥3: ospedale","Domicilio: [[amoxicillina]] o [[amoxi-clav]]; fattori di rischio e allergie nel quadro","Controllo a 48–72 ore"],q:["polmonite"],calc:"crb"},
  e_sc:{esito:"Sospetto scompenso cardiaco",tono:"ambra",passi:["Esordio rapido, ipossiemia, ipotensione, dolore o aritmia → PS","Forma stabile: ECG, NT-proBNP (soglie per età nel quadro), ecocardiogramma","Già in terapia e lieve peggioramento: concorda la modifica del diuretico e ricontrolla presto {v}"],q:["scompenso"]},
  e_co:{esito:"Sospetta intossicazione da monossido",tono:"rosso",passi:["Allontana dall'ambiente, 118; pensa ai conviventi","Ossigeno al 100% con maschera con reservoir","Il saturimetro dà valori falsamente normali: serve la COHb"],q:["co"]},
  e_acid:{esito:"Sospetta acidosi metabolica",tono:"rosso",passi:["Glicemia capillare e chetoni se disponibili {v}","Invio in PS per emogasanalisi e laboratorio"],q:["acidosi"]},
  e_altro:{esito:"Dispnea recente senza causa chiara",tono:"ambra",passi:["Ricontrolla i parametri, anche dopo un piccolo sforzo {v}","Escludi embolia (Wells / PERC) e sindrome coronarica","Nel dubbio invia in PS"],q:["embolia","sca","anemia","versamento"],calc:"wells"},

  cronica:{d:"Ci sono segni che richiedono un approfondimento rapido?",nota:"Peggioramento recente, dispnea a riposo, calo di peso, sudorazioni notturne, emottisi, dolore toracico, palpitazioni.",o:[["Sì","e_rapido"],["No","tratto"]]},
  e_rapido:{esito:"Approfondimento rapido",tono:"ambra",passi:["Rx torace, emocromo, ECG in tempi brevi","Invio specialistico o in PS secondo la gravità"],q:["versamento","interstizio","anemia","scompenso"]},
  tratto:{d:"Quale quadro prevale?",o:[["Ortopnea, edemi, cardiopatia","e_sc"],["Fumo, tosse, espettorato","e_bpcoc"],["Variabile, notturna, sibili, atopia","e_asmac"],["Pallore, astenia, perdite di sangue","e_anemia"],["Crepitii ‘a velcro’ o ottusità basale","e_inter"],["Esame ed esami di base normali","e_funz"]]},
  e_bpcoc:{esito:"Probabile BPCO",tono:"verde",passi:["Spirometria con broncodilatazione","Stop fumo, vaccinazioni, pneumologo"],q:["bpco"]},
  e_asmac:{esito:"Probabile asma",tono:"verde",passi:["Spirometria o monitoraggio del PEF","Terapia con steroide inalatorio: [[budesonide-formoterolo]] secondo GINA"],q:["asma"]},
  e_anemia:{esito:"Cerca un'anemia",tono:"ambra",passi:["Emocromo e ferritina {v}","Sanguinamento attivo o instabilità → PS"],q:["anemia"]},
  e_inter:{esito:"Interstiziopatia o versamento",tono:"ambra",passi:["Rx torace; ecografia o TC secondo il quadro","Pneumologo"],q:["interstizio","versamento"]},
  e_funz:{esito:"Valuta cause meno evidenti",tono:"verde",passi:["Decondizionamento, obesità, anemia, tiroide, ipertensione polmonare, malattie neuromuscolari","Ansia e iperventilazione solo come diagnosi di esclusione"],q:["ansia","anemia"]}
 }
},

quadri:[
{id:"anafilassi",nome:"Anafilassi",cat:"Allarme",tag:["orticaria","angioedema","allergia","puntura","stridore","ipotensione","pomfi","labbra gonfie","anafilassi","shock"],
 sospetta:["Esordio rapido dopo un possibile allergene (farmaco, alimento, puntura) con problemi di vie aeree, respiro o circolo","Spesso orticaria, flushing, angioedema; la cute può anche essere normale {v}"],
 test:["Diagnosi clinica: non aspettare esami","Triptasi in ospedale {v}"],
 terapia:["[[adrenalina]] 500 mcg IM (0,5 ml di 1 mg/ml), coscia anterolaterale; ripeti dopo 5 minuti se necessario","118; rimuovi il trigger; posizione sdraiata (semiseduta se dispnea)","Ossigeno alla massima concentrazione con reservoir, poi titola a 94–98% (88–92% se rischio di ipercapnia)","Fluidi EV 500–1000 ml se ipotensione","[[cetirizina]] solo dopo la stabilizzazione, per i sintomi cutanei","Cortisonici non di routine"],
 evita:["Ritardare l'adrenalina per dare antistaminico o cortisone","Far alzare o camminare il paziente","Iniezione nel gluteo"],
 rientro:["Sempre in PS: osservazione di 2, 6 o 12 ore secondo il rischio","Poi: autoiniettore e allergologo {v}"],
 nota:"L'RCP italiano della fiala indica la ripetizione ogni 10 minuti; qui si segue il Resuscitation Council UK (5 minuti).",
 fonti:["rcuk_ana","s_adre"]},

{id:"corpo-estraneo",nome:"Ostruzione delle vie aeree da corpo estraneo",cat:"Allarme",tag:["soffocamento","boccone","strozzato","stridore","inalazione","corpo estraneo","heimlich","mangiando"],
 sospetta:["Esordio improvviso mangiando o con un oggetto in bocca: tosse, stridore, mani al collo, non riesce a parlare {v}","Forma parziale: tosse o sibilo da un lato che persiste dopo l'episodio {v}"],
 test:["Clinica: valuta se la tosse è efficace"],
 terapia:["Tosse efficace: incoraggia a tossire, sorveglia","Tosse inefficace, cosciente: 5 colpi dorsali e 5 compressioni addominali, ripetuti","Incosciente: RCP","Chiama aiuto / 118 presto"],
 rientro:["Dopo compressioni addominali, o se restano tosse, disfagia o sensazione di corpo estraneo: valutazione in PS {v}"],
 fonti:["rcuk_chok"]},

comune("asma"), comune("bpco"), comune("polmonite"), comune("embolia"), comune("scompenso"),

{id:"sca",nome:"Sindrome coronarica acuta",cat:"Allarme",tag:["dolore toracico","dolore al petto","sudorazione","oppressione","infarto","angina","diabetico","irradiato","braccio","mandibola"],
 sospetta:["Dolore o oppressione toracica, anche irradiata a braccio o mandibola, con sudorazione e nausea {v}","La dispnea può essere l'unico sintomo (anziani, donne, diabetici) {v}"],
 test:["ECG a 12 derivazioni subito {v}","Troponina in ospedale: un ECG normale non esclude {v}"],
 terapia:["118","[[asa]] 160–325 mg masticati se non controindicato","Nitroglicerina sublinguale 0,3–0,6 mg ogni 4–5 minuti, fino a 3 dosi; non se ipotensione, sospetto infarto destro o inibitori della PDE5 recenti {v}","Ossigeno se ipossiemico {v}","Morfina EV 2–4 mg solo con cautela e secondo competenza"],
 evita:["Altri FANS {v}","Che il paziente vada in PS da solo {v}"],
 nota:"Le linee guida ESC sulle sindromi coronariche non sono state lette per questa versione: confronta con il protocollo del 118 locale.",
 fonti:["msd_sca","s_asa"]},

{id:"pnx",nome:"Pneumotorace",cat:"Allarme",tag:["dolore pleuritico","dolore toracico","improvvisa","longilineo","trauma","pneumotorace","fumatore"],
 sospetta:["Dolore pleuritico e dispnea improvvisi: giovane longilineo fumatore, BPCO, trauma, procedure {v}","Fremito e murmure ridotti, iperfonesi da un lato","Iperteso: ipotensione, tachicardia, distress, giugulari turgide, trachea deviata {v}"],
 test:["Rx torace se stabile","L'iperteso è una diagnosi clinica"],
 terapia:["Iperteso: decompressione immediata con ago 14–16G, 2° spazio intercostale sull'emiclaveare, poi drenaggio","Altrimenti: PS","Ossigeno"],
 rientro:["Dopo la dimissione: volo e immersioni solo con via libera specialistica {v}"],
 fonti:["msd_pnx"]},

{id:"aritmia",nome:"Aritmia (inclusa fibrillazione atriale)",cat:"Allarme / acuta",tag:["palpitazioni","cardiopalmo","irregolare","fibrillazione","tachicardia","bradicardia","sincope","svenimento"],
 sospetta:["Palpitazioni, polso irregolare o frequenza molto alta o bassa, sincope, astenia {v}"],
 test:["ECG a 12 derivazioni","Elettroliti, TSH, emocromo {v}"],
 terapia:["Instabile (ipotensione, sincope, dolore toracico, scompenso): 118 {v}","Fibrillazione atriale: frequenza, ritmo e anticoagulazione (CHA₂DS₂-VA) in PS o con il cardiologo {v}"],
 nota:"Scheda sintetica: non sono state consultate linee guida dedicate alle aritmie.",
 fonti:["msd_disp"]},

{id:"co",nome:"Intossicazione da monossido di carbonio",cat:"Allarme",tag:["cefalea","nausea","capogiro","stufa","caldaia","braciere","monossido","incendio","conviventi","sincope"],
 sospetta:["Cefalea, capogiro, nausea, confusione, sincope","Più persone o animali nello stesso ambiente, stagione fredda {v}"],
 test:["Il saturimetro è falsamente normale","COHb con co-ossimetria (non fumatore circa 1%, fumatore fino al 10%)"],
 terapia:["Allontanare dall'ambiente, 118 e vigili del fuoco {v}","Ossigeno 100% con maschera senza rirespirazione, fino a COHb <10% e poi per altre 2–3 ore","Camera iperbarica: sintomi neurologici o sincope, gravidanza con COHb >15%, COHb >25%, ischemia"],
 fonti:["co"]},

{id:"acidosi",nome:"Acidosi metabolica (chetoacidosi e altre)",cat:"Allarme",tag:["diabete","chetoacidosi","kussmaul","respiro profondo","poliuria","sete","insufficienza renale","alito"],
 sospetta:["Respiro profondo e frequente con torace libero","Chetoacidosi: sete, poliuria, vomito, dolore addominale, alito fruttato {v}","Con gli SGLT2-inibitori la glicemia può essere poco elevata {v}"],
 test:["Glicemia, chetoni, emogasanalisi {v}"],
 terapia:["PS urgente; fluidi EV secondo protocollo {v}"],
 fonti:["msd_disp"]},

{id:"anemia",nome:"Anemia",cat:"Subacuta / cronica",tag:["pallore","astenia","stanchezza","melena","mestruazioni","sanguinamento","anemia","sforzo"],
 sospetta:["Dispnea da sforzo, astenia, pallore, tachicardia {v}","Chiedi melena, mestruazioni abbondanti, FANS, anticoagulanti {v}"],
 test:["Emocromo, ferritina, reticolociti {v}","La SpO₂ normale non la esclude {v}"],
 terapia:["Sanguinamento attivo, instabilità, sintomi cardiaci o anemia grave: PS {v}","Altrimenti cercare la causa {v}"],
 fonti:["msd_disp"]},

{id:"versamento",nome:"Versamento pleurico",cat:"Acuta / cronica",tag:["ottusità","dolore pleuritico","versamento","pleura","neoplasia"],
 sospetta:["Dispnea, dolore pleuritico; fremito e murmure ridotti, ottusità basale {v}"],
 test:["Rx torace, ecografia; toracentesi in ospedale {v}"],
 terapia:["Febbre, dispnea importante o esordio recente non spiegato: PS {v}","Cercare la causa: scompenso, polmonite, neoplasia, embolia {v}"],
 fonti:["msd_disp"]},

{id:"interstizio",nome:"Interstiziopatia polmonare",cat:"Cronica",tag:["velcro","fibrosi","dita a bacchetta","sforzo","amiodarone","metotrexato","polveri","tosse secca"],
 sospetta:["Dispnea da sforzo progressiva, tosse secca, crepitii basali ‘a velcro’, ippocratismo {v}","Esposizioni (polveri, uccelli), farmaci (amiodarone, metotrexato, [[nitrofurantoina]]), connettiviti {v}"],
 test:["TC ad alta risoluzione, spirometria con DLCO, saturazione sotto sforzo {v}"],
 terapia:["Pneumologo","Desaturazione o peggioramento rapido: PS {v}"],
 fonti:["msd_disp"]},

{id:"ansia",nome:"Ansia / iperventilazione",cat:"Diagnosi di esclusione",tag:["ansia","panico","formicolii","iperventilazione","stress","sospiri"],
 sospetta:["Iperventilazione con formicolii e paura, con esame e saturazione normali {v}"],
 test:["Prima parametri ed ECG; escludi l'embolia (PERC / Wells)"],
 terapia:["Rassicurazione e respirazione lenta guidata {v}"],
 evita:["Attribuire all'ansia una dispnea con parametri alterati","Far respirare in un sacchetto {v}"],
 fonti:["msd_disp","perc"]}
]
});
})();
