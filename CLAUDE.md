# A4 · Makarov PM e SKS per Deposito 17

A1–A4 integrate. Le istruzioni sotto documentano la consegna conclusa. Attendi una nuova consegna prima di modificare i modelli.

## Avvio

Controlla git status e git remote -v. Conserva ogni modifica locale. Esegui git fetch origin e passa al ramo claude/a4-makarov-sks con git switch --track origin/claude/a4-makarov-sks se manca in locale. Se esiste già, usa git switch claude/a4-makarov-sks. Controlla la differenza rispetto a origin/main.

Studia fps/models/actors.js, fps/engine/main.js, fps/engine/motion.js, fps/gameplay/campaign.js e fps/tests/check-a4.js. Modifica soltanto fps/models/, fps/textures/ e fps/ARTLOG.md. Usa risorse originali locali e Three.js già incluso. Lascia invariati ambiente, salvataggi, audio, motore, test e gestionale.

## Modelli da consegnare

- Makarov PM compatta, metallo brunito, impugnatura marrone consumata, carrello distinto e caricatore estraibile. Due mani guantate in presa da pistola.
- SKS con calcio e astina in legno segnato, canna lunga, otturatore separato, serbatoio fisso e lastrina animabile dall’alto. Mano di supporto sull’astina.
- Per entrambe crea anche la variante delle guardie, semplificata ma riconoscibile. Adatta le braccia all’impugnatura. Mantieni lo stile PS1 di A3, silhouette leggibile in nebbia, texture pixel originali e materiali condivisi. Nessuna risorsa estratta da altri giochi.

## Interfaccia concordata

In fps/models/actors.js estendi le due funzioni sincrone weapon(id = 0) e guard(id = 0). Usa gli ID numerici del gestionale, 0 per il modello attuale AK-74, 1 per Makarov PM e 2 per SKS. Le chiamate senza argomenti devono continuare a funzionare esattamente come in A3. Ogni chiamata restituisce un nuovo THREE.Group. Imposta userData.weaponId sulla radice di entrambe le funzioni. Includi l’ID nelle chiavi della cache per le geometrie che cambiano.

Per il giocatore usa metri, asse Y in alto, arma verso −Z, origine sull’impugnatura. Figli diretti univoci body, handL, handR, magazine, bolt e muzzle. Per la PM il nodo bolt rappresenta il carrello. Per SKS aggiungi clip, inizialmente invisibile sopra il castello, e mantieni magazine fisso. Muzzle è un Object3D all’estremità della canna con asse locale −Z, usato da lampo, fumo e accessori. Aggiungi ai due nuovi modelli un Object3D ejection per l’uscita dei bossoli. Documenta in ARTLOG le posizioni di riposo e le corse locali suggerite. In mira il motore posiziona la radice a (0, −0.104, −0.38) rispetto alla camera. Allinea i mirini al centro o indica la correzione esatta per modello.

Per le guardie mantieni altezza 1,8 m, piedi all’origine e fronte +Z. Conserva torso, head, armL, armR, legL, legR e shadow con i perni A3. Integra l’arma nella geometria di armR. Tutte le mesh colpibili devono essere figlie dirette della radice per il raycast. Verifica camminata e cinque pose di caduta.

## Verifica e consegna

Dalla cartella fps esegui entrambi i comandi.

    node --test tests/*.test.js
    node tests/check-a4.js

Il secondo controllo richiede i nuovi modelli. Per le anteprime usa una scena di prova temporanea esterna al commit o sostituzioni locali in memoria. Il motore attuale chiama ancora weapon() e guard() senza ID e usa coordinate animate specifiche di A3. Codex collegherà selezione, animazioni, audio e comportamento dopo la consegna.

Prova almeno 1920×1080 e 844×390. Documenta nel diario artistico difetti, eventuali limiti di prova e costo grafico rispetto ad A3. Allega alla PR immagini di ciascuna arma a riposo, in mira e sulle guardie. Fai commit sul ramo dedicato, push e apri una PR verso main. Lascia merge e pubblicazione a Codex.
