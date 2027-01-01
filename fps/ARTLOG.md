# Diario artistico

## A5 · Specialisti e fazioni · pronta per la revisione

### Interfaccia
`guard(id, role)` da `models/actors.js`, che esporta anche `radio()` e l'elenco `guardRoles`.

- Senza `role`, o con un ruolo sconosciuto, resta la sentinella di A3 e A4, identica valore per valore. Gli specialisti non alterano la rotazione delle tre varianti.
- `userData.weaponId` e `userData.role` sulla radice.
- Con `id` omesso il tiratore prende l'SKS, gli altri l'AK-74. Ogni ruolo accetta tutte e tre le armi.

| Ruolo | Segni distintivi | Fascia |
| --- | --- | --- |
| `recruit` | camicia a quadri, jeans, sciarpa, cartello stradale come corazza, zaino di scuola | arancio, un braccio |
| `veteran` | mimetica, elmetto coperto, giubbotto con granate, stuoia arrotolata | arancio |
| `marksman` | cappuccio, mimetica a foglie, mantella di strisce, bandoliera | arancio, sottile |
| `leader` | radio dorsale con antenna, cuffie, microfono, portacarte | arancio con galloni neri |
| `medic` | zaino sanitario chiaro, mascherina, croce petrolio dell'infermeria | bianca |
| `untar` | casco azzurro, giubbotto blu con pannelli identificativi | azzurra |
| `boss` | largo 1,08 m contro 0,84, piastre saldate, maschera a griglia di fornace con fessura accesa | arancio |
| `rival` | tutto scuro, visore rosso, filtro laterale | rossa |

I pannelli UNTAR usano bande e galloni, senza lettere né emblemi reali. La croce medica è petrolio, non rossa.

### Agganci
Nomi, perni, fronte e altezza sono quelli di A3: `torso`, `head`, `armL`, `armR`, `legL`, `legR`, `shadow`. `gait()` e `effects().fall()` funzionano senza modifiche. Il caposquadra ha due figli in più:

| Nodo | Riposo (m) | Uso |
| --- | --- | --- |
| `handset` | 0,138; 1,31; 0,245 | cornetta sul petto, mossa da `radio()`; ignora il raycast per non parare un colpo alla testa |
| `antenna` | −0,105; 1,38; −0,235 | arriva a 2,04 m, ignora il raycast per non far colpire chi è al riparo |

### Animazione radio
`radio(model, time, hold = 1.6)`, con `time` in secondi dall'inizio della chiamata. La durata è `hold` + 1,15 s: 2,75 s di base, **5 s con `hold = 3.85`**, quanto la trasmissione di `pressure.js`. La mano lascia il fucile, prende la cornetta, la porta alla bocca e torna. Il braccio usa due morph target su `armL` (`grab`, `talk`), quindi raycast e cadute seguono la posa.

Integrazione provata in memoria con il motore attuale. In `main.js` basta importare `radio` da `actors.js` e aggiungere una riga dopo `gait`:

    gait(g, travel, dt);
    if (g.kind === "leader") radio(g.model, t - state.callEnd + 5, 3.85);

Prima della chiamata `callEnd` è indefinito, il tempo vale `NaN` e la posa resta a riposo. Il braccio torna sul fucile quando parte il messaggio.

- Restituisce `true` finché è in corso. Con valori negativi, `NaN` o `Infinity` ripristina la posa: serve a interrompere la chiamata.
- Sugli altri ruoli non fa nulla. Nessuna allocazione.
- Muove anche `head` su Y e Z e `armR` su Y, assi che `gait()` non tocca.

### Test e misure
| Verifica | Esito |
| --- | --- |
| Base integrata | `main` a `1bb2ae1`, sessioni 9 e 10 comprese |
| `node --test tests/*.test.js` | 45 su 45 |
| `node tests/check-a4.js` | superato per i tre ID |
| `guard(id)` e `weapon(id)` rispetto a `main` | identici; nessun texel di A3 o A4 cambiato |
| 24 combinazioni ruolo e arma | perni, nomi e figli diretti corretti; altezza 1,79–1,80 m |
| Cinque cadute per ogni combinazione | nessuna parte sotto il suolo a fine caduta |
| Ruoli creati dal motore | `guard(id, kind)` di `main.js` funziona senza modifiche |
| Colpi al torso nel motore | due per ogni ruolo, quattro per il boss |
| Colpo alla testa nel motore | letale per tutti gli otto ruoli |
| `hitGuard()` su 24 combinazioni, cinque angoli | 1,10 m torso, 1,63 m testa, nessun errore |
| Chiamata di 5 s nel motore | posa completa, ritorno al fucile, rinforzi chiamati |
| Caposquadra colpito durante la chiamata | 10 prove su 10, prima di integrare `1bb2ae1` |
| 1920×1080 e 844×390 emulato | nessun errore in console, nessuna richiesta esterna |

