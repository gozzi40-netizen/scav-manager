# Scav Manager · Into the Zone

[Gioca a Deposito 17](https://gozzi40-netizen.github.io/scav-manager/fps/) · [Gestionale](https://gozzi40-netizen.github.io/scav-manager/) · [Istruzioni Claude](CLAUDE.md) · [Registro](DEVLOG.md)

**Claude Desktop / Code** — Inizia da [CLAUDE.md](CLAUDE.md). La consegna attuale è A2, esterni e nuovi edifici. Il ramo di lavoro è `claude/a2-deposito-17`, la base per le PR è `main`.

## Sessione 3 · sopravvivenza
Nel magazzino a sinistra cerca il dossier arancione. Avvicinati per raccoglierlo. La freccia indica la direzione relativa del bersaglio, anche attraverso i muri. Raggiungi una delle due luci verdi e resta nel raggio di due metri per dieci secondi. Le tre sentinelle pattugliano e fanno danno a vista.

- Desktop — WASD, Shift per correre, C per accovacciarsi, F per la torcia, M per silenziare, destro tenuto per mirare, clic sinistro per sparare, R per ricaricare. Esc rilascia il mouse. Se il puntatore non si blocca, trascina per guardare.
- Touch sperimentale — trascina sulla metà sinistra per camminare, a destra per guardare. Tocca Mira, Corri, Basso, Luce o Muto per attivare e disattivare. Fuoco spara e R ricarica. Consigliato in orizzontale.
- Prototipo indipendente, con magazzino e piazzale A1, altri modelli provvisori. Nessun accesso ai salvataggi del gestionale. Audio procedurale via Web Audio. Mancano ancora inventario condiviso, compagni IA e salvataggio del raid.

## Sviluppo locale
Dalla radice del progetto avvia `python3 -m http.server 8080 --bind 127.0.0.1` e apri http://127.0.0.1:8080/fps/ in un browser con WebGL. I moduli ES richiedono HTTP. Three.js 0.160.1 è già incluso sotto [licenza MIT](fps/vendor/LICENSE). Nessuna CDN o installazione npm richiesta.

Con Node 20 o successivo esegui `cd fps && node --test tests/*.test.js`. [CODEX.md](CODEX.md) descrive i confini dell’integrazione.

## Sopravvivenza
Ogni terzo impatto causa emorragia (0,8 punti vita al secondo). Parti con due bende e un kit. B ferma il sanguinamento in 1,6 secondi. H usa il kit in 2,5 secondi, ferma il sanguinamento e restituisce fino a 35 punti vita. Mentre ti curi puoi muoverti lentamente ma non sparare. Avvicinati entro due metri alle sacche arancioni e premi E per recuperare munizioni e scorte mediche. Su touch usa Benda, Kit e Saccheggia. Gli oggetti valgono solo per il raid corrente.
