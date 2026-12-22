# VIRAL! · Què queda pendent

Revisió del 22 de desembre de 2026 sobre el codi de la branca `main`, commit `9ca7aa3`. Aquesta revisió actualitza l’[auditoria dels 46 capítols](AUDITORIA.md). Les decisions noves s’han incorporat als capítols corresponents del disseny.

## Cinc millores prioritàries

**Actualització del mur i de l’editor.** La interfície dels punts 1 i 2 s’ha incorporat a la sala multijugador. Per a les proves i l’ús actual, consulteu la [guia del mur](ARRELS-SOCIAL.md) i el [mode de prova](MODE-PROVA.md). El projector del punt 3 ja té entrada directa, marcador públic i comptadors. La gala esglaonada i el solapament de fases dels punts 4 i 5 continuen pendents.

| Millora | Què hi ha avui | Què queda per fer |
|---|---|---|
| 1. Mur senzill d’Arrels Social | **Inici** cronològic, targetes simplificades, **El meu canal**, històries separades, filtres opcionals i accions avançades plegades. [Mur actual](../src/app/sala/page.tsx) | Validar la comprensió del mur amb participants nous en una partida presencial. [Disseny del mur](disseny/20-arrels-social.md) |
| 2. Text, foto o vídeo cada ronda | Selector de tres formats, tria de galeria o càmera, previsualització i retorn a text conservant l’esborrany. Els adjunts de la sala en xarxa requereixen autorització. [Editor actual](../src/app/sala/page.tsx) | Validar càmeres, formats i càrrega simultània amb mòbils físics. [Disseny dels formats](disseny/06-publicacions.md) |
| 3. Pantalla principal sempre projectada | **Obre el projector** dona accés a ArrelsLive des del panell. La pantalla mostra els cinc indicadors públics, equips connectats, connexions de participants, fase i temps de creació. Té sessió independent i pantalla completa. [Projector](../src/app/sala/directe.tsx) · [Dades de sala](../src/server/sala.ts) | Validar la llegibilitat des del fons amb el projector del cau. La gala esglaonada es tracta al punt 4. [Disseny d’ArrelsLive](disseny/23-arrelslive.md) |
| 4. Gala amb intriga | Tres guardons, ternes de l’algoritme i vots dels caps. El projector ja passa automàticament per escenes de premis i per una revelació parcial de missions. El client rep els guardons i el resultat final junts quan entra a la fase final. [Cua de projecció](../src/server/direccio.ts) · [Resultats de sala](../src/server/sala.ts) | Un sobre controlat pel cap per categoria i un podi posició per posició. Retenir els resultats futurs al servidor, incloses les dades que podrien delatar el guanyador. [Disseny de la gala](disseny/10-gales.md) |
| 5. Continuar mentre els caps puntuen | Els caps poden repartir-se les revisions. Els equips veuen un resum de què toca fer mentre esperen. La sala obre el mur després de resoldre les valoracions i avança de ronda des del mur. [Transicions de sala](../src/server/sala.ts) | Deixar que els participants avancin a debat o preparació durant la cua de revisió. Obrir l’enviament puntuable del torn següent quan s’hagi consolidat l’anterior. [Disseny de fases](disseny/02-rondes.md) |

## Altres diferències respecte del disseny

