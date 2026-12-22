# VIRAL! · Auditoria després de la fita 10

> [Revisió actualitzada del pilot](PENDENTS.md) · Consulteu-la per als pendents vigents. La comparació de la fita 10 es conserva més avall.

> Informe històric de la fita 10. Les correccions i les decisions posteriors es documenten a la [fita 11](FITA-11.md).

21 de desembre de 2026 · [Casos reproduïbles i proves](AUDITORIA-CASOS.md) · [Disseny original](disseny/README.md) · [Guia del pilot](GUIA-RAPIDA.md)

**Recomanació.** El joc permet fer un assaig intern de sis rondes amb text i dades fictícies. Abans d’una partida competitiva amb els 40 participants, corregiria primer la retirada de peces, els bonus de format i la liquidació de les crisis. La puntuació pot variar per motius que els equips no controlen.

Les deu fites han lliurat un pilot jugable. El disseny conté també regles que s’han simplificat, propostes encara obertes i ampliacions sense implementar. Aquesta auditoria no canvia el motor ni els pesos.

## Quina versió s’ha auditat

- **[Fitxer local](../VIRAL.html).** Joc per torns en un navegador, text i privacitat visual. El rellotge orienta els equips. Els caps es passen el dispositiu. Inclou el catàleg i la lògica al mateix fitxer.
- **[Sala en xarxa](MULTIJUGADOR.md).** Un servidor autoritza els rols i resol les rondes. És la versió per a mòbils, propostes dels ajudants, fitxers, comentaris, votacions independents, comandament i projector.
- **Durada.** De 2 a 4 rondes es juga una demostració amb missions manuals. De 5 a 8 funciona la temporada amb economia, bústia, regals, crisis i seguiments. El fitxer local comença en 2 rondes i la sala en 6. Per comparar-los, seleccioneu 6 als dos.
- **Abast.** S’han contrastat els 46 capítols numerats amb el catàleg, les guies de les fites, el motor, les pantalles, el servidor i les proves. Les maquetes separades i el simulador inicial no acrediten funcions de la partida. Les propostes s’identifiquen com a tals. Una prova de catàleg no certifica tots els camins d’una carta.

## Què corregiria primer

| Ordre | Evidència i conseqüència | Criteri per donar-ho per resolt |
|---|---|---|
| 1 · Retirada abans de puntuar | **Reproduït.** La [sala](../src/server/sala.ts) continua demanant dues notes per una peça retirada. El cap perd accés a l’adjunt però la peça conserva l’assignació. La ronda no es pot resoldre sense completar les notes. | Retirar una principal o secundària amb 0, 1 i 2 notes. Poder tancar la ronda sense inventar notes ni tornar a exposar l’adjunt. Conservar les revisions de les altres peces. |
| 2 · Efecte de la retirada | **Reproduït.** A G14, la principal retirada manté 4.801 likes i el mateix saldo que la visible, però perd la missió. La [projecció pública](../src/server/sala.ts) sí que amaga la peça. | Acordar què passa amb els costos i efectes de la tria. Recomano excloure l’abast, els ingressos per likes i els mèrits de la peça retirada. Provar també retirada al mur, recàlcul i gala. |
| 3 · Format i equitat | **Catàleg i codi.** El [motor](../src/game/partida.ts) reconeix tres formats. De 36 globals amb bonus, 12 el vinculen a formats inaccessibles fins i tot amb multimèdia. Amb només text se’n poden activar 5. | Separar format narratiu i tipus de fitxer. Per a les 36 cartes, admetre l’equivalent escrit i verificar que dona el mateix bonus quan correspon. Mostrar-lo abans de publicar. |
| 4 · Cost de vida | **Reproduït.** El mateix canal amb 1.800 € acaba amb 1.508 € en descans i 1.800 € en pausa obligatòria de salut. La branca de [recuperació](../src/game/sencera.ts) restaura el saldo en diversos tipus de crisi. | Liquidar ingressos i cost un sol cop en descans, absència, salut, confiança, polèmica, saldo i crisi doble. Provar els dos torns de la doble i el cas de saldo zero. |
| 5 · Polèmica | **Reproduït.** El descans deixa 40 punts intactes. Amb una publicació ordinària baixa a 30 encara que un rival generi més polèmica. Falta el desplaçament mediàtic de 20 punts. | Aplicar el decaïment acordat i precisar com es compara el nou escàndol. Comprovar empat, diversos rivals, descans i pic de 100 abans de les reduccions. |
| 6 · Gala | **Reproduït amb quatre equips.** Els dos caps han pogut premiar el quart equip sense modificar la terna. El [selector](../src/app/sala/page.tsx) permet votar qualsevol equip encara que no sigui a la terna projectada. Sense segona votació, un empat sense favorit pot dependre de l’ordre d’entrada. | Permetre editar i confirmar la terna abans de votar. Sincronitzar-la amb el projector i validar els vots al servidor. Definir el desempat sense favorit i provar quatre equips o més. |

