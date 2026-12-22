# VIRAL! · Revisió funcional del 19 de desembre de 2026

> Aquesta revisió és històrica. La [nova auditoria després de la fita 10](AUDITORIA.md) actualitza els pendents i diferencia les funcions integrades de les propostes.

> [Fita 9 · Narrativa i equilibri](FITA-9.md) · En partides de 5 a 8 rondes, obriu **Què ha passat després?** per veure com repercuteixen les decisions anteriors. Els caps no han de fer cap pas extra.

> [Fita 7 · Panell dels caps i ArrelsLive](FITA-7.md) · En xarxa, cada cap veu la seva cua i pot controlar la projecció. Les deu etiquetes opcionals també funcionen en local.

> Revisió històrica anterior a la [fita 6](FITA-6.md). Els tres casos prioritaris ja tenen correccions i proves.

**Decisió recomanada en aquell moment.** Preparar una partida de prova curta amb text. Abans del primer assaig general, corregir les missions de col·laboració i el tancament de votacions. Validar l’ús de material audiovisual amb dades fictícies al lloc de l’activitat.

## Abast i criteri

Revisió dels 94 Markdown del joc i de les instruccions de projecte que hi havia en començar, incloses les fitxes, i contrast amb el codi, el contingut i les proves. S’han separat els documents de les eines externes. El [disseny](disseny/README.md) descriu la destinació. Les [regles del pilot](PARTIDA-SENCERA.md) expliquen simplificacions deliberades. Una maqueta HTML, una funció provada aïlladament o una entrada al catàleg no acrediten per si soles un recorregut jugable. La revisió no equival a haver jugat totes les combinacions de les 100 cartes.

## Tres casos prioritaris

### 1. La col·laboració pot validar una missió sense acreditar-ne l’objectiu

**Reproduït al motor.** Partida de sis rondes amb gamer, humorista i activista, generador constant 0,5. Els dos primers es trien mútuament. Amb l’opció A, text «Hola» i dues notes de 7, tots dos obtenen la segona missió. Un havia d’organitzar un torneig i l’altre fer un acudit a dues bandes. La nota és simulada. La regla actual confia en la selecció recíproca i la nota general.

[Motor de col·laboracions i missions](../src/game/sencera.ts) · [Fitxes](../content/perfils.json) · [Criteris previstos](disseny/44-partida-rapida.md)

**Correcció proposada.** Mostrar les dues peces i l’objectiu concret del canal en la revisió habitual. Afegir una confirmació només si hi ha una missió candidata. Mantenir automàtics els llindars numèrics. Si es compleixen més de dues missions, aplicar la tria prevista o ratificar explícitament l’ordre automàtic del pilot.

**Prova de sortida.** La parella sense contingut acreditat no obté cap missió cooperativa. Si només un dels dos compleix el seu objectiu, només ell rep la missió. Retirar una peça o recalcular el mur no duplica ni conserva un premi indegut.

### 2. La gala pot quedar esperant un cap que ja ha marxat

**Reproduït al servidor en una sala de prova situada a la gala.** Amb tres caps connectats, dos voten. El tercer es desconnecta abans de votar. Una actualització del servidor amb només els dos primers connectats manté la fase de gala. El recompte es comprova en entrar un vot i els dos caps que hi queden ja han votat. Es pot recuperar reincorporant el tercer cap o convidant-ne un altre.

En el desempat entre equips també es requereixen tots els vots elegibles. És un risc identificat al [servidor](../src/server/sala.ts), no una segona incidència observada en viu.

**Correcció proposada.** Tornar a calcular el quòrum quan canvia la connexió, conservar els vots i demanar dos caps com a mínim. Mostrar quants vots falten. Per al desempat, oferir substituir el principal i definir una abstenció supervisada si no torna. Evitar que l’absència decideixi silenciosament el guanyador.

**Prova de sortida.** Amb tres caps, dues paperetes i una baixa, s’adjudiquen els tres premis una única vegada. Reconnectar o reenviar no els duplica. Un desempat amb un equip absent té una sortida visible.

### 3. L’enviament de vídeo al límit del temps

La [guia actual](ARRELS-SOCIAL.md) explica correctament que l’adjunt ha de quedar validat i confirmat abans del tancament. El [disseny de connexió](disseny/46-connexio.md) preveu 30 segons addicionals. L’[editor](../src/app/sala/page.tsx) bloqueja la confirmació durant la pujada i el [servidor](../src/server/media.ts) exigeix que encara hi hagi temps. Avui els caps poden ampliar un minut abans del tancament.

**Correcció proposada.** Permetre confirmar la tria, l’alternativa escrita i l’identificador del fitxer ja iniciat. Reservar 30 segons exclusivament a aquell adjunt. No publicar un esborrany ni substituir el vídeo per text sense consentiment. Conservar el mateix identificador en reintents quan es perd el rebut.

**Prova de sortida.** Assajar amb un vídeo sintètic confirmat abans del límit, un enviament nou posterior, una interrupció i una confirmació duplicada. Només s’ha de publicar una peça autoritzada.

## Diferències entre el pilot i el disseny

