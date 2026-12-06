/* SINTOMO: TOSSE (adulto ≥18 anni)
   Sintassi nei testi: [[id-farmaco]] o [[id-farmaco|testo]] = link alla scheda; [[q:id|testo]] = link a un quadro;
   {v} in coda = "da verificare": buona pratica non riscontrata nelle fonti consultate. */
DB.sintomi.push({
id:"tosse", nome:"Tosse", icona:"🫁",
sinonimi:["tosse","tossire","tosse secca","tosse grassa","catarro","espettorato","tosse cronica","tosse acuta","emottisi","sangue con la tosse"],
intro:"Adulto con tosse. Prima escludi l'emergenza, poi classifica per durata: acuta (<3 settimane), subacuta (3–8), cronica (>8).",

redFlags:[
 "SpO₂ <92% in aria ambiente",
 "Frequenza respiratoria ≥30/min, fatica respiratoria, incapacità di completare le frasi",
 "Cianosi, torace silente",
 "Confusione o sonnolenza di nuova insorgenza",
 "Ipotensione: PA sistolica <90 mmHg",
 "Segni di sepsi o paziente molto compromesso",
 "Emottisi abbondante o ripetuta",
 "Dispnea improvvisa, dolore toracico pleuritico, sincope o segni di TVP (sospetta embolia polmonare)",
 "Stridore, sospetta inalazione di corpo estraneo {v}",
 "Orticaria/angioedema con broncospasmo o ipotensione (anafilassi)"
],

anamnesi:[
 ["Tempo e andamento",["Da quando? Esordio improvviso o graduale?","In miglioramento, stabile o in peggioramento?","Episodi simili in passato o ‘bronchiti’ ricorrenti?"]],
 ["Caratteristiche",["Secca o produttiva? Colore e quantità dell'espettorato","Sangue? Quanto? (distingui da epistassi ed ematemesi)","Orario: notturna, al risveglio, dopo i pasti, in posizione supina","Trigger: sforzo, freddo, allergeni, odori, fumo","Accessi parossistici, urlo inspiratorio, vomito post-tosse {v}"]],
 ["Sintomi associati",["Febbre, brividi, sudorazioni notturne, calo di peso","Dispnea, sibili, dolore toracico","Rinorrea, ostruzione nasale, scolo retronasale, starnuti, prurito oculare","Pirosi, rigurgito, voce roca, disfagia","Ortopnea, dispnea parossistica notturna, edemi"]],
 ["Terapia e storia",["ACE-inibitore? (causa frequente e dimenticata)","Colliri con prostaglandine, bifosfonati, calcio-antagonisti","Asma, BPCO, bronchiectasie, cardiopatia, diabete, immunodepressione","Antibiotici negli ultimi 3 mesi; ricoveri nell'ultimo anno","Allergie a farmaci"]],
 ["Esposizioni",["Fumo (pack-year), vaping","Lavoro: polveri, fumi, sostanze irritanti","Contatti con TBC, provenienza da aree endemiche, HIV","Contatti malati, viaggi, idromassaggio/saune (Legionella)"]]
],

esame:[
 ["Parametri (sempre)",["SpO₂","Frequenza respiratoria (contala davvero, 30–60 s)","Frequenza cardiaca","Pressione arteriosa","Temperatura","Stato di coscienza","Glicemia capillare se diabetico o confuso {v}"]],
 ["Ispezione",["Muscoli accessori, rientramenti, postura obbligata","Cianosi, ippocratismo digitale"]],
 ["Torace",["Crepitii focali, soffio bronchiale, ottusità → polmonite / versamento","Sibili, espirio prolungato → asma / BPCO","Rantoli bibasali → scompenso / interstiziopatia","MV assente monolaterale → pneumotorace / versamento {v}","Rantoli che spariscono con la tosse: compatibili con bronchite"]],
 ["Testa e collo",["Faringe (scolo retronasale), rinoscopia anteriore, seni paranasali","Orecchio: cerume/corpo estraneo (riflesso di Arnold)","Linfonodi cervicali e sovraclaveari"]],
 ["Cuore e arti",["Ritmo, soffi, terzo tono, turgore giugulare","Edemi declivi; polpaccio dolente o asimmetrico (TVP)"]]
],

/* ---------- ALBERO DECISIONALE ---------- */
calcoli:["crb","wells","perc","bpco"],
fontiVisita:["msd_tos","ers_cc","er_pac"],

parametri:{
 nota:"Soglie tratte dalle schede polmonite e BPCO (Emilia-Romagna) e GINA. Valori nella norma non escludono la gravità; nel BPCO cronico valuta il basale.",
 fonti:["er_pac","er_bpco","gina","nice120","wells"],
 valuta:v=>{
  const o=DB.soglie(v),{spo:S,fr:F,fc:C,pad:D,tc:T}=v;
  if(S!==null&&S>=92&&S<94)o.a.push("SpO₂ 92–93%: non compatibile con asma lieve");
  if(F!==null&&F>=24&&F<30)o.a.push("FR ≥24: criterio di gravità nella BPCO");
  if(C!==null&&C<=130){if(C>100)o.a.push("FC >100: pesa nel Wells");else if(C>=95)o.a.push("FC ≥95: criterio di gravità nella BPCO")}
  if(D!==null&&D<=60)o.a.push("PA diastolica ≤60: è un criterio del CRB-65±DS se sospetti polmonite");
  if(T!==null&&T>=38)o.a.push("Febbre ≥38 °C: considera polmonite");
  return o;
 }
},

mappa:{
 titolo:"TOSSE nell'adulto",
 allarme:"Sì → 118 / PS · Emottisi → [[q:emottisi|percorso dedicato]]",
 domanda:"2. Da quanto dura?",
 colonne:[
  ["Acuta <3 settimane",[["Febbre, crepitii, tachipnea",[["polmonite","Polmonite → CRB-65"]]],["Malattia nota che peggiora",[["asma","Asma"],["bpco","BPCO"]]],["Infezione vie aeree",[["urti","Vie superiori: no antibiotico"],["bronchite","Bronchite: non di routine"]]],["Non infettiva",[["rinite","Allergia"],["embolia","Embolia polmonare"],["scompenso","Scompenso"]]]]],
  ["Subacuta 3–8 settimane",[["Dopo infezione, in calo",[["post","Post-infettiva"]]],["Parossistica",[["pertosse","Pertosse"]]],["Sintomi sistemici",[["tbc","Tubercolosi"]]],["Altrimenti: come la cronica"]]],
  ["Cronica >8 settimane",[["Prima: allarmi?",[["neoplasia","Neoplasia"],["tbc","TBC"]]],["Poi: fumo → stop",[["ace","ACE-inibitore?"]]],["Rx torace + spirometria"],["Tratti trattabili",[["asma","Asma / eosinofilia"],["uacs","Scolo retronasale"],["mrge","Reflusso"],["bpco","BPCO"]]],["Nessuna risposta",[["refrattaria","Refrattaria → specialista"]]]]]
 ],
 fonti:["nice120","ers_cc","er_pac","er_bro","gina"]
},

albero:{
 start:"allarme",
 nodi:{
  allarme:{d:"È presente almeno un segno di allarme?",aiuto:"redflags",o:[["Sì","urgenza"],["No","emottisi"]]},
  urgenza:{esito:"Emergenza: attiva 118 / invia in PS",tono:"rosso",passi:["ABCDE, monitorizza i parametri, non lasciare solo il paziente","Ossigeno se ipossiemico: target 92–95% nell'asma; 88–92% se BPCO con rischio di ipercapnia {v}","Broncospasmo: [[salbutamolo]] + [[ipratropio]]; [[prednisone]] se asma/BPCO","Anafilassi: per prima [[adrenalina]] IM 0,5 mg (0,5 ml di 1 mg/ml) nella coscia","ECG se disponibile; accesso venoso se possibile {v}"],q:["asma","bpco","polmonite","embolia","scompenso","emottisi"]},
  emottisi:{d:"C'è sangue nell'espettorato (anche in piccola quantità)?",o:[["Sì","e_emo"],["No","durata"]]},
  e_emo:{esito:"Percorso emottisi",tono:"ambra",passi:["Conferma che sia vera emottisi (non epistassi né ematemesi)","Abbondante, ripetuta o paziente instabile → PS","Valuta embolia polmonare (calcolatore di Wells), polmonite, TBC, neoplasia","Rx torace in tempi rapidi; se negativo ma persistono fattori di rischio (fumo, età) → TC / pneumologo"],q:["emottisi","embolia","tbc","neoplasia"]},
  durata:{d:"Da quanto tempo dura?",o:[["Meno di 3 settimane (acuta)","polmonite"],["3–8 settimane (subacuta)","subacuta"],["Più di 8 settimane (cronica)","allarme_cron"]]},

  polmonite:{d:"Sospetti una polmonite?",nota:"Febbre ≥38 °C, tachipnea, dispnea, crepitii focali, dolore toracico. Nell'anziano può esserci solo confusione.",o:[["Sì","e_cap"],["No","nota_resp"]]},
  e_cap:{esito:"Polmonite comunitaria → calcola il CRB-65±DS",tono:"ambra",passi:["0–1: domicilio · 2: valuta ospedale (NICE: invia) · ≥3: ospedale","Immunodepresso: considera sempre il PS","Domicilio: [[amoxicillina]] 1 g ogni 8 h o [[amoxi-clav]]; con fattori di rischio vedi quadro","Controllo a 48–72 h"],q:["polmonite"],calc:"crb"},
  nota_resp:{d:"Ha asma o BPCO nota (o sospetta) che sta peggiorando?",o:[["Asma","e_asma"],["BPCO","e_bpco"],["No","altro_acuto"]]},
  e_asma:{esito:"Riacutizzazione asmatica",tono:"ambra",passi:["Classifica la gravità (SpO₂, FR, parola, PEF)","[[salbutamolo]] con distanziatore: lieve 4 puff; moderata 4–6 puff ogni 20–30 min, fino a 3 volte","[[ipratropio]] se moderata o risposta scarsa","Moderata/grave: [[prednisone]] 40–50 mg per 5–7 giorni","Rivaluta entro 1 h; no antibiotici di routine"],q:["asma"]},
  e_bpco:{esito:"Riacutizzazione di BPCO",tono:"ambra",passi:["Valuta gravità (calcolatore) e criteri di PS","SABA ± SAMA: [[salbutamolo]], [[ipratropio]]","Moderata/grave: [[prednisone]] 30–40 mg/die per 5 giorni","Antibiotico solo con criteri di infezione batterica"],q:["bpco"],calc:"bpco"},
  altro_acuto:{d:"Quale quadro è più coerente?",o:[["Dispnea improvvisa, tachicardia, fattori di rischio trombotico","e_ep"],["Ortopnea, edemi, rantoli basali","e_sc"],["Prurito, starnuti, stagionalità, senza febbre","e_all"],["Infezione delle vie respiratorie","compromesso"]]},
  e_ep:{esito:"Sospetta embolia polmonare",tono:"rosso",passi:["Calcola Wells","In guardia medica, se l'EP non è esclusa → PS"],q:["embolia"],calc:"wells"},
  e_sc:{esito:"Sospetto scompenso cardiaco",tono:"rosso",passi:["Esordio acuto o ipossiemia → PS","Forma stabile → ECG, NT-proBNP (soglie per età nel quadro), ecocardiogramma"],q:["scompenso"]},
  e_all:{esito:"Tosse su base allergica / rinitica",tono:"verde",passi:["[[mometasone-nasale]] e/o [[cetirizina]]","Cerca asma associata (sibili, tosse notturna)"],q:["rinite","asma"]},
  compromesso:{d:"Condizioni generali e rischio di complicanze (visita in presenza)",nota:"Alto rischio: comorbidità rilevanti; >65 anni con 2 o più (o >80 con 1 o più) tra ricovero nell'ultimo anno, diabete, scompenso, corticosteroidi orali.",o:[["Sistemicamente molto compromesso","e_ab"],["Alto rischio di complicanze","e_risk"],["Nessuno dei due","urti"]]},
  e_ab:{esito:"Antibiotico immediato e valuta l'invio",tono:"rosso",passi:["Cerca sepsi e polmonite: se presenti segni di allarme → PS","NICE: offrire antibiotico immediato; scelte: [[doxiciclina]], oppure [[amoxicillina]] o [[claritromicina]]","Gravidanza: no doxiciclina; preferita [[amoxicillina]] (NICE)"],q:["polmonite","bronchite"]},
  e_risk:{esito:"Alto rischio: considera antibiotico immediato o ‘di riserva’",tono:"ambra",passi:["NICE: [[doxiciclina]] 200 mg poi 100 mg/die (5 giorni in totale); alternative [[amoxicillina]], [[claritromicina]]","Gravidanza: no doxiciclina; preferita [[amoxicillina]] (NICE)","Ricetta di riserva: da usare solo se peggiora rapidamente o in modo significativo","Pianifica la rivalutazione"],q:["bronchite","polmonite"]},
  urti:{d:"Il quadro è…",o:[["Vie aeree superiori (raffreddore, faringe, torace libero)","e_urti"],["Bronchite acuta (tosse ± catarro, rumori che cambiano con la tosse)","e_bro"]]},
  e_urti:{esito:"Infezione delle vie aeree superiori: niente antibiotico",tono:"verde",passi:["Autocura e [[paracetamolo]] se febbre/dolore","Spiega che la tosse può durare 3–4 settimane","Dai istruzioni di rientro"],q:["urti"]},
  e_bro:{esito:"Bronchite acuta: antibiotico non di routine",tono:"verde",passi:["Idratazione, stop fumo, [[paracetamolo]] (poi [[ibuprofene]])","No broncodilatatori o cortisonici senza asma/BPCO","Rivaluta se peggiora o dura oltre 3–4 settimane"],q:["bronchite"]},

  subacuta:{d:"Cosa caratterizza la tosse subacuta?",o:[["Febbre, sudorazioni, calo di peso o rischio TBC","e_tb"],["Accessi parossistici, urlo, vomito post-tosse","e_pert"],["Seguita a un'infezione, in lento miglioramento, esame normale","e_post"],["Nessuno di questi","allarme_cron"]]},
  e_post:{esito:"Tosse post-infettiva",tono:"verde",passi:["Attesa vigile, sintomatici","Rivaluta: se supera 8 settimane segui il percorso della cronica"],q:["post"]},
  e_pert:{esito:"Sospetta pertosse",tono:"ambra",passi:["Tampone/PCR o sierologia, notifica, tutela dei contatti fragili {v}","Macrolide secondo indicazioni aggiornate di sanità pubblica {v}"],q:["pertosse"]},
  e_tb:{esito:"Sospetta tubercolosi",tono:"rosso",passi:["Mascherina chirurgica al paziente, FFP2/3 a te {v}","Rx torace e invio rapido a pneumologia / infettivologia","Notifica di malattia infettiva","Considera anche neoplasia"],q:["tbc","neoplasia"]},

  ace:{d:"Assume un ACE-inibitore?",o:[["Sì","e_ace"],["No","base"]]},
  e_ace:{esito:"Sospendi l'ACE-inibitore",tono:"verde",passi:["Sostituisci con un sartano, concordando con il curante","La risoluzione può richiedere settimane: rivaluta","Se compaiono segni di allarme: Rx torace subito","Se persiste → Rx torace + spirometria"],q:["ace"]},
  allarme_cron:{d:"Calo di peso, sudorazioni, febbre, voce roca persistente, disfagia, forte fumatore con tosse cambiata, rischio TBC?",o:[["Sì","e_img"],["No","ace"]]},
  e_img:{esito:"Approfondimento rapido",tono:"ambra",passi:["Rx torace subito, emocromo; TC e pneumologo secondo il quadro","Se assume un ACE-inibitore sospendilo comunque, senza rimandare gli accertamenti","Rischio TBC: vedi quadro dedicato"],q:["neoplasia","tbc"]},
  base:{d:"Prescrivi Rx torace e spirometria con broncodilatazione. Risultato?",nota:"ERS: sono la valutazione iniziale della tosse cronica. La TC non va fatta di routine se Rx ed esame obiettivo sono normali. Utili anche emocromo con eosinofili.",o:[["Rx anomalo","e_img"],["Ostruzione alla spirometria","ostr"],["Entrambi normali","fenotipo"]]},
  ostr:{d:"L'ostruzione è…",o:[["Reversibile (asma)","e_asmac"],["Persistente (BPCO)","e_bpcoc"]]},
  e_asmac:{esito:"Asma",tono:"verde",passi:["Imposta terapia con ICS: [[budesonide-formoterolo]] secondo step GINA","Controlla tecnica inalatoria; invio allergologo/pneumologo secondo il caso"],q:["asma"]},
  e_bpcoc:{esito:"Probabile BPCO",tono:"verde",passi:["Stop fumo, vaccinazioni, pneumologo per inquadramento (GOLD)","ERS: prova di 2–4 settimane con ICS + broncodilatatore long-acting se ostruzione fissa"],q:["bpco"]},
  fenotipo:{d:"Quale tratto prevale?",o:[["Asmatico/eosinofilo: notturna, trigger, atopia","e_tasm"],["Vie aeree superiori: scolo retronasale, rinite","e_uacs"],["Reflusso: pirosi, rigurgito, dopo pasti, voce","e_gerd"],["Fumatore con bronchite cronica","e_fumo"],["Nessuno, o fallite le prove terapeutiche","e_refr"]]},
  e_tasm:{esito:"Tosse asmatica / bronchite eosinofila",tono:"verde",passi:["Prova con steroide inalatorio per 2–4 settimane; stop se nessuna risposta","Alternativa/aggiunta: [[montelukast]] 2–4 settimane"],q:["asma"]},
  e_uacs:{esito:"Sindrome delle vie aeree superiori (scolo retronasale)",tono:"verde",passi:["[[mometasone-nasale]]; [[cetirizina]] se componente allergica","Nessuna risposta → rivedi la diagnosi; ORL"],q:["uacs","rinite"]},
  e_gerd:{esito:"Tosse da reflusso",tono:"verde",passi:["Misure su peso, pasti serali, fumo {v}","[[pantoprazolo]] solo se sintomi peptici o reflusso acido documentato","Resistente o con allarmi → gastroenterologo"],q:["mrge"]},
  e_fumo:{esito:"Bronchite cronica nel fumatore",tono:"verde",passi:["Stop fumo (avvisa del possibile aumento transitorio della tosse)","Spirometria nel follow-up"],q:["bpco"]},
  e_refr:{esito:"Tosse cronica refrattaria",tono:"ambra",passi:["Invio a pneumologo / ambulatorio della tosse; TC torace","Opzioni specialistiche ERS: morfina a basse dosi, gabapentin/pregabalin, fisioterapia/logopedia"],q:["refrattaria"]}
 }
},

/* ---------- DIAGNOSI DIFFERENZIALI ---------- */
quadri:[
{id:"urti",nome:"Infezione vie aeree superiori",cat:"Acuta",tag:["raffreddore","faringodinia","rinorrea","naso chiuso","febbricola","influenza","virale"],
 sospetta:["Rinorrea, faringodinia, malessere; torace libero"],test:["Nessuno di routine","Tamponi (SARS-CoV-2, influenza) se cambiano la gestione {v}"],
 terapia:["NIENTE antibiotico","[[paracetamolo]]; [[ibuprofene]] se non basta","Autocura (evidenze limitate): miele, pelargonium, guaifenesina","Antitussivo se tosse secca disturbante: [[destrometorfano]] o [[levodropropizina]]"],
 evita:["Mucolitici, broncodilatatori, cortisonici salvo altra indicazione","Antistaminici, decongestionanti e codeina non aiutano la tosse"],
 rientro:["Peggioramento rapido o significativo","Nessun miglioramento dopo 3–4 settimane","Paziente molto compromesso"],fonti:["nice120"]},

{id:"bronchite",nome:"Bronchite acuta",cat:"Acuta",tag:["catarro","espettorato","bronchite","fiato corto","malessere"],
 sospetta:["Tosse ± catarro, malessere; rantoli che scompaiono con la tosse","Il colore del catarro da solo non indica antibiotico {v}"],test:["Non di routine","PCR point-of-care come supporto"],
 terapia:["Antibiotico non raccomandato","Idratazione, stop fumo, [[paracetamolo]], in alternativa [[ibuprofene]]","Se alto rischio o molto compromesso: [[doxiciclina]] / [[amoxicillina]] / [[claritromicina]] (NICE)","Gravidanza: no doxiciclina; preferita [[amoxicillina]] (NICE)"],
 evita:["Broncodilatatori e cortisonici senza asma/BPCO","Mucolitici"],
 rientro:["PS: dispnea severa, cianosi, confusione, rapido peggioramento","Rx torace: tosse prolungata con sintomi sistemici, calo ponderale o sangue","Pneumologo non urgente: bronchiti ricorrenti, sospetta asma"],fonti:["er_bro","nice120"]},

{id:"polmonite",nome:"Polmonite comunitaria (CAP)",cat:"Acuta",tag:["febbre","dispnea","fiato corto","dolore toracico","crepitii","affanno","confusione","anziano","catarro","brividi"],
 sospetta:["Tosse nuova o peggiorata, febbre ≥38 °C, dispnea, tachipnea, crepitii, dolore toracico","Anziani/immunodepressi: anche senza febbre, con confusione"],
 test:["Diagnosi clinica; Rx torace non di solito necessaria","Ecografia polmonare o PCR POC se disponibili","Microbiologia non di solito necessaria","Calcolatore CRB-65±DS"],
 terapia:["SENZA fattori di rischio: [[amoxicillina]] 1 g ogni 8 h oppure [[amoxi-clav]] 875/125 ogni 8 h, 5 giorni","CON fattori di rischio: [[amoxi-clav]] ± [[claritromicina]] 500 mg x2 (5 gg) o [[azitromicina]] 500 mg/die (3 gg)","Allergia penicilline, senza rischio: [[doxiciclina]] 100 mg x2, 5 giorni","Allergia penicilline, con rischio: [[levofloxacina]] 750 mg/die, 5 giorni","Se anche fluorochinoloni controindicati e allergia non di tipo I: [[ceftriaxone]] 2 g/die ± macrolide","Sintomatici: [[paracetamolo]]; [[ibuprofene]] se insufficiente","Steroidi no, salvo broncopneumopatia cronica","Gravidanza: no [[doxiciclina]] né [[levofloxacina]]"],
 fattori:["Immunodepressione, BPCO in terapia, insufficienza renale/epatica/cardiaca cronica, diabete","Antibiotico negli ultimi 3 mesi, struttura residenziale, fumo, malnutrizione, scarsa igiene orale","Contatto con bambini, esposizioni ambientali, rischio Legionella"],
 rientro:["Miglioramento atteso in 48–72 h","PS: CRB-65±DS ≥3 (con 2 valuta l'ospedale; NICE: invia), persistenza dei sintomi, sospetta complicanza (es. empiema)","Immunodepresso: considera sempre il PS","Tosse persistente o mancata risposta in paziente a rischio: pensa alla TBC"],fonti:["er_pac","nice250","aware"]},

{id:"asma",nome:"Asma (riacutizzazione e tosse asmatica)",cat:"Acuta / cronica",tag:["sibili","fischi","dispnea","notturna","affanno","allergia","sforzo","tosse secca","asma","fiato corto"],
 sospetta:["Sintomi variabili: tosse, sibili, dispnea, costrizione; peggio di notte o con trigger","La diagnosi richiede variabilità del flusso: reversibilità FEV1 ≥12% e ≥200 ml, o variabilità PEF >10%"],
 test:["Acuto: SpO₂, FR, FC, PEF","Cronico: spirometria con broncodilatazione, PEF per 2 settimane, eosinofili, FeNO"],
 gravita:["Lieve: parla a frasi, SpO₂ ≥94%, PEF >70%","Moderata: parla a spezzoni, FR ≤30, muscoli accessori, SpO₂ ≥92%, PEF 50–70%","Grave: non parla o non si sdraia, SpO₂ <92%, FR >30, torace silente, PEF <50%","Pericolo di vita: sonnolenza, confusione, cianosi"],
 terapia:["Lieve: [[salbutamolo]] 4 puff con distanziatore; rivaluta dopo 30–60 min e ripeti una volta se serve","Moderata: [[salbutamolo]] 4–6 puff ogni 20–30 min, fino a 3 volte; se serve [[ipratropio]] 4 puff a ogni dose (max 3 volte)","Moderata/grave: [[prednisone]] 40–50 mg per 5–7 giorni","Grave: 118; intanto [[salbutamolo]] 6–10 puff (o 5 mg nebulizzati) ogni 20–30 min secondo necessità + [[ipratropio]] 4 puff a ogni dose (max 3 volte) + O₂ (target 92–95%) + steroide","Alla dimissione: terapia con ICS, preferibile [[budesonide-formoterolo]] (MART) dai 12 anni","Tosse cronica asmatica: ICS 2–4 settimane; [[montelukast]] 2–4 settimane"],
 evita:["Antibiotici, sedativi, Rx di routine","SABA da solo come terapia di fondo"],
 rientro:["Domicilio solo se criteri ‘lieve’ da ≥1–2 h dall'ultimo salbutamolo, SpO₂ ≥92%, PEF >70%, supporto adeguato","Controllo entro 2–7 giorni","Specialista se >1 ciclo di steroide orale in un anno"],fonti:["gina","gina_med","ers_cc"]},

{id:"bpco",nome:"BPCO (riacutizzazione e bronchite cronica)",cat:"Acuta / cronica",tag:["fumatore","fumo","bpco","catarro","dispnea","fiato corto","affanno","sibili","espettorato purulento"],
 sospetta:["Fumo/esposizioni, età >40, tosse cronica, espettorato, dispnea","Riacutizzazione: più dispnea, volume o purulenza dell'espettorato","Diagnosi: FEV1/FVC post-broncodilatatore <0,7"],
 test:["Gravità (Emilia-Romagna): VAS dispnea, FR, FC, SpO₂, PCR","Differenziale: Rx torace, EGA, ECG, PCR POC","Escludi scompenso, polmonite, embolia polmonare"],
 terapia:["SABA ± SAMA: [[salbutamolo]], [[ipratropio]]","Moderata/grave: [[prednisone]] 30–40 mg/die per 5 giorni (GOLD 2026: non oltre 5 giorni)","Antibiotico (5 giorni) se moderata/grave con più purulenza + almeno un altro segno, o ventilazione","Senza rischio MDR/Pseudomonas: [[amoxicillina]] 1 g ogni 8 h","Rischio MDR: [[amoxi-clav]] 875/125 ogni 8 h","Rischio P. aeruginosa: [[levofloxacina]] 750 mg/die (valuta infettivologo). Attenzione: se associata a steroide aumenta il rischio tendineo","Allergia penicilline: [[doxiciclina]] 200 poi 100 mg; con rischio MDR [[cotrimossazolo]] 800/160 ogni 12 h"],
 fattori:["MDR: comorbidità, BPCO severa, bronchiectasie, antibiotici negli ultimi 3 mesi, ≥2 riacutizzazioni/anno","Pseudomonas: bronchiectasie, infezione o colonizzazione nota"],
 rientro:["PS: peggioramento improvviso respiratorio o neurologico, cianosi, comorbidità gravi (scompenso, aritmie nuove), fallimento terapia, supporto domiciliare insufficiente","Dopo la riacutizzazione rivedi la terapia di fondo"],
 nota:"Il report GOLD 2027 è uscito a novembre 2026 e non è stato possibile leggerlo: confronta steroidi, broncodilatatori e diagnosi.",fonti:["er_bpco","alk_bpco","gold26s","gold27"]},

{id:"rinite",nome:"Rinite allergica",cat:"Acuta / cronica",tag:["allergia","starnuti","prurito","occhi","stagionale","naso chiuso","rinorrea","polline"],
 sospetta:["Starnuti, prurito nasale e oculare, rinorrea acquosa, stagionalità o esposizione"],test:["Clinica; prick test / IgE specifiche se persistente {v}"],
 terapia:["[[mometasone-nasale]]","[[cetirizina]]","Allontanamento dell'allergene {v}"],rientro:["Cerca sempre asma associata","Sintomi monolaterali o epistassi ricorrenti → ORL {v}"],fonti:["s_mome","s_ceti","msd_tos"]},

{id:"uacs",nome:"Scolo retronasale (UACS)",cat:"Subacuta / cronica",tag:["scolo retronasale","post nasal drip","sinusite","raschiare la gola","naso chiuso","gocciolamento"],
 sospetta:["Sensazione di muco in gola, schiarirsi la voce, rinite/rinosinusite"],test:["Rinoscopia anteriore; ORL se polipi o sinusiti ricorrenti","Non di routine TC seni, rinoscopia o laringoscopia (ERS)"],
 terapia:["Tratta la rinite: [[mometasone-nasale]], [[cetirizina]]","Schema storico ACCP: antistaminico di I generazione + decongestionante, senza buoni RCT"],
 nota:"L'ERS considera controversa l'esistenza stessa della sindrome: se non risponde, cerca asma o reflusso.",fonti:["ers_cc"]},

{id:"mrge",nome:"Tosse da reflusso (MRGE)",cat:"Cronica",tag:["reflusso","pirosi","bruciore","rigurgito","dopo i pasti","raucedine","voce","gerd","mrge","supino"],
 sospetta:["Pirosi, rigurgito, tosse dopo i pasti o alzandosi, disfonia; il reflusso può essere non acido"],test:["Diagnosi clinica / questionari (HARQ, RSI)","pH-metria poco utile senza sintomi peptici; manometria in casi selezionati"],
 terapia:["PPI NON di routine; [[pantoprazolo]] se sintomi peptici o reflusso acido","Procinetici: evidenze scarse"],rientro:["Disfagia, calo di peso, anemia, vomito → endoscopia urgente {v}"],fonti:["ers_cc"]},

{id:"ace",nome:"Tosse da ACE-inibitore",cat:"Cronica",tag:["ace inibitore","ramipril","enalapril","antipertensivo","tosse secca","pressione"],
 sospetta:["Tosse secca in chi assume ACE-i (circa 15%), anche mesi dopo l'inizio"],test:["Prova di sospensione"],
 terapia:["Sospendi e passa a un sartano (non influenza il riflesso della tosse)"],nota:"Anche bifosfonati e calcio-antagonisti possono peggiorare il reflusso; i colliri a base di latanoprost possono irritare la faringe.",fonti:["ers_cc","msd_tos"]},

{id:"post",nome:"Tosse post-infettiva",cat:"Subacuta",tag:["dopo influenza","dopo raffreddore","residua","persistente","post virale"],
 sospetta:["Segue un'infezione respiratoria, migliora lentamente, esame normale"],test:["Nessuno se in miglioramento {v}"],terapia:["Rassicurazione; sintomatico se serve: [[levodropropizina]] / [[destrometorfano]] per brevi periodi {v}"],rientro:["Oltre 8 settimane → percorso tosse cronica"],fonti:["msd_tos"]},

{id:"pertosse",nome:"Pertosse",cat:"Acuta / subacuta",tag:["parossistica","accessi","vomito","urlo","pertosse","contatto bambini"],
 sospetta:["Accessi parossistici, urlo inspiratorio, vomito post-tosse {v}"],test:["PCR su tampone nasofaringeo nelle prime settimane; sierologia dopo {v}"],terapia:["Macrolide secondo indicazioni correnti; profilassi dei contatti a rischio {v}"],rientro:["Notifica obbligatoria; attenzione a lattanti e gravide nei contatti {v}"],
 nota:"Scheda provvisoria: nessuna fonte specifica consultata.",fonti:[]},

{id:"tbc",nome:"Tubercolosi polmonare",cat:"Subacuta / cronica",tag:["sudorazioni notturne","calo di peso","dimagrimento","febbricola","emottisi","sangue","hiv","area endemica","tubercolosi","tbc","astenia"],
 sospetta:["Tosse >2–3 settimane con febbre, sudorazione notturna, calo ponderale, anoressia, astenia, emottisi","Fattori: aree endemiche, HIV, contatti, immunodepressione","Polmonite che non risponde in paziente a rischio"],
 test:["Rx torace","3 campioni di espettorato per microscopia e coltura","Mantoux / IGRA (non distinguono infezione latente da malattia {v})"],
 terapia:["Nessuna terapia empirica in guardia: invio a centro specialistico","Evita fluorochinoloni empirici se TBC possibile: possono mascherarla {v}"],
 rientro:["Notifica ai servizi di Igiene Pubblica; ricerca dei contatti"],fonti:["er_tb","er_pac"]},

{id:"emottisi",nome:"Emottisi",cat:"Allarme",tag:["sangue","emottisi","sangue nel catarro","espettorato ematico"],
 sospetta:["Escludi pseudoemottisi (naso, faringe) ed ematemesi","Cause: infezioni, bronchiectasie, BPCO, neoplasia, TBC, EP, scompenso/stenosi mitralica, vasculiti, anticoagulanti"],
 test:["Parametri, quantità, anticoagulanti in corso","Rx torace; TC / broncoscopia se Rx anomalo o fattori di rischio","Emocromo, coagulazione, creatinina, urine (vasculite) {v}"],
 terapia:["Tratta la causa; non sedare la tosse prima di aver inquadrato {v}"],rientro:["PS: emottisi abbondante, ripetuta, instabilità, ipossiemia, sospetta EP"],fonti:["msd_emo"]},

{id:"embolia",nome:"Embolia polmonare",cat:"Allarme",tag:["dispnea improvvisa","affanno","dolore toracico","dolore al petto","tachicardia","polpaccio","gamba gonfia","sincope","immobilizzazione","intervento","emottisi","tvp"],
 sospetta:["Dispnea improvvisa, dolore pleuritico, tachicardia, emottisi, segni di TVP, fattori di rischio"],test:["Sospetto basso: criteri PERC (se tutti negativi non serve il D-dimero)","Wells (calcolatore)","≤4: D-dimero (soglia aggiustata per età sopra i 50 anni)","> 4: angio-TC direttamente","Una SpO₂ normale non esclude l'embolia"],
 terapia:["Invio in PS; anticoagulazione gestita in base a rischio emorragico e protocolli {v}"],rientro:["Instabilità emodinamica: 118"],fonti:["wells","perc","msd_disp"]},

{id:"scompenso",nome:"Scompenso cardiaco / edema polmonare",cat:"Allarme / cronica",tag:["ortopnea","edemi","gambe gonfie","caviglie gonfie","affanno","notturna","dispnea","cardiopatico","scompenso","supino","edema polmonare","aumento di peso"],
 sospetta:["Dispnea da sforzo, ortopnea, dispnea parossistica notturna, tosse in clinostatismo, edemi {v}","Esame: rantoli bibasali, terzo tono, giugulari turgide, epatomegalia {v}","Edema polmonare acuto: dispnea grave, tachipnea, ortopnea, sudorazione, ansia, espettorato schiumoso o rosato, crepitii diffusi"],
 test:["ECG, SpO₂, PA; Rx torace, funzione renale, elettroliti, emocromo {v}","Forma stabile, NT-proBNP (ESC 2026): scompenso più probabile se ≥125 pg/ml (<50 anni), ≥250 (50–74), ≥500 (≥75). Sotto soglia non è escluso (specie obesità o frazione di eiezione preservata)","NT-proBNP ≥2000 (soglia ESC-HFA / NICE): ecocardiogramma e specialista entro 2 settimane","Obesità (proposta ESC-HFA): abbassa le soglie del 25% (BMI 30–34,9), 30% (35–39,9), 40% (≥40)","Sospetto scompenso acuto: NT-proBNP <300 lo rende improbabile; probabile se >450 (<50 anni), >900 (50–74), >1800 (≥75); >5000 in genere ricovero"],
 terapia:["Edema polmonare / scompenso acuto: 118, paziente seduto, accesso venoso","O₂ se SpO₂ <90% (senza ipossiemia può essere dannoso)","CPAP / ventilazione non invasiva precoce se distress, FR >25 e SpO₂ <90% (cautela se ipotensione)","[[furosemide]] EV: 40 mg se non assumeva diuretici; altrimenti il doppio della dose orale giornaliera","Nitrati EV: considerabili se PA sistolica >110 mmHg, secondo competenza e protocollo","Forma stabile: ecocardiogramma e cardiologo"],
 rientro:["PA sistolica <100 mmHg in un edema polmonare: segno preoccupante","PS: esordio acuto, ipossiemia, ipotensione, dolore toracico, aritmia nuova, sincope, peggioramento rapido {v}"],
 nota:"Soglie e dosi in acuto derivano da sintesi secondarie delle linee guida ESC 2026: il testo originale non è stato letto.",
 fonti:["esc_hf_pc","hf_np","hf_acuto","esc_hf_press","msd_epa","s_furo"]},

{id:"neoplasia",nome:"Neoplasia polmonare",cat:"Cronica",tag:["calo di peso","fumatore","sangue","raucedine","emottisi","tumore","dimagrimento"],
 sospetta:["Fumatore con tosse nuova o cambiata, emottisi, calo di peso, dolore, disfonia, polmoniti recidivanti nella stessa sede {v}"],test:["Rx torace; TC torace anche se Rx negativo e sospetto alto {v}"],terapia:["Invio rapido a pneumologia secondo PDTA locale {v}"],fonti:["msd_tos"]},

{id:"refrattaria",nome:"Tosse cronica refrattaria / inspiegata",cat:"Cronica",tag:["da mesi","ipersensibilità","odori","freddo","inspiegata","refrattaria"],
 sospetta:["Persiste dopo valutazione e trattamento dei tratti trattabili; ipersensibilità a odori, freddo, fumo"],test:["TC torace ad alta risoluzione se manca la diagnosi"],
 terapia:["(Specialista) morfina a rilascio lento 5–10 mg x2: stop se non risponde in 1–2 settimane","Gabapentin o pregabalin","Fisioterapia / logopedia per il controllo della tosse","Macrolidi non di routine; prova di 1 mese solo nella bronchite cronica refrattaria"],evita:["Codeina (metabolismo imprevedibile)"],fonti:["ers_cc"]}
]
});

DB.inArrivo = ["Febbre","Dolore toracico","Dolore addominale","Cefalea","Lombalgia","Diarrea e vomito","Vertigini","Rialzo pressorio","Rash cutaneo"];
