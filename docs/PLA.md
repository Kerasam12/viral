# Del motor a la partida amb mòbils

> [Ordre de les pròximes millores](PENDENTS.md) · Mur i editor, projector i gala, i debat durant les valoracions.

> [Coautoria i republicacions](COAUTORIA-I-REPUBLICACIONS.md) · Dos canals poden compartir una secundària. El mur mostra l’autoria original en republicar.

> [Fita 12 · Arrels Social i formats de publicació](ARRELS-SOCIAL-FITA-12.md) · Comunicats, mems i un mur amb ordre recomanat o cronològic.

> [Mode de prova en un sol navegador](MODE-PROVA.md) · Executa `npm run prova` per triar la durada, els caps i els equips i alternar també entre ajudants i ArrelsLive.

> [Històries i fotos de perfil](HISTORIES-I-PERFILS.md) · Les històries caduquen en tancar la ronda. El principal pot triar una foto pròpia quan els adjunts estan activats.

> [Marcador compacte, adjunts i enquestes](MARCADOR-I-ENQUESTES.md) · Els indicadors ocupen dues files i els equips poden demanar adjunts des del torn.

> [Marcador, perfils i adjunts](INTERFICIE-I-ADJUNTS.md) · Les estadístiques són al capdamunt. Els caps poden activar fotos i vídeos des de la sala existent.

> [Fita 11 · Implementació i abast](FITA-11.md) · Correccions de puntuació, retirada i gala. Primera millora de l’editor multimèdia.

## Després de la fita 10 · Decisions de l’auditoria

[Auditoria integral](AUDITORIA.md) · [Proves de diagnòstic](AUDITORIA-CASOS.md). Prioritzar la retirada de peces sense notes, la coherència de beneficis i formats, la liquidació de sancions, el decaïment de polèmica i la correspondència entre ternes i vots. Repetir les simulacions amb les mateixes llavors abans de modificar els pesos. La fita 11 implementa les correccions principals. La gestió de ternes queda al treball posterior de gala.

> [Fita 10 · Arrels OS i primera partida](FITA-10.md) · Premeu **Prova una ronda** per practicar sense publicar. Durant el joc, **Crear** porta directament a la resposta.

> [Fita 9 · Narrativa i equilibri](FITA-9.md) · En partides de 5 a 8 rondes, obriu **Què ha passat després?** per veure com repercuteixen les decisions anteriors. Els caps no han de fer cap pas extra.

La fita 8 va incorporar els comptes de ficció i la 9 hi afegeix seguiments i [simulacions comparatives](EQUILIBRI.md). Queden per validar el ritme i l’equilibri presencialment. Possibles ampliacions posteriors són més desenllaços específics, nous formats de publicació i altres aplicacions si les proves presencials en justifiquen la necessitat.

> [Fita 8 · Personatges a Arrels Social](FITA-8.md) · Intervencions al mur, comptes de ficció i control des del panell dels caps.


## Fita 7 · Conducció de la sala

[Guia i límits del pilot](FITA-7.md). El servidor gestiona la càrrega de revisions, reobertures individuals, canvis de notícia, correccions i projecció. El motor calcula els efectes de les etiquetes. El següent pas és mesurar en una sessió presencial el temps de valoració i la llegibilitat del projector.

> [Regals, cinc variants i opcions avançades](REGALS-I-REPTES.md) · En partides de 5 a 8 rondes, els caps poden repartir regals ara o programar-los. Els reptes es responen a la ronda següent. Els ajustos són opcionals.

> **Fita 5 · Partida sencera** · [Guia i assaig general](PARTIDA-SENCERA.md) · [Simulació de 100 partides](SIMULACIO-PARTIDA.md). Trieu de 5 a 8 rondes per jugar amb tots els sistemes del pilot. De 2 a 4 rondes es conserva la demostració curta.

> **Pilot disponible** · [Jugar en xarxa amb mòbils](MULTIJUGADOR.md) · [Jugar amb un sol dispositiu](PARTIDA-LOCAL.md). La guia de xarxa descriu les funcions implementades.

## Fita 6 · Estabilitat i justícia

[Implementació i criteris de prova](FITA-6.md). L’assaig automàtic cobreix el flux de sis rondes i la validació cooperativa. Manteniu l’assaig presencial com a comprovació independent.

## Ordre de lectura