Els [casos de diagnòstic](AUDITORIA-CASOS.md) inclouen les entrades, les sortides i les ordres per repetir-los. La política econòmica d’una retirada és una decisió de joc pendent. La necessitat de puntuar una peça que ja no es pot veure és un problema funcional independent.

## Comparació capítol per capítol

**Operatiu** indica que la mecànica central funciona en el mode indicat. **Parcial** indica una diferència funcional. **Adaptat** identifica una simplificació del pilot. **Referència** identifica material editorial. Les etiquetes no constitueixen una puntuació percentual.

### Regles, jugadors i infraestructura

| Disseny | Estat | Què hi ha i què falta |
|---|---|---|
| [01 · Concepte](disseny/01-concepte.md) | Operatiu | Equips ficticis, decisions compartides, contingut i debat. L’assaig reprodueix 8 equips i 4 caps. Falta observar la comprensió real. [Evidència](../scripts/assaig.mjs) |
| [02 · Rondes](disseny/02-rondes.md) | Adaptat | Creació i debat junts, 4 minuts per defecte, pausa i ampliació. Mur, resultats i interval avancen amb els caps. La durada total és orientativa. [Evidència](../src/server/sala.ts) |
| [03 · Estadístiques](disseny/03-estadistiques.md) | Parcial | Seguidors, likes, popularitat, polèmica i premis públics. Diners, credibilitat i salut mental privats per canal i caps. Hi ha valors i canvis, falten els gràfics d’evolució i les quatre barres de Stats. [Evidència](../src/app/feedback.tsx) |
| [04 · Victòria](disseny/04-puntuacio.md) | Operatiu | Missions primer, màxims únics dels vuit indicadors després, polèmica alta inclosa. Voten els altres equips si persisteix l’empat. Es pot compartir la victòria. [Evidència](../src/game/partida.ts) |
| [05 · Interaccions](disseny/05-interaccions.md) | Parcial | Reaccions, comentaris i acord recíproc. Cada canal publica i rep notes per separat. El repartiment proporcional existeix com a funció, però no hi ha una peça única de dos autors amb dos avaluadors totals. [Evidència](../src/game/social.ts) |
| [06 · Publicacions](disseny/06-publicacions.md) | Parcial | Text, foto i vídeo en xarxa. Una principal i dues secundàries amb meitat d’abast inicial. Sense directes. Falten enquesta votable, història temporal, comunicat, mem i republicació amb autoria com a formats propis. [Evidència](../src/app/sala/social.tsx) |
| [07 · Algoritme](disseny/07-algoritme.md) | Parcial | Hi ha càlcul d’audiència i filtres per xarxa. El mur dels equips recorre els canals per ordre. La funció d’ordenació mixta per actualitat, popularitat, viralitat i atzar no s’hi aplica. [Evidència](../src/app/sala/page.tsx) |
| [08 · Avaluació de missions](disseny/08-avaluacio.md) | Adaptat | En partida llarga, nota de la principal ≥5, estadístiques i proves específiques. En curta, selecció manual. Falta una nota individual d’1 a 10 per missió. La IA es va ajornar expressament. [Evidència](../src/game/sencera.ts) |
| [09 · Perfils](disseny/09-perfils.md) | Parcial | Nou especialitzacions exclusives i 45 missions, una creativa per perfil. En xarxa es reassigna un perfil lliure si hi ha conflicte. Tres missions inicials i dues sorpresa. Si se’n compleixen tres, s’agafen les dues primeres, sense tria de l’equip. [Evidència](../content/perfils.json) |
| [10 · Gala](disseny/10-gales.md) | Parcial | Gala única amb tres premis, suggeriments i vots dels caps en xarxa. En local es confirmen conjuntament. Falten la gestió completa de ternes, les insígnies i la presentació personalitzada. [Evidència](../src/server/sala.ts) |
| [11 · Narrativa](disseny/11-narrativa.md) | Parcial | Notícies, preguntes de debat, antecedents i seguiments. Nou opcions de set globals tenen desenllaç propi. Les repercussions genèriques per viralitat negativa o polèmica tenen més cobertura. [Evidència](../src/game/seguiments.ts) |
| [12 · Pantalles](disseny/12-pantalles.md) | Adaptat | Vistes diferenciades de canal, cap i pantalla pública. El resum dels caps barreja els vuit indicadors. ArrelsLive mostra els cinc públics. Convé separar el detall privat al panell per evitar projectar-lo accidentalment. Falten historial personal i previsió detallada del pressupost. [Evidència](../src/app/sala/page.tsx) |
| [13 · Arquitectura](disseny/13-arquitectura.md) | Adaptat | Next.js, React, TypeScript, PostgreSQL integrat amb PGlite o connexió externa. Sessions pròpies, disc privat i consultes periòdiques. La pila de serveis Supabase proposada no és necessària al pilot. [Evidència](../src/server/db.ts) |
| [14 · Privacitat](disseny/14-privacitat.md) | Parcial | Text per defecte, autorització de sala per a mitjans, enllaços temporals, retirada i neteja amb reintents. No consta una alerta específica després de 24 h de fallada. El servidor local HTTP no xifra el trànsit. [Evidència](../src/server/storage.ts) |

