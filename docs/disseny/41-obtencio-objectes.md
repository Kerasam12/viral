# 41 · Com s’obtenen els objectes especials

> [Regals, cinc variants i opcions avançades](../REGALS-I-REPTES.md) · En partides de 5 a 8 rondes, els caps poden repartir regals ara o programar-los. Els reptes es responen a la ronda següent. Els ajustos són opcionals.

[Índex](README.md) · [Catàleg i activació](40-objectes.md) · [Gala final](10-gales.md) · [Dades per a OpenCode](../../content/premis.json)

## 251 · Cinc vies confirmades

L’objectiu d’equilibri és que cada equip rebi aproximadament **dos o tres objectes especials per partida**. Comptar objectes obtinguts, inclosos els ja utilitzats. No equival a un límit d’inventari ni a una garantia individual.

| Via | Què origina l’oportunitat | Exemple dins del joc |
|---|---|---|
| A · [Missions](08-avaluacio.md) | El cap valida una missió assignada. | Un equip completa una col·laboració que tenia com a missió. |
| B · [Esdeveniments](35-esdeveniments.md) | Es resol una sorpresa entre rondes. | El taller de reparació pot premiar els canals beneficiaris. |
| F · [Situacions globals](31-globals.md) i [individuals](34-individuals.md) | Una situació prevista per donar objectes es resol amb una acció vàlida. | El canal publica el recompte corregit que demanava l’entitat. |
| G · [Personatges secundaris](28-personatges.md) | Un personatge fa un regal al canal dins del joc. | Un compte de cau agraeix una ajuda amb un obsequi privat. |
| H · [Caps](22-panell-caps.md) | Un cap concedeix manualment un objecte. | Els caps reconeixen una bona acció que no estava prevista a la carta. |

Els exemples il·lustren les vies. No converteixen una carta o missió concreta en una recompensa garantida. No hi ha objecte inicial, ruleta independent, compra a la botiga ni recompensa directa per viralitat positiva. No repartir objectes jugables a la gala final. Rebre un objecte no suma guardons ni valida automàticament cap missió.

## 252–256 · Oportunitats vàlides

[Recompenses de cartes](42-recompenses.md) · [Regals dels 22 personatges i sis caus](43-regals.md) · [Catàleg JSON](../../content/recompenses.json) · [Fórmula TypeScript](../../src/game/recompenses.ts)

- **Missió.** Fàcil 25%, mitjana 40%, difícil 60% i sorpresa 50%. Configurable pels caps. Una missió sorpresa fa servir el seu propi percentatge. Si manca dificultat, usar mitjana al pilot. La nota de validació no canvia el sorteig.
- **Esdeveniment.** Base orientativa del 20%, ajustada a la carta. Només per als beneficiaris que hagin complert la condició. No modificar el sorteig del 60% de la notícia.
- **Situació.** 15 globals i 10 individuals. Ordinària 15%, especialització 25%, col·laboració 30%, sacrifici econòmic 35%, risc 40%, opció secreta 50% i resolució excepcional d’una crisi 60%. Prendre el màxim aplicable a l’acció marcada. Percentatges configurables per carta. Una icona indica algunes oportunitats. La previsió revela la probabilitat actual i els objectes possibles de les opcions accessibles de l’equip.
- **Personatges i caus.** Només quan hi ha una defensa pública, una situació individual completada, una col·laboració, un canvi de tram favorable, una crisi resolta amb el personatge o una missió relacionada. Els sis caus també intervenen en esdeveniments concrets i poden enviar reptes. No fer tirades periòdiques de tots els comptes. Usar l’afinitat actualitzada després de l’acció. De −100 a −21, 0%. De −20 a 20, 5%. De 21 a 50, 15%. De 51 a 80, 30%. De 81 a 100, 50%. Multiplicar per la generositat de la fitxa. Comptar un mateix fet un sol cop encara que compleixi diversos desencadenants.
- **Caps.** Entrega directa o programada a un equip o a diversos. Permetre objecte concret, aleatori o aleatori per raresa, missatge i remitent fictici. Sense límit manual per defecte, amb avís de desequilibri i límit configurable. Registrar l’autor real, motiu i destinatari. Permetre corregir errors i retirar un regal sense consumir. Si ja s’ha aplicat, exigir una correcció supervisada dels efectes. Una concessió manual no necessita sorteig d’obtenció.

## 257–258 i 262 · Fórmula per al pilot

Les regles de compensació i els límits estan aprovats. L’ordre de càlcul, els factors de durada i generositat i les assignacions concretes són decisions de disseny per provar.