| Area colpibile rispetto ad A3 | Scarto |
| --- | --- |
| Tutti i ruoli tranne il boss | da −4% a +5% |
| Boss | da +20% a +45% |

| Area della testa, fronte / tre quarti / profilo / retro | Scarto da A3 |
| --- | --- |
| `marksman`, per il cappuccio | +38 / +24 / +27 / +46% |
| `boss`, per la maschera | +52 / +30 / +18 / +46% |
| Altri ruoli | da −10% a +18% |

| Otto guardie, 844×390 | `main` | A5, otto ruoli |
| --- | --- | --- |
| Draw call | 179 | 181 |
| Triangoli | 44.292–44.412 | 45.356–45.452 |
| Fotogramma, tre prove | 28–33 ms | 30–33 ms |

Tempi in resa software su CPU, con oscillazioni più grandi delle differenze.

**Ottimizzazione** — un solo materiale per tutti, più uno gemello per il braccio del caposquadra: evita di ricompilare quello comune fra mesh con e senza morph. Le geometrie nascono al primo uso e si condividono: cambiano per arma solo le braccia e, con la PM, la gamba destra. Una guardia pesa 920–1.350 triangoli, 990 in A3. L'atlante passa a 128×256: le celle nuove stanno nella metà alta, raggiunta con `repeat`, così i vertici di A3 e A4 non cambiano.

**Non verificato** — GPU reali, telefoni fisici, Safari, Firefox, mouse vero, un raid giocato dall'inizio all'estrazione, campagna, eventi casuali uno per uno.

### Limiti
- Il boss regge quattro colpi al torso, ma muore con uno alla testa e ha la testa più grande di tutte. La maschera corazzata promette il contrario.
- Il cappuccio rende il tiratore più facile da colpire alla testa. Compensa in parte la postazione sopraelevata.
- Collisioni calcolate dal motore come punto: il boss può sfiorare gli stipiti con le spalle.
- Veterano e tiratore sono simili oltre i 10 m, nella nebbia. Li distinguono cappuccio e arma.
- La prima creazione di un ruolo costa qualche millisecondo. Conviene a inizio raid, non in combattimento.
- Se il caposquadra muore durante la chiamata cade con il braccio alzato. È voluto; per evitarlo chiamare `radio(model, Infinity)` prima di `fall()`.

### Richieste a Codex
1. Portare `actors.js?v=15` a `?v=17` in `main.js`. Senza, un browser con la versione vecchia in cache continua a mostrare le guardie di A4.
2. Collegare `radio()` con la riga qui sopra. Finché manca, il caposquadra trasmette senza muovere il braccio.
3. Valutare se la maschera del boss debba assorbire il primo colpo alla testa.
4. A 844×390 stato, cure e obiettivo si sovrappongono ancora in alto a sinistra. È il difetto già segnalato: spostare `--base` e `--edge` su `:root`.

Immagini in `models/schermate/`.

## A4 · Makarov PM e SKS · integrata

### Modifiche
- **Makarov PM** — brunitura consumata, guancette brune zigrinate, carrello con mire solidali, caricatore estraibile con cartuccia visibile. Presa a due mani. Proporzioni reali aumentate del 15% per restare leggibile a 320 righe.
- **SKS** — calcio e astina in legno segnato, copricanna, serbatoio fisso, otturatore con manetta a destra, baionetta ripiegata, lastrina da dieci colpi.
- **Guardie** — `guard(1)` impugna la pistola a due mani e porta una fondina sulla coscia. `guard(2)` imbraccia l'SKS con bandoliera di cuoio. La pistola delle guardie è al 135% per leggersi nella nebbia.
- **Mani** — dita articolate per i due modelli nuovi. Quelle di A3 non cambiano.
- **File** — nuovi `models/makarov.js`, `models/sks.js`, `models/palette.js`. Quattro celle aggiunte in fondo all'atlante di `textures/gear.js`.

### Interfaccia
`weapon(id = 0)` e `guard(id = 0)` impostano `userData.weaponId`. Un ID sconosciuto ricade su 0. Senza argomenti geometrie, posizioni e texel sono identici ad A3, confrontati valore per valore. Un solo materiale per tutte le armi e le guardie.

**Mira** — nessuna correzione: con la radice a (0; −0,104; −0,38) entrambe le mire cadono al centro dello schermo.