| Àmbit | Què funciona | Què falta o convé millorar |
|---|---|---|
| [Perfils](disseny/09-perfils.md) i [Arrels OS](disseny/21-arrels-os.md) | Nom, especialització exclusiva, estadístiques i cinc missions | Avatar editable, biografia, perfil amb historial i escriptori amb icones quadrades connectat a la partida. Prioritzar avatars ficticis |
| [Arrels Social](disseny/20-arrels-social.md) | Text, foto, vídeo, dues secundàries, filtres, set reaccions, comentaris i denúncies | Enquestes votables, històries que caduquen, republicació amb autoria, mems i comunicats amb tractament propi. Avui el mur recorre equips i filtra per adjunt. Connectar l’ordenació mixta de [social.ts](../src/game/social.ts) i comprovar que tots els canals tenen visibilitat |
| [Col·laboracions](disseny/05-interaccions.md) | Dues peces recíproques i bonificacions | Una peça compartida amb dos autors, dues revisions en total, repartiment de beneficis i exclusió dels dos autors dels autovots |
| [Avaluació](disseny/36-avaluacio-publicacions.md) i [viralitat](disseny/37-viralitat.md) | Dos caps, mitjana, originalitat, candidatura, verificacions específiques i viralitat dels dos signes | Deu etiquetes opcionals amb màxim de tres per cap, coincidència en les negatives i efectes complets. Permetre rectificar notes abans de tancar. Equilibrar segons segons de vídeo i rotació, a més del nombre de peces |
| [Caps](disseny/22-panell-caps.md) | Pausa, ampliació, reobertura de l’equip, substitució, moderació i regals | Reobrir una sola peça sense invalidar les germanes, reassignació manual, previsió de temps, correccions amb historial i resum educatiu final |
| [Situacions](disseny/27-generacio.md) | 50 globals, 30 individuals, 20 esdeveniments, antecedents i 24 opcions condicionals | Alternatives a G14, terna de notícies, regeneració i selecció manual. Mantenir automàtica la partida ràpida |
| [Conseqüències](disseny/26-probabilitats.md) | Seguiments concrets i efectes col·lectius | Cua general de conseqüències a una, dues o tres rondes, cadenes limitades a dos salts i liquidació a la gala. El llindar de majoria del [motor](../src/game/partida.ts) és del 50% fix |
| [Personatges](disseny/28-personatges.md) i [caus](disseny/32-comptes-caus.md) | 22 fitxes, sis comptes, afinitats, cartes, regals i comentaris del públic fictici | Activitat pròpia dels comptes al mur, converses i intervencions contextuals. Començar amb respostes redactades i limitades per ronda |
| [Economia](disseny/17-botiga.md) i [regals](REGALS-I-REPTES.md) | Cost de vida, campanyes, botiga, objectes, cinc variants, entregues i ajustos | Les compres estan limitades a la creació abans de publicar. Els regals usats només es compensen amb una altra entrega. Revisar la utilitat dels premis tardans, la comunicació dels efectes i el balanç per perfil |
| [ArrelsLive](disseny/23-arrelslive.md) i [gala](disseny/10-gales.md) | Vista pública, estadístiques, mur, tres premis, votacions i victòria | Cua automàtica 16∶9, comandament dels caps, tall immediat, pas al següent si falla un vídeo, classificació per seguidors diferenciada del guanyador per missions, revelació progressiva i resum per equip |
| [Privacitat](disseny/14-privacitat.md) i recuperació | Rols, permisos temporals, retirada, neteja i alternativa escrita | La xarxa local HTTP no xifra el trànsit. Verificar el canal de connexió abans d’usar material personal. Mostrar la neteja pendent, verificar-la i alertar si falla. Provar reinici del servidor i mòbils físics |

## Ordre de treball proposat

1. **Fita 6 · Fiabilitat i justícia.** Afegir proves de regressió dels tres casos anteriors. Revisar el tancament, els rebuts i la neteja. Fer una partida curta de text amb dos caps i tres equips.
2. **Fita 7 · Ritme de la sessió.** Prioritzar cua de revisió, moderació i projecció. Amb vuit equips i dues secundàries per equip hi pot haver 48 revisions. Amb quatre caps i dotze vídeos de 20 segons per cap ja són quatre minuts de visionament per persona. Reservar temps de revisió i no exigir secundàries.
3. **Assaig presencial.** Dos tipus de mòbil, xarxa del cau, projector, vuit equips i quatre caps. Primer text i després vídeos sintètics. Mesurar si saben explicar la victòria al primer minut, si envien dins dels quatre minuts i si arriben a la gala en 60–90 minuts. Verificar que la pantalla pública no revela dades privades. Preparar la [reserva](RESERVA.md).
4. **Fita 8 · Experiència dels equips.** Integrar Arrels OS, perfils, mur mixt, formats i col·laboracions. Afegir les etiquetes amb una sola nota obligatòria. Mesurar de nou el temps dels caps.
5. **Fita 9 · Narrativa i equilibri.** Completar els comptes ficticis, les alternatives i les conseqüències diferides. Comparar missions per perfil, diferències entre canals, crisis i estratègies dominants en partides de cinc, sis i vuit rondes.

## Evidència i límits

Han passat les 92 proves de `npm test`, la demo, el control de tipus, el lint, la compilació, `npm run assaig`, `npm run test:xarxa` i `npm run test:social`. Per reproduir-los, seguir les [instruccions de prova](PARTIDA-SENCERA.md). Compilar abans de l’assaig i executar les dues proves de xarxa successivament perquè comparteixen port. El guió de l’assaig pot informar de «Port ocupat» davant altres errors d’arrencada. Convé conservar el diagnòstic original.

L’assaig automatitzat cobreix sis rondes i 45 sessions a la sala principal, amb una altra sala de control. No equival a 40 mòbils enviant vídeos. La [simulació existent](SIMULACIO-PARTIDA.md) mostra 16 votacions de desempat en 100 partides i cap pausa obligatòria en 4.800 torns. Això justifica provar els empats i provocar crisis controlades. No demostra que calgui endurir les penalitzacions.
