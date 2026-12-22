# 17 · Botiga Arrels

## Botiga sobre la partida

A la pantalla del mòbil principal, **Botiga** obre una finestra sobre la partida. Prem **Tanca** o **Esc** per recuperar l’esborrany. Es pot veure el saldo, els articles i l’inventari. El servidor descompta el preu en confirmar la compra i l’article entra en vigor a la ronda següent. Es compra durant la creació abans de confirmar o passar el torn, i han de quedar rondes per jugar. Cal tancar la botiga abans de canviar de rol. La partida compartida de `VIRAL.html` integra la botiga al seu torn.

Cada article té una il·lustració de píxel art pròpia. La finestra de la botiga i la versió portable comparteixen els [dibuixos SVG](../../src/app/shop-art.tsx), integrats al joc per funcionar sense connexions externes.

| Article | Preu fictici | Identificador per a la imatge |
|---|---:|---|
| Càmera Arrels Pro | 900 € | `camera` |
| Cotxe Arrels Turbo | 2.200 € | `cotxe` |
| Radar Arrels | 350 € | `radar1` |
| Radar Arrels Plus | 600 € | `radar2` |
| Anell de llum Arrels | 550 € | `llum` |
| Micròfon Arrels | 650 € | `micro` |
| Trípode Arrels | 700 € | `tripode` |
| Motxilla Arrels Duo | 500 € | `motxilla` |
| Auriculars Arrels | 450 € | `auriculars` |
| Gabinet Arrels | 800 € | `gabinet` |
| Agenda Arrels | 600 € | `agenda` |
| Cartell Arrels | 400 € | `cartell` |

Els objectes especials i els regals tenen el seu propi [catàleg](40-objectes.md).

[Índex](README.md) · [Diners i estadístiques](03-estadistiques.md) · [Catàleg JSON](../../content/botiga.json)

## Què s’ha acordat

Els equips poden gastar diners ficticis en accessoris que modifiquen estadístiques o concedeixen habilitats. Una càmera millora la qualitat dels vídeos. Un cotxe aporta seguidors al preu de més polèmica. Una compra pot mostrar les conseqüències exactes durant una o dues rondes. Les especialitzacions conserven les seves habilitats passives. No hi ha pagaments reals ni deute.

## Decisions 58–67

- Es pot comprar en qualsevol moment. El preu es descompta al moment i l’efecte comença a la ronda següent, també per als articles d’un sol ús. Abans de la primera ronda, l’activació correspon a la primera. Avisar quan ja no quedi cap ronda per gaudir de la compra.
- Es poden fer tantes compres com permeti el saldo. Si el preu és igual o superior al saldo disponible, es rebutja la compra. Les despeses ordinàries sí que poden portar a zero.
- Cada equip té accés al mateix catàleg sense estoc compartit. No hi ha venda, regal ni intercanvi entre equips.
- Màxim de tres permanents per canal, comptant els actius i els pendents. Temporals i articles d’un sol ús no ocupen places permanents.
- Els efectes de compra són vàlids per a les missions quan s’activen. Exemple: el cotxe pot completar una missió de guanyar seguidors. El cap comprova la fita i es manté el límit de dues missions per ronda.
- Les rareses són comú, rar, èpic i llegendari. Els [vint especials i cinc variants](40-objectes.md) segueixen les [regles d’obtenció durant la partida](41-obtencio-objectes.md). La gala final no activa objectes jugables. Cap té preu ni botó de compra.

## Catàleg ordinari

Els preus, efectes numèrics i la categoria concreta de cada article són ajustables.

| Article | Raresa | Preu | Durada | Efecte |
|---|---|---:|---|---|
| Càmera Arrels Pro | rar | 900 € | permanent | Vídeos amb +1 de qualitat efectiva per als likes, fins a 10. |
| Cotxe Arrels Turbo | llegendari | 2200 € | un sol ús | Guanya 2.000 seguidors i suma 15 punts de polèmica. |
| Radar Arrels | comú | 350 € | 1 ronda | Mostra les xifres exactes de les opcions durant la pròxima ronda. |
| Radar Arrels Plus | èpic | 600 € | 2 rondes | Mostra les xifres exactes de les opcions durant les dues pròximes rondes. |
| Anell de llum Arrels | rar | 550 € | permanent | Augmenta un 12% l’abast de les fotografies. |
| Micròfon Arrels | rar | 650 € | permanent | Augmenta un 20% l’abast dels vídeos en col·laboració. |
| Trípode Arrels | rar | 700 € | permanent | Redueix en 2 punts el desgast per vídeo. Mínim d’1 punt per vídeo. |
| Motxilla Arrels Duo | rar | 500 € | 2 rondes | Una col·laboració validada aporta 4 punts extra de popularitat, com a màxim un cop per ronda. |
| Auriculars Arrels | comú | 450 € | un sol ús | Recupera 12 punts de salut mental, fins a 100. |
| Gabinet Arrels | èpic | 800 € | 2 rondes | Redueix un 30% els augments de polèmica provocats per cartes. |
| Agenda Arrels | rar | 600 € | 2 rondes | Augmenta un 20% els ingressos dels patrocinis ordinaris. |
| Cartell Arrels | comú | 400 € | 1 ronda | Augmenta un 25% l’abast de la pròxima publicació ordinària de la ronda. |

## Aplicació dels efectes

- **Càmera.** Un 7 es converteix en 8 només per calcular els likes del vídeo. Amb 10.000 visualitzacions, passen de 1.430 a 1.620. La nota dels caps, les missions creatives i les valoracions de disculpes o anuncis de rescat es mantenen intactes.
- **Cotxe.** Amb 2.800 € i 23.000 seguidors, el saldo passa ara a 600 €. A l’inici de la ronda següent s’afegeixen 2.000 seguidors i 15 punts de polèmica una sola vegada. Els 25.000 seguidors entren en el càlcul d’ingressos i cost de vida de la nova ronda.
- **Radar.** Una compra durant la segona ronda activa la previsió a la tercera. La versió Plus cobreix també la quarta. Vegeu [què es pot revelar](11-narrativa.md).
- **Inventari.** Proposem posar en cua les durades de temporals idèntics, sense multiplicar el mateix efecte. Cada còpia d’un sol ús s’aplica una vegada. Abans de substituir un permanent quan ja hi ha tres places ocupades, demanar confirmació sense reemborsament. Aquesta política de substitució queda pendent de validar.

## Rebut i seguretat

Mostrar en privat el saldo abans i després de pagar, el [cost de vida estimat](18-economia.md) i la ronda d’activació. L’equip pot gastar mentre quedi saldo positiu encara que hi hagi risc de crisi al tancament. Comprovar preu, saldo i places al servidor. Guardar identificador de compra i ronda d’activació en una sola transacció. Repetir una petició no pot generar un segon càrrec. En el canvi de ronda, el servidor fixa si la confirmació ha entrat abans o després del tancament.