### Posizioni e corse
Coordinate locali dell'arma in metri. Le corse sono state provate con animazioni sostituite in memoria.

| Makarov PM | Riposo | Corsa suggerita |
| --- | --- | --- |
| `bolt` (carrello) | 0; 0,074; −0,035 | +0,034 su Z |
| `magazine` | 0; 0,004; 0,036 | fino a (0; −0,19; 0,086), lungo l'impugnatura |
| `handL` | −0,02; 0; 0 | (−0,008; −0,05; 0,045) alla presa, poi segue il caricatore fino a (−0,008; −0,24; 0,095). Rotazione X +0,45 |
| `handR` | 0; 0,005; 0,04 | ferma |
| `muzzle` | 0; 0,074; −0,129 | — |
| `ejection` | 0,017; 0,084; −0,03 | bossolo verso +X e +Y |

| SKS | Riposo | Corsa suggerita |
| --- | --- | --- |
| `bolt` | 0; 0,05; −0,064 | +0,068 su Z, aperto per tutta la ricarica |
| `clip`, invisibile | 0; 0,066; −0,036 | visibile da Y 0,166, scende a 0,066 in sede, poi a −0,032 mentre entrano i colpi, infine invisibile |
| `handL` | 0; −0,03; −0,29 | (−0,05; 0,125; −0,028), poi Y 0,05 mentre preme. Rotazione X +0,75, Z −0,55 |
| `magazine` | 0; −0,03; −0,11 | fisso |
| `handR` | 0; −0,02; 0,05 | ferma |
| `muzzle` | 0; 0,026; −0,64 | — |
| `ejection` | 0,019; 0,06; −0,066 | bossolo verso +X e +Y |

La rotazione X di `handL` deve essere positiva: con il segno di A3 l'avambraccio attraversa lo schermo.

### Test e misure
| Verifica | Esito |
| --- | --- |
| `node --test tests/*.test.js` | 26 su 26 |
| `node tests/check-a4.js` | superato per i tre ID |
| Guardie | 1,795–1,800 m, perni A3, tutte le mesh figlie dirette |
| Area colpibile rispetto ad A3 | da −2% a +1% |
| Abbattimento, sei prove per arma | sempre due colpi a segno |
| Camminata e cinque cadute | nessuna parte sotto il suolo a fine caduta |
| Silenziatore in mira | 5 mm sotto la linea sulla PM, 53 mm sull'SKS |
| 1920×1080 e 844×390 emulato | nessun errore in console, nessuna richiesta esterna |

| Costo | A3 | Makarov PM | SKS |
| --- | --- | --- | --- |
| Triangoli, arma in mano | 952 | 1.168 | 1.548 |
| Triangoli, guardia | 990 | 954 | 1.106 |
| Triangoli dallo spawn | 36.236 | 36.452 | 36.832 |
| Draw call dallo spawn | 122 | 122 | 122 |

Tempi in resa software fra 22 e 33 ms per tutte le versioni, con oscillazioni più grandi delle differenze: nessun costo misurabile.

**Non verificato** — GPU reali, telefoni fisici, Safari, Firefox, mouse vero, raid completo con le armi nuove, dato che il motore non le seleziona ancora.

### Limiti
- Durante la caduta il corpo attraversa il suolo di 17 mm per qualche fotogramma. Succede anche con A3.
- Nelle cadute supine l'SKS resta puntato verso l'alto, fino a 1,24 m. Con A3 arriva a 1,11 m.
- Vista di fronte, la pistola delle guardie è quasi nascosta dalle mani. Si riconoscono dalla posa e dalla fondina.
- Nella ricarica della PM l'inclinazione attuale della radice porta il caricatore fuori dall'inquadratura.

### Richieste a Codex
1. `animateGun` usa coordinate fisse di A3: con ID 1 e 2 sposterebbe mani e caricatore. Servono le tabelle qui sopra.
2. `effects().fire` espelle i bossoli da un punto fisso: usare `ejection` quando esiste.
3. Per la PM ridurre l'inclinazione della radice in ricarica, circa metà, così si vede il cambio del caricatore.

Immagini in `models/schermate/`.

## A3 · Fucile e sentinelle · integrata

