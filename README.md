# Scav Manager · Into the Zone

[Gioca a Deposito 17](https://gozzi40-netizen.github.io/scav-manager/fps/) · [Gestionale](https://gozzi40-netizen.github.io/scav-manager/) · [Istruzioni Claude](CLAUDE.md) · [Registro](DEVLOG.md)

**Grafica** — Consegne A1–A3 integrate. I modelli attuali hanno gli agganci per le animazioni. Nessuna nuova consegna richiesta.

## Sessioni 9 e 10 · Animazioni e squadre
Due squadre di due o tre guardie possono avanzare, ripararsi o aggirarti. Il rumore allerta secondo la volata scelta. In caso di avvistamento, una guardia può comunicare la posizione ai compagni entro 22 metri. I feriti possono curarsi una volta, in tre secondi dietro una copertura. Nel 40% dei raid una sentinella parte vicino a una delle due uscite. Premi **E** vicino al corpo per saccheggiarlo.

## Valigetta e accessi
Su PC seleziona Full HD per mantenere 1080p o Auto per scendere a 720p sotto carico. Le cinque pose di caduta sono casuali. Perquisisci le guardie per raccogliere automaticamente gli strumenti protetti. La chiave apre il cancello anteriore e la cassa medica. La tronchese apre quello posteriore e la cassa della torre. Premi E dentro la gabbia con il codice per prendere la valigetta. La freccia indica la direzione relativa del bersaglio, anche attraverso i muri. Raggiungi una delle due luci verdi e resta nel raggio di due metri per dieci secondi. Da 4 a 6 sentinelle cambiano posizione a ogni raid. Primo colpo lieve, secondo grave con emorragia o letale (20%), terzo letale. La benda arresta il sangue. Il kit riduce le ferite di un livello.
Prima del raid scegli la volata. A ogni sparo si muovono verso il punto di origine tutte le guardie vive con canna libera, il 50% più vicino con compensatore o il 30% più vicino con silenziatore. Le percentuali sono arrotondate al numero intero più vicino, con almeno una guardia se presente. Chi ti vede può sparare comunque. Il compensatore riduce il rinculo del 35%.

- Desktop — WASD, Shift per correre, C per accovacciarsi, F per la torcia, M per silenziare, destro tenuto per mirare, clic sinistro per sparare, R per ricaricare. Esc rilascia il mouse. Se il puntatore non si blocca, trascina per guardare.
- Touch sperimentale — trascina sulla metà sinistra per camminare, a destra per guardare. Tocca Mira, Corri, Basso, Luce o Muto per attivare e disattivare. Trascina su Fuoco per correggere la mira mentre spari. R ricarica. Il menu salva sensibilità e qualità sul dispositivo. In automatico risoluzione e pioggia si adattano alla fluidità. Consigliato in orizzontale.
- Prototipo indipendente, con torre, container, infermeria e officina A2. Nessun accesso ai salvataggi del gestionale. Audio procedurale via Web Audio. Mancano ancora inventario condiviso, compagni IA e salvataggio del raid.

## Sviluppo locale
Dalla radice del progetto avvia `python3 -m http.server 8080 --bind 127.0.0.1` e apri http://127.0.0.1:8080/fps/ in un browser con WebGL. I moduli ES richiedono HTTP. Three.js 0.160.1 è già incluso sotto [licenza MIT](fps/vendor/LICENSE). Nessuna CDN o installazione npm richiesta.

Con Node 20 o successivo esegui `cd fps && node --test tests/*.test.js`. [CODEX.md](CODEX.md) descrive i confini dell’integrazione.

## Sopravvivenza
Ogni terzo impatto causa emorragia (0,8 punti vita al secondo). Parti con due bende e un kit. B ferma il sanguinamento in 1,6 secondi. H usa il kit in 2,5 secondi, ferma il sanguinamento e restituisce fino a 35 punti vita. Mentre ti curi puoi muoverti lentamente ma non sparare. Avvicinati entro due metri alle sacche arancioni e premi E per recuperare munizioni e scorte mediche. Su touch usa Benda, Kit e Saccheggia. Gli oggetti valgono solo per il raid corrente.

## Zaino e recupero
I apre lo zaino. E apre il contenitore più vicino entro due metri, se visibile. Su touch usa Zaino e Saccheggia. L’interfaccia mette in pausa il raid. Le casse turchesi contengono scorte e oggetti di valore, le sacche arancioni appartengono alle guardie. La prima cassa è a sinistra dello spawn. Con Posa trasferisci un oggetto nel contenitore aperto o lo lasci a terra. Riprendi chiude il pannello.

Capacità 10 kg, rallentamento graduale oltre 6,5 kg. Le munizioni nel caricatore e il dossier protetto non pesano nello zaino. Il valore finale conteggia i materiali recuperati, senza accrediti al gestionale.
