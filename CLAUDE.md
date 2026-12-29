# Claude · reparto artistico di Deposito 17

Leggi README.md e DEVLOG.md, poi realizza **A3**. Il prototipo esiste già. L’utente vuole un extraction FPS originale, cupo e piovoso, con estetica PS1 e comandi desktop e touch. Rispondi in italiano.

## Come iniziare
1. Usa Claude Desktop in modalità Code, con accesso al clone del repository. Se hai solo la lettura web, consegna una patch applicabile dalla radice e specifica quali test hai potuto eseguire.
2. Verifica `git status` e `git remote -v`. Conserva eventuali modifiche già presenti. Esegui `git fetch origin` e `git switch claude/a3-deposito-17`. Se il branch remoto manca, crealo da origin/main. Controlla la differenza rispetto a origin/main prima di modificare file.
3. Leggi fps/world/depot.js, fps/engine/main.js, fps/gameplay/raid.js e fps/tests/raid.test.js. Avvia il server del README, osserva l’inquadratura iniziale e prova il percorso.
4. Modifica solo **fps/world/**, **fps/models/**, **fps/textures/** e **fps/ARTLOG.md**. Scrivi in ARTLOG cosa hai cambiato, test, rischi e richieste al motore. Mantieni separati gestionale e FPS. Non modificare la radice, engine, gameplay, audio, vendor o tests.
5. Con autorizzazione di scrittura fai commit sul tuo branch, push e apri una PR verso main. Includi schermate prima/dopo da spawn e interno, test e misure. Lascia merge e deploy a Codex. Niente force push, credenziali o deploy autonomi.

## A1 · Completata — Magazzino 17 e piazzale
Rifinisci il capannone esistente con lamiere rigate, vernice scrostata, numero 17 bianco a stencil, lampada ambra sull’ingresso, travi a vista, scaffali, pallet, casse e segnaletica industriale. Aggiungi asfalto bagnato, pozzanghere irregolari con riflessi simulati e tracce di gomme. Mantieni leggibili dossier, sagome e varchi. La prima PR deve essere giocabile con il motore corrente. Riusa la scatola di supporto al dossier che il motore crea già.

## A2 · Integrata
A1 è integrata. Parti dal nuovo branch claude/a3-deposito-17. Mantieni i richiami cover del capannone. Per i tetti delle nuove stanze usa cover?.(x,y,z,w,h,d,angoloZInRadianti) con centro e dimensioni in metri. Blocca pioggia e proiettili, lascia libero il passaggio sotto. Mantieni aggiornati i volumi riflessi in yard. Raggruppa le nervature dei container e usa InstancedMesh per i pini. Misura le draw call e il costo delle pozzanghere. Conserva test e percorsi di A1.

Dettaglia torre e fari, container ruggine, camion abbandonato, recinzione, cavi, pini e barricate. Aggiungi infermeria e officina percorribili al piano terra. Proponi eventuali piani o scale in ARTLOG prima di implementarli. Il motore attuale ha un unico piano di collisione.

## A3 · Modelli (ora)
Sostituisci fucile provvisorio con un modello originale, mani guantate e mirino. Guardie con uniforme consumata e fascia arancio, visibili nella nebbia. Conserva dimensioni e pivot. Concorda gli agganci per le animazioni con Codex in ARTLOG.
Mantieni le funzioni weapon() e guard() in fps/models/actors.js. Le mesh colpibili delle guardie devono essere figlie dirette del modello per il rilevamento dei colpi.

## Contratto tecnico v1
- Import relativo da ../vendor/three.module.min.js. JavaScript ES modules, risorse locali, nessuna dipendenza esterna. Esporta buildWorld({scene,box}) da fps/world/depot.js. Costruisci una volta e restituisci facoltativamente (elapsedSeconds,deltaSeconds)=>void. Non creare altri renderer o loop.
- box(x,y,z,w,h,d,materialOrColor,solid=true) aggiunge un Mesh alla scena e lo restituisce. Centro e dimensioni in metri. Un solido blocca giocatore, vista e proiettili. Per tetti, lampade e suolo passa false. Gli ostacoli ruotati richiedono più box allineati. I mesh aggiunti direttamente a scene sono decorativi. Mantieni il mondo costruibile anche nei test Node senza document o window.
- Asse Y verticale, terreno y=0, camera a 1,65 m verso −Z, raggio giocatore 0,34 m. Perimetro x,z ±32. Spawn (0,18), facciata z=6 con varco x da −12 a −4, dossier (−9,−3), uscite (−25,−25) e (25,−23). Lascia liberi 2 m attorno a uscite e percorsi larghi almeno 1,5 m. Pattuglie in gameplay/raid.js oscillano di ±1,8 m lungo X.
- In fps/models/actors.js mantieni weapon() e guard() sincrone. Restituisci THREE.Group nuovo a ogni chiamata. Fucile verso −Z, origine sull’impugnatura. Guardia alta 1,8 m, piedi all’origine, fronte +Z. I mesh colpibili devono essere figli diretti del gruppo guardia per il raycast attuale.
- Estetica PS1. Texture 32–128 px con NearestFilter, metallo blu petrolio, verde pino, rosso ossido, luci calde. La scena è già renderizzata a 320 pixel verticali. Preferisci geometrie condivise e InstancedMesh. Obiettivi indicativi dalla posizione iniziale sotto 250 draw call e 60 mila triangoli. Evita allocazioni nel loop. Solo asset originali o con licenza documentata.

## Accettazione
Esegui i test del README. Verifica ingresso, dossier, entrambe le uscite e ostacoli. Prova a 1280×720 e 844×390, controlla console, caricamento da /fps/ e visibilità dei bersagli. Nessun asset remoto, nessuna modifica al gestionale. Indica esplicitamente le verifiche non eseguite.
