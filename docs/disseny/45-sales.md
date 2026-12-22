# 45 · Sala, mòbils i feina dels caps

> [Fita 6 · Estabilitat i justícia](../FITA-6.md) · Validació per canal de les missions cooperatives, correcció de notes, marge per als adjunts confirmats, votacions i neteja verificada.

[Índex](README.md) · [Primera ronda](44-partida-rapida.md) · [Connexió i multimèdia](46-connexio.md) · [Panell](22-panell-caps.md)

## Entrar sense haver de preparar equips

**Partida ràpida** crea una sala buida amb els [valors del pilot](../../content/partida-rapida.json). Un cap identificat obre la sala. Només se li ofereix canviar la durada o activar els mitjans autoritzats. No hi ha cap formulari obligatori de participants, cartes o probabilitats. El sistema fa una comprovació de connexió i permisos. Si falla la prova de multimèdia, inicia en text.

1. ArrelsLive mostra un únic QR de sala i un codi curt de sis caràcters sense símbols ambigus. El codi localitza la sala. No dona control de cap equip ni accés al mur. Admetre entrada manual des de «Uneix-te». L’enllaç del projector té permís de lectura propi i no es comparteix al QR.
2. Un mòbil per grup toca «Crea equip». El servidor emet i consumeix en una transacció una invitació d’un sol ús per a un equip nou mentre la sala és oberta. Assigna número, avatar i nom provisional. Un doble toc recupera el mateix equip. L’equip tria l’especialització, amb reserva exclusiva. En una coincidència, aplicar la reassignació aleatòria entre les lliures, avisar i permetre canviar a una altra de lliure abans de començar.
3. Per sumar ajudants, el principal mostra un QR privat d’un sol ús, vàlid 120 segons. Després de cada alta es renova sense intervenció dels caps. Mostrar el nom del canal abans d’acceptar i els dispositius connectats al principal. No hi ha directori des d’on es pugui prendre el control d’un altre equip.
4. Admetre de 2 a 9 equips, amb 8 com a referència. Màxim cinc dispositius per canal, principal inclòs. Amb un sol mòbil es pot fer tot. Un desè equip veu «Ja hi ha nou canals. Uneix-te a un equip amb el seu QR». El cap pot retirar un duplicat buit abans de l’inici amb confirmació.
5. Cada cap addicional escaneja una invitació privada individual del panell, caducable i d’un sol ús. Identificar cada cap amb un àlies únic. Tots tenen els mateixos permisos de joc. El creador s’autentica amb el compte organitzador configurat en instal·lar el servei. Cap credencial de cap al projector.
6. La sala mostra «8 equips a punt · 5 caps connectats». Habilitar l’inici amb dos equips preparats i dos caps disponibles. No exigir vuit equips ni projector. En començar, tancar les altes públiques. Reconnexions i noves invitacions privades continuen disponibles.

## Qui pot fer què

| Acció | Principal | Ajudant | Cap | ArrelsLive |
|---|---|---|---|---|
| Veure dades privades del canal | Propi | Propi | Tots | Mai |
| Escriure, gravar i enviar esborrany al principal | Sí | Sí | No | No |
| Confirmar tria, publicació o descans | Sí | No | Només recuperació registrada | No |
| Comprar, gastar objectes, acceptar campanya o col·laboració | Sí | No | Gestió d’incidències | No |
| Reaccionar i comentar com a canal | Sí | Sí | Compte fictici identificat internament | No |
| Votar un desempat general habilitat | Sí | No | Supervisa | No |
| Puntuar, moderar, resoldre i votar guardons | No | No | Sí | No |

Cada mòbil conserva el seu propi esborrany. «Envia al principal» crea una proposta privada. El principal selecciona una proposta i confirma, sense fusionar textos ni sobreescriure altres propostes. Les reaccions dels cinc mòbils compten com les d’un sol canal. Mostrar «Ja ha reaccionat el vostre equip» i permetre canviar el vot. Els botons reservats al principal es substitueixen per «Envia una proposta».

## Conducció mínima

- **Abans.** Generar equips, rols, missions, repartiment de secundaris i cartes automàticament. Les pantalles inicials només mostren «Partida ràpida», «Uneix-te» i «Recupera la partida» si hi ha sessió. Reservar la gestió de caps al seu accés privat.
- **Durant.** Una acció de fase destacada, «Pausa» sempre accessible i cua personal «Per valorar». Cada peça rep dos caps diferents. Els caps poden revisar des del lliurament sense revelar decisions als rivals. Una nota i «Següent». Etiquetes opcionals. Mostrar una missió candidata amb la seva prova al costat de la peça si toca. No demanar cap comentari escrit.
- **Automatismes.** Repartir revisions per durada, quantitat i rotació. Si un cap perd la connexió durant 30 segons, reassignar només les places pendents a un cap diferent de l’avaluador restant. Si no n’hi ha, mostrar «Falta un segon cap» i mantenir les notes existents. No inventar puntuacions.
- **Entre rondes.** El sistema calcula, guarda i presenta un sol canvi destacat, els missatges privats, les conseqüències i els objectes. Cap sorteig manual. La cua de projecció mostra una selecció variada del mur durant el temps disponible. No condicionar la resolució a haver projectat totes les peces. Avaluar-les totes.
- **Al final.** Preparar una sola pantalla privada amb les tres ternes. Cada cap pot confirmar les tres propostes amb un toc o canviar vots individuals. Desar un vot per cap i categoria. No revelar les categories abans de la gala. Els caps només resolen excepcions i empats.
- **Opcions avançades.** «Més» agrupa pausa, ampliació, canvi de carta, reassignació, correccions, concessions, moderació i recuperació. Els percentatges viuen als valors predefinits. Permetre editar-los abans de començar o restaurar els valors de fàbrica sense que apareguin a l’entrada ràpida.

## Càrrega de feina

Amb 8 peces principals hi ha 16 revisions, unes 4 per cap si n’hi ha quatre. Amb 24 peces hi ha 48 revisions. Dotze vídeos de 20 segons ja ocupen quatre minuts per cap abans de puntuar. Per això es comença a revisar tan aviat com arriben, no es demana cap secundària i es mostra el temps estimat de cua. Si s’acumulen revisions, permetre allargar el mur, repartir la feina i continuar quan hi hagi dues notes per peça. Els 75 minuts són una previsió.