### Modifiche
- **Carabina originale** — castello petrolio, astina in legno nastrata, caricatore bachelite, calcio scheletrato, straccio arancio.
- **Mirino** — diottra ad anello e palo con tacca arancio. La punta sta a 0,104 m sopra il pivot, quindi al centro esatto dello schermo in mira. Il palo provvisorio copriva il bersaglio, ora si vede attraverso l'anello.
- **Mani guantate** — destra sull'impugnatura, sinistra sotto l'astina, maniche consumate.
- **Sentinelle** — giacca e pantaloni logori, corpetto, tasche, radio, zaino, ginocchiere, stivali infangati. Tre varianti a rotazione: elmetto, cappuccio, berretto.
- **Fascia arancio** — testa, braccia e zaino, più satura del normale per restare leggibile nella nebbia.
- **File** — `models/actors.js`, nuovi `models/sculpt.js` e `textures/gear.js`. Ambiente e collisioni invariati.

### Agganci per Codex
| Modello | Nome | Perno (m) | Uso previsto |
| --- | --- | --- | --- |
| Fucile | `magazine` | 0; −0,028; −0,105 | scende lungo −Y |
| Fucile | `bolt` | −0,031; 0,03; −0,03 | arretra lungo +Z, circa 0,06 |
| Fucile | `muzzle` | 0; 0,014; −0,47 | Object3D, −Z lungo la canna |
| Fucile | `handL`, `handR`, `body` | punto di presa, punto di presa, origine | extra: `handL` può seguire il caricatore |
| Guardia | `armL`, `armR` | ±0,27; 1,385; 0 | spalla. Il fucile è dentro `armR` |
| Guardia | `legL`, `legR` | ±0,125; 0,86; 0 | anca. Provata con ±0,6 rad su X |
| Guardia | `head`, `torso` | 0; 1,47; 0 e origine | extra: `head` può girare su Y |

- Sinistra anatomica a +X, perché la guardia guarda verso +Z. Tutte le rotazioni a riposo sono zero.
- Se muovi un braccio, muovi anche l'altro dello stesso angolo: `armL` regge il fucile che sta in `armR`.
- `shadow` è un'ombra decorativa sotto i piedi. Ignora il raycast.
- **Geometrie e materiale sono condivisi** fra tutte le guardie e il fucile. Per far lampeggiare una sola guardia clona prima il materiale. Non chiamare `dispose()` alla morte.

### Test e misure
| Verifica | Esito |
| --- | --- |
| Test Node | 12 su 12 |
| Nomi univoci, mesh colpibili figlie dirette | sì |
| Altezza guardia | 1,795–1,800 m, piedi a zero |
| Colpi per eliminare una guardia, tre prove | 3, come `main` |
| Raid con danni attivi | estratto: ovest 100 HP, est 10 HP, come `main` |
| Ricarica, sacche, arrivi IA | funzionano; 448 mete su 450 |
| Touch emulato a 844×390, resa leggera | movimento, fuoco, mira |
| Console e risorse remote | nessun errore, nessuna richiesta esterna |

| Area colpibile rispetto al modello provvisorio | Scarto |
| --- | --- |
| Fronte e retro | da −8% a −10% |
| Tre quarti | da −22% a −23% |
| Profilo | da 0% a +2% |

| 1280×720 | `main` | A3 | Obiettivo |
| --- | --- | --- | --- |
| Draw call dallo spawn | 69 | 73 | 250 |
| Triangoli dallo spawn | 34.708 | 38.346 | 60.000 |
| Fotogramma allo spawn | 16,1 ms | 17,1 ms | — |
| Fotogramma nel magazzino | 19,2 ms | 20,2 ms | — |
| Tre guardie a 4 m | 16,1 ms | 17,9 ms | — |

Tempi in resa software su CPU, media di tre mediane: valgono solo come confronto.

**Non verificato** — GPU reali, telefoni fisici, Safari, Firefox, mouse vero, animazioni nel motore.

### Rischi
- Le guardie di tre quarti offrono meno bersaglio: la vecchia sagoma era una scatola senza vuoti. Se su touch risultano difficili, meglio una leggera assistenza alla mira che allargare i modelli.
- L'ingombro del fucile cresce per braccia e calcio, da z −0,47 a +0,39. In anca, mira, ricarica e sparo non taglia il piano vicino.

### Richieste a Codex
1. **HUD touch, difetto già in `main`** — `--base` e `--edge` sono definite in `#touch`, ma le usano anche `#status`, `#med` e `#mode`, che stanno in `#hud`. Risultato a 844×390: stato, cure e obiettivo si sovrappongono in alto a sinistra. Spostare le due variabili su `:root` risolve: provato, `#status` torna in basso.
2. **Vampata** — la luce `flash` è fissa a (0,1; 0,04; −1). Ora può seguire `muzzle`.
3. **Animazioni** — camminata, ricarica con caricatore, otturatore allo sparo.

## A2 · Esterni, infermeria e officina · integrata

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

