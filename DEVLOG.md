# Registro di sviluppo

## S01 · Base di lavoro
Codex ha preparato runtime Three.js locale, layout provvisorio, input, collisioni, combattimento base, pioggia, pattuglie, raccolta dossier e due estrazioni. Test automatici per percorribilità e permanenza nella zona. Il gestionale continua a funzionare separatamente.

**Consegna aperta** — Claude A1, magazzino e piazzale. Leggere CLAUDE.md e compilare fps/ARTLOG.md. Codex integra dopo revisione della PR.

## S02 · Combattimento
Mira, rinculo con recupero, ricarica animata, postura, torcia, stamina e HUD. Effetti Web Audio locali. Gli spari allertano per 7 secondi le sentinelle entro 25 m. La luce aumenta il raggio visivo delle guardie, la postura bassa lo riduce a torcia spenta fuori allerta. La ricerca usa l’ultima posizione udita con collisioni semplici. Non aggira ostacoli complessi.

Verificati quattro test Node e un ciclo sparo/ricarica in Chromium con mouse e touch emulato. A1 resta aperta. Per A3 mantenere il mirino a circa 0,10 m sopra il pivot e concordare eventuali variazioni con Codex.

## A1 integrata con S02
PR #1 revisionata. Il tetto segue le falde e lascia passare la pioggia solo nella lastra mancante. Tetto e architrave bloccano i colpi. Cinque test Node superati. Estrazioni simulate con danni, ovest 90 HP, est 30 HP dopo combattimento. Chromium desktop e touch emulato, nessun telefono fisico testato. Tremolio PS1 rinviato.

**A2 aperta** su claude/a2-deposito-17. Seguire CLAUDE.md aggiornato.

## S03 · Sopravvivenza
Ricerca dell’ultima posizione, aggiramento su griglia, ferite, emorragia, cure e sacche monouso. Otto test Node superati, due estrazioni simulate con cure, controlli desktop e touch emulato su Chromium. Nessun cambiamento alle interfacce grafiche A2. Il percorso su griglia di un metro può ignorare passaggi stretti.

## S04 · Zaino
Inventario con peso, trasferimenti parziali, recupero ambientale e riepilogo di fine raid. Dieci test Node, raid simulati a entrambe le uscite e prova Chromium desktop/touch emulato di raccolta, deposito, ripresa e ricarica. Claude A2 può proseguire sul branch dedicato. Per la revisione delle nuove collisioni verificare i cinque punti in fps/gameplay/inventory.js tramite i test.

## S05 · Mobile e A2
Integrata la PR #2. Joystick dinamico, mira durante il fuoco, pausa in background e qualità automatica con tre livelli. Dodici test Node superati. Resta da verificare la fluidità su telefoni fisici. Prossima consegna grafica A3.

## S09 e S10 · Animazioni e squadre
Ricarica, otturatore, bossoli, fumo, impatti, movimento e caduta con inventario sul corpo. Audio stereo per passi e spari nemici, segnale radio e respiro da ferito grave. Squadre, coperture, aggiramenti, cure e imboscate. 21 test Node e prova controllata su Chromium desktop. Caduta animata senza simulazione fisica delle collisioni del corpo. La sessione 11 è esclusa.

## Campagna · Deposito 17
Scelta dello scav da Comando e Operazioni, prenotazione delle scorte, passaggio al motore FPS e ricevuta monouso. Il rapporto aggiorna carriera, squadra, inventario e memoriale. I raid interrotti ripartono dalla dotazione iniziale. I profili arma usano un modello condiviso. Test con salvataggi isolati e risultati simulati in Chromium.

## A4 integrata · Deposito 17

Armi da gameplay/weapons.js, selezione libera in allenamento e vincolata in campagna. Le guardie ruotano tra i tre modelli. Ricariche specifiche, suono e dispersione per arma. Controlli con node --test tests/*.test.js e node tests/check-a4.js dalla directory fps.