### Economia, benestar i interfícies

| Disseny | Estat | Què hi ha i què falta |
|---|---|---|
| [15 · Fórmules](disseny/15-formules.md) | Parcial | Abast, qualitat, likes, diners, rendiment i límits calculats per peça o ronda. El resum agrupa part dels ajustos. Resten les excepcions de retirada, format i sanció descrites més amunt. [Evidència](../src/game/partida.ts) |
| [16 · Crisis](disseny/16-crisis.md) | Parcial | Penalitzacions temporals, donació del 50%, descans, anunci, disculpa i retorn combinat. Es permet un guió escrit. Revisar la liquidació, la caiguda de polèmica i la desviació d’atenció. [Evidència](../src/game/sencera.ts) |
| [17 · Botiga](disseny/17-botiga.md) | Adaptat | 12 articles, activació diferida, saldo positiu i tres permanents. Només abans de publicar durant la creació i amb una ronda futura. El disseny preveia comprar en qualsevol moment. [Evidència](../content/botiga.json) |
| [18 · Economia](disseny/18-economia.md) | Parcial | Cost de vida, ingressos de comunitat, likes, cinc imprevistos i saldo mínim zero. Falta liquidació homogènia en sancions i balanç privat amb barres per concepte. [Evidència](../src/game/economia.ts) |
| [19 · Campanyes](disseny/19-campanyes.md) | Operatiu | 20 empreses, sis d’alt risc. Ofertes privades pendents, rebuig, risc ocult, oferta controvertida programada i contracte integrat d’una ronda. Es comprova marca, nota i acreditació dels caps. [Evidència](../src/game/campanyes.ts) |
| [20 · Arrels Social](disseny/20-arrels-social.md) | Parcial | Mur, tres filtres de xarxa, set reaccions substituïbles, comentaris, denúncies i moderació. Falten els formats addicionals i el perfil amb arxiu de publicacions. [Evidència](../src/app/sala/social.tsx) |
| [21 · Arrels OS](disseny/21-arrels-os.md) | Adaptat | Camp base, pràctica opcional, fins a vuit dreceres i tres controls contextuals. La maqueta de dotze icones i cinc accessos no és la web final. Falten avatar editable, fotografia de perfil i centre d’activitat complet. [Evidència](../src/app/arrels.tsx) |
| [22 · Caps](disseny/22-panell-caps.md) | Operatiu | Rellotge, cua i càrrega, dues revisions, reassignació, correccions, reobertura individual, canvi de notícia, moderació i debat final. La retirada abans de puntuar necessita la correcció 1. [Evidència](../src/app/sala/directe.tsx) |
| [23 · ArrelsLive](disseny/23-arrelslive.md) | Operatiu | Projector 16∶9, cinc valors públics, estat d’enviament, cua multimèdia, volum, cortina, comandament i gala. Falta validar la lectura a distància i tractar les ternes de la correcció 6. [Evidència](../src/server/direccio.ts) |

### Narrativa i catàleg

