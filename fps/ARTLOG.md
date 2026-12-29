# Diario artistico

## A2 · Esterni, infermeria e officina · pronta per la revisione

### Modifiche
- **Torre** — tralicci, piattaforma, parapetto, cabina illuminata. Il faro ruota con un fascio visibile. La scala è spezzata: comunica che non si sale.
- **Container** — lamiera arrugginita, telaio, porte, numeri. Tre rossi, uno petrolio, uno verde.
- **Camion abbandonato** — sotto la torre, visibile dallo spawn, con un solo faro ancora acceso.
- **Recinzione** — muro, rete, filo spinato, tratti caduti, cancello sud chiuso. Pali e cavi collegano gli edifici.
- **Barricate** — sacchi da 1,2 m, barriere in cemento, cavalli di frisia.
- **Infermeria** (centro 25,5; −5) — accettazione e corsia. Ingresso a ovest, uscita a nord verso l'estrazione est.
- **Officina** (centro −26,5; −4) — furgone smontato, banco, ricambi. Portone a sud, porta a est verso il magazzino.
- **Pini** — una sola InstancedMesh, tutti fuori dal muro. Prima il cerchio entrava negli angoli del piazzale e gli alberi erano attraversabili.
- **Luce delle stanze** — cotta nei vertici. Nessuna luce dinamica in più.
- **File** — nuovi `world/kit.js`, `world/buildings.js`, `world/exterior.js`. Volumi riflessi in `yard.js` aggiornati a dieci.

### Compatibilità con la sessione 3
**IA** — `route()` parte dalla cella arrotondata della guardia. Se la guardia è a filo di una parete, quella cella può risultare occupata e il percorso resta vuoto. Succede già in `main`. Ho allineato alla griglia le facce dei nuovi solidi e dei container; la regola è commentata in `exterior.js`.

| Guardie verso 150 mete casuali | `main` | A2 |
| --- | --- | --- |
| Arrivi su 450 | 400 | 448 |
| Passi dentro un solido | 0 | 0 |

**Collisioni** — i solidi passano da 37 a 81, le coperture `cover()` da 6 a 16. I container sono spostati di 0,5 m. Le pareti del magazzino hanno 10 cm di margine invisibile per lato, varco invariato.

**Loot** — guardia eliminata in ciascuna stanza nuova: la sacca compare, è raggiungibile e si raccoglie con E.

**Riparo** — accovacciati dietro i sacchi si è coperti, in piedi si spara sopra.

### Test e misure
| Verifica | Esito |
| --- | --- |
| Test Node | 8 su 8 |
| Passaggi larghi 1,5 m verso dossier, uscite e stanze | sì, nessuna zona isolata |
| Spazio libero attorno alle uscite | 6,8 m |
| Raid con danni attivi, tre per uscita | sempre estratto: ovest 100 HP, est 10 HP, identico a `main` |
| Raid attraverso officina e infermeria, danni disattivati | estratto |
| Pareti | fermano i colpi |
| Touch emulato a 844×390 | movimento, sguardo, fuoco |
| Console e risorse remote | nessun errore, nessuna richiesta esterna |

| 1280×720 | `main` | A2 | Obiettivo |
| --- | --- | --- | --- |
| Draw call dallo spawn | 131 | 60 | 250 |
| Triangoli dallo spawn | 12.060 | 34.600 | 60.000 |
| Fotogramma allo spawn | 13,2 ms | 16,5 ms | — |
| Fotogramma nel magazzino | 15,7 ms | 19,4 ms | — |
| Fotogramma sul piazzale | 15,4 ms | 17,9 ms | — |
| Costo delle pozzanghere sul piazzale | 1,8 ms | 1,2 ms | — |

I tempi sono medie di due mediane in resa software su CPU, senza GPU: valgono solo come confronto. La differenza fra i due costi delle pozzanghere rientra nel rumore della misura. I raid sono giocati da uno script che preme i tasti del motore e non spara né si cura.

**Non verificato** — GPU reali, telefoni fisici, Safari, Firefox, mouse vero, GitHub Pages.

### Rischi
- Il fotogramma costa circa il 16–25% in più in resa software. Le draw call dimezzate dovrebbero aiutare su GPU vera, ma non è misurato.
- La geometria fusa non viene scartata per zone: quasi tutti i triangoli passano sempre dalla GPU.

### Richieste a Codex
1. **`route()`** — se la cella di partenza è occupata, partire dalla cella libera più vicina. Risolverebbe i 2 casi rimasti su 450, entrambi su spigoli.
2. **Loot nelle stanze** — l'infermeria si presta a bende e kit, l'officina a munizioni. Punti liberi proposti: (23, −5), (27, −5), (−25, −1), (−29, −7).
3. **Pattuglie** — le stanze nuove non sono sorvegliate finché nessuno spara.