Comença per la [guia de la partida](GUIA-RAPIDA.md), els capítols [44](disseny/44-partida-rapida.md), [45](disseny/45-sales.md) i [46](disseny/46-connexio.md), l’[arquitectura](disseny/13-arquitectura.md) i la [privacitat](disseny/14-privacitat.md). Aplica les decisions confirmades i adopta els valors del pilot quan faltin xifres. Registra qualsevol desviació a ESTAT.md. No demanis als caps que configurin el motor.

## Què ha de saber l’agent?

Les decisions 49–57 fixen públic, mida orientativa, durada i ritme. Els detalls tècnics següents són propostes per al pilot. Vegeu [rondes](disseny/02-rondes.md) i [botiga](disseny/17-botiga.md).

| Decisió | Punt de partida |
| --- | --- |
| Participants | Pioners i Caravel·les, uns 40 participants en 8 equips i 4–6 caps. |
| Durada | 60–90 minuts per defecte, configurables. Debat i creació en una única fase de 4 minuts. |
| Material | Un mòbil principal per equip i dispositius addicionals vinculables. Projector opcional. Alternativa de text disponible |
| Connectivitat | Suposem internet estable per a la fase en línia. Si el local no en té, conservar el mode compartit i les cartes en paper |
| Objectiu | Debatre com les xarxes premien la pressa, les col·laboracions i la confiança |
| Contingut | Català, àlies inventats, cap perfil social real. Triar cartes segons edat i grup |
| Pressupost | Cap servei de pagament sense aprovació. Comprovar quotes vigents abans del desplegament |
| Imatge i veu | Desactivades fins que els responsables del cau confirmin el protocol i les autoritzacions. Esborrar el material en acabar |
| Èxit de la prova | Tots els equips poden completar la partida, reprendre-la després d’un tall i explicar almenys una conseqüència provocada per un altre equip |

## Arquitectura del pilot

Una sola aplicació Next.js amb React i TypeScript. El navegador mostra el joc i les rutes de servidor processen ordres. El pilot de la fita 2 fa servir PostgreSQL integrat amb PGlite o una connexió de servidor a PostgreSQL. Next.js gestiona les sessions i els clients consulten els canvis. Supabase Auth i Realtime continuen com a arquitectura prevista. A la fita 3 s’hi afegeix emmagatzematge privat al servidor local. Tria un allotjament compatible amb el servidor de Next.js i HTTPS quan calgui desplegar. L’agent que programa a OpenCode és independent del servidor del joc.

### Carpetes previstes

```text
viral/
  .opencode/agents/cau.md      perfil d’OpenCode
  AGENTS.md                    instruccions de projecte
  README.md                    primer ús
  docs/                        regles, pla i estat
  content/                    configuració, perfils i 100 cartes. cartes.json és històric
  scripts/demo.ts              simulació ràpida
  src/
    game/                      motor, tipus i regles
    app/                       rutes web i pantalles
      jugar/                   mòbil de l’equip
      cap/                     comandaments del cap
      pantalla/                marcador públic de la sala
      api/                     ordres i consultes de servidor
    components/                carta, marcador, editor i rúbrica
    server/                    autorització, persistència i fitxers
  supabase/migrations/         esquema i polítiques d’accés
  tests/                       proves de càlcul
    e2e/                       proves de navegadors
```

Les carpetes web, de servidor, de migracions i de proves de navegació es crearan quan toqui. Valida el JSON en carregar les cartes. Conserva els imports .ts compatibles amb Node quan configuris TypeScript. Executa la comprovació estàtica de tipus a banda de les proves.

### Flux i autoritat

Sala → notícia → debat i creació → lliurament → revisió i mur → resolució → entre rondes o final. Els caps controlen el pas de fase, excepte el tancament automàtic del debat i la creació als 240 segons. La pantalla de projecció només llegeix informació aprovada. El compte enrere prové d’una hora límit del servidor. Abans del tancament, el cap veu quins equips han enviat una resposta i els altres equips només veuen el seu estat.

El codi de la sala és una adreça, no una credencial. Crea una sessió autenticada de cap i una sessió per dispositiu vinculada al seu equip amb invitació individual d’un sol ús. Dona al cap l’opció de tornar a vincular un equip si perd el mòbil i revoca la sessió anterior. Limita els intents d’entrada. La vista del projector necessita un permís de lectura propi.

