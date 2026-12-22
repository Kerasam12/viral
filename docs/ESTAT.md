# Estat de Viral!

## Campanyes a la bústia

Les [20 empreses](disseny/19-campanyes.md) expliquen què fan i què demanen abans que l’equip triï. L’editor conserva les instruccions i permet afegir la marca i #publi sense esborrar el text. Els caps reben el mateix encàrrec per valorar-lo. Les ofertes antigues conserven el text pactat i mostren el sector si encara no tenen descripció.

El resum privat de cada ronda separa la liquidació de la campanya del balanç general. Mostra la mitjana dels caps i explica cada requisit incomplert.

Verificat amb 120 proves automàtiques, la compilació, TypeScript, lint, la demo, la versió HTML, el multijugador i l’assaig de sis rondes. El [mode de prova](MODE-PROVA.md) comprova en una pantalla de 360 px la consulta, la selecció, la menció sense perdre l’esborrany i l’ajornament.

## Variacions públiques a ArrelsLive

ArrelsLive separa el total i la variació en dues línies. El panell dels caps i el mòbil també reserven espai per al canvi i abrevien les quantitats grans. A la primera recepció del balanç, les barres passen del valor anterior al nou. Les proves de navegador comproven la direcció, la separació de les xifres i el moviment reduït.

