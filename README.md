# Turno · assistente clinico per guardia medica e sostituzioni

Sito statico (HTML/CSS/JS, nessuna installazione). Versione 0.2: **tosse, dispnea, mal di gola, disturbi urinari** (adulto) e schede dei farmaci collegati.

## Provarlo sul computer
Apri `index.html` con il browser.

## Pubblicarlo con GitHub Pages
1. Su github.com crea un repository (es. `turno`). Con il piano gratuito deve essere **pubblico**.
2. *Add file → Upload files* e trascina **il contenuto** di questa cartella (index.html deve stare nella radice). Il file `.nojekyll` è nascosto: se non compare, crealo con *Add file → Create new file*.
3. *Settings → Pages → Build and deployment*: Source = *Deploy from a branch*, Branch = `main`, cartella `/ (root)`, *Save*.
4. Dopo qualche minuto il sito è su `https://TUONOME.github.io/turno/`.

Sul telefono: "Aggiungi a schermata Home". Dopo la prima visita funziona anche senza rete.

## Aggiungere contenuti
- Nuovo farmaco: un blocco in `data/farmaci.js`.
- Nuovo sintomo: copia un file in `data/sintomi/`, poi aggiungilo in `index.html` e in `sw.js` (aumentando anche il numero di versione in `sw.js`). Mappa, soglie dei parametri e fonti sono nel file del sintomo.
- Nuovo calcolatore: `data/calcoli.js`, poi richiamalo con `calcoli:[...]` nel sintomo.
- Nuove fonti: `data/fonti.js`.
- Sintassi: `[[id-farmaco]]` crea il link; `{v}` mette l'etichetta "da verificare".

## Avvertenze
- Strumento personale di studio. Non è un dispositivo medico. Se lo distribuisci ad altri come supporto alle decisioni cliniche può rientrare nel Regolamento (UE) 2017/745 sui dispositivi medici.
- Non inserire dati di pazienti.
- Riscrivi i contenuti con parole tue e cita le fonti: non copiare nel sito figure o tabelle protette da copyright (es. i flowchart NICE).