| Disseny | Estat | Què hi ha i què falta |
|---|---|---|
| [24 · Situacions](disseny/24-situacions.md) | Operatiu | 50 notícies globals, 30 individuals i 20 esdeveniments. Les sorpreses es trien entre rondes. Actuen sobre el torn següent segons el cas. [Evidència](../tests/globals.test.ts) |
| [25 · Efectes col·lectius](disseny/25-efectes-collectius.md) | Parcial | 17 majories, 12 exclusivitats, 11 polaritzacions, 7 saturacions i 3 solidaritats. La majoria és fixa al 50%. No hi ha llindar independent per carta ni tot l’efecte d’exclusivitat sobre l’abast. [Evidència](../src/game/partida.ts) |
| [26 · Probabilitats](disseny/26-probabilitats.md) | Parcial | 25% individual i 60% d’esdeveniment per defecte. Retards d’1, 2 o 3 rondes, màxim de dos salts i liquidació a la gala. El repertori específic és limitat. [Evidència](../src/game/seguiments.ts) |
| [27 · Generació](disseny/27-generacio.md) | Adaptat | G14 inicial, alternatives manuals i tria automàtica sense repetició a la temporada. La selecció aplica antecedents. No hi ha una acció lliure amb efectes propis fora de les opcions de carta. La ponderació editorial per varietat i les variables dinàmiques són propostes pendents. [Evidència](../src/game/sencera.ts) |
| [28 · Personatges](disseny/28-personatges.md) | Parcial | Vuit recurrents, afinitats, respostes automàtiques i control manual. Falten evolució de seguidors, creació dinàmica, fils persistents i encàrrecs de coautoria amb un personatge. [Evidència](../src/server/veus.ts) |
| [29 · Fitxes secundàries](disseny/29-fitxes-secundaris.md) | Operatiu | 22 fitxes, 29 relacions de catàleg i projecció pública separada. No s’ha acreditat una intervenció jugable per a cada relació editorial. [Evidència](../content/personatges.json) |
| [30 · Plantilles](disseny/30-plantilles.md) | Parcial | Tres tipus de carta. Sis parelles globals, deu continuacions individuals i tres esdeveniments condicionals. Hi ha pregunta de debat i resum, amb les limitacions de format indicades. [Evidència](../tests/individuals.test.ts) |
| [31 · Globals](disseny/31-globals.md) | Operatiu | 50 cartes amb tres opcions base, 24 opcions secretes condicionades i alternatives de saldo. La resolució amb text es prova al motor. Les bonificacions de format tenen cobertura incompleta. [Evidència](../content/situacions-globals.json) |
| [32 · Comptes dels caus](disseny/32-comptes-caus.md) | Parcial | Soca, Garbí, Montserrat, AECH, GECH i Torxa actuen com a comptes ficticis. Hi ha intervencions i regals. La republicació amb autoria continua pendent. [Evidència](../content/cau.json) |
| [33 · Referents](disseny/33-referents.md) | Referència | Fonts per a la redacció amb noms ficticis. No s’han revalidat les fonts externes ni els esdeveniments reals que les van inspirar. [Evidència](../docs/disseny/33-referents.md) |
| [34 · Individuals](disseny/34-individuals.md) | Operatiu | 30 cartes privades. Deu depenen d’un antecedent del mateix canal. La bústia admet resposta i efectes privats. [Evidència](../content/situacions-individuals.json) |
| [35 · Esdeveniments](disseny/35-esdeveniments.md) | Operatiu | 17 autònoms i 3 dependents de proves prèvies, E01–E03. La selecció i l’aplicació tenen proves específiques. [Evidència](../tests/esdeveniments.test.ts) |

### Valoració, gala i recompenses

| Disseny | Estat | Què hi ha i què falta |
|---|---|---|
| [36 · Valoració de peces](disseny/36-avaluacio-publicacions.md) | Operatiu | Dos caps diferents, notes enteres d’1 a 10, mitjana exacta, fins a tres de deu etiquetes i correccions. La selecció pondera càrrega i rotació. El cas de retirada requereix revisió. [Evidència](../src/game/etiquetes.ts) |
| [37 · Viralitat](disseny/37-viralitat.md) | Parcial | Resultat positiu o negatiu, multiplicadors ×2, ×5 i ×10, públic fictici i efectes posteriors. El conjunt d’avisos, rànquings i presentacions per intensitat és parcial. [Evidència](../src/game/public.ts) |
| [38 · Càlcul viral](disseny/38-calcul-viralitat.md) | Parcial | Tirades conservades, límit conjunt, remuntada, atenuació i monetització reduïda. Falten part dels modificadors de format, tendència i exclusivitat proporcional. La repercussió genèrica és pública i no equival a la crisi privada proposada. [Evidència](../tests/public.test.ts) |
| [39 · Guardons](disseny/39-guardons.md) | Parcial | El més polèmic, El més ric i Influencer de l’any. S’apliquen els cinc pesos de trajectòria. El component d’etiquetes compta Candidat a premi, no tota la llista proposada. Els empats tècnics poden acabar per índex. [Evidència](../src/game/public.ts) |
| [40 · Objectes](disseny/40-objectes.md) | Operatiu | 20 especials i cinc variants, amb activació automàtica o manual segons objecte i configuració. Els especials no es compren com a articles ordinaris. [Evidència](../content/premis.json) |
| [41 · Obtenció](disseny/41-obtencio-objectes.md) | Operatiu | Cinc vies, pesos de raresa, preferències, fallades acumulades, límits i disponibilitat segons rondes restants. Separar les oportunitats simulades dels resultats de partida. [Evidència](../src/game/regals.ts) |
| [42 · Recompenses](disseny/42-recompenses.md) | Operatiu | 25 entrades de situació i 20 d’esdeveniment. L’oportunitat no garanteix un regal. Hi ha comprovacions de correspondència amb el catàleg. [Evidència](../tests/recompenses.test.ts) |
| [43 · Regals](disseny/43-regals.md) | Operatiu | Preferències per als 22 personatges i sis caus. Els caps poden fer entregues immediates o programades, retirar les no consumides i consultar l’historial. [Evidència](../docs/REGALS-I-REPTES.md) |

