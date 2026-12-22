# 09 · Tria d’influencer i missions

> [Fita 6 · Estabilitat i justícia](../FITA-6.md) · Validació per canal de les missions cooperatives, correcció de notes, marge per als adjunts confirmats, votacions i neteja verificada.

[Índex del joc](README.md) · [Victòria i desempat](04-puntuacio.md)

## Decisions 36–46

Cada equip **tria una de les nou especialitzacions** i personalitza el nom, la foto o avatar i la biografia del canal. El joc aporta la història, les estadístiques inicials, una habilitat passiva, una debilitat i les missions. L’habilitat s’aplica automàticament. No hi ha botons de poder ni habilitats actives.

| Qui ho veu | Informació |
|---|---|
| Tots els participants | Nom, imatge, biografia, especialització, habilitat passiva, seguidors, likes, premis, popularitat i polèmica |
| Equip propietari i caps | Història, debilitat, missions i progrés, diners, credibilitat i salut mental |

## Fitxes del primer pilot

**Document intern dels caps.** Les xifres exactes, la història, els efectes i les missions de cada fitxa són propostes per provar. El rang moderat acordat és de 10.000–50.000 seguidors, 500–5.000 €, 20–80 de popularitat i credibilitat, 50–100 de salut mental i 0–60 de polèmica. Proposem començar amb 0 likes i 0 premis. Les quatre barres es mesuren sobre 100.

| Especialització | Seguidors | Diners | Popularitat | Credibilitat | Salut mental | Polèmica | Patrocini |
|---|---:|---:|---:|---:|---:|---:|---:|
| [Gamer](fitxes/gamer.md) | 36.000 | 1.800 | 57 | 47 | 63 | 28 | ×1,05 |
| [Humorista](fitxes/humorista.md) | 39.000 | 1.200 | 70 | 42 | 60 | 37 | ×0,9 |
| [Activista](fitxes/activista.md) | 18.000 | 1.400 | 42 | 78 | 79 | 22 | ×0,85 |
| [Fitness](fitxes/fitness.md) | 27.000 | 2.600 | 52 | 55 | 92 | 12 | ×1,1 |
| [Foodie](fitxes/foodie.md) | 29.000 | 3.100 | 50 | 59 | 68 | 19 | ×1,2 |
| [Criptobro](fitxes/criptobro.md) | 23.000 | 4.600 | 62 | 34 | 65 | 41 | ×1,3 |
| [Cantant](fitxes/cantant.md) | 42.000 | 1.900 | 66 | 46 | 57 | 32 | ×1,05 |
| [Escolta influencer](fitxes/escolta.md) | 21.000 | 1.700 | 44 | 72 | 85 | 10 | ×0,9 |
| [Personatge misteriós](fitxes/misteri.md) | 31.000 | 2.200 | 58 | 51 | 74 | 29 | ×1 |

## Tria exclusiva

Cada especialització només pot pertànyer a un equip de la sala. El servidor reserva la primera tria confirmada. Si la mateixa especialització ja està ocupada, assigna a l’equip següent una especialització aleatòria entre les lliures i li comunica el resultat. Conserva el nom, la foto i la biografia que havia triat. No es tornen a sortejar les assignacions quan es recarrega la pàgina.

Per a OpenCode, cal reservar el perfil i desar l’assignació en una sola transacció, amb unicitat per sala i especialització i per sala i equip. Si entra un desè equip, no queda cap perfil lliure. Cal avisar el cap abans d’obrir la ronda i oferir reagrupar els participants.

## Cinc missions per equip

- Cada fitxa pilot té dues missions estadístiques, dues de col·laboració i una de creativa. El límit confirmat és d’una creativa per perfil.
- Al principi es veuen tres missions. Dues més es revelen per sorpresa durant la partida. El mòbil només rep les que estan obertes. Les missions obertes continuen disponibles.
- Una col·laboració requereix la participació real dels dos canals. Una invitació sense resposta no és suficient. Es pot col·laborar amb el mateix equip en rondes diferents.
- Les pujades d’estadístiques causades per compres compten quan s’activa l’article. Els caps [valoren manualment](08-avaluacio.md) les proves. Cada equip pot completar **dues missions per ronda com a màxim**, sumant totes les peces. Les missions validades compten una sola vegada. La nota no se suma al marcador.
- Les fitxes i el [catàleg JSON](../../content/perfils.json) són interns. Els identificadors de missió incorporen la versió v2 per evitar confondre els objectius antics amb els nous.

## Proposta per al pilot

En sis rondes, obrir la primera sorpresa al començament de la tercera i la segona al començament de la cinquena. No donar crèdit retroactiu. Si es compleixen tres objectius alhora, l’equip escull quins dos presenta. Pot tornar a intentar l’altre més endavant. Els caps confirmen el resultat abans de tancar la ronda.

Provar totes les fitxes amb dues o més formacions i revisar els llindars després del pilot. Les passives i debilitats no modifiquen les sancions ni la recuperació de les crisis.
