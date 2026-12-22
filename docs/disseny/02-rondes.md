# 02 · Rondes i descansos

[Índex del disseny](README.md)

## Base confirmada

Els equips responen des de diferents mòbils. Les penalitzacions són temporals. Amb salut mental a 0 es descansa una ronda i es torna al 30%. Es permet el descans voluntari. Amb saldo a 0 € es deixa de jugar la ronda ordinària durant un torn i es grava un vídeo de patrocini. En crisis aïllades, les disculpes per crisi de confiança o de polèmica no comporten per si soles cap torn de suspensió acordat.

## Fases i control

Durant els quatre minuts de creació no s’introdueixen girs inesperats. El cap obre la notícia, inicia la creació i confirma els resultats. La recepció i el mur s’encadenen en tancar la creació. L’única fase amb tancament automàtic és **Debat i creació**, de 4 minuts. El temps total és orientatiu. El servidor no tanca la partida a mig debat per haver arribat a l’hora prevista.

| Fase | Funcionament | Final |
|---|---|---|
| Sala | Registrar equips, vincular mòbils, triar especialitzacions i llegir missions | Manual |
| Notícia | Presentar la carta global i revisar la bústia privada, incloses les ofertes guardades | Manual |
| Debat i creació | Crear la peça principal amb el patrocini acceptat, si escau, i fins a dues secundàries. Alternativament, descansar | Automàtic als 240 segons |
| Lliurament | Confirmar la recepció i gestionar incidències de càrrega | Manual |
| Revisió i mur | Publicació automàtica, revisió en paral·lel per diversos caps i retirada si cal | Manual |
| Resolució | Puntuar, validar missions, explicar efectes i actualitzar estadístiques | Manual |
| Entre rondes | Revelar els seguiments i les [sorpreses](24-situacions.md) abans de la nova ronda. Reservar la [gala única](10-gales.md) per al final. Revisar l’inventari i el balanç privat. | Manual |
| Final | Revelar i aplicar els efectes pendents a la gala abans del recompte definitiu, desempat i votació si cal | Manual |

Proposta tècnica: en arribar a 00:00, bloquejar canvis de decisió i conservar l’últim esborrany rebut. Deixar acabar les càrregues iniciades a temps. Una reconnexió recupera l’hora límit comuna. El cap pot registrar una resposta presencial si falla la xarxa.

## Què veu l’equip entre rondes

El pilot mostra **Pas següent** amb un missatge que distingeix enviament rebut, càrrega pendent, descans i tancament sense peça. Quan el cap resol, l’equip veu l’accés al mur i un avís de qui obre la ronda següent o la gala. Els detalls de la classificació i les preguntes de debat queden plegats. Els caps tenen **Ronda següent** o **Obre la gala** al capdamunt del panell quan el mur ja és obert.

## Els participants avancen durant la revisió · propera iteració

Quan el principal confirma que ha acabat d’enviar o que l’equip descansa, el mòbil passa a **Ronda enviada** i proposa l’acció següent. Quan acaba el temps de creació, tots els equips poden entrar al **Debat** de la ronda mentre els caps revisen les peces. El debat pot mostrar la pregunta, el mur de peces que ja es poden veure segons la moderació i, si escau, un esborrany de preparació de la ronda següent. Els equips que encara tenen una pujada confirmada veuen el rebut pendent i el marge vigent. Les peces retirades i els esborranys privats queden fora de la vista d’altres equips.

La nota i el marcador de la ronda anterior es consoliden quan hi ha les dues valoracions de cada peça visible. Les reaccions que puntuen es tanquen abans de consolidar els resultats. El cap obre l’enviament puntuable del torn següent quan els resultats i les conseqüències ja estan aplicats. Fins llavors, la preparació només desa l’esborrany i permet debatre, sense activar cap tria, patrocini, compra o punt de la ronda següent. La darrera ronda porta al resum de la partida. El cap conserva pausa i reobertura.

Si coincideixen un debat i una cua de notes, ArrelsLive identifica la ronda de cada activitat i els caps continuen al mateix panell. Prova a dos equips i dos caps: un equip avança mentre encara queda una nota, un altre espera un rebut, es talla la connexió i es reprèn, i la liquidació s’aplica una sola vegada.

## Proposta per al primer pilot

Proposem 75 minuts i 6 rondes. Reservar 8 minuts per a la sala, 9 per ronda i 13 per a la gala final i el debat. Dels 9 minuts de cada ronda, 4 són de creació i 5 es reparteixen entre la resta de fases. Els caps poden ajustar la durada i el nombre de rondes abans de començar.

| Temps previst | Preparació | Rondes orientatives | Tancament |
|---|---:|---:|---:|
| 60 min | 6 min | 5 × 9 min | 9 min |
| 75 min | 8 min | 6 × 9 min | 13 min |
| 90 min | 8 min | 8 × 9 min | 10 min |

Cada publicació s’assigna aleatòriament a dos caps diferents. La qualitat és la mitjana de les dues notes. El [panell dels caps](22-panell-caps.md) permet pausar, ajustar el temps, reobrir lliuraments, saltar fases i repetir rondes. En una ronda de vuit equips amb vídeos de 20 segons, projectar-los tots ocupa 2 min 40 s sense transicions. Per mantenir el ritme, convé revisar en paral·lel i preveure temps per a la projecció automàtica.

## Decisió de pilot

Sis rondes per defecte. El [recorregut de la partida](44-partida-rapida.md) concreta reaccions durant el descans, pauses i final amb crisi.

## Crisis simultànies

Amb dues crisis o més, l’equip passa dues rondes sense participar, grava una disculpa i recupera parcialment els indicadors. La [regla 34](16-crisis.md) detalla els valors de retorn. El comptador només avança en tancar una ronda nova. Reconnectar-se no reinicia ni escurça la pausa.

## Economia de cada ronda

La botiga està disponible durant tota la partida. En obrir una ronda s’activen les compres pendents. En tancar-la es liquiden ingressos i cost de vida una sola vegada, fins i tot si no hi ha publicació.

En tancar la ronda, comprovar l’encàrrec acceptat i publicar el [balanç privat amb barres](18-economia.md). Les ofertes pendents es conserven en les rondes següents.

## Missions durant la partida

Obrir dues missions sorpresa al llarg de la partida. Abans de tancar cada ronda, el cap revisa les proves i valida un màxim de dues missions per equip. En acabar, aplicar [l’ordre de desempat i la votació](04-puntuacio.md).

## Torn actiu o descans

La decisió de descans es pren abans de confirmar publicacions o acceptar un patrocini de la ronda. Proposta de pilot: si ja hi ha un compromís, mostrar-lo i deixar el descans voluntari per al torn següent. El descans no consumeix cap plaça de publicació i s’aplica la recuperació acordada. El cost de vida i l’ingrés de comunitat es mantenen. Les tres peces, si n’hi ha, comparteixen els quatre minuts.