### Partida ràpida i recuperació

| Disseny | Estat | Què hi ha i què falta |
|---|---|---|
| [44 · Primera partida](disseny/44-partida-rapida.md) | Adaptat | Pràctica opcional de tres passos, G14 i missions progressives. La durada s’ajusta per rondes. Falten la missió més propera destacada i la selecció de dues proves entre tres elegibles. [Evidència](../docs/FITA-10.md) |
| [45 · Sales](disseny/45-sales.md) | Operatiu | 2–9 equips, fins a cinc dispositius per canal, principal, ajudants, caps i pantalla. Alta directa amb codi, invitacions privades d’un sol ús i substitució del principal. El mòbil real encara s’ha de validar. [Evidència](../tests/sala.test.ts) |
| [46 · Connexió](disseny/46-connexio.md) | Adaptat | Esborrany de pestanya, rebut, límit de servidor, represa i marge de 30 s per adjunts confirmats. La web consulta cada 2 s i el projector cada 750 ms. No hi ha canal de temps real ni alarma col·lectiva de tall equivalent a la proposta. [Evidència](../scripts/prova-xarxa.mjs) |

## Equilibri i dificultat

En les [100 partides de sis rondes](SIMULACIO-PARTIDA.md), 19 de 800 canals van acabar sense regals i 509 en van rebre dos o tres. Hi va haver 18 torns de recuperació, cap torn de pausa obligatòria i 15 partides amb vot de desempat. El resultat ajuda a entendre per què els problemes de les pauses poden passar desapercebuts durant un assaig normal.

La [comparació d’estratègies](EQUILIBRI.md) inclou 432 partides de referència i 324 variants. En 319 variants, canviar la lletra preferida d’un sol canal no modifica quantes missions completa. Això no demostra que les decisions siguin equivalents en popularitat, diners o classificació. Amb decisions mixtes, la mitjana passa de 3,72 missions en cinc rondes a 3,91 en sis i 4,28 en vuit. No canviaria els pesos abans de corregir les diferències de puntuació.

## Ordre de treball recomanat

1. **Fita 11 proposada · Justícia de la partida.** Convertir els casos 1–5 en proves de regressió, acordar la política de retirada i corregir el motor. Repetir les mateixes simulacions i comparar missions, saldo, pauses i vots. Revisar també el cas de la terna amb quatre candidats.
2. **Assaig amb caps.** Sis rondes en mode text. Fer una retirada amb una sola nota, una reobertura, una col·laboració, una substitució del principal i un desempat. Verificar que ningú ha de puntuar contingut inaccessible i que el motiu de cada canvi s’entén.
3. **Prova al cau.** Provar iPhone i Android, cobertura, càrregues simultànies, lectura des del fons i temps de revisió. Amb vuit equips i dues secundàries per equip es pot arribar a 24 peces i 48 notes per ronda. Registrar la cua de cada cap. Utilitzar dades fictícies, [reserva en paper](RESERVA.md) i comprovació d’esborrament. Mantenir el text si no s’han resolt les autoritzacions i la protecció del transport.
4. **Ampliacions.** Prioritzar la tria de missions, la coautoria i l’ordre del mur abans d’afegir perfils dinàmics, nous efectes de gala o més personalització. No cal incorporar IA per resoldre cap d’aquests punts.

L’[assaig automàtic](AUDITORIA-CASOS.md) cobreix funcionalitat i regressions. La facilitat d’ús sense ajuda, la llegibilitat, la durada real i l’equitat percebuda continuen obertes fins a observar una partida presencial.