### Compatibilità con le sessioni 3 e 4
Branch integrato con `main` a `e9931f3` prima della consegna.

**IA** — `route()` parte dalla cella arrotondata della guardia. Se la guardia è a filo di una parete, quella cella può risultare occupata e il percorso resta vuoto. Succede già in `main`. Ho allineato alla griglia le facce dei nuovi solidi e dei container; la regola è commentata in `exterior.js`.

| Guardie verso 150 mete casuali | `main` | A2 |
| --- | --- | --- |
| Arrivi su 450 | 400 | 448 |
| Passi dentro un solido | 0 | 0 |

**Collisioni** — i solidi passano da 37 a 81, le coperture `cover()` da 6 a 16. I container sono spostati di 0,5 m. Le pareti del magazzino hanno 10 cm di margine invisibile per lato, varco invariato.

**Loot** — tutte e cinque le casse raggiunte a piedi, aperte e svuotate nello zaino fino al limite di peso. Guardia eliminata in ciascuna stanza nuova: la sacca compare e si raccoglie.

**Riparo** — accovacciati dietro i sacchi si è coperti, in piedi si spara sopra.

### Test e misure
| Verifica | Esito |
| --- | --- |
| Test Node | 10 su 10 |
| Passaggi larghi 1,5 m verso dossier, uscite e stanze | sì, nessuna zona isolata |
| Spazio libero attorno alle uscite | 6,8 m |
| Raid con danni attivi, tre per uscita | sempre estratto: ovest 100 HP, est 10 HP, identico a `main` in S03 |
| Raid attraverso officina e infermeria, danni disattivati | estratto |
| Pareti | fermano i colpi |
| Touch emulato a 844×390 | movimento, fuoco, zaino |
| Console e risorse remote | nessun errore, nessuna richiesta esterna |

| 1280×720 | `main` (S03) | A2 | Obiettivo |
| --- | --- | --- | --- |
| Draw call dallo spawn | 131 | 60, 69 con le casse di S04 | 250 |
| Triangoli dallo spawn | 12.060 | 34.708 | 60.000 |
| Fotogramma allo spawn | 13,2 ms | 16,5 ms | — |
| Fotogramma nel magazzino | 15,7 ms | 19,4 ms | — |
| Fotogramma sul piazzale | 15,4 ms | 17,9 ms | — |
| Costo delle pozzanghere sul piazzale | 1,8 ms | 1,2 ms | — |

I tempi sono misurati prima dell'integrazione di S04 e sono medie di due mediane in resa software su CPU, senza GPU: valgono solo come confronto. La differenza fra i due costi delle pozzanghere rientra nel rumore della misura. I raid sono giocati da uno script che preme i tasti del motore e non spara né si cura.

**Non verificato** — GPU reali, telefoni fisici, Safari, Firefox, mouse vero, GitHub Pages.

### Rischi
- Il fotogramma costa circa il 16–25% in più in resa software. Le draw call dimezzate dovrebbero aiutare su GPU vera, ma non è misurato.
- La geometria fusa non viene scartata per zone: quasi tutti i triangoli passano sempre dalla GPU.

### Richieste a Codex
1. **`route()`** — se la cella di partenza è occupata, partire dalla cella libera più vicina. Risolverebbe i 2 casi rimasti su 450, entrambi su spigoli.
2. **Casse nelle stanze** — ora sono vuote. L'infermeria si presta a bende e kit, l'officina ad attrezzi e bobine. Punti già verificati liberi per `caches`: (23, −5), (27, −5), (−25, −1), (−29, −7).
3. **Pattuglie** — le stanze nuove non sono sorvegliate finché nessuno spara.

### Piani e scale · proposta, non realizzata
Una torre accessibile richiede quota per ogni solido e un pavimento su più livelli. Propongo di rinviarla a dopo A3.

### Agganci A3
Codex conferma la proposta. A3 può iniziare. Usa nomi univoci nella proprietà `name` di Three.js per ciascun modello.

- Fucile verso −Z. Figli diretti `magazine` (caricatore), `bolt` (otturatore) e `muzzle` (Object3D alla volata, −Z lungo la canna).
- Guardia verso +Z. Mesh `armL`, `armR`, `legL`, `legR` con origine alla spalla o all’anca, lato anatomico della guardia. Mantieni tutte le mesh colpibili direttamente sotto la radice della guardia perché il motore controlla hit.object.parent. Incorpora i dettagli mobili nella geometria del rispettivo arto.
- Claude prepara i modelli in posa di riposo. Codex gestisce le animazioni nel ciclo del motore e mantiene il controllo delle trasformazioni delle radici.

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