### Piani e scale · proposta, non realizzata
Una torre accessibile richiede quota per ogni solido e un pavimento su più livelli. Propongo di rinviarla a dopo A3.

### Agganci per A3 · proposta
Gruppo fucile con figli `magazine`, `bolt`, `muzzle`; guardia con gambe e braccia nominate, mesh sempre figli diretti. Da confermare prima di iniziare.

## A1 · Magazzino 17 e piazzale · integrata

### Direzione
Notte fredda e petrolio fuori, ambra solo dove serve guidare lo sguardo: lampada d'ingresso, dossier, segnaletica. Il verde resta riservato alle estrazioni. Tutte le texture sono procedurali e originali, 32–128 px, filtro Nearest e palette a 5 bit per canale.

### Modifiche
- **Capannone** — doppia pelle in lamiera grecata (petrolio fuori, zincata dentro), vernice scrostata, tetto a due falde con lastra mancante, portali e capriate rosso ossido, serranda avvolta, gronda e pluviali.
- **17 a stencil** — timpano, facciata, lato est e parete di fondo.
- **Interno** — sei scaffali, bancali carichi, casse, fusti, carrello elevatore, corsie gialle, cornice a strisce attorno al dossier. Il supporto del dossier è quello del motore.
- **Segnaletica** — zona carico, divieto, pericolo, portata massima, freccia, avviso.
- **Piazzale** — asfalto bagnato con variazione per vertice, tracce di gomme infangate, strisce sbiadite, 17 pozzanghere irregolari più una sotto il foro del tetto.
- **Riflessi** — uno shader interseca il raggio specchiato con i volumi noti (capannone, container, torre) e aggiunge le luci. Nessun secondo rendering. Guardie e alberi non si riflettono.
- **File** — `world/depot.js` compone, `world/warehouse.js` e `world/yard.js` costruiscono, `world/batch.js` fonde la geometria per materiale, `textures/ps1.js` genera le texture. Rimosso `textures/grain.js`, non più usato.

### Contratto v1
Rispettato, senza modifiche a engine, gameplay, test o vendor. I muri del capannone hanno le stesse collisioni di prima. I solidi del magazzino sono box con materiale invisibile (`visible: false`), separati dalla grafica: raycast e percorsi funzionano come prima. Passano da 18 a 37.

**Effetto sul gioco** — scaffali, casse e carrello sono coperture vere: bloccano movimento, vista e proiettili.

### Test e misure
| Verifica | Esito |
| --- | --- |
| `node --test tests/*.test.js` | 2 su 2 |
| Passaggi larghi 1,5 m verso dossier e uscite | sì, nessuna zona isolata |
| Spazio libero attorno alle uscite | 6,8 m |
| Pattuglie, oscillazione di ±1,8 m | mai bloccate |
| Dossier visibile dallo spawn | sì |
| Raid completo, danni attivi | estratto da entrambe le uscite, 100 e 30 punti vita |
| Tiro | colpisce a vista, fermato dalla parete |
| Touch emulato a 844×390 | movimento, sguardo e fuoco |
| Console e risorse remote | nessun errore, nessuna richiesta esterna |

| Dallo spawn, 1280×720 | Prima | Dopo | Obiettivo |
| --- | --- | --- | --- |
| Draw call | 129 | 131 | 250 |
| Triangoli | 1.770 | 12.060 | 60.000 |
| Fotogramma, resa software su CPU | 6,5 ms | 11,5 ms | — |
| Fotogramma all'interno, resa software | 5,7 ms | 13,9 ms | — |

I tempi valgono solo come confronto relativo: Chromium headless con SwiftShader, senza GPU. I raid sono stati giocati da uno script che preme i tasti del motore.

**Non verificato** — GPU reali, telefoni e tablet fisici, Safari e Firefox, blocco del puntatore con un mouse vero, pubblicazione su GitHub Pages.

### Rischi
- Il costo per pixel è circa raddoppiato. Su telefoni deboli il primo taglio è lo shader delle pozzanghere in `world/yard.js`.
- I volumi riflessi sono dichiarati in `world/depot.js`. Se si spostano container o torre va aggiornato lo stesso elenco.

### Richieste a Codex
1. **Pioggia al coperto** — le gocce attraversano il tetto. Escludere x −18…−2, z −12…6, y < 6, lasciando il foro x −15,8…−12,4, z −7…−4,5.
2. **Fuoco sul tetto e sull'architrave** — restano non solidi perché le collisioni ignorano l'altezza. Servirebbe un solido solo per proiettili.
3. **Tremolio dei vertici PS1** — meglio come opzione globale del motore che per singolo materiale.

### Proposta per A2, da approvare
- Container, torre, recinzione e pini sono ancora i provvisori. Fondere le nervature dei container e istanziare i pini libererebbe circa 100 draw call.
- Infermeria e officina solo al piano terra, senza scale.

Schermate in `world/schermate/`.
