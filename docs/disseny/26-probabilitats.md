# 26 · Probabilitats i conseqüències retardades

> [Fita 9 · Narrativa i equilibri](../FITA-9.md) · En partides de 5 a 8 rondes, obriu **Què ha passat després?** per veure com repercuteixen les decisions anteriors. Els caps no han de fer cap pas extra.

[Índex](README.md) · [Rondes](02-rondes.md) · [Efectes col·lectius](25-efectes-collectius.md) · [Gala](10-gales.md)

## 139-C i 139.1-A · Situacions individuals

Fer un sorteig independent del **25% per equip i ronda**. Sense topall per partida ni descans obligatori entre sortejos. Un equip pot rebre situacions consecutives. No aplicar modificadors per estadístiques o historial. Respectar les excepcions de [recuperació conjunta](16-crisis.md). Separar aquest sorteig de les ofertes comercials i dels seguiments narratius.

El [catàleg individual](34-individuals.md) diferencia les candidates autònomes i les que exigeixen una opció global executada pel mateix equip. En aquestes últimes, verificar l’antecedent i descartar continuacions incompatibles amb la global actual. Rebre una carta o preparar un esborrany no equival a haver executat una decisió.

Amb vuit equips elegibles s’esperen dues situacions per ronda. La probabilitat que no en surti cap és 0,75⁸ ≈ 10%. En sis rondes un equip elegible cada vegada en rep 1,5 de mitjana. No forçar una quota per assolir la mitjana.

## 140-C · Sorpreses

Dels [20 esdeveniments](35-esdeveniments.md), 17 són autònoms. E01, E02 i E03 exigeixen una opció executada en la ronda que acaba de tancar-se. El requisit modifica la llista de candidates i no genera cap sorteig addicional.

Fer un sorteig del **60% per interval entre rondes**. Amb sis rondes hi ha cinc intervals i s’esperen tres sorpreses. Mai introduir-les durant els quatre minuts de creació. Proposta de pilot: una sorpresa aleatòria com a màxim per interval. Una conseqüència ja compromesa no desapareix si el sorteig falla.

## 141-E i 141.1-B · Efecte dominó

La probabilitat depèn de la gravetat de l’acció. El límit és de **dues conseqüències encadenades** després del fet inicial. Si A provoca una resposta de B i aquesta genera una situació per a C, la cadena s’acaba en C. Conservar l’identificador del fet inicial i la profunditat en reprendre la partida. No generar cap pas sense destinatari vàlid.

| Gravetat | Probabilitat proposada |
|---|---:|
| Menció crítica | 20% |
| Crítica pública | 40% |
| Acusació directa | 70% |
| Traïció | 80% |
| Escàndol greu | 100% |

## 142-C i 142.1-C · Retard i final

Quan una conseqüència sigui retardada, fer un sol sorteig. Per a un enter uniforme de 0 a 99, els valors 0–49 indiquen **una ronda després (50%)**, 50–84 **dues rondes després (35%)** i 85–99 **tres rondes després (15%)**.

Si el venciment supera l’última ronda, conservar la conseqüència per a la gala final. No escurçar el retard ni repetir el sorteig. En una partida de sis rondes, una decisió de la cinquena amb retard d’una ronda es resol a la sisena. Si el retard és de dues o tres, es resol a la gala.

A la gala, revelar les conseqüències pendents i aplicar-les **abans de congelar el resultat**. Mostrar només la part pública a ArrelsLive. Els caps comproven les missions afectades segons els criteris i límits vigents. No obrir una ronda extra ni donar una missió automàtica. Aplicar els premis que comptin per al desempat, tancar el marcador i determinar la victòria per missions i després per estadístiques.

## Proves per a OpenCode

Desar cada sorteig amb partida, ronda, causa i destinatari. Verificar els extrems 49/50 i 84/85, dues rondes individuals consecutives, una partida d’una sola ronda sense intervals, el bloqueig del tercer salt i una gala repetida que no duplica efectes. Una reconnexió no recalcula cap sorteig.

## [Viralitat · 196–210](37-viralitat.md)

Les etiquetes negatives poden generar conseqüències retardades i la viralitat negativa pot desencadenar una crisi individual. El seguiment no substitueix el sorteig ordinari.

## [Objectes especials · 251](41-obtencio-objectes.md)

Els [percentatges per via](41-obtencio-objectes.md) i els ajustos de la recompensa no canvien els sortejos narratius.