### Dades mínimes per a la fita 2

| Taula | Informació i restriccions |
| --- | --- |
| rooms | id, codi, propietari, estat, versió, caducitat |
| teams | id, sala, àlies, perfil i vuit estadístiques. Dispositius en una taula separada amb un únic principal |
| rounds | id, sala, número, còpia de la carta i versió, fase, termini. Número únic per sala |
| round_teams | ronda, equip i marcador inicial fixats en obrir. Parella única |
| submissions | ronda, equip, tria, format, cos, referència privada opcional, estat de moderació. Una per plaça i parella de ronda i equip, amb una principal i dues secundàries com a màxim |
| reviews | peça, versió, cap, nota 1–10 i fins a tres etiquetes. Dues notes de caps diferents per peça vigent |
| results | ronda, equip, abans, canvi base, efecte col·lectiu, m’agrades i després. Una fila per parella |
| reactions | publicació, equip emissor i tipus. Una per parella, sense autovots i amb efectes específics |

Les claus relacionals han d’impedir vincular equips i rondes de sales diferents. Per defecte denega l’accés i limita amb polítiques per fila (RLS). Una sessió anònima també és una sessió autenticada. Comprova la pertinença concreta. No enviïs mai una clau administrativa al navegador. No guardis dades d’equips en una memòria cau compartida.

### Com evitar errors amb diversos mòbils

- Al desar, el servidor dedueix l’equip de la sessió, comprova fase, termini i versió de ronda, valida la tria i el format i confirma la recepció. Un doble toc rep la mateixa confirmació. Bloqueja l’edició de la versió confirmada fins que un cap la reobri.
- Al resoldre, el servidor bloqueja la ronda dins d’una transacció PostgreSQL. Si ja hi ha resultats, els retorna. Si encara falta revisar una resposta, avisa el cap. Llegeix la instantània i les respostes aprovades, aplica el nou motor de vuit estadístiques una sola vegada, desa els resultats i actualitza marcadors i fase de manera atòmica. Fes servir una connexió de servidor amb transaccions o una operació SQL atòmica que validi la versió llegida. Evita encadenar escriptures independents.
- Per al temps real, notifica només canvis de fase i versió autoritzats. Cada client recupera la seva vista del servidor en rebre un avís, tornar a primer pla o reconnectar-se. Preveu un botó d’actualització. No difonguis el contingut brut de submissions.
- Prova dos equips de sales diferents, dos enviaments simultanis, una entrada fora de temps, un doble clic del cap, una reconnexió i un canvi de mòbil. Verifica tant les respostes HTTP com la interfície i els permisos de dades.

## Encàrrecs seqüencials per a Codex i OpenCode

### Fita 1 · Una partida sencera en una pantalla

> Afegeix Next.js amb React i TypeScript al projecte existent. Crea una partida local compartida i tria les cartes sense repetir-les. Mostra una pantalla de traspàs entre equips, una carta, un editor de text, la revisió de dos caps de l’1 al 10, la revelació i el resum dels canvis. Desa només la partida local necessària per recuperar-la després de refrescar i inclou un botó per esborrar-la. Reutilitza les funcions compatibles. Comença amb G14, incorpora les vuit estadístiques, les missions i el desempat. Mantén separat el simulador antic. No afegeixis comptes, serveis externs ni vídeo. Escriu proves, executa-les i documenta com comprovar el resultat.

Criteris d’acceptació: tres equips acaben dues rondes, poden passar sense punts, no es mostren tries anteriors en passar el dispositiu, refrescar conserva la fase, prémer dos cops no duplica punts i la classificació coincideix amb el motor. La pantalla de traspàs dona privacitat visual, no protegeix contra qui inspeccioni el dispositiu.

### Fita 2 · Sales reals i respostes de text

**Pilot implementat i comprovat en Chromium.** Consulteu la [guia de xarxa](MULTIJUGADOR.md) i les [diferències respecte al pla](ESTAT.md). La taula de dades anterior és el model lògic. La migració del pilot agrupa les dades per sala.

> Conserva el mode local. Implementa les sales, invitacions, sessions, migracions, polítiques d’accés, fases i resolució atòmica descrites al pla. Fes servir un entorn local de proves i dades fictícies. Afegeix proves amb diferents contextos de navegador i una sala aliena. Documenta les variables en un .env.example sense secrets. No despleguis res.