El [balanç de ronda](disseny/23-arrelslive.md#balanç-de-cada-ronda) acompanya els totals de seguidors, likes, popularitat, polèmica i premis. La prova de xarxa comprova la primera resolució, el manteniment del balanç en canviar de ronda i les diferències de tres rondes amb quatre equips. Amb nou equips i variacions simulades, els 45 indicadors caben a 720p, 768p i 1080p.

## Panell dels caps i ArrelsLive

El [panell dels caps](disseny/22-panell-caps.md) i [ArrelsLive](disseny/23-arrelslive.md) comparteixen la paleta i el paisatge d’Arrels Social. La cua de cada cap és accessible des de la barra fixa. El rellotge, la pausa, l’ampliació del temps i el tancament s’han agrupat. El projector mostra l’avatar, l’estat i les cinc mètriques públiques de cada equip.

**Comprovació visual.** Panell a 360, 390 i 1.366 px. Projecció del vestíbul i la primera notícia amb nou equips a 1.280 × 720, 1.366 × 768 i 1.920 × 1.080. Les 27 barres i els 18 comptadors hi caben sense desplaçament. Pendent de comprovar a la sala física del cau.

**Proves reproduïbles.** `npm run test:prova` comprova els accessos de la barra, el rellotge únic i el marcador públic. Després de `npm run build`, executeu per separat `npm run test:xarxa`, `npm run test:social` i `npm run assaig` amb els perfils ficticis.


> [Revisió vigent de disseny i implementació](PENDENTS.md) · Cinc millores prioritàries i diferències que resten respecte del disseny original.

## Canal dels participants

La [pantalla d’Arrels Social](ARRELS-SOCIAL.md) integra perfil, rellotge, vuit mètriques, notícia, decisió i editor en una columna. La navegació substitueix la graella d’aplicacions i la barra inferior de la sala web. El mur s’obre directament després de la revisió. El panell dels caps, el projector i la partida portable mantenen les seves vistes pròpies.

Per reproduir la verificació, executeu `npm run test:prova` i, després de compilar, `npm run test:xarxa`, `npm run test:social` i `npm run assaig` per separat. Comproveu amb mòbils físics la lectura dels comptadors i el teclat de l’editor abans de l’activitat.

## ArrelsLive, botiga i controls de prova

Els dotze articles de la botiga tenen dibuixos propis de píxel art a la web i al fitxer portable. ArrelsLive amplia el marcador i reforça les barres amb segments i colors diferents per mètrica.
[Veure els dotze dibuixos](imatges/botiga-pixel.png) · [Marcador de nou equips a 1.366 × 768](imatges/arrelslive-barres.png)


El projector destaca les cinc mètriques públiques de cada equip amb xifres grans i barres. Els controls de prova ocupen un espai propi i la vista projectada del cap no porta selector. La botiga de la sala en xarxa obre una finestra superposada amb el saldo i els dotze articles del mateix equip. El descompte és immediat i l’activació correspon a la ronda següent. [Disseny del projector](disseny/23-arrelslive.md) · [Catàleg d’articles](disseny/17-botiga.md) · [Guia de col·laboracions](COAUTORIA-I-REPUBLICACIONS.md)

**Verificat.** La prova de navegador obre la botiga des del canal d’Arrels Social, compra el Radar Arrels, comprova el saldo i l’activació a la ronda 2, i conserva l’esborrany de l’equip. La finestra es tanca amb **Tanca** o **Esc**. S’han comprovat els 45 indicadors de nou equips a 1.280 × 720, 1.366 × 768 i 1.440 × 810. El selector de rols queda fora de la projecció. Queda pendent llegir-la amb el projector físic del cau.

## Accés directe al projector i pas entre rondes

**Obre el projector** permet obrir ArrelsLive sobre el panell de la mateixa partida. La pantalla ja és visible al vestíbul i mostra el codi, els cinc indicadors públics sota cada equip i els totals de connexió. Els equips veuen el rebut o l’estat del torn mentre s’avalua i l’accés al mur quan es resol. El cap té l’avanç de ronda al capdamunt. [Guia del multijugador](MULTIJUGADOR.md)

**Verificat.** `npm run test:prova` comprova el projector des del vestíbul amb un dispositiu simulat, amb cinc indicadors públics per equip, recompte de connexions, lectura de vídeo autoritzada i pas automàtic de revisió a mur. També s’han superat les 119 proves, la compilació, la prova social i els recorreguts local i portàtil. Queda pendent comprovar la lectura des del fons amb el projector del cau.

## Mode de prova complet en un ordinador

La sala de prova arrenca amb sis rondes, quatre equips, dos caps, un ajudant per equip i ArrelsLive. Es poden seleccionar fins a nou equips i quatre caps, obrir les opcions avançades de la temporada i iniciar amb adjunts activats o desactivats. La portada ofereix una foto i un vídeo sintètics quan FFmpeg i ffprobe estan disponibles per al vídeo. La pestanya principal permet alternar de rol. Per controlar la projecció en paral·lel, escaneja el QR privat amb el dispositiu del projector. [Guia del mode de prova](MODE-PROVA.md)

**Verificat.** `npm run test:prova` comprova la proposta d’un ajudant, la privacitat d’ArrelsLive, el projector en una finestra independent, la personalització del temps i una sala de nou equips i quatre caps. Han passat les 119 proves, la compilació, les proves de xarxa i multimèdia i l’assaig general de sis rondes.

## Mur simplificat i publicació multimèdia

**Inici** mostra primer les peces més recents. El canal propi i les històries tenen accessos directes, els filtres queden plegats i les targetes prioritzen les accions socials. A cada ronda el mòbil principal pot triar **Text**, **Foto** o **Vídeo**. Tornar a text conserva la tria i l’esborrany. Els adjunts s’activen per sala amb els permisos dels caps. [Guia del mur](ARRELS-SOCIAL.md)

**Verificat.** `npm run test:prova` comprova dos equips i dos caps en dues rondes amb text, foto i vídeo sintètics, el rebuig d’un fitxer massa gran i la recuperació amb text. Passa pel mur a 360 i 390 px i comprova comentaris, reaccions, coautoria, republicació, històries i gala. `npm test` supera 119 proves. També han passat la demostració, el lint, TypeScript, la compilació, `npm run test:social`, `npm run test:xarxa` i les proves del joc local compilat i portàtil. Queda pendent l’assaig amb participants, les càmeres dels mòbils físics i la Wi-Fi del cau.

> [Coautoria i republicacions](COAUTORIA-I-REPUBLICACIONS.md) · Dos canals poden compartir una secundària. El mur mostra l’autoria original en republicar.

**Coautoria i republicacions verificades.** `npm test` passa 119 proves. `npm run test:prova` crea dos caps i dos equips en una pestanya, comprova la invitació amb un mem adjunt, l’acceptació, la cua de revisió, l’autoria al mur i la retirada de la republicació. La prova del servidor comprova el repartiment dels likes, el límit de publicacions i que repetir o retirar la republicació actualitza un sol senyal. Les proves de xarxa, multimèdia i de la web compilada han passat. L’assaig general ha acabat a la gala amb 40 participants simulats. Queda pendent provar les opcions amb els mòbils del cau durant una partida presencial.

> [Fita 12 · Arrels Social i formats de publicació](ARRELS-SOCIAL-FITA-12.md) · Comunicats, mems i un mur amb ordre recomanat o cronològic.

> [Mode de prova en un sol navegador](MODE-PROVA.md) · Executa `npm run prova` per triar la durada, els caps i els equips i alternar també entre ajudants i ArrelsLive.

> [Històries i fotos de perfil](HISTORIES-I-PERFILS.md) · Les històries caduquen en tancar la ronda. El principal pot triar una foto pròpia quan els adjunts estan activats.

> [Marcador compacte, adjunts i enquestes](MARCADOR-I-ENQUESTES.md) · Els indicadors ocupen dues files i els equips poden demanar adjunts des del torn.

> [Marcador, perfils i adjunts](INTERFICIE-I-ADJUNTS.md) · Les estadístiques són al capdamunt. Els caps poden activar fotos i vídeos des de la sala existent.

**Verificat.** 114 proves de codi sense omissions, compilació, TypeScript, lint, partides en HTML i proves de navegador en xarxa amb adjunts sintètics. L’assaig automàtic de sis rondes ha acabat a la gala amb vuit equips, quatre caps i 40 participants simulats. La prova de càmeres i Wi-Fi amb els mòbils del cau continua pendent.

**Verificat.** 116 proves automàtiques, TypeScript, compilació, fitxer portàtil a tres amplades i proves de navegador amb enquesta i activació d’adjunts. El marcador del jugador de prova ocupa uns 124 px. L’assaig amb mòbils reals continua pendent.

**Verificat.** 117 proves automàtiques, TypeScript, lint, compilació i recorreguts de navegador amb càrregues sintètiques. La prova comprova que una història es pot veure al mur, que l’enllaç deixa de funcionar quan es tanca la ronda i que els likes es conserven. També comprova que la foto de perfil pertany a la sala i que els caps la poden retirar. L’assaig general ha completat sis rondes amb 40 participants simulats. Queda pendent la prova amb càmeres i mòbils físics del cau.

**Verificat.** 117 proves automàtiques i un recorregut nou amb una sola pestanya. La prova passa pels quatre rols, recupera un esborrany separat, publica una foto com a història, vota una enquesta i confirma els premis amb dos caps. El recorregut normal comprova que la ruta de prova no existeix quan el mode està desactivat. Les sales de prova tenen base de dades, fitxers i galetes separats.

**Verificat.** 118 proves automàtiques, TypeScript, lint, compilació i HTML de 360, 390 i 1.366 px. El recorregut d’un navegador publica quatre formats, ordena el mur, vota l’enquesta i acaba la gala. L’assaig amb 40 participants simulats també acaba les sis rondes.

## Fita 11 · Justícia de la partida i editor multimèdia

[Canvis i decisions](FITA-11.md) · [Guia d’Arrels Social](ARRELS-SOCIAL.md)

La retirada allibera la cua i recalcula els beneficis. La temporada aplica cost de vida i decaïment de polèmica als torns de pausa. La gala valida la terna i l’editor ofereix una alternativa escrita al format destacat. A les sales amb multimèdia hi ha un control de càmera i un selector de fitxers. Els indicadors sobre 100 tenen barres.

Verificat amb 112 proves automàtiques, TypeScript, lint, compilació, fitxer portàtil a tres amplades, proves de xarxa i de multimèdia sintètica i assaig de sis rondes amb 40 participants simulats. Els [informes d’equilibri](EQUILIBRI.md) i de [partida sencera](SIMULACIO-PARTIDA.md) s’han regenerat. Queda pendent la prova amb càmeres i mòbils reals.


## Auditoria funcional · 21 de desembre de 2026

[Informe dels 46 capítols](AUDITORIA.md) · [Evidència, ordres i casos mínims](AUDITORIA-CASOS.md)

El pilot permet un assaig intern. S’han reproduït diferències de moderació, liquidació de pauses, polèmica, prioritat de missions i votació fora de la terna. Dotze globals ofereixen un bonus de format que el motor no pot reconèixer. Encara no s’ha modificat cap regla.

La verificació final ha superat les 108 proves, la demostració, TypeScript, lint, compilació, HTML sense connexió, web local, sala, multimèdia i assaig de sis rondes. S’han reproduït els tres informes de simulació. El següent pas proposat és corregir els casos prioritaris i validar-los amb els caps. L’assaig presencial continua pendent.

## Fita 10 · 21 de desembre de 2026

[Experiència de joc i captures](FITA-10.md) · [Guia dels caps](GUIA-RAPIDA.md)

**Implementat.** Pràctica opcional de tres passos a la portada local i a l’entrada multijugador. Escriptori amb fins a vuit dreceres contextuals, barra inferior quan les icones surten de la vista, bústia amb comptador i il·lustració de Camp base. El panell dels caps indica el temps i els equips que han acabat el torn principal. El projector mostra el progrés de les rondes. Es mantenen les regles de puntuació de la fita 9.

**Comprovació local.** S’han executat `npm test` (108 proves sense omissions), `npm run demo`, `npm run typecheck`, `npm run lint` i `npm run build`. Amb `npm run test:html` sense connexió i `npm run e2e` contra la web compilada amb `npm start`, s’ha recorregut la pràctica, la partida curta a 360, 390 i 1.366 px i la partida de sis rondes a 360 px. També s’han provat el teclat, el moviment reduït, les dreceres, la recuperació i l’esborrament.

**Comprovació en xarxa.** Després de compilar, executeu `npm run test:xarxa` i `npm run test:social` per separat. Els recorreguts inclouen el principal i l’ajudant, els controls del cap, els cinc indicadors públics per canal i la pantalla de 1.366 × 768. Amb `npm run assaig` s’han completat sis rondes i la gala amb dues sales aïllades, vuit equips, 40 participants simulats, quatre caps i un projector.

**Pendent.** Fer una primera partida amb participants reals i observar l’ús de les dreceres i el temps de creació. Comprovar els teclats de mòbil, la cobertura de la xarxa del cau i la llegibilitat de la projecció des del fons de la sala.

## Fita 9 · 21 de desembre de 2026

[Regles i abast](FITA-9.md) · [756 simulacions comparatives](EQUILIBRI.md) · [100 partides de control](SIMULACIO-PARTIDA.md)

**Implementat.** Divuit alternatives adaptades al context i nou decisions amb desenllaç propi en set globals. Els seguiments per polèmica o viralitat negativa poden aparèixer a totes les globals de les partides llargues. Les notícies es poden consultar durant la creació i la gala. No cal configurar-les.

**Verificació.** 108 proves superades sense omissions, compilació, TypeScript i lint. S’han comprovat les vistes d’equip i projector, els límits de popularitat, la retirada, la persistència i la separació temporal entre mencions. Les proves de navegador han cobert el mode local, la xarxa i Arrels Social. L’assaig automàtic de sis rondes és independent de l’assaig presencial pendent amb els mòbils, el projector i la xarxa del cau.

## Fita 8 · 21 de desembre de 2026

[Funcionament dels comptes de ficció](FITA-8.md) · [Guia d’Arrels Social](ARRELS-SOCIAL.md)

**Implementat.** Intervencions automàtiques de personatges i caus al mur, vuit recurrents actius cada ronda, classificació amb perfils ficticis, afinitat privada, reaccions i respostes dels equips. Els caps poden assumir el compte, publicar, editar, moderar i retornar-lo al sistema.

**Proves del codi i del mode local.** 104 proves de `npm test` sense omissions, compilació, TypeScript, lint i demostració. `npm run test:html` i `npm run e2e` han completat partides a 360, 390 i 1.366 px. Han passat les simulacions de balanç, economia i partida sencera. Revisats els enllaços locals dels 98 Markdown i verificat que el portàtil exclou els objectius interns dels personatges.

**Proves en xarxa.** `npm run test:social` i `npm run test:xarxa` han verificat reaccions, respostes, avisos, control manual, retirada i privacitat del projector. `npm run assaig` ha completat sis rondes amb vuit equips, 40 participants simulats, quatre caps i el projector, amb una segona sala aïllada.

**Abast.** El joc portàtil mostra les intervencions automàtiques. El control dels comptes i les interaccions dels equips requereixen sala en xarxa. L’assaig amb participants, projector i equips físics continua pendent.

## Fita 7 · 19 de desembre de 2026

[Panell dels caps i ArrelsLive](FITA-7.md) · [Guia ràpida](GUIA-RAPIDA.md) · [Simulació](SIMULACIO-PARTIDA.md)

**Implementat.** Temps estimats, repartiment i cessió de revisions, reobertura individual, correccions privades, deu etiquetes i efectes de viralitat. Selecció de notícia compatible, comandament compartit, cua de text, foto i vídeo, nominacions, revelació per missions i debat final. La guia distingeix l’abast local i el de xarxa.

**Verificació.** Han passat les 102 proves de `npm test` sense omissions, `npm run typecheck`, `npm run lint`, `npm run build`, `npm run demo`, `npm run test:html` i `npm run e2e`. La demostració ha funcionat a 360, 390 i 1.366 px i també s’ha jugat el recorregut llarg en local. S’han executat `npm run balanc`, `npm run economia`, `node scripts/simula-objectes.ts` i dues passades de `npm run simula:partida` amb el mateix informe de 100 partides.

**Sala.** Després de compilar, `npm run test:social` i `npm run test:xarxa` han provat en sèrie les etiquetes, la cortina, la pausa, la classificació, la navegació i el podi. La prova multimèdia també ha verificat foto, vídeo, volum i silenci. `npm run assaig` ha completat sis rondes amb vuit equips, 40 participants simulats, quatre caps i un projector, aïllament entre dues sales i esborrament.

**Següent pas.** Fer una ronda amb els mòbils, el projector, els altaveus i la Wi-Fi del cau. Cronometrar la revisió i la retirada d’una peça des del fons de la sala. El pilot continua en text per defecte. La prova sintètica no valida la cobertura ni les autoritzacions de gravació.

## Fita 6 · 19 de desembre de 2026

[Funcionament, decisions i casos de prova](FITA-6.md). El servidor i la partida local demanen acreditar les missions cooperatives per canal. Hi ha correcció de notes, recompte de gala quan canvia la connexió i abstenció supervisada per a un principal absent en el desempat. El multijugador reserva 30 segons a un adjunt confirmat, recupera rebuts perduts amb el mateix identificador i distingeix entre neteja verificada i pendent.

**Comprovacions.** Han passat les 97 proves de `npm test` sense omissions, `npm run demo`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm run test:html`, `npm run e2e`, `npm run assaig`, `npm run test:xarxa` i `npm run test:social`. Ordre i entorn a la [guia de proves](PARTIDA-SENCERA.md#assaig-tècnic-reproduïble). S’han executat també `npm run economia`, `npm run balanc`, `node scripts/simula-objectes.ts` i dues passades idèntiques de `npm run simula:partida`.

**Casos contrastats.** En sis rondes amb 45 sessions sintètiques s’ha acreditat un sol objectiu de vuit des del panell de caps sense exposar-lo al projector. En les proves de xarxa s’ha interromput un rebut després de desar la peça i s’ha rectificat una nota. En multimèdia s’ha retardat la validació d’un vídeo fins després de tancar i s’ha rebutjat el canvi de text. Una prova de disc inaccessible ha mantingut la neteja pendent fins a poder eliminar el fitxer. El mode local i la web compilada han passat a 360, 390 i 1.366 px.

**Pendent.** Assaig presencial amb dispositius físics i xarxa del cau. Els apartats següents són històrics.

## Revisió funcional prèvia · 19 de desembre de 2026

[Informe de pendents i prioritats](REVISIO-FITA-5.md). Reproduïts dos casos amb dades fictícies, una col·laboració sense prova específica que completa la missió i una gala que espera el tercer cap desconnectat. Es van resoldre a la fita 6. El primer pas proposat era afegir les dues proves de regressió i corregir la validació i el quòrum. La revisió no modifica el joc.

Han passat `npm test` (92 de 92), `npm run demo`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm run assaig`, `npm run test:xarxa` i `npm run test:social`. Executar les dues últimes per separat. Pendent la prova presencial.

## Fita 5 ampliada · 19 de desembre de 2026

[Guia dels regals i les cinc variants](REGALS-I-REPTES.md) · Repartiment immediat o programat, historial privat dels caps, inventari, reptes voluntaris i configuració avançada abans de començar.

[Guia i límits del pilot](PARTIDA-SENCERA.md) · [Simulació reproduïble](SIMULACIO-PARTIDA.md) · [Guia ràpida dels caps](GUIA-RAPIDA.md)

**Implementació.** Partida sencera de cinc a vuit rondes amb 50 globals, 30 individuals, 20 esdeveniments i 24 opcions condicionals. Nou perfils, 45 missions, col·laboracions recíproques, botiga, afinitats, campanyes privades, regals, descans, crisis i gala. El mode curt conserva la validació manual. Les fitxes de disseny descriuen també opcions avançades que no formen part del pilot.

**Comprovacions del codi.** Han passat les 92 proves de `npm test` sense omissions, `npm run typecheck`, `npm run lint`, `npm run demo` i `npm run build`. S’han executat `npm run economia`, `node scripts/simula-objectes.ts`, `npm run balanc` i `npm run simula:partida`. La simulació de sis rondes s’ha repetit amb el mateix resultat. En 800 canals, 13 acaben sense cap regal i 511 n’obtenen dos o tres. S’han simulat 9 torns de recuperació i cap pausa obligatòria. Les pauses es cobreixen amb casos específics.

**Comprovacions de navegador.** `npm run test:html` i `npm run e2e` han completat la demostració a 360, 390 i 1.366 px i una partida sencera de sis rondes a 360 px amb botiga, col·laboració, validació dels ajustos i duel entre canals. `npm run test:xarxa` i `npm run test:social` han completat les proves de rols, revisió, pujada interrompuda, reproducció, moderació, gala i esborrament amb dades sintètiques.

**Assaig.** `npm run assaig` ha completat sis rondes amb 40 sessions de participants, quatre caps i un projector en una sala, i una segona sala de control. S’ha provat la substitució del principal, la recuperació de l’esborrany sense connexió, la tramesa tardana i la resolució concurrent. Dues sessions han combinat Chromium i HTTP per provar el repartiment i l’activació. La resta han interactuat per HTTP. El projector ha mostrat el repte acceptat sense el motiu privat. No s’ha fet una prova de càrrega de vídeo amb 40 mòbils.

**Següent pas.** Fer l’assaig presencial de la guia amb la Wi-Fi del cau. Mesurar la comprensió al primer minut, la primera resposta en quatre minuts i la càrrega de revisió dels caps. Les entrades següents són històriques.

## Fita 4 · 18 de desembre de 2026

[Funcionament i prova manual](PUBLIC-I-BALANC.md) · [Informe amb llavor fixa](BALANC.md)

- Públic fictici, explicació dels canvis, 39 preguntes de debat i tres premis amb nominacions. En xarxa les interaccions modifiquen la previsió amb tirades estables. El tancament confirma un únic resultat.
- En 150 partides per variant, retenir el 86% de popularitat en lloc del 90% redueix la saturació al màxim del 35,4% al 13,5%. En 12.636 resolucions comparades cap alternativa domina les altres dues sistemàticament. Cal observar G17, G19, G27 i G44.
- S’han comprovat les 67 proves automàtiques, els tipus, el lint, la compilació, el mode HTML i la web local a 360, 390 i 1.366 px, i les sales de text i multimèdia amb sessions de navegador aïllades. Les dades són fictícies.
- La fita 5 ha de connectar la resta del catàleg i els subsistemes pendents. Falta l’assaig amb participants, mòbils físics i xarxa del cau. Les entrades anteriors descriuen les versions de cada fita.


## Regla vigent de victòria

L’equip [tria el perfil](disseny/09-perfils.md). Guanya per [missions i desempat per estadístiques](disseny/04-puntuacio.md). La suma de punts només descriu la demostració antiga. Les nou fitxes són propostes de disseny pendents de prova.

> **Disseny vigent del joc** · Llegeix primer el [document de disseny](disseny/README.md). Les decisions confirmades prevalen sobre les regles anteriors. El simulador de quatre indicadors continua disponible. La partida local ja utilitza les vuit estadístiques. No converteixis les propostes pendents en requisits.

## Fita 3 · 18 de desembre de 2026

**[Guia del mur i les pujades](ARRELS-SOCIAL.md)**. Pilot en xarxa amb l’estil Camp base, mur mixt, ArrelsX, ArrelsGram i ArrelsTok. El cap ha d’activar el multimèdia a la creació de sala. L’alternativa escrita admet guions de fins a 600 caràcters. Set reaccions exclusives per canal i peça, plantilles editables, comentaris lliures, avisos privats i retirada per part dels caps. El projector no rep els comentaris.

### Comprovacions realitzades

- 60 proves superades amb `npm test`. Inclouen rebuig d’un vídeo de 21 segons i de formats falsos, eliminació d’EXIF, miniatures, comentaris, canvis de reacció i neteja d’originals parcials caducats.
- `npm run test:social` amb Chromium, PostgreSQL temporal i fitxers ficticis. Dues sales, dos caps, quatre equips, ajudant i projector. Tres rondes fins al podi. El navegador reprèn una transferència interrompuda, conserva el text en descartar un fals vídeo i reprodueix el vídeo convertit. S’han comprovat els límits de mida, l’accés denegat a altres sessions abans del mur, la retirada, la moderació i la carpeta buida després de tancar.
- `npm run test:xarxa` ha completat també la partida en mode de text. `npm run e2e` i `npm run test:html` han verificat el mode compartit a 360, 390 i 1366 px. El port 3000 estava ocupat i s’ha utilitzat el 3108 per a la prova local sense aturar el servei existent.
- Demostració, compilació, TypeScript i lint correctes. L’auditoria npm ha indicat zero vulnerabilitats conegudes en aquesta revisió.

### Límits i següent fita

S’ha validat la reproducció en Chromium d’escriptori. Queden pendents l’assaig creuat amb iPhone i Android, una prova amb la Wi-Fi del cau i la càrrega simultània dels equips reals. L’ordinador del cap necessita FFmpeg i ffprobe per al vídeo. La validació ha d’acabar abans de confirmar la peça. No hi ha marge de 30 segons ni represa binària després de recarregar la pestanya. La sala utilitza disc privat local i HTTP de xarxa de confiança. No hi ha desplegament extern.

La [fita 4](PLA.md) abordarà el públic fictici i el balanç. Els comentaris i les reaccions d’aquesta versió no modifiquen el barem.

## Fita 2 · 18 de desembre de 2026

**[Guia de joc en xarxa i ordres de verificació](MULTIJUGADOR.md)**. Dues a nou especialitzacions simultànies, perfils reservats, invitacions privades, ajudants, revisió doble, rellotge de servidor, missions, mur, reaccions bàsiques, moderació, ArrelsLive, gala i desempat. El mode local i el fitxer autònom es mantenen.

### Verificació

- 56 proves amb `npm test`. Inclouen el termini amb pausa, la substitució de revisions pendents, l’esborrament en cascada, la denegació SQL a un rol de lectura amb RLS, la unicitat dels resultats i la persistència després de tancar i reobrir PGlite.
- `npm run test:xarxa` amb Chromium i PostgreSQL temporal. Dos caps i quatre equips completen tres rondes. També intervenen un ajudant, un projector, una segona sala i un mòbil de substitució. S’han verificat la reutilització denegada de la invitació, la recuperació de l’esborrany després d’un tall, el bloqueig del principal revocat, la privacitat de les respostes HTTP, la doble resolució concurrent, la retirada del mur, el podi i el tancament independent.
- S’ha corregit la pèrdua de l’esborrany durant la primera sincronització després de recarregar. El projector mostra dues columnes a 1366 px. Regressió de la partida compartida amb servidor i en HTML sense xarxa a 360, 390 i 1366 px.
- `npm run demo`, `npm run lint`, `npm run typecheck`, `npm run build` i comprovació del llançador local correctes. L’auditoria npm ha indicat zero vulnerabilitats conegudes en aquesta revisió.

### Diferències i pendents

Docker no era accessible. S’ha provat PostgreSQL local amb PGlite en un procés únic. La migració utilitza una fila JSONB bloquejada per sala i taules de dispositius i resultats. Les regles d’equip i revisió les imposa el servidor dins la transacció. Les galetes de sessió i les consultes cada dos segons substitueixen Supabase Auth i Realtime al pilot. La connexió opcional a PostgreSQL extern no s’ha provat. No s’ha fet cap desplegament.

L’alta d’equip és directa al vestíbul amb codi. Els QR privats es generen a demanda. Les missions es validen manualment abans de resoldre. Els vots de reacció queden al mur de la ronda i encara no modifiquen la viralitat. El pilot manté les simplificacions del motor local. No s’han mesurat el rendiment amb quaranta persones, la càmera per escanejar els QR ni el funcionament a la Wi-Fi real del cau.

La fita 3 ha ampliat el mur i manté el mode de text.

## Fita 1 · 18 de desembre de 2026

[Partida local jugable](../VIRAL.html) i [guia de reproducció, límits i ordres](PARTIDA-LOCAL.md). Next.js, React i TypeScript comparteixen interfície i motor amb el fitxer autònom. Les instruccions de Codex són a AGENTS.md. Les skills es comparteixen amb OpenCode.

- 52 proves superades amb `npm test`. També s’han executat `npm run demo`, `npm run typecheck`, `npm run lint` i `npm run build`.
- Chromium a 360, 390 i 1366 px, tant amb la web compilada com amb l’HTML sense xarxa. Tres equips, dues rondes, un torn passat, recuperació de l’esborrany i del rellotge, dues revisions, mitjana de 7,5, missions, mur, gala, guanyador i esborrament.
- Les proves del motor cobreixen les 39 cartes elegibles, la resolució repetida, els empats i una ronda sense publicacions. S’ha corregit una referència compartida que alterava els premis de l’historial durant la gala.
- Pendent de prova amb mòbils físics i participants. Cal observar el temps d’espera i l’accessibilitat de les missions. El torn compartit ofereix privacitat visual. No hi ha desplegament.

La fita 2 conserva aquest mode compartit.

## Registre històric anterior al pilot web

## Economia del pilot

El [mòdul de càlcul](../src/game/economia.ts) permet liquidar una ronda, validar compres i seleccionar un premi per pes. Executa `npm run economia` per comparar nou perfils. La persistència, l’aplicació de tots els efectes dels articles i la integració amb la futura web estan pendents. Les tarifes i els pesos inicials són propostes.

## Campanyes

El [mòdul de campanyes](../src/game/campanyes.ts) calcula ofertes, filtra la vista de l’equip i resol un encàrrec. El [resum](../resum.html) és una demostració local amb dades fictícies. Encara falten persistència, autenticació, límit conjunt d’acceptacions, sincronització i connexió amb la web.

## Arrels Social

El [mòdul social](../src/game/social.ts) comprova places de publicació, reaccions i límits, repartiment i ordre del mur. Les funcions encara no estan connectades a pantalles o a una base de dades. Els comentaris i la moderació es descriuen als [requisits socials](disseny/05-interaccions.md). Les decisions 87–96 consten a [Arrels OS](disseny/21-arrels-os.md). La [maqueta](../arrels-os.html) permet provar la navegació amb dades fictícies, sense connexió al motor de joc.

## Maquetes de les decisions 97–116

La [prova conjunta](../control.html) enllaça els dos panells dins de la mateixa pàgina. Obriu Projector al panell i trieu Seguidors o Gala. Proveu també Pausa, +30 s i la retirada d’una peça al Mur. Les [dues](../caps.html) [vistes](../arrelslive.html) individuals són independents. Els controls sota la pantalla pública serveixen per a la prova.

Són exemples locals amb vuit equips ficticis. Les notes, els canvis de fase i la moderació no es desen. La maqueta simula la segona nota per mostrar la mitjana. El sorteig real, la connexió entre mòbils, la reproducció multimèdia i el motor de resultats no estan connectats a les maquetes. El vídeo es representa amb una descripció. La gala utilitza resultats d’exemple. La prova conjunta conté informació interna i és només per als caps.

## Disseny de situacions · 117–145

El [disseny narratiu](disseny/24-situacions.md) preveu 100 cartes base i variants. El prototip encara té 24 cartes. S’han documentat els [efectes col·lectius](disseny/25-efectes-collectius.md), els [sorteigs](disseny/26-probabilitats.md) i la [generació de situacions](disseny/27-generacio.md). Les noves regles encara no s’han implementat al motor. Els paràmetres marcats com a propostes requereixen proves. La maqueta de control permet provar avisos immediats i encara no implementa la cua de sorpreses entre rondes.

Comprovació del 17 de desembre de 2026. Les 24 proves existents passen amb `npm test` i `npm run demo` completa la ronda del prototip antic. No cobreixen les noves regles de disseny. El següent pas de disseny és concretar els personatges secundaris abans de redactar les plantilles.

## Personatges secundaris · Decisions 146–158

El [catàleg intern](../content/personatges.json) inclou 22 personatges recurrents, 29 vincles, textos de mostra i respostes vinculades a les cartes del prototip. Les [fitxes](disseny/29-fitxes-secundaris.md) són per als caps. No servir el JSON complet als equips. El control manual, la generació dinàmica, l’afinitat, la bústia i la classificació general estan documentats, pendents d’implementació.

El 17 de desembre de 2026 han passat les 27 proves de `npm test` i s’ha executat `npm run demo`. Les tres proves del catàleg verifiquen la integritat dels perfils, les referències i els vincles. 

## Cau Arrels i plantilles · Decisions 159–167

El repartiment incorpora Baden-Powell i Marcel·lí Champagnat. La [configuració del cau](../content/cau.json) registra sis caus associats o rivals i deixa sense emplenar les altres referències. S’han preparat [tres exemples de plantilla](disseny/30-plantilles.md) i el seu [JSON de prova](../content/plantilles-exemple.json). No s’han substituït les 24 cartes del prototip ni s’han generat les 100 definitives. El motor encara no interpreta les noves plantilles ni calcula l’afinitat.

En aquell punt passaven 29 proves amb `npm test`. També s’ha comprovat `npm run demo` amb el simulador anterior. 

## Situacions globals · Decisions 168–180

El [catàleg editorial](disseny/31-globals.md) i el [JSON intern](../content/situacions-globals.json) contenen les 50 globals. Els [sis comptes de cau](disseny/32-comptes-caus.md) tenen 22 intervencions de mostra. I01 ja forma part del catàleg individual. E01 forma part del catàleg d’esdeveniments i es reprodueix al [fitxer de plantilles](../content/plantilles-exemple.json). G01 és la mateixa carta en tots dos fitxers i es compta una sola vegada.

El 17 de desembre de 2026 han passat les 33 proves de `npm test` i s’ha executat `npm run demo`. Els tests nous validen el contingut, els enllaços narratius, els perfils i els valors de les decisions. El simulador antic continua utilitzant les seves 24 cartes. Encara cal integrar la tria de cartes, el control dels caus i el resum educatiu amb el motor multijugador. L’equilibri de joc i els guions de veu i vídeo s’han de provar amb els caps.

## Situacions individuals · 80 de 100 cartes

S’han redactat les [30 cartes privades](disseny/34-individuals.md) i el seu [JSON](../content/situacions-individuals.json). Deu depenen de l’opció concreta que l’equip va executar en una global anterior. Les altres vint són autònomes. Les globals corresponents identifiquen les seves possibles continuacions. I01 es compta només una vegada.

S’han executat `npm test` (36 proves superades) i `npm run demo`. Els tests verifiquen el catàleg, les vies, els valors, els antecedents i el repartiment temàtic. La selecció individual i l’enviament privat encara s’han de connectar al motor i als mòbils.

## Esdeveniments entre rondes · 100 de 100 cartes

Els [20 esdeveniments](disseny/35-esdeveniments.md) i el seu [JSON](../content/esdeveniments.json) completen el catàleg. Hi ha 17 sorpreses autònomes i 3 continuacions verificables. Les 39 proves de `npm test` i la demostració `npm run demo` han passat. El motor de la demostració encara utilitza les 24 cartes antigues. Cal integrar el sorteig, la validació i els efectes al multijugador i ajustar les xifres amb una partida pilot.

## Avaluació · 181–195

La [rúbrica i el circuit dels caps](disseny/36-avaluacio-publicacions.md) defineixen el disseny vigent. La maqueta anterior encara no implementa aquests canvis. Queden pendents els valors de les etiquetes i la viralitat.

## Viralitat · 196–210

Les [regles aprovades](disseny/37-viralitat.md) i la [fórmula amb decisions 211–220 i paràmetres provisionals](disseny/38-calcul-viralitat.md) estan documentades. El motor encara no les implementa.

## Gala final · 221–250

S’han redactat les [regles de la gala](disseny/10-gales.md), les [tres fitxes](disseny/39-guardons.md) i el [catàleg de vint objectes i cinc variants](disseny/40-objectes.md). La gala final no reparteix objectes jugables. El càlcul dels nominats, la votació i les animacions encara no estan connectats al motor.

## Obtenció d’objectes · 251

Les [cinc vies](disseny/41-obtencio-objectes.md) estan acordades. La [fórmula](disseny/41-obtencio-objectes.md) té un mòdul de càlcul i simulació. Les [assignacions](disseny/42-recompenses.md) i els [regals](disseny/43-regals.md) són de pilot. Encara falta connectar els sortejos, la persistència i les pantalles del multijugador.

## Partida ràpida · 17 de desembre de 2026

El [recorregut](disseny/44-partida-rapida.md), les [sales](disseny/45-sales.md), la [recuperació](disseny/46-connexio.md) i el [pla d’OpenCode](PLA.md) defineixen el pilot. Els [valors per defecte](../content/partida-rapida.json) són dades de disseny verificades, encara sense una web que els consumeixi. La [guia dels caps](GUIA-RAPIDA.md) descriu la interfície prevista. La [reserva en paper](RESERVA.md) es pot fer avui.

S’han executat `npm test` (47 proves) i `npm run demo` (simulador antic). Les tres proves noves comproven els horaris, la primera carta i la capacitat definida. No són proves de càrrega ni de comprensió amb participants. Falta desenvolupar la fita 1, integrar els serveis i provar una partida real amb mòbils.

## Eines d’OpenCode · 18 de desembre de 2026

[15 skills i quatre configuracions MCP](EINES-OPENCODE.md). Playwright i Context7 connectats en la prova. GitHub i Supabase desactivats. No s’ha canviat el motor ni desplegat el joc.
