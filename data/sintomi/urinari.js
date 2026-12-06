/* SINTOMO: DISTURBI URINARI (adulto ≥18 anni; la scheda cistite dell'Emilia-Romagna parte dai 16) */
DB.sintomi.push({
id:"urinari", nome:"Disturbi urinari", icona:"💧",
sinonimi:["disturbi urinari","disuria","bruciore","urinare","urina","urine","pipì","cistite","pollachiuria","stranguria","minzione","ematuria","sangue nelle urine","ritenzione","fianco","testicolo","scroto","vaginale","vaginali"],
intro:"Disuria, frequenza, dolore lombare o scrotale, sangue nelle urine, perdite. Prima le urgenze (sepsi, ostruzione, torsione), poi chi hai davanti: donna, gravida, uomo, portatore di catetere.",

redFlags:[
 "Segni di sepsi: pressione bassa, tachicardia, tachipnea, confusione, brividi scuotenti",
 "Pielonefrite con vomito, disidratazione o impossibilità ad assumere la terapia",
 "Colica renale con febbre, rene unico o anuria (ostruzione infetta)",
 "Dolore scrotale acuto, soprattutto se improvviso (torsione testicolare)",
 "Ritenzione acuta d'urina",
 "Dolore renale che non risponde agli analgesici, o insufficienza renale",
 "Ematuria con coaguli o instabilità {v}",
 "Gravidanza con febbre o dolore lombare",
 "Dolore, edema o necrosi dei genitali o del perineo (gangrena di Fournier) {v}",
 "Immunodepresso o paziente molto compromesso"
],

anamnesi:[
 ["Sintomi",["Disuria, frequenza, urgenza, nicturia, dolore sovrapubico, urine torbide o con sangue","Febbre, brividi, dolore lombare, nausea e vomito","Perdite vaginali o uretrali, prurito, dolore nei rapporti","Getto debole, difficoltà o impossibilità a urinare","Dolore a testicolo o perineo"]],
 ["Chi hai davanti",["Donna: possibile gravidanza?","Uomo: età, sintomi prostatici","Anziano: delirium, nuova incontinenza","Catetere, nefrostomia, calcoli, anomalie urologiche","Diabete, insufficienza renale, immunodepressione"]],
 ["Storia",["Episodi precedenti: ≥2 in 6 mesi o ≥3 in un anno = ricorrente","Antibiotici recenti (fluorochinoloni negli ultimi 6 mesi), germi resistenti, ricoveri, struttura residenziale","Rapporti a rischio, nuovo partner","Allergie; anticoagulanti"]]
],

esame:[
 ["Parametri",["Temperatura, PA, FC, FR, SpO₂, coscienza","Diuresi"]],
 ["Addome e dorso",["Manovra di Giordano","Dolore sovrapubico, globo vescicale","Anziano con ‘prima colica’: pensa all'aorta {v}"]],
 ["Genitali",["Uomo: posizione del testicolo, riflesso cremasterico, epididimo, secrezione uretrale","Prostatite sospetta: niente massaggio prostatico","Donna: vulva e perdite; visita ginecologica se dolore pelvico {v}"]],
 ["Esami",["Stick urine (utile se i sintomi sono vaghi)","Urinocoltura quando indicata, PRIMA dell'antibiotico","Test di gravidanza {v}","Ecografia se disponibile"]]
],
fontiVisita:["er_cis","eau_uti","eau_lit","msd_tors"],

parametri:{
 nota:"Con parametri alterati la scheda Emilia-Romagna sulla cistite indica il PS. Nell'anziano conta anche un aumento di 1,5 °C rispetto al solito, e il delirium.",
 fonti:["er_cis","eau_uti","nice111"],
 valuta:v=>{
  const o=DB.soglie(v),{fr:F,fc:C,pas:P,tc:T}=v;
  if(F!==null&&F>=24&&F<30)o.a.push("FR ≥24: valuta sepsi {v}");
  if(C!==null&&C>100&&C<=130)o.a.push("FC >100: valuta sepsi {v}");
  if(P!==null&&P>=90&&P<=100)o.a.push("PA sistolica 90–100: ricontrolla, possibile sepsi {v}");
  if(T!==null&&T>37.9)o.a.push("Febbre >37,9 °C: non è una cistite semplice, pensa a pielonefrite o prostatite");
  return o;
 }
},

mappa:{
 titolo:"DISTURBI URINARI",
 allarme:"Sepsi, ostruzione, ritenzione, torsione → PS · [[q:urosepsi|urosepsi]], [[q:torsione|torsione]], [[q:ritenzione|ritenzione]]",
 domanda:"2. Qual è il problema principale?",
 colonne:[
  ["Bruciore o frequenza",[["Donna senza febbre",[["cistite","Cistite"]]],["≥3 episodi in un anno",[["ricorrente","Ricorrente"]]],["Gravida: urinocoltura",[["gravidanza","IVU in gravidanza"]]],["Uomo",[["ivu-uomo","IVU nell'uomo"]]],["Perdite o secrezione",[["vaginite","Vaginiti"],["uretrite","Uretrite / IST"]]],["Catetere",[["catetere","IVU da catetere"]]]]],
  ["Febbre o dolore",[["Lombare, Giordano +",[["pielonefrite","Pielonefrite"]]],["Perineale, uomo",[["prostatite","Prostatite"]]],["Colica verso l'inguine",[["colica","Colica renale"]]],["Scrotale improvviso",[["torsione","Torsione"]]],["Scrotale graduale",[["epididimite","Epididimite"]]]]],
  ["Altro",[["Sangue nelle urine",[["ematuria","Ematuria"]]],["Non riesce a urinare",[["ritenzione","Ritenzione"]]]]]
 ],
 fonti:["er_cis","eau_uti","eau_lit","nice111"]
},

albero:{
 start:"allarme",
 nodi:{
  allarme:{d:"È presente almeno un segno di allarme?",aiuto:"redflags",o:[["Sì","quale"],["No","principale"]]},
  quale:{d:"Quale?",o:[["Segni di sepsi","e_sepsi"],["Dolore scrotale acuto","scroto"],["Non riesce a urinare, globo vescicale","e_rit"],["Colica con febbre, rene unico o anuria","e_ostr"],["Gravida con febbre o dolore lombare","e_pielog"],["Altro: coaguli, vomito, immunodepressione, perineo","e_ps"]]},
  e_sepsi:{esito:"Sospetta urosepsi",tono:"rosso",passi:["118; ABCDE, accesso venoso, fluidi secondo protocollo {v}","Non ritardare il trasferimento per fare esami"],q:["urosepsi","pielonefrite"]},
  e_rit:{esito:"Ritenzione acuta d'urina",tono:"rosso",passi:["Cateterismo (non se trauma o sospetta lesione uretrale) o invio in PS {v}","Cerca la causa: prostata, farmaci anticolinergici o oppioidi, stipsi, causa neurologica {v}","Anestesia a sella o deficit alle gambe: PS urgente (cauda equina) {v}"],q:["ritenzione"]},
  e_ostr:{esito:"Possibile ostruzione infetta o anuria: urgenza",tono:"rosso",passi:["PS / urologia: serve decompressione urgente","118 se segni di sepsi"],q:["colica","urosepsi"]},
  e_pielog:{esito:"Gravida con sospetta pielonefrite",tono:"rosso",passi:["Invio in PS / ostetricia"],q:["pielonefrite","gravidanza"]},
  e_ps:{esito:"Invio in PS",tono:"rosso",passi:["Stabilizza e invia"],q:["ematuria","pielonefrite"]},

  principale:{d:"Qual è il problema principale?",o:[["Bruciore, frequenza, urgenza","chi"],["Febbre e/o dolore lombare","febbre"],["Colica","e_colica"],["Dolore scrotale","scroto"],["Sangue nelle urine senza altri sintomi","e_emat"],["Perdite vaginali o secrezione uretrale","perdite"]]},
  chi:{d:"Chi è il paziente?",o:[["Donna non gravida","donna"],["Donna in gravidanza","e_grav"],["Uomo","uomo"],["Portatore di catetere","e_cat"]]},
  donna:{d:"Ci sono perdite o prurito vaginale, oppure febbre o dolore lombare?",o:[["Perdite o prurito","perdite"],["Febbre o dolore lombare","febbre"],["No","ricorr"]]},
  ricorr:{d:"È un episodio ricorrente (≥2 in 6 mesi o ≥3 in un anno) o un fallimento recente?",o:[["Sì","e_ric"],["No","e_cist"]]},
  e_cist:{esito:"Cistite acuta non complicata",tono:"verde",passi:["Diagnosi clinica; stick solo se sintomi vaghi; niente urinocoltura né controllo","Prima scelta: [[fosfomicina]] 3 g in dose unica la sera, oppure [[nitrofurantoina]] 100 mg ogni 6 ore per 5 giorni (solo se ClCr ≥45)","Almeno 1,5 litri di liquidi al giorno","Rientro se febbre, dolore lombare o mancato miglioramento"],q:["cistite"]},
  e_ric:{esito:"Cistite ricorrente o fallimento",tono:"ambra",passi:["Urinocoltura PRIMA dell'antibiotico","Terapia da adattare all'antibiogramma","Inquadramento e prevenzione con curante / urologo"],q:["ricorrente","cistite"]},
  e_grav:{esito:"Infezione urinaria in gravidanza",tono:"ambra",passi:["Urinocoltura sempre","NICE: [[nitrofurantoina]] (non a termine); seconda linea [[amoxicillina]] se sensibile o [[cefalexina]], 7 giorni","Attenzione: la scheda regionale sconsiglia la nitrofurantoina nel 1° trimestre","Mai fluorochinoloni; febbre o dolore lombare → PS"],q:["gravidanza"]},
  uomo:{d:"Cosa prevale nell'uomo?",o:[["Febbre, dolore perineale o sintomi sistemici","e_prost"],["Secrezione uretrale o rapporti a rischio","e_uretr"],["Solo disturbi urinari","e_uomo"]]},
  e_uomo:{esito:"Infezione urinaria nell'uomo",tono:"ambra",passi:["Urinocoltura prima dell'antibiotico","7 giorni: trimetoprim, o [[nitrofurantoina]] solo se la prostata non è coinvolta e ClCr ≥45 (NICE)","Non usare [[fosfomicina]] monodose","Recidive: urologo"],q:["ivu-uomo"]},
  e_prost:{esito:"Sospetta prostatite acuta",tono:"rosso",passi:["Urinocoltura prima","[[ciprofloxacina]] 500 mg x2/die; rivaluta al giorno 14 (totale 2–4 settimane)","Fluorochinolone non adatto: trimetoprim 200 mg x2, con parere specialistico (NICE)","Niente massaggio prostatico","PS: sepsi, ritenzione, sospetto ascesso, nessun miglioramento in 48 ore"],q:["prostatite"]},
  e_cat:{esito:"Paziente con catetere",tono:"ambra",passi:["Non trattare la batteriuria asintomatica {v}","Se sintomi: cambia il catetere, urinocoltura dal nuovo, poi antibiotico {v}"],q:["catetere"]},

  febbre:{d:"Quale quadro?",o:[["Dolore lombare o Giordano positivo","pielo"],["Uomo con dolore perineale","e_prost"],["Dolore scrotale","scroto"]]},
  pielo:{d:"Può essere curato a domicilio?",nota:"Invio se: sepsi, vomito o disidratazione, gravidanza, alto rischio di complicanze, sospetta ostruzione.",o:[["Sì","e_pielo"],["No","e_pielops"]]},
  e_pielo:{esito:"Pielonefrite: terapia a domicilio",tono:"ambra",passi:["Urinocoltura PRIMA, sempre","[[ciprofloxacina]] 500–750 mg x2 per 7 giorni (resistenze <10%, nessun fluorochinolone negli ultimi 6 mesi) o [[levofloxacina]] 500 mg/die per 5 giorni","Se il fluorochinolone non è adatto: [[cefalexina]] 7–10 giorni (NICE)","NO nitrofurantoina né fosfomicina orale","Rivaluta a 48 ore: se non migliora → PS"],q:["pielonefrite"]},
  e_pielops:{esito:"Pielonefrite da inviare",tono:"rosso",passi:["Invio in PS; urinocoltura solo se non ritarda","In ospedale terapia EV (es. [[ceftriaxone]])"],q:["pielonefrite","urosepsi"]},

  e_colica:{esito:"Sospetta colica renale",tono:"ambra",passi:["Febbre, rene unico o anuria → urgenza","FANS prima scelta: [[diclofenac]] 75 mg IM se non controindicato; oppioide in seconda linea","Gravidanza: invia, niente FANS di tua iniziativa {v}","Stick urine; ecografia come primo esame","Dolore refrattario o insufficienza renale → PS"],q:["colica"]},
  scroto:{d:"Dolore scrotale: è improvviso, con nausea, testicolo alto o orizzontale, riflesso cremasterico assente?",o:[["Sì, o non posso escluderlo","e_tors"],["No: graduale, epididimo dolente","e_epid"]]},
  e_tors:{esito:"Sospetta torsione testicolare: chirurgia urgente",tono:"rosso",passi:["Invio immediato (118 / PS): salvataggio 80–100% entro 6–8 ore, quasi nullo dopo 12","Non aspettare esami","La detorsione manuale (verso l'esterno), se si è capaci, non sostituisce la chirurgia"],q:["torsione"]},
  e_epid:{esito:"Probabile epididimite",tono:"ambra",passi:["Urinocoltura e test per infezioni sessualmente trasmesse","Basso rischio di gonococco: [[levofloxacina]] 500 mg/die, 10–14 giorni","Probabile gonococco: [[ceftriaxone]] 1 g dose unica + [[doxiciclina]] 10–14 giorni","Dubbio di torsione: invio"],q:["epididimite"]},
  e_emat:{esito:"Ematuria",tono:"ambra",passi:["Conferma con stick / sedimento; escludi mestruazioni {v}","Coaguli, ritenzione, instabilità → PS {v}","Ematuria visibile non spiegata: urologo in tempi rapidi, anche se si risolve {v}"],q:["ematuria"]},

  perdite:{d:"Cosa suggerisce il quadro?",o:[["Prurito e perdite bianche dense","e_cand"],["Perdite grigiastre, cattivo odore","e_vb"],["Perdite giallo-verdi schiumose","e_trich"],["Secrezione uretrale, rapporti a rischio","e_uretr"]]},
  e_cand:{esito:"Candidosi vulvovaginale",tono:"verde",passi:["Clotrimazolo locale oppure [[fluconazolo]] 150 mg in dose unica","Gravidanza: preferire il topico, evitare il fluconazolo"],q:["vaginite"]},
  e_vb:{esito:"Vaginosi batterica",tono:"verde",passi:["[[metronidazolo]] 500 mg x2 per 7 giorni (o gel 0,75% 5 giorni, o clindamicina crema 2% 7 giorni)","I partner non vanno trattati","Gravidanza: preferire il topico; sul metronidazolo le fonti discordano (vedi quadro)"],q:["vaginite"]},
  e_trich:{esito:"Tricomoniasi",tono:"ambra",passi:["[[metronidazolo]]: donna 500 mg x2 per 7 giorni; uomo 2 g in dose unica","Trattare i partner; cercare altre infezioni","Gravidanza: fonti discordanti sul metronidazolo, senti il ginecologo"],q:["vaginite"]},
  e_uretr:{esito:"Uretrite / infezione sessualmente trasmessa",tono:"ambra",passi:["Test molecolari (gonococco, clamidia) prima della terapia {v}","Gonococcica: [[ceftriaxone]] 1–2 g dose unica + [[doxiciclina]] 100 mg x2 per 7 giorni","Non gonococcica: [[doxiciclina]] 100 mg x2 per 7 giorni","Gravidanza: niente doxiciclina, invia al ginecologo","Partner, astensione, test HIV e sifilide {v}"],q:["uretrite"]}
 }
},

quadri:[
{id:"cistite",nome:"Cistite acuta (donna non gravida)",cat:"Acuta",tag:["disuria","bruciore","pollachiuria","urgenza","donna","cistite","torbide","nicturia"],
 sospetta:["16–65 anni: almeno uno tra urine torbide, nicturia, disuria acuta da meno di 7 giorni, ematuria","Oltre 65: disuria + almeno due tra nuova urgenza, incontinenza, dolore sovrapubico, ematuria visibile, delirium, temperatura +1,5 °C","Perdite o irritazione vaginale orientano altrove {v}"],
 test:["Diagnosi clinica","Stick solo se sintomi vaghi","Urinocoltura: fallimento o recidiva entro 2 settimane, pregresso germe multiresistente, sintomi vaghi con stick positivo, sospetta pielonefrite","Nessun controllo se guarita"],
 terapia:["Prima scelta: [[fosfomicina]] 3 g in dose unica la sera","oppure [[nitrofurantoina]] 100 mg ogni 6 ore, 5 giorni (NICE: rilascio modificato 100 mg x2, 3 giorni)","Mirata sull'antibiogramma: [[cotrimossazolo]] 800/160 ogni 12 ore, 3 giorni","Seconda scelta: [[amoxi-clav]] 875/125 ogni 8 ore, 3–5 giorni","Liquidi almeno 1,5 litri al giorno; mirtillo: prove non conclusive"],
 evita:["Fluorochinoloni nella cistite semplice","Trattare la batteriuria asintomatica fuori dalla gravidanza"],
 rientro:["PS se parametri alterati","Pensa alla pielonefrite: Giordano positivo, malessere, febbre >37,9 °C, nausea o vomito"],
 fonti:["er_cis","nice109","aifa_fq"]},

{id:"gravidanza",nome:"IVU e batteriuria asintomatica in gravidanza",cat:"Acuta",tag:["gravidanza","incinta","gravida","batteriuria"],
 sospetta:["Disuria e frequenza; in gravidanza si tratta anche la batteriuria asintomatica"],
 test:["Urinocoltura prima della terapia, sempre"],
 terapia:["NICE: [[nitrofurantoina]] (non a termine)","Seconda linea: [[amoxicillina]] 500 mg x3 se sensibile, o [[cefalexina]] 500 mg x2; 7 giorni","[[fosfomicina]]: considerata sicura (dati limitati)"],
 evita:["Fluorochinoloni, [[cotrimossazolo]]","[[doxiciclina]]"],
 rientro:["Febbre, dolore lombare, contrazioni o perdite: PS / ostetricia"],
 nota:"Sulla nitrofurantoina la scheda dell'Emilia-Romagna è più restrittiva di NICE: non raccomandata nel 1° trimestre, controindicata nelle ultime 2–4 settimane.",
 fonti:["nice109","s_nitro","s_fosfo","s_tmp"]},

{id:"ricorrente",nome:"Cistite ricorrente",cat:"Cronica",tag:["ricorrente","recidive","ripetute"],
 sospetta:["Almeno 3 episodi in un anno o 2 in 6 mesi"],
 test:["Urinocoltura a ogni episodio {v}","Ecografia e residuo se fattori di complicazione {v}"],
 terapia:["Trattare l'episodio sull'antibiogramma","Idratazione di almeno 1,5 litri; minzione dopo i rapporti {v}","Dopo la menopausa: estrogeni vaginali, da concordare {v}","Mirtillo: prove non conclusive"],
 rientro:["Urologo / ginecologo {v}"],
 fonti:["er_cis"]},

{id:"ivu-uomo",nome:"Infezione urinaria nell'uomo",cat:"Acuta",tag:["uomo","maschio","disuria","bruciore"],
 sospetta:["Disuria, frequenza, urgenza: pensa sempre anche a prostatite e infezioni sessualmente trasmesse"],
 test:["Urinocoltura prima della terapia"],
 terapia:["NICE, 7 giorni: trimetoprim 200 mg x2, oppure [[nitrofurantoina]] se la prostata non è coinvolta","Con febbre: almeno 14 giorni, preferibile un fluorochinolone (EAU)"],
 evita:["[[fosfomicina]] in dose unica"],
 rientro:["Recidiva o ritenzione: urologo {v}"],
 fonti:["nice109","eau_uti","ema_fosfo","s_nitro"]},

{id:"prostatite",nome:"Prostatite batterica acuta",cat:"Acuta",tag:["prostata","perineale","febbre","uomo","brividi","prostatite"],
 sospetta:["Febbre, brividi, dolore perineale o pelvico, disturbi urinari, prostata dolente"],
 test:["Urinocoltura prima della terapia"],
 terapia:["NICE: [[ciprofloxacina]] 500 mg x2 (o ofloxacina 200 mg x2), 14 giorni poi rivaluta","Se il fluorochinolone non è adatto: trimetoprim 200 mg x2","Seconda scelta, dopo parere specialistico: [[levofloxacina]] 500 mg/die o [[cotrimossazolo]] 960 mg x2","Durata totale 2–4 settimane"],
 evita:["Massaggio prostatico"],
 rientro:["PS: sepsi, ritenzione, sospetto ascesso, nessun miglioramento in 48 ore"],
 fonti:["nice110","eau_uti","aifa_fq"]},

{id:"pielonefrite",nome:"Pielonefrite acuta",cat:"Acuta",tag:["febbre","fianco","lombare","giordano","brividi","vomito","pielonefrite","rene"],
 sospetta:["Febbre >37,9 °C, dolore lombare, Giordano positivo, nausea o vomito, malessere, con o senza disturbi urinari"],
 test:["Urinocoltura sempre, prima dell'antibiotico","Stick, emocromo, PCR, creatinina {v}","Ecografia se sospetta ostruzione o mancata risposta {v}"],
 terapia:["EAU, per os: [[ciprofloxacina]] 500–750 mg x2, 7 giorni (resistenze locali <10%)","[[levofloxacina]] 500 mg/die, 5 giorni","Se germe sensibile: [[cotrimossazolo]] x2, 14 giorni; se empirico, dose iniziale di [[ceftriaxone]]","Cefpodoxima 200 mg x2, 10 giorni","NICE: [[cefalexina]] 500 mg x2–3 (fino a 1–1,5 g x3–4), 7–10 giorni; [[amoxi-clav]] 500/125 x3 se sensibile"],
 evita:["Nitrofurantoina, fosfomicina orale, pivmecillinam","Fluorochinolone empirico se usato negli ultimi 6 mesi"],
 rientro:["PS: sepsi, gravidanza, vomito o disidratazione, alto rischio di complicanze","Rivaluta a 48 ore"],
 nota:"NICE riserva la ciprofloxacina ai casi in cui altri antibiotici non sono adatti. Confronta con le resistenze locali.",
 fonti:["eau_uti","nice111","er_cis","aifa_fq"]},

{id:"urosepsi",nome:"Urosepsi",cat:"Allarme",tag:["sepsi","febbre","confusione","ipotensione","anziano","brividi"],
 sospetta:["Infezione urinaria con ipotensione, tachicardia, tachipnea, confusione, poca diuresi {v}","Anziani e immunodepressi: anche senza febbre {v}"],
 terapia:["118","In ospedale: colture, antibiotico EV precoce, fluidi, controllo del focolaio {v}"],
 fonti:["eau_uti","er_cis"]},

{id:"catetere",nome:"IVU associata a catetere",cat:"Acuta",tag:["catetere","anziano","allettato"],
 sospetta:["Febbre, dolore, delirium senza altra causa nel portatore di catetere; urine torbide da sole non bastano {v}"],
 test:["Sostituire il catetere e raccogliere l'urinocoltura dal nuovo {v}"],
 terapia:["Antibiotico solo se sintomatico, come infezione complicata {v}"],
 evita:["Trattare la batteriuria asintomatica {v}"],
 nota:"Scheda provvisoria: nessuna fonte consultata.",
 fonti:[]},

{id:"colica",nome:"Colica renale / calcolosi",cat:"Acuta",tag:["colica","fianco","inguine","calcolo","calcoli","ematuria","lombare"],
 sospetta:["Dolore lombare violento a ondate, irradiato all'inguine, irrequietezza, nausea, ematuria {v}"],
 test:["Stick urine","Creatinina, acido urico, calcio, sodio, potassio, emocromo, PCR","Ecografia per prima; la TC senza contrasto è il riferimento","Imaging immediato se febbre, rene unico o diagnosi incerta","Anziano al primo episodio: escludi un aneurisma dell'aorta {v}"],
 terapia:["FANS prima scelta: [[diclofenac]] 75 mg IM","Oppioide in seconda linea","Alfa-litico per calcoli dell'uretere distale >5 mm (fuori indicazione)"],
 rientro:["Ostruzione con infezione e/o anuria: decompressione urgente","Dolore refrattario o insufficienza renale: PS"],
 fonti:["eau_lit","s_diclo"]},

{id:"torsione",nome:"Torsione testicolare",cat:"Allarme",tag:["testicolo","scroto","adolescente","torsione","improvviso"],
 sospetta:["Dolore scrotale improvviso e intenso, nausea, vomito","Testicolo orizzontale, riflesso cremasterico assente","Più tipica del giovane, possibile a ogni età {v}"],
 test:["Diagnosi clinica: gli esami non devono ritardare la chirurgia"],
 terapia:["Chirurgia urgente","Detorsione manuale verso l'esterno solo come ponte","Salvataggio 80–100% entro 6–8 ore, quasi nullo dopo 12"],
 fonti:["msd_tors"]},

{id:"epididimite",nome:"Epididimite / orchi-epididimite",cat:"Acuta",tag:["testicolo","scroto","epididimo","gonfio","orchite"],
 sospetta:["Dolore e tumefazione graduali, epididimo dolente, con o senza febbre e disturbi urinari"],
 test:["Urinocoltura, test per infezioni sessualmente trasmesse","Eco-doppler se dubbio, senza ritardare l'invio se sospetti torsione"],
 terapia:["Basso rischio di gonococco: [[levofloxacina]] 500 mg/die, 10–14 giorni","oppure [[doxiciclina]] 200 mg poi 100 mg x2 + [[cotrimossazolo]] 160/800 x2, 10–14 giorni","Probabile gonococco: [[ceftriaxone]] 1 g IM/EV dose unica + [[doxiciclina]] 10–14 giorni","Non sessualmente attivo: levofloxacina o cotrimossazolo, 10–14 giorni"],
 rientro:["Nessun miglioramento in pochi giorni, ascesso, sepsi: invio {v}","Massa che persiste: ecografia {v}"],
 fonti:["eau_uti","aifa_fq"]},

{id:"uretrite",nome:"Uretrite / infezione sessualmente trasmessa",cat:"Acuta",tag:["secrezione","gonorrea","gonococco","clamidia","rapporti","uretrite"],
 sospetta:["Secrezione uretrale, disuria, prurito, rapporti a rischio {v}"],
 test:["Test molecolari per gonococco, clamidia, micoplasma; coltura per il gonococco {v}"],
 terapia:["Gonococcica: [[ceftriaxone]] 1–2 g IM/EV dose unica + [[doxiciclina]] 100 mg x2, 7 giorni","Non gonococcica: [[doxiciclina]] 100 mg x2, 7 giorni","Se la doxiciclina è controindicata: [[azitromicina]] 1 g il giorno 1, poi 500 mg nei giorni 2–4"],
 evita:["[[doxiciclina]] in gravidanza"],
 rientro:["Partner da trattare, astensione fino a guarigione, test HIV e sifilide {v}"],
 fonti:["eau_uti"]},

{id:"vaginite",nome:"Vaginiti: candidosi, vaginosi, tricomoniasi",cat:"Acuta",tag:["perdite","prurito","candida","odore","leucorrea","vaginale","vaginali","tricomonas","vaginosi"],
 sospetta:["Candida: prurito intenso, perdite bianche dense, pH <4,5","Vaginosi: perdite fluide grigiastre con odore di pesce; criteri di Amsel (3 su 4)","Tricomonas: perdite giallo-verdi schiumose, irritazione {v}"],
 test:["pH vaginale, esame a fresco, test molecolari","Dolore pelvico o febbre: escludi la malattia infiammatoria pelvica {v}"],
 terapia:["Candida: clotrimazolo crema 1% 7–14 giorni o 2% 3 giorni, oppure [[fluconazolo]] 150 mg dose unica","Candida ricorrente (≥4 episodi/anno): fluconazolo 150 mg a settimana per 6 mesi","Vaginosi: [[metronidazolo]] 500 mg x2, 7 giorni; o gel 0,75% 5 giorni, o clindamicina crema 2% 7 giorni","Tricomoniasi: [[metronidazolo]] 500 mg x2 7 giorni (donna), 2 g dose unica (uomo); trattare i partner"],
 evita:["Fluconazolo in gravidanza","Alcol durante il metronidazolo"],
 nota:"Metronidazolo in gravidanza: il RCP italiano consultato lo controindica, MSD lo considera generalmente utilizzabile. Concorda con il ginecologo.",
 fonti:["msd_vb","msd_cand","msd_trich","s_flagyl","s_fluco"]},

{id:"ritenzione",nome:"Ritenzione acuta d'urina",cat:"Allarme",tag:["ritenzione","globo","prostata","anuria","urinare"],
 sospetta:["Impossibilità a urinare con dolore sovrapubico e globo vescicale {v}"],
 test:["Bladder scan o ecografia se disponibili {v}"],
 terapia:["Cateterismo vescicale; non se trauma o sospetta lesione uretrale {v}","Annotare il volume drenato {v}"],
 rientro:["PS: cateterismo impossibile, sepsi, ematuria importante, sintomi neurologici {v}"],
 nota:"Scheda provvisoria: nessuna fonte consultata.",
 fonti:[]},

{id:"ematuria",nome:"Ematuria",cat:"Da non perdere",tag:["sangue nelle urine","ematuria","rosse","coaguli"],
 sospetta:["Cause: infezione, calcoli, prostata, tumori di vescica o rene, glomerulopatie, anticoagulanti {v}"],
 test:["Stick e sedimento, urinocoltura, emocromo, creatinina, coagulazione se anticoagulato {v}","Ecografia reni e vescica {v}"],
 terapia:["Coaguli, ritenzione, instabilità, anemia: PS {v}","Ematuria visibile non spiegata: urologo in tempi rapidi, anche se si risolve {v}","Gli anticoagulanti non bastano a spiegarla {v}"],
 nota:"Scheda provvisoria: nessuna fonte consultata.",
 fonti:[]}
]
});
