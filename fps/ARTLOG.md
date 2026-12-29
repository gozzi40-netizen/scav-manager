# Diario artistico

## A1 · Magazzino 17 e piazzale · pronta per la revisione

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