1. Validar l’acció, l’equip, el termini i la disponibilitat d’almenys un objecte compatible. Desar l’identificador de partida, intent, equip i fet. Si el mateix mèrit activa diverses vies automàtiques, fer una sola tirada amb la base més alta. Si un personatge només anuncia la recompensa d’una carta, no fer una segona tirada. Mèrits independents tenen tirades independents.
2. Si la base és zero, no hi ha objectes útils o ja s’han obtingut dos objectes automàtics aquesta ronda, ometre la tirada. No acumular fallades. Assignar cada interval a la ronda que s’acaba de tancar.
3. Si no s’ha rebut cap objecte després de completar la meitat de la partida, arrodonida amunt, la pròxima oportunitat vàlida queda garantida. Amb sis rondes s’aplica a partir de la quarta. Sense cap ocasió vàlida no es crea cap regal.
4. Altrament calcular la probabilitat en punts percentuals amb R rondes, F fallades consecutives vàlides i N objectes rebuts, inclosos els gastats i els manuals. No arrodonir abans de sortejar.

```text
p = min(100, (base × 6/R × mode + min(20, 5 × F)) × acumulació(N))
```

| N | 0 o 1 | 2 | 3 | 4 | 5 o més |
|---|---:|---:|---:|---:|---:|
| Acumulació | 1 | 0,85 | 0,60 | 0,40 | 0,20 |

| Mode configurable | Escàs | Normal per defecte | Generós | Caòtic |
|---|---:|---:|---:|---:|
| Objectiu orientatiu | 1–2 | 2–3 | 3–4 | 5–6 |
| Factor de prova | 0,6 | 1 | 1,4 | 2,2 |

Els caps poden configurar les bases. El servidor genera un nombre uniforme entre 0 inclòs i 100 exclòs. Si és inferior a p, concedir l’objecte i reiniciar F. Una concessió manual també reinicia F i suma a N, però queda fora del màxim de dos automàtics. En una tirada fallida, incrementar F. Registrar l’èxit o la fallada una vegada, fins i tot si es reconnecta l’equip.

**Exemple.** Una missió mitjana en mode normal amb sis rondes, dues fallades i dos objectes anteriors dona (40 + 10) × 0,85 = 42,5%. Una tirada de 42,5 no guanya.

## 259 · Raresa un cop guanyat l’objecte

| Origen | Comú | Rar | Èpic | Llegendari |
|---|---:|---:|---:|---:|
| Missió fàcil | 60 | 30 | 9 | 1 |
| Missió mitjana | 40 | 35 | 20 | 5 |
| Missió difícil | 20 | 40 | 30 | 10 |
| Missió sorpresa | 25 | 35 | 30 | 10 |
| Esdeveniment | 45 | 35 | 15 | 5 |
| Situació ordinària | 50 | 30 | 17 | 3 |
| Opció secreta | 15 | 35 | 35 | 15 |
| Personatge o cau | 35 | 40 | 20 | 5 |
| Cap sense raresa fixada | 40 | 35 | 20 | 5 |

Pesos configurables. Excloure els objectes incompatibles i, en recompenses excepcionals marcades, els inferiors a èpic. Redistribuir proporcionalment entre rareses possibles. En regals, triar primer el grup de preferits del remitent amb un 70% o la resta amb un 30%. Si un grup queda buit, usar l’altre. Després ponderar les rareses disponibles dins del grup. Això prioritza la preferència i pot canviar els percentatges finals de raresa. En les altres vies, sortejar primer la raresa. A igual raresa escollir la preferència de la carta si és possible, o un objecte uniforme de la llista compatible.

## 260–261 · Entrega i privacitat

Missions i globals a la resolució. Individuals quan es valida la resposta. Esdeveniments a la pausa després de verificar els requisits. Regals per missatge privat d’Arrels Social. Entregues manuals en el moment triat pels caps. En l’última ronda oferir només efectes immediats utilitzables abans del tancament de creació. Després no s’admeten noves entregues, ni a la gala. Si un objecte ja no serveix, tornar a triar entre els útils sense repetir el sorteig d’obtenció.

Obrir una caixa animada segons la raresa amb opció de saltar-la, missatge del remitent i animació pròpia per als llegendaris. L’inventari és privat. Anunciar l’ús públic dels objectes i l’obtenció dels llegendaris sense revelar objectes de previsió ni informació privilegiada. Una animació repetida no concedeix res. Màxim una activació manual per ronda, independent del límit d’obtenció.

## Contrast de la fórmula

[Simulador reproduïble](../../scripts/simula-objectes.ts) · Executar `node scripts/simula-objectes.ts` des de l’arrel del projecte.

100.000 recorreguts per fila, sis rondes normals, cinc intervals amb el 60% de notícia i el 20% de recompensa si apareix. Les oportunitats de missió, carta i regal s’assignen a l’atzar entre les cinc primeres rondes, amb bases del 40%, 25% i 15%. Sense concessions manuals. S’assumeix que l’equip és elegible en cada notícia i disposa d’objectes compatibles.

| Missions / cartes / regals elegibles | Mitjana | Cap objecte | Dos o tres |
|---|---:|---:|---:|
| 1 / 1 / 1 | 1,82 | 0,54% | 59,67% |
| 3 / 2 / 2 | 2,89 | 0% | 69,36% |
| 5 / 3 / 3 | 3,76 | 0% | 38,16% |

Són escenaris de prova de la fórmula. No simulen la selecció real de cartes ni les decisions dels jugadors. En el pilot cal registrar oportunitats útils i regals concedits per via, sobretot quan els equips tenen poca activitat.
