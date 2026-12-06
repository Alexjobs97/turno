/* CALCOLATORI e soglie comuni dei parametri.
   i = [voce, punti]; r(punteggio) = [colore, testo]. Un sintomo li richiama con calcoli:["id", ...]. */
DB.calcoli = {
 crb:{t:"CRB-65±DS (polmonite)",f:["er_pac","nice250"],
  i:[["Comorbidità (cerebrovascolare, scompenso, malattia renale/epatica moderata-severa, neoplasia)",1],["SpO₂ periferica <90%",1],["Confusione di nuova insorgenza",1],["Frequenza respiratoria ≥30/min",1],["PA sistolica <90 o diastolica ≤60 mmHg",1],["Età ≥65 anni",1]],
  r:n=>n===0?["verde","Gestione domiciliare (se non ci sono altri allarmi)"]:n===1?["verde","Gestione domiciliare se non ci sono altri allarmi, con istruzioni di rientro (NICE: in alternativa invio)"]:n===2?["ambra","Valuta gestione ospedaliera (NICE: invio in ospedale)"]:["rosso","Gestione ospedaliera"],
  nota:"Per FR, pressione ed età sono usate le soglie del CRB-65 originale (NICE), più prudenti di quelle scritte nella scheda Emilia-Romagna (FR >30, diastolica <60, età >65). SpO₂ tra 90 e 92% non dà punti ma resta un segno da non ignorare."},
 wells:{t:"Wells (embolia polmonare)",f:["wells"],
  i:[["Segni/sintomi di TVP",3],["EP almeno tanto probabile quanto le alternative",3],["FC >100/min",1.5],["Immobilizzazione >3 giorni o chirurgia nelle ultime 4 settimane",1.5],["Pregressa TVP o EP",1.5],["Emottisi",1],["Neoplasia attiva (trattata negli ultimi 6 mesi o palliativa)",1]],
  r:n=>n<=4?["ambra","EP improbabile: serve D-dimero per escluderla; se non disponibile in tempi utili, invia"]:["rosso","EP probabile: invio in PS per angio-TC"],
  nota:"Un punteggio basso, senza D-dimero, non esclude l'embolia."},
 perc:{t:"PERC (solo se il sospetto di embolia è basso)",f:["perc"],
  i:[["Età ≥50 anni",1],["SpO₂ ≤94%",1],["FC ≥100/min",1],["Pregressa TVP o EP",1],["Chirurgia o trauma con anestesia generale nelle ultime 4 settimane",1],["Emottisi",1],["Assunzione di estrogeni",1],["Tumefazione di una sola gamba",1]],
  r:n=>n===0?["verde","Nessun criterio spuntato. Se li hai controllati TUTTI e la probabilità clinica è bassa (<15%), l'EP si può ragionevolmente escludere senza D-dimero"]:["ambra","PERC positivo: non puoi escludere l'EP. Prosegui con Wells e D-dimero"],
  nota:"Non usarlo se il sospetto clinico è intermedio o alto."},
 bpco:{t:"Gravità riacutizzazione BPCO",f:["er_bpco"],
  i:[["Dispnea VAS ≥5",1],["FR ≥24/min",1],["FC ≥95/min",1],["SpO₂ a riposo <92% o variazione ≥3% dal basale",1],["PCR ≥10 mg/L",1]],
  r:n=>n>=3?["ambra","Moderata o grave: steroide; valuta antibiotico e criteri di PS"]:n?["ambra","Non è lieve (non tutti i criteri sono nei limiti) ma non raggiunge i 3 su 5 di moderata-grave: decidi clinicamente"]:["verde","Se hai valutato tutti i criteri: lieve. Broncodilatatori; antibiotico non necessario"],
  nota:"Cianosi, confusione, peggioramento improvviso o ipossiemia marcata: PS indipendentemente dal punteggio. PaCO₂ >45 mmHg con pH <7,35 indica forma grave."},
 feverpain:{t:"FeverPAIN (mal di gola)",f:["er_fa","nice84"],
  i:[["Febbre nelle ultime 24 ore",1],["Essudato purulento sulle tonsille",1],["Visita entro 3 giorni dall'esordio",1],["Tonsille molto infiammate",1],["Assenza di tosse e raffreddore",1]],
  r:n=>n<=1?["verde","Antibiotico non indicato: sintomatici e istruzioni di rientro"]:n<=3?["ambra","Antibiotico ‘di riserva’: da iniziare solo se non migliora (Emilia-Romagna: dopo 48–72 h; NICE: dopo 3–5 giorni) o se peggiora"]:["ambra","Antibiotico indicato (NICE: immediato oppure di riserva)"],
  nota:"Il punteggio non vale se ci sono segni di allarme, paziente molto compromesso o immunodepresso: in quel caso valuta subito l'invio."},
 mcisaac:{t:"Centor / McIsaac (mal di gola)",f:["mcisaac","er_fa","nice84"],
  i:[["Temperatura >38 °C",1],["Assenza di tosse",1],["Linfonodi cervicali anteriori dolenti",1],["Tumefazione o essudato tonsillare",1],["Età ≥45 anni",-1]],
  r:n=>n<=0?["verde","Streptococco molto poco probabile (≤3%): né test né antibiotico"]:n===1?["verde","Streptococco 4–6%: né test né antibiotico"]:n===2?["ambra","Streptococco 10–12%: MSD suggerisce coltura e terapia solo se positiva"]:n===3?["ambra","Streptococco 27–28%: MSD suggerisce coltura e terapia solo se positiva"]:["ambra","Streptococco 38–63%: MSD suggerisce di trattare"],
  nota:"La scheda Emilia-Romagna usa FeverPAIN e non raccomanda il tampone di routine. NICE usa i criteri di Centor (le prime 4 voci, senza l'età): con 3–4 antibiotico immediato o di riserva."}
};

/* soglie valide per tutti i motivi di visita; ogni sintomo aggiunge le proprie */
DB.soglie = v => {
  const r=[],a=[],{spo:S,fr:F,fc:C,pas:P}=v;
  if(S!==null&&S<92)r.push("SpO₂ <92%");
  if(F!==null&&F>=30)r.push("FR ≥30/min");
  if(C!==null){if(C>130)r.push("FC >130/min {v}");else if(C<40)r.push("FC <40/min {v}")}
  if(P!==null&&P<90)r.push("PA sistolica <90 mmHg");
  if(v.conf)r.push("Confusione di nuova insorgenza");
  return {r,a};
};