Criteris d’acceptació: dos caps i quatre equips completen tres rondes des de sessions independents. Un equip no pot veure cap esborrany aliè, alterar el marcador ni canviar de sala manipulant un identificador. Dues resolucions simultànies només compten una vegada. El marcador es recupera després d’un tall. Abans del cau, prova-ho a la xarxa real amb els mòbils disponibles.

### Fita 3 · Mur fictici i contingut multimèdia

**Pilot implementat** · [Arrels Social i verificació](ARRELS-SOCIAL.md). Fitxers al disc privat de l’ordinador del cap, permisos temporals de lectura i neteja amb reintents. L’assaig amb iPhone i Android físics continua pendent.

> Afegeix un mur privat amb text, foto amb peu o vídeo curt. Inclou una opció de text si falla una càrrega. No implementis retransmissions. Publica automàticament al mur en obrir-lo després de validar els fitxers. Permet retirar continguts al moment. Inclou reaccions exclusives, comentaris lliures i de plantilla, i la supressió real dels fitxers al tancament.

Per al pilot, permetre 20 segons i 15 MB per vídeo. Amb 8 equips i 6 rondes, un vídeo de 15 MB per equip i ronda suma 720 MB abans de repeticions i encàrrecs extra. Ensenyar-los tots a cada mòbil multiplica el trànsit. Prioritza una sola reproducció al projector. Fes càrregues directes autoritzades, amb progrés i represa si cal. Comprova tipus real, mida i durada al servidor i prova la reproducció creuada entre iPhone i Android. Si no es pot llegir un format, permet veure’l en el dispositiu d’origen i enviar un resum.

Les imatges i els vídeos van a un espai privat. Genera enllaços de lectura breus només després de comprovar sala, rol i visibilitat. No escriguis contingut sensible ni URL de lectura en registres. Elimina metadades de localització. En acabar, elimina fitxers, textos, invitacions i dades de sessió de la partida. Preveu neteja automàtica de càrregues òrfenes i reintents si falla l’esborrament. Confirma la política de còpies del proveïdor abans d’usar material real.

Criteris d’acceptació: un vídeo pendent no és accessible des d’un altre equip, una pujada interrompuda no impedeix respondre, es pot jugar sense càmera i les dades deixen de ser accessibles i es comprova la supressió dels originals en tancar.

### Fita 4 · Comentaris i balanç

Implementada en el pilot de 39 cartes. [Guia i prova manual](PUBLIC-I-BALANC.md) · [Resultats reproduïbles](BALANC.md). El resultat en xarxa és provisional mentre el mur és obert i es confirma en avançar.

> Genera reaccions del públic amb plantilles en català a partir dels efectes calculats. Mostra per què s’ha mogut cada indicador. Afegeix premis finals i una pregunta de debat per ronda. Prova les cartes amb dades inventades i identifica opcions que sempre guanyen. No canviïs el barem sense documentar-ne l’efecte.

### Fita 5 · Partida sencera i assaig general

El pilot és jugable en local i en xarxa. Consulteu [l’abast i els límits](PARTIDA-SENCERA.md) i el [registre de proves](ESTAT.md). Queda l’assaig físic.

**Encàrrec de la fita**

Connecta el catàleg de 100 cartes, perfils i missions, crisis, campanyes, botiga, afinitats, col·laboracions, regals i gala. Implementa cada subsistema amb proves pròpies. El pilot no depèn de models externs. La versió sense càmera ha de funcionar de principi a fi.

**Criteris abans de fer servir el joc al cau**

- Donar el QR a un equip nou sense explicar els menús. En menys d’un minut després d’entrar ha de poder dir com es guanya i identificar el següent botó. En quatre minuts ha d’enviar la primera resposta sense ajuda. Si falla, simplificar la pantalla i repetir la prova.
- Simular vuit equips, dues sales, quaranta sessions de participants, quatre caps i un projector. Provar reassignacions, connexió deficient, càrregues tardanes i tancament simultani. Fer també un assaig amb mòbils reals.
- Completar sis rondes sense obrir els ajustos avançats. Comprovar que no es necessiten sortejos manuals, configuració de missions ni càlculs dels caps. Verificar la gala, els empats i l’esborrament final.
- Tancar cada fita amb proves, instruccions de prova manual i limitacions reals. No donar per implementats fluxos que només apareixen en una maqueta.
