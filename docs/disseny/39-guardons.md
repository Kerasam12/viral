# 39 · Fitxes dels Premis Fulard d’Or

> **Pilot de la fita 4** · Vegeu [les regles implementades](../PUBLIC-I-BALANC.md) i [la simulació](../BALANC.md). El pilot conserva el 86% de popularitat, pondera totes les visualitzacions de la ronda i utilitza dues etiquetes per a la gala. Aquest capítol conserva el disseny de referència.

[Gala i votació](10-gales.md) · [Estadístiques](03-estadistiques.md) · [Objectes](40-objectes.md)

**Guia privada per als caps i OpenCode.** Tres nominats per categoria, a partir de tota la partida o per tria dels caps. L’algoritme recomana un guanyador i els caps el poden canviar. Cada guardó suma un premi. L’ordre, els desempats tècnics, les insígnies i la traducció dels pesos a dades del joc són criteris de disseny per al pilot.

## FO01 · El més polèmic

**Presentació** · «Qui ha aconseguit que tothom en parli, fins i tot quan ningú s’hi posa d’acord?»

- **Criteri.** Ordenar de més a menys polèmica final, de 0 a 100, després dels canvis de l’última ronda, el decaïment i les conseqüències pendents. Fer servir la barra oficial. Les etiquetes i els dislikes que ja l’han afectat no es tornen a sumar.
- **Empat tècnic.** Prioritzar la mitjana de polèmica dels tancaments de ronda. Si encara empaten, prioritzar més peces amb viralitat negativa. Si persisteix, els caps trien entre els empatats.
- **Exemple.** Un canal que havia arribat a 95 i acaba amb 61 queda per sota d’un que acaba amb 78. El pic de la partida no decideix el guardó.
- **ArrelsLive.** Mostrar l’evolució pública dels tres canals i un moment de debat autoritzat. No recuperar contingut retirat ni elogiar atacs personals.
- **Insígnia.** «En boca de tothom», una flama vermella sobre granat. Record físic opcional, un micròfon de cartró amb flames.

## FO02 · El més ric

**Presentació** · «Han cobrat campanyes, han pagat el cost de vida i han passat per la botiga. A qui li queden més diners?»

- **Criteri.** Ordenar pel saldo disponible final en cèntims després de liquidar tots els ingressos, costos, donacions, compres i sancions. Excloure el valor de l’inventari, les ofertes pendents, els imports promesos sense cobrar i els premis físics.
- **Empat tècnic.** Prioritzar qui hagi obtingut un increment net més gran respecte al saldo inicial. Si persisteix, els caps trien entre els empatats.
- **Exemple privat.** Qui ha cobrat 6.000 € i conserva 900 € queda per sota de qui ha cobrat 3.000 € i conserva 1.500 €.
- **ArrelsLive.** Presentar els tres noms sense ordre de saldo. No enviar imports, diferències, gràfics econòmics ni transaccions al projector. La nominació i el premi revelen la posició relativa de manera limitada.
- **Insígnia.** «Caixa forta», una moneda groga amb un fulard gravat. Record físic opcional, una moneda daurada de cartolina.

## FO03 · Influencer de l’any

**Presentació** · «Una publicació pot durar vint segons. Quin canal ens ha mantingut pendents tota la partida?»

- **Criteri.** Valorar la trajectòria completa. Per a cada equip, prendre les peces públiques vàlides i avaluades de totes les rondes. Comptar un cop cada peça compartida per coautor. Agregar cada indicador per mitjana de peces amb el mateix pes. Les rondes de descans no afegeixen zeros. Si no hi ha cap peça vàlida, els caps poden revisar l’elegibilitat manualment.
- **Fórmula de candidatura sobre 100.** Aplicar els pesos aprovats a cinc factors entre 0 i 1. La mateixa puntuació ordena les nominacions i proposa el guanyador entre els tres nominats.

| Factor | Punts | Mesura proposada per peça |
|---|---:|---|
| Qualitat | 40 | Mitjana Q dels dos caps dividida per 10 |
| Etiquetes | 25 | Fracció dels dos caps que han marcat alguna de les etiquetes Candidat a premi, Divertit, Argumentació brillant, Bona col·laboració o Publicitat ben integrada |
| Interaccions | 20 | Rivals diferents que han interactuat vàlidament dividits pels rivals habilitats, excloent coautors. Si no hi ha rivals, zero |
| Originalitat | 10 | Marques «Original» dividides per dos |
| Viralitat positiva | 5 | 1 si la peça ha estat viral positiva, 0 en cas contrari |

**Exemple privat.** Amb factors 0,85, 0,60, 0,50, 0,70 i 0,25, el resultat és 34 + 15 + 10 + 7 + 1,25 = **67,25 sobre 100**. Comparar sense arrodonir. En empat tècnic, prioritzar qualitat, després originalitat i finalment revisió dels caps. Els premis anteriors i les missions no entren en aquest càlcul.

**ArrelsLive.** Mostrar un moment representatiu autoritzat de cada finalista. No mostrar les notes internes. L’equip rep la insígnia «Fulard d’Or», amb el fulard del cau en daurat. Es pot lliurar un trofeu físic amb la mateixa forma.

## Comprovacions de la gala

- Si hi ha empat a la tercera plaça, aplicar el desempat tècnic abans de publicar els noms. Si persisteix, demanar als caps que completin la terna.
- Si els caps substitueixen un nominat, recalcular la proposta només entre els candidats confirmats. No canviar el saldo, les barres ni les notes d’origen.
- Reobrir el sobre o reconnectar el projector no suma premis. Un empat compartit no crea una quarta categoria.
- El resum de cada equip distingeix «Premis guanyats» de «Resultat per missions». Mai no inclou dades privades dels rivals.