| Àmbit | Què queda pendent o s’ha simplificat al pilot |
|---|---|
| Missions i perfils | Tria de dues missions quan se’n compleixen tres o més. El motor conserva les dues primeres. Tampoc hi ha una nota independent d’1 a 10 per missió: la partida llarga usa qualitat de la principal i proves específiques. Falta destacar la missió més propera a completar. La valoració amb IA segueix ajornada. [Missions](disseny/08-avaluacio.md) · [Motor](../src/game/sencera.ts) |
| Arrels OS, perfils i activitat | L’avatar o foto i el gràfic d’evolució privat ja existeixen. Resten un perfil amb arxiu de publicacions d’altres rondes i un centre d’activitat unificat. **El meu canal** filtra les peces del mur de la ronda actual. [Arrels OS](disseny/21-arrels-os.md) · [Vista d’equip](../src/app/sala/page.tsx) |
| Caps i rúbrica | La fila de revisions i les notes de dos caps ja existeixen. L’assignació del pilot prioritza el repartiment de càrrega i la disponibilitat. El següent canvi és mantenir la revisió associada a la ronda quan la vista dels participants avanci. [Panell](disseny/22-panell-caps.md) · [Servidor](../src/server/sala.ts) |
| Gala i guardons | A banda de la posada en escena, falten l’edició de ternes, una segona votació de jurat en cas d’empat i la possibilitat de compartir el guardó si persisteix. Avui, en un empat, té prioritat el candidat que apareix primer a la proposta de l’algoritme. Les insígnies permanents de la partida i el resum individual del palmarès resten pendents. [Correccions de gala](FITA-11.md) · [Guardons](disseny/39-guardons.md) |
| Botiga i economia | Ja hi ha cost de vida i ingressos durant el descans i la recuperació. La botiga del pilot es limita a la creació abans de l’enviament i si encara queda una ronda futura. Falten el balanç visual per conceptes i la previsió privada detallada. [Economia](disseny/18-economia.md) · [Botiga](disseny/17-botiga.md) · [Liquidació](../src/game/sencera.ts) |
| Cartes i generació | Les 100 situacions ja es reparteixen entre globals, individuals i esdeveniments. Queden com a ampliacions una resposta lliure amb efectes propis, més ponderació editorial i variables dinàmiques. Els desenllaços específics cobreixen una part de les decisions; també hi ha seguiments genèrics. [Generació](disseny/27-generacio.md) · [Seguiments](../src/game/seguiments.ts) |
| Efectes col·lectius i viralitat | La majoria del motor usa el 50% inclòs. Falten un llindar independent per carta, l’abast d’exclusivitat proporcional complet i alguns factors per tendència, format i context. També resten una presentació més diferenciada per intensitat i l’ampliació de repercussions privades. [Col·lectius](disseny/25-efectes-collectius.md) · [Càlcul viral](disseny/38-calcul-viralitat.md) · [Motor](../src/game/partida.ts) |
| Personatges i comptes de cau | Els comptes i els regals ja funcionen. Falten l’evolució dels seguidors dels secundaris, els personatges generats durant la partida, els encàrrecs de coautoria amb un compte fictici i els fils persistents. La republicació amb autoria està disponible entre equips; els comptes ficticis tenen un circuit propi d’intervencions. [Abast de personatges](FITA-8.md) |
| Connexió, privacitat i infraestructura | Hi ha sessions, represa i consultes periòdiques. Falten una alerta global de desconnexió i un avís específic de neteja encallada més enllà de 24 hores. Supabase Auth i Realtime continuen com a arquitectura opcional. GitHub allotja el repositori privat. La publicació d’una instància del joc amb HTTPS seria una tasca separada. [Connexió](disseny/46-connexio.md) · [Privacitat](disseny/14-privacitat.md) · [Pla tècnic](PLA.md) |

## Pendents que requereixen una partida presencial

Fer una ronda de prova amb iPhone i Android i un assaig amb vuit equips i quatre caps. Observar si els participants troben on publicar, comprovar càmera i galeria, fer pujades simultànies, provocar una reconnexió i llegir el projector des del fons. Mesurar quantes peces avaluen els caps mentre els equips ja estan debatent i si la gala manté el ritme. Els assajos simulats i les proves amb fitxers sintètics ja disponibles no mesuren aquests punts. [Estat i proves anteriors](ESTAT.md)

## Ordre recomanat

1. **Mur i editor.** La validació presencial amb dos mòbils queda pendent. Fer el recorregut des de la notícia fins al rebut i des del mur fins a una interacció.
2. **ArrelsLive i gala.** Validar el marcador projectat i afegir la revelació controlada, inclosa la protecció del resultat encara ocult.
3. **Solapar debat i valoracions.** Separar la fase que veu l’equip de la cua dels caps, amb prova de reconnexió i de resolució única abans d’obrir el torn puntuable següent.
4. **Assaig presencial.** Revisar el ritme i la comprensió abans de reprendre les ampliacions de missions, narrativa i economia.

Els criteris de prova d’aquestes millores són al disseny. Consulteu l’[estat del projecte](ESTAT.md) per veure les comprovacions més recents del mur i de l’editor.
