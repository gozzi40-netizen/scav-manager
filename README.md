# Scav Manager · Into the Zone

[Gioca a Deposito 17](https://gozzi40-netizen.github.io/scav-manager/fps/) · [Gestionale](https://gozzi40-netizen.github.io/scav-manager/) · [Istruzioni Claude](CLAUDE.md) · [Registro](DEVLOG.md)

**Grafica** — Consegne A1–A5 integrate. Vedi [registro artistico](fps/ARTLOG.md).

## Sessioni 9 e 10 · Animazioni e squadre
Due squadre di due o tre guardie possono avanzare, ripararsi o aggirarti. Il rumore allerta secondo la volata scelta. In caso di avvistamento, una guardia può comunicare la posizione ai compagni entro 22 metri. Il veterano può curarsi una volta dietro una copertura. Il medico soccorre un alleato ancora in piedi. Nel 40% dei raid una sentinella parte vicino a una delle due uscite. Premi **E** vicino al corpo per saccheggiarlo.

## Valigetta e accessi
Su PC seleziona Full HD per mantenere 1080p o Auto per scendere a 720p sotto carico. Le cinque pose di caduta sono casuali. Perquisisci le guardie per raccogliere automaticamente gli strumenti protetti. La chiave apre il cancello anteriore e la cassa medica. La tronchese apre quello posteriore e la cassa della torre. Premi E dentro la gabbia con il codice per prendere la valigetta. La freccia indica la direzione relativa del bersaglio, anche attraverso i muri. Raggiungi una luce verde e resta nel raggio di due metri per dieci secondi. Da 4 a 6 sentinelle cambiano posizione a ogni raid. Un colpo al torace causa emorragia. Un colpo alla testa è letale senza elmetto. Negli altri casi il secondo colpo causa emorragia o morte (20%), il terzo è letale. La benda arresta il sangue. Il kit riduce le ferite di un livello.
Prima del raid scegli la volata. A ogni sparo si muovono verso il punto di origine tutte le guardie vive con canna libera, il 50% più vicino con compensatore o il 30% più vicino con silenziatore. Le percentuali sono arrotondate al numero intero più vicino, con almeno una guardia se presente. Chi ti vede può sparare comunque. Il compensatore riduce il rinculo del 35%.

- Desktop — WASD, Shift per correre, C per accovacciarsi, F per la torcia, M per silenziare, destro tenuto per mirare, clic sinistro per sparare, R per ricaricare. Esc rilascia il mouse. Se il puntatore non si blocca, trascina per guardare.
- Touch sperimentale — trascina sulla metà sinistra per camminare, a destra per guardare. Tocca Mira, Corri, Basso, Luce o Muto per attivare e disattivare. Trascina su Fuoco per correggere la mira mentre spari. R ricarica. Il menu salva sensibilità e qualità sul dispositivo. In automatico risoluzione e pioggia si adattano alla fluidità. Consigliato in orizzontale.
## Spedizione collegata

Da Comando o Operazioni scegli Raid FPS · Deposito 17. Il percorso diretto /fps/ resta un allenamento. Avvia il gestionale e il raid nello stesso browser e sullo stesso sito. Il salvataggio locale non si sincronizza tra dispositivi. Per trasferirlo usa l’esportazione del gestionale a raid concluso.

Seleziona uno scav disponibile con arma funzionante. La partenza riserva una confezione da 96 colpi e un kit facoltativo. Prima di entrare puoi annullare e recuperarli. Dopo la partenza un ritiro costa le scorte e 5 morale. Ricaricando riparti dall’inizio della missione con la dotazione di partenza. I raid automatici continuano a usare i propri orari e vengono aggiornati al ritorno.

In allenamento scegli AK-74 (24 colpi, automatico), Makarov PM (8, singolo) o SKS (10, singolo). In campagna usi l’arma equipaggiata dallo scav. Il profilo dello scav modifica capienza, mira, visibilità, cure e protezione. L’accessorio montato viene trasferito automaticamente.

Consegna la valigetta per 8.500 ₽, un livello e un punto abilità. I materiali nello zaino, i kit e le confezioni complete di munizioni rientrano nel deposito. Il valore indicato nell’FPS è una stima, gli oggetti non vengono venduti. Le bende e gli strumenti di accesso restano nel raid. Le ferite rientrano con lo scav. In caso di morte lo scav e la dotazione vengono persi e la targa resta nel Wall of Glory.

## Sviluppo locale
Dalla radice del progetto avvia `python3 -m http.server 8080 --bind 127.0.0.1` e apri http://127.0.0.1:8080/ in un browser con WebGL. I moduli ES richiedono HTTP. Three.js 0.160.1 è già incluso sotto [licenza MIT](fps/vendor/LICENSE). Nessuna CDN o installazione npm richiesta.

Con Node 20 o successivo esegui `cd fps && node --test tests/*.test.js`. [CODEX.md](CODEX.md) descrive i confini dell’integrazione.

## Sopravvivenza e recupero

B arresta il sanguinamento. H consuma un kit, ferma il sangue e riduce la ferita di un livello. I apre lo zaino. E interagisce con corpi e serrature. Su touch usa Zaino e Usa. Il pannello mette in pausa il raid. Con Posa trasferisci un oggetto nel contenitore aperto o lo lasci a terra. Il carico rallenta lo scav oltre il 65% della capienza.

La PSO 2× si monta su AK-74 e SKS insieme alla volata. Tieni premuto il destro per mirare e Shift per stabilizzare la mira consumando stamina.

## Deposito 17 · Specialisti e imprevisti

Il nome del ruolo compare sotto il mirino quando inquadri un soldato. Il caposquadra ha cinque secondi per trasmettere. Se ci riesce arrivano due rinforzi dopo 60–120 secondi. Il tiratore presidia una postazione sopraelevata, la recluta cerca di sganciarsi e il veterano usa coperture. Chi cade non torna in combattimento.

Il raid sorteggia un evento tra oscuramento, nebbia, pattuglia neutrale UNTAR, allarme della valigetta, conflitto fra fazioni e arrivo del Mastino. Una via di fuga può essere chiusa o richiedere la chiave 17. Dopo il recupero della valigetta una pattuglia può muoversi verso un’uscita. Il segnale rosso identifica un’uscita inutilizzabile.

T o MUN mostra i colpi per due secondi. R cambia caricatore conservando quello parziale oppure sblocca un inceppamento. Shift+R o R! abbandona il caricatore. L’SKS si rifornisce dall’alto. L’usura aumenta la probabilità di blocco. Braccio ferito, gamba ferita e torace colpito penalizzano rispettivamente mira, mobilità e stamina. L’elmetto della 6B assorbe un primo colpo diretto alla testa con due secondi di stordimento.

In campagna perquisisci il caposquadra ed estrai il documento. Nei Contratti compare Il Segnalatore. Il dossier determina se dovrai riportare un orologio, aprire la cassa radio o aprire quella medica. L’incarico viene assegnato al prossimo raid FPS e richiede l’estrazione. Il premio aggiuntivo è di 12.000 ₽.

## Officina 17

Apri [Editor mappe](https://gozzi40-netizen.github.io/scav-manager/fps/editor/) oppure usa il pulsante nel menu di allenamento. Per eseguire il progetto scaricato avvia `python3 -m http.server 8000` dalla radice e apri http://localhost:8000/fps/editor/.

Trascina un elemento sulla pianta oppure selezionalo e tocca un punto. Le frecce spostano di un metro, R ruota, D duplica, Canc elimina. Per le guardie scegli il ruolo nel pannello di destra. Lo zoom va dal 100 al 600%. Ogni browser conserva automaticamente una bozza. Esporta JSON prima di passare a un altro progetto.

Lo scenario richiede un ingresso, una valigetta, una o più uscite e almeno una guardia della guarnigione. Limiti di 350 elementi, 24 soldati e un caposquadra. Il controllo dei percorsi considera la griglia e gli ostacoli fissi. Le prove sono indipendenti dalla campagna, con eventi casuali e rinforzi disattivati. Perquisisci le guardie per il codice, raccogli la valigetta e resta dieci secondi all'uscita. Esc apre il menu per tornare all'editor.
