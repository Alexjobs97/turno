/* SINTOMO: MAL DI GOLA (adulto ≥18 anni) */
DB.sintomi.push({
id:"mal-di-gola", nome:"Mal di gola", icona:"🤒",
sinonimi:["mal di gola","gola","faringodinia","faringite","tonsillite","tonsille","faringotonsillite","placche","deglutire","odinofagia"],
intro:"Adulto con mal di gola. Oltre l'80% è virale: escludi prima le urgenze (vie aeree, ascessi), poi decidi se serve l'antibiotico.",

redFlags:[
 "Stridore, dispnea, vie aeree a rischio",
 "Scialorrea, incapacità di deglutire la saliva",
 "Voce ovattata, ‘a patata calda’",
 "Trisma, tumefazione da un lato del faringe, ugola deviata",
 "Dolore violento a esordio rapido con faringe quasi normale (epiglottite)",
 "Tumefazione del collo, rigidità, torcicollo con febbre {v}",
 "Compromissione sistemica marcata, sospetta sepsi",
 "Immunodepressione o farmaci che possono causare agranulocitosi {v}",
 "Membrana grigiastra aderente (difterite)"
],

anamnesi:[
 ["Andamento",["Da quanto? Esordio graduale o violento?","Peggiora dopo un miglioramento? Il dolore è diventato da un solo lato?","Quanti episodi nell'ultimo anno?"]],
 ["Sintomi",["Febbre nelle ultime 24 ore","Tosse, raffreddore, congiuntivite, raucedine, afte (orientano al virus) {v}","Stanchezza marcata, linfonodi, dolore addominale","Pirosi, scolo retronasale","Rash"]],
 ["Contatti e rischio",["Contatti con casi di streptococco","Rapporti sessuali a rischio, anche orali","Vaccinazione antidifterica, viaggi"]],
 ["Terapia e storia",["Allergie ad antibiotici: che reazione e dopo quanto?","Metimazolo, clozapina, metamizolo, chemioterapia, immunosoppressori {v}","Steroidi inalatori, antibiotici recenti {v}","Pregressa malattia reumatica {v}"]]
],

esame:[
 ["Parametri",["Temperatura, FC, PA, FR, SpO₂","Stato generale e idratazione"]],
 ["Orofaringe",["Grado di infiammazione delle tonsille, essudato","Asimmetria, ugola deviata, trisma","Petecchie al palato, placche asportabili, ulcere, membrane {v}","NIENTE abbassalingua se sospetti epiglottite"]],
 ["Collo",["Linfonodi cervicali anteriori dolenti (criterio di Centor)","Linfonodi posteriori (mononucleosi) {v}","Tumefazione, dolore alla mobilizzazione"]],
 ["Altro",["Milza","Cute (rash scarlattiniforme) {v}","Orecchie e naso"]]
],
fontiVisita:["msd_gola","er_fa","msd_asc","aafp_mono"],
calcoli:["feverpain","mcisaac"],

parametri:{
 nota:"Nel mal di gola un parametro alterato (a parte la febbre) deve far cercare complicanze. La scheda Emilia-Romagna indica il PS se la compromissione sistemica è marcata (NEWS2).",
 fonti:["er_fa","msd_gola"],
 valuta:v=>{
  const o=DB.soglie(v),{spo:S,fr:F,fc:C,tc:T}=v;
  if(S!==null&&S>=92&&S<94)o.a.push("SpO₂ 92–93%: non attesa nel mal di gola, ricontrolla vie aeree e torace {v}");
  if(F!==null&&F>=24&&F<30)o.a.push("FR ≥24: non attesa, cerca complicanze {v}");
  if(C!==null&&C>100&&C<=130)o.a.push("FC >100: cerca disidratazione, sepsi, complicanze {v}");
  if(T!==null&&T>38)o.a.push("Febbre >38 °C: è uno dei criteri di Centor");
  return o;
 }
},

mappa:{
 titolo:"MAL DI GOLA nell'adulto",
 allarme:"Stridore, scialorrea, voce ovattata, trisma → PS · [[q:epiglottite|epiglottite]], [[q:ascesso|ascesso]]",
 domanda:"2. Che quadro è?",
 colonne:[
  ["Probabile virus",[["Tosse, raffreddore, congiuntivite",[["virale","Faringite virale"]]],["Solo sintomatici"],["Pirosi, scolo, durata lunga",[["irritativa","Irritativa"]]]]],
  ["Possibile streptococco",[["Calcola FeverPAIN",[["strepto","Streptococcica"]]],["0–1: niente antibiotico"],["2–3: ricetta ‘di riserva’"],["4–5: antibiotico"]]],
  ["Da non perdere",[["Astenia, linfonodi, milza",[["mononucleosi","Mononucleosi"]]],["Rapporti a rischio",[["hiv-ist","HIV acuto / gonococco"]]],["Placche bianche",[["candidosi","Candidosi"]]],["Farmaci o immunodepressione",[["agranulocitosi","Agranulocitosi"]]]]]
 ],
 fonti:["er_fa","nice84","msd_gola"]
},

albero:{
 start:"allarme",
 nodi:{
  allarme:{d:"È presente almeno un segno di allarme?",aiuto:"redflags",o:[["Sì","quale"],["No","farmaci"]]},
  quale:{d:"Cosa sospetti?",o:[["Stridore, scialorrea, posizione obbligata, faringe poco alterato","e_epi"],["Dolore da un lato, trisma, ugola deviata","e_asc"],["Collo tumefatto o rigido, febbre alta","e_collo"],["Immunodepressione o farmaco a rischio","e_agr"],["Altro: paziente molto compromesso","e_ps"]]},
  e_epi:{esito:"Sospetta epiglottite: emergenza",tono:"rosso",passi:["118","Lascialo nella posizione che preferisce","NIENTE abbassalingua né manovre in gola","Ossigeno se tollerato {v}"],q:["epiglottite"]},
  e_asc:{esito:"Sospetto ascesso o cellulite peritonsillare",tono:"rosso",passi:["Invio in PS / ORL per diagnosi e drenaggio","Difficoltà respiratoria: 118"],q:["ascesso"]},
  e_collo:{esito:"Sospetta infezione profonda del collo",tono:"rosso",passi:["PS urgente; 118 se vie aeree a rischio","Pensa anche alla sindrome di Lemierre {v}"],q:["collo"]},
  e_agr:{esito:"Possibile agranulocitosi o ospite fragile",tono:"rosso",passi:["Immunodepresso: la scheda Emilia-Romagna indica l'invio in PS","Farmaco a rischio: emocromo con formula urgente {v}","Sospendi il farmaco sospetto {v}","Febbre con neutropenia: PS {v}"],q:["agranulocitosi"]},
  e_ps:{esito:"Invio in PS",tono:"rosso",passi:["Compromissione sistemica marcata o complicanze suppurative: PS"],q:["ascesso","collo","difterite"]},

  farmaci:{d:"È immunodepresso o assume farmaci che possono causare agranulocitosi?",o:[["Sì","e_agr"],["No","virus"]]},
  virus:{d:"Il quadro è chiaramente virale?",nota:"Tosse, raffreddore, congiuntivite, raucedine, afte.",o:[["Sì","e_vir"],["No o incerto","altro"]]},
  e_vir:{esito:"Faringite virale: niente antibiotico",tono:"verde",passi:["[[paracetamolo]] o [[ibuprofene]]","Spiega che dura circa una settimana","Rientro se peggiora rapidamente, non migliora dopo circa una settimana o compaiono segni di allarme"],q:["virale"]},
  altro:{d:"Ci sono elementi che orientano a un'altra causa?",o:[["Astenia marcata, linfonodi diffusi, splenomegalia","e_mono"],["Rapporti a rischio, rash, ulcere","e_ist"],["Placche bianche asportabili","e_cand"],["Pirosi, scolo retronasale, durata lunga","e_irr"],["No: possibile streptococco","fp"]]},
  e_mono:{esito:"Sospetta mononucleosi",tono:"ambra",passi:["Emocromo, transaminasi, anticorpi anti-EBV (VCA IgM e IgG)","Niente [[amoxicillina]] (rash)","Niente sport per almeno 3 settimane dall'esordio (rottura di milza)","Dolore addominale → PS"],q:["mononucleosi"]},
  e_ist:{esito:"Pensa a HIV acuto e infezioni sessualmente trasmesse",tono:"ambra",passi:["Test HIV Ag/Ab (ripetere secondo la finestra), sifilide, tampone faringeo molecolare {v}","Infettivologo / centro IST {v}"],q:["hiv-ist"]},
  e_cand:{esito:"Sospetta candidosi orofaringea",tono:"verde",passi:["Cerca la causa: antibiotici, steroidi inalatori, diabete, immunodepressione {v}","Antimicotico topico; sistemico se estesa {v}"],q:["candidosi"]},
  e_irr:{esito:"Causa irritativa",tono:"verde",passi:["Tratta la causa: rinite / scolo ([[mometasone-nasale]]), reflusso, fumo","Persistenza, disfagia, calo di peso o massa del collo: ORL {v}"],q:["irritativa"]},

  fp:{d:"Qual è il punteggio FeverPAIN?",nota:"1 punto ciascuno: febbre nelle ultime 24 h · essudato purulento · visita entro 3 giorni dall'esordio · tonsille molto infiammate · niente tosse né raffreddore.",o:[["0–1","e_fp0"],["2–3","e_fp2"],["4–5","e_fp4"]]},
  e_fp0:{esito:"Antibiotico non indicato",tono:"verde",passi:["[[paracetamolo]] o [[ibuprofene]]","Istruzioni di rientro","Tampone non di routine"],q:["virale","strepto"],calc:"feverpain"},
  e_fp2:{esito:"Antibiotico ‘di riserva’",tono:"ambra",passi:["Sintomatici","Ricetta da usare solo se non migliora in 48–72 ore (NICE: 3–5 giorni) o se peggiora","Se serve: [[amoxicillina]] 1 g ogni 8 ore, 5 giorni (allergie: vedi quadro)"],q:["strepto"],calc:"feverpain"},
  e_fp4:{esito:"Antibiotico indicato",tono:"ambra",passi:["[[amoxicillina]] 1 g ogni 8 ore, 5 giorni","Allergia non di tipo I: [[cefalexina]] 500 mg ogni 8 ore, 5 giorni","Allergia di tipo I: [[claritromicina]] 500 mg ogni 12 ore 5 giorni, o [[azitromicina]] 500 mg/die 3 giorni","Gravidanza con allergia: non usare lo schema sopra senza controllare; NICE indica eritromicina","Se possibile mononucleosi, escludila prima dell'amoxicillina","Rivaluta a 48–72 ore"],q:["strepto"],calc:"feverpain"}
 }
},

quadri:[
{id:"virale",nome:"Faringite virale",cat:"Acuta",tag:["raffreddore","febbricola","virus","virale","raucedine","congiuntivite"],
 sospetta:["Oltre l'80% delle faringotonsilliti dell'adulto","Tosse, rinorrea, congiuntivite, raucedine {v}"],
 test:["Nessuno di routine"],
 terapia:["NIENTE antibiotico","[[paracetamolo]] 500 mg – 1 g ogni 4–6 ore (max 3 g/die)","[[ibuprofene]] 200 mg ogni 4–6 ore o 400 mg ogni 6–8 ore (max 1,6 g/die); cautela, ad esempio con ACE-inibitori"],
 rientro:["Dura circa una settimana","PS: dispnea, stridore, impossibilità a deglutire, trisma, collo gonfio","Rivaluta se peggiora rapidamente o non migliora dopo circa una settimana"],
 fonti:["er_fa","nice84"]},

{id:"strepto",nome:"Faringotonsillite streptococcica",cat:"Acuta",tag:["placche","febbre","tonsille","linfonodi","essudato","streptococco","tonsillite","scarlattina"],
 sospetta:["Streptococco β-emolitico di gruppo A: 5–10% (Emilia-Romagna), 10–25% (MSD) negli adulti","Febbre, essudato, linfonodi anteriori dolenti, assenza di tosse"],
 test:["FeverPAIN (o Centor / McIsaac)","Tampone non di routine: forme ricorrenti, mancata risposta, contesto epidemico","Non ripetere il tampone di controllo se era positivo"],
 terapia:["FeverPAIN 0–1: no antibiotico · 2–3: di riserva · 4–5: antibiotico","[[amoxicillina]] 1 g ogni 8 ore, 5 giorni","Allergia non di tipo I: [[cefalexina]] 500 mg ogni 8 ore, 5 giorni","Allergia di tipo I: [[claritromicina]] 500 mg ogni 12 ore, 5 giorni, o [[azitromicina]] 500 mg/die, 3 giorni","NICE: fenoximetilpenicillina 500 mg x4 o 1 g x2, 5–10 giorni; in gravidanza con allergia, eritromicina 250–500 mg x4 o 500 mg – 1 g x2, 5 giorni","Dolore intenso, casi selezionati (MSD): desametasone 10 mg per os","Sintomatici: [[paracetamolo]], [[ibuprofene]]"],
 evita:["[[amoxicillina]] se sospetti mononucleosi","Antibiotico con FeverPAIN 0–1 (salvo paziente molto compromesso o ad alto rischio)"],
 rientro:["Rivaluta a 48–72 ore","PS: complicanze suppurative gravi, compromissione marcata, immunodepresso"],
 nota:"Le fonti differiscono sulla prima scelta: Emilia-Romagna amoxicillina, NICE fenoximetilpenicillina.",
 fonti:["er_fa","nice84","msd_gola","mcisaac"]},

{id:"mononucleosi",nome:"Mononucleosi infettiva",cat:"Acuta / subacuta",tag:["astenia","stanchezza","linfonodi","milza","splenomegalia","giovane","mononucleosi","ebv"],
 sospetta:["Giovane con faringite, febbre, astenia, linfonodi (anche posteriori), splenomegalia"],
 test:["Emocromo; anticorpi eterofili (falsi negativi nella prima settimana)","Anticorpi anti-VCA; transaminasi"],
 terapia:["Di supporto: [[paracetamolo]], [[ibuprofene]], liquidi","Cortisonici solo se ostruzione delle vie aeree o quadro grave"],
 evita:["[[amoxicillina]] (rash)","Sport per almeno 3 settimane dall'esordio"],
 rientro:["Rottura di milza rara (0,1–0,2%), per lo più entro 21–31 giorni: dolore addominale → PS (TC con contrasto)"],
 fonti:["aafp_mono","er_fa"]},

{id:"ascesso",nome:"Ascesso / cellulite peritonsillare",cat:"Allarme",tag:["trisma","monolaterale","ugola","ascesso","patata","scialorrea"],
 sospetta:["Dolore intenso da un lato, trisma, voce ovattata, scialorrea","Ugola deviata, tumefazione del palato molle"],
 test:["Agoaspirato, ecografia o TC"],
 terapia:["PS / ORL: drenaggio","Cellulite: penicillina ad alte dosi (alternative: cefalosporina di I generazione o clindamicina), 10 giorni"],
 rientro:["Dispnea o stridore: 118"],
 fonti:["msd_asc","msd_gola"]},

{id:"epiglottite",nome:"Epiglottite",cat:"Allarme",tag:["stridore","scialorrea","deglutire","epiglottite","ovattata"],
 sospetta:["Dolore violento a esordio rapido, disfagia, scialorrea, voce ovattata, stridore","Il faringe spesso appare normale"],
 test:["Nessuna manovra in gola fuori dall'ospedale"],
 terapia:["118; posizione preferita dal paziente","Ospedale: protezione delle vie aeree e antibiotico EV {v}"],
 evita:["Abbassalingua","Sdraiare il paziente {v}"],
 fonti:["msd_gola"]},

{id:"collo",nome:"Infezione profonda del collo / Lemierre",cat:"Allarme",tag:["collo gonfio","torcicollo","rigidità","lemierre","ascesso"],
 sospetta:["Febbre alta, tumefazione o rigidità del collo, disfagia, trisma {v}","Lemierre: dopo una faringite, dolore laterocervicale, brividi e sintomi polmonari in un giovane {v}"],
 terapia:["PS urgente: imaging, antibiotico EV, valutazione chirurgica {v}"],
 fonti:["er_fa"]},

{id:"difterite",nome:"Difterite",cat:"Allarme (rara)",tag:["membrana","difterite","non vaccinato"],
 sospetta:["Membrana grigiastra aderente, collo tumefatto, stridore; non vaccinato o viaggio in area endemica {v}"],
 terapia:["PS, isolamento, antitossina e antibiotico; notifica {v}"],
 fonti:["msd_gola"]},

{id:"hiv-ist",nome:"HIV acuto / faringite gonococcica",cat:"Da non perdere",tag:["rapporti","rash","ulcere","hiv","gonorrea","gonococco"],
 sospetta:["HIV acuto: sindrome simil-mononucleosica (febbre, rash, linfonodi, ulcere) dopo un'esposizione recente {v}","Gonococco faringeo: rapporti orali, spesso pochi sintomi {v}"],
 test:["Test HIV Ag/Ab, sifilide, test molecolare faringeo {v}"],
 terapia:["Gonorrea: lo schema EAU per l'uretrite è [[ceftriaxone]] 1–2 g dose unica + [[doxiciclina]] 100 mg x2 per 7 giorni (niente doxiciclina in gravidanza); per la sede faringea controlla le linee guida IST {v}","Informare e trattare i partner {v}","HIV: infettivologo rapidamente; per esposizione recente valuta la PEP (entro 72 ore) {v}"],
 fonti:["er_fa","eau_uti"]},

{id:"agranulocitosi",nome:"Agranulocitosi da farmaci",cat:"Allarme",tag:["metimazolo","clozapina","metamizolo","ulcere","neutropenia","tapazole","chemioterapia"],
 sospetta:["Febbre, mal di gola, ulcere in chi assume metimazolo, propiltiouracile, clozapina, metamizolo, chemioterapici, alcuni immunosoppressori {v}"],
 test:["Emocromo con formula urgente {v}"],
 terapia:["Sospendere il farmaco sospetto; PS se neutropenia {v}"],
 nota:"Scheda provvisoria: nessuna fonte consultata.",
 fonti:[]},

{id:"candidosi",nome:"Candidosi orofaringea",cat:"Acuta / cronica",tag:["placche bianche","mughetto","candida","inalatore","bianche"],
 sospetta:["Placche biancastre asportabili su base arrossata, bruciore, cheilite angolare {v}","Fattori: antibiotici, steroidi inalatori, protesi, diabete, HIV, immunodepressione {v}"],
 test:["Clinica; tampone se dubbio; glicemia e HIV se senza causa evidente {v}"],
 terapia:["Miconazolo gel orale o nistatina sospensione {v}","[[fluconazolo]] se estesa o resistente: dose e durata da scheda tecnica {v}","Con steroide inalatorio: distanziatore e risciacquo della bocca {v}"],
 rientro:["Dolore a deglutire (esofagite) o recidive: approfondire {v}"],
 nota:"Scheda provvisoria: nessuna fonte consultata.",
 fonti:[]},

{id:"irritativa",nome:"Mal di gola irritativo (reflusso, scolo retronasale, fumo)",cat:"Subacuta / cronica",tag:["reflusso","scolo","raucedine","secchezza","cronico","fumo","pirosi"],
 sospetta:["Durata lunga senza febbre: pirosi, raucedine al mattino, necessità di schiarirsi la gola {v}","Fumo, aria secca, respirazione con la bocca {v}"],
 terapia:["Rinite o scolo retronasale: [[mometasone-nasale]]","[[pantoprazolo]] solo con sintomi peptici o reflusso documentato","Stop fumo {v}"],
 rientro:["Oltre 3–4 settimane, disfagia, calo di peso, massa del collo, voce rauca persistente: ORL {v}"],
 fonti:["ers_cc"]}
]
});
