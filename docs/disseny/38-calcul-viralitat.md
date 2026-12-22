# 38 · Càlcul de viralitat · Decisions 211–220

> [Fita 9 · Narrativa i equilibri](../FITA-9.md) · En partides de 5 a 8 rondes, obriu **Què ha passat després?** per veure com repercuteixen les decisions anteriors. Els caps no han de fer cap pas extra.

> [Fita 7 · Panell dels caps i ArrelsLive](../FITA-7.md) · Aquesta fitxa inclou propostes futures. La guia de la fita diferencia les funcions del pilot de les ampliacions pendents.

> **Pilot de la fita 4** · Vegeu [les regles implementades](../PUBLIC-I-BALANC.md) i [la simulació](../BALANC.md). Aquella versió conservava el 86% de popularitat i utilitzava dues etiquetes per a la gala. La fita 7 n’ofereix deu per a la revisió. Aquest capítol conserva el disseny de referència.

> [Coautoria i republicacions al pilot](../COAUTORIA-I-REPUBLICACIONS.md) · La peça compartida parteix de l’abast de qui l’envia i reparteix l’audiència entre els dos canals. Cada republicació vigent compta com a senyal positiu de l’original.

[Índex](README.md) · [Regles confirmades i taules](37-viralitat.md) · [Economia](18-economia.md)

**Recomanacions acceptades.** 211-C, 211.1-B, 212-A i E, 213.2-A, D i E, 213.5-D i E, 214-A i E, 215.1-C i F, 215.2-B, 216-A a E, 218.2-A, D i E i 219.2-C a F.

**Valors provisionals.** Les opcions sense recomanació inequívoca (213.1, 213.3, 213.4, 214.3, 217, 218.1, 219.1, 219.3, 219.4 i 220) mantenen la proposta de prova. Els nous coeficients de comunicats, tendències, exclusivitat, desmonetització i marques també són ajustables. No tractar aquests paràmetres com a decisions tancades.

 Treballar en punts percentuals fins al sorteig. No arrodonir els resultats intermedis.

## 211 · Moment i ordre

Tancar les interaccions quan acabi el seu període, esperar les dues notes i congelar l’estat anterior de cada canal. Prioritzar les principals i després les secundàries per ordre de publicació del servidor, amb l’identificador com a desempat. Una peça compartida es resol una vegada. Per als factors propis de cada equip, calcular les probabilitats individuals i fer-ne la mitjana abans del sorteig. Si és viral, compta per a tots dos. Les reaccions posteriors no reobren el resultat.

## 212 · Interaccions

Definir R com el nombre de rivals habilitats, excloent els coautors. Fer servir r = 7/R si R > 0 i r = 0 altrament. L, D, C i B compten equips diferents amb like, dislike, comentari o republicació vàlids. Només compta la reacció final. J val 1 en una col·laboració validada i 0 altrament.

- Social positiu = mínim(25, r × (2L + C + 4B) + 5J).
- Social negatiu = mínim(25, r × (3D + C)).

Els dos límits de 25 pp són configurables. La col·laboració és una acció compartida única i manté el +5 independentment del nombre de rivals. Les reaccions especials del capítol 05 no es converteixen en likes o dislikes. No repetir cap bonificació de probabilitat sobre la mateixa acció.

## 213 · Perfil i context

| Factor | Aportació positiva | Aportació negativa |
|---|---:|---:|
| Popularitat P i polèmica T inicials | P/25 | T/10 |
| Vídeo curt | +3 | 0 |
| Mem o història | +2 | 0 |
| Fotografia o enquesta | +1 | 0 |
| Tuit o republicació | 0 | 0 |
| Accessori audiovisual actiu adequat | +2 com a màxim | 0 |
| Peça vinculada a l’especialització | +3 | 0 |
| Comunicat oficial | 0 | −2 de prova |
| Format en tendència durant la ronda | +3 de prova | 0 |
| Exclusivitat | Segons opció i rivals | Segons opció i rivals |

La col·laboració utilitza el format de la peça. Per a l’accessori, comptar càmera o trípode en vídeo, anell en fotografia i micròfon en vídeo conjunt. La coincidència de perfil prové dels perfils preferits de la campanya o d’una afinitat explícita de la carta. Si manca la dada, aplicar zero. L’exclusivitat només val per a la principal i no duplica un efecte viral explícit de la carta. «Original» continua reduint la saturació.

Els comunicats redueixen el risc negatiu. Anunciar la tendència abans de la creació i mantenir-la estable tota la ronda. Sense tendència, la bonificació és zero.

**Exclusivitat proporcional.** Només si l’equip és l’únic a triar l’opció, llegir el signe de l’efecte definit a la carta. Proposta de pilot per a cada signe habilitat: +8 × rivals amb una opció contrària / rivals amb decisió vàlida, en pp. Si no hi ha rivals vàlids o la carta no indica cap oposició, aplicar zero. No inferir que dues opcions diferents són contràries. Amb quatre rivals en contra de set, sumar 4,57 pp aproximadament al signe previst.

## 214 · Remuntada

L’ajuda és invisible als jugadors i al projector. S són els seguidors inicials, M la mitjana dels equips humans i N les rondes anteriors consecutives amb publicació vàlida sense viralitat de cap signe. Un descans o una suspensió conserva el comptador sense incrementar-lo. Una peça viral el reinicia en tancar la ronda.

- Canal petit = 6 × màxim(0, 1 − S/M). Si M = 0, usar 0.
- Ratxa = mínim(4, 2 × N).
- Ajuda positiva = mínim(10, canal petit + ratxa).

## 215 · Suma i límits

1. Sumar els pp positius i negatius de les etiquetes per separat. Si conjuntament superen 30, multiplicar tots dos per 30 dividit per la suma. Per exemple, +20 i +15 passen a +17,14 i +12,86 aproximadament.
2. Per a cada signe sumar base, tram de Q, etiquetes, interaccions, context i modificadors explícits compatibles. Afegir la remuntada només al positiu. Substituir cada total negatiu per zero.
3. Si la suma supera el límit configurable K (75 per defecte, entre 0 i 100), multiplicar tots dos per K dividit per la suma. Amb K = 75 queda almenys un 25% de resultat ordinari.
4. Multiplicar tots dos resultats per **0,5 elevat a n**, on n compta les peces virals prèvies de qualsevol signe del canal en aquesta ronda. Reiniciar n a zero a cada ronda. Amb dues peces virals prèvies queda un quart de cada probabilitat. Resoldre després la mitjana dels coautors, si escau.

## 216 · Sorteig reproduïble

Desar per partida, intent de ronda i peça un valor uniforme u entre 0 inclòs i 100 exclòs. Si u < p positiva, el resultat és positiu. Si no, i u < p positiva + p negativa, és negatiu. La resta és ordinari. Només en cas viral, un segon valor independent v determina ×2 si v < 70, ×5 si 70 ≤ v < 95 i ×10 altrament. Validar que els pesos configurats sumin 100. No repetir els sortejos en reconnectar o recalcular. L’atzar de l’abast entre ×0,90 i ×1,10 és independent.

**Intervenció dels caps.** Permetre forçar el signe, anul·lar la viralització o canviar la intensitat. Registrar cap, moment, peça, resultat original, canvi i motiu. Conservar els nombres sortejats. Abans de liquidar, recalcular les peces posteriors afectades amb els mateixos nombres i els comptadors corregits. Si la ronda ja està liquidada, seguir el procediment de reobertura del [panell](22-panell-caps.md) sense duplicar pagaments ni conseqüències.

## 217 · Seguidors en una crisi

Calcular el canvi viral sobre S, separat del canvi ordinari per Q. Si el signe és negatiu, proposar **ΔS = S × b × (T/50 − 1 + a)**. El valor b és 0,05, 0,10 o 0,20 segons la intensitat. El coeficient a és +0,25 per a humorista, gamer i criptobro, −0,25 per a activista, fitness i escolta, i 0 per als altres. És una hipòtesi d’equilibri revisable. Usar T anterior a la peça. Amb S = 20.000, T = 60 i ×5, els tres grups guanyen 900, perden 100 o guanyen 400 seguidors respectivament. Sumar els canvis al final i aplicar el mínim de zero.

## 218 · Monetització

Sigui m el multiplicador viral i L els likes finals. Els likes visibles es conserven. Els ingressos atribuïbles als likes són **b × L / √m**, amb b igual a la tarifa del perfil en euros per like. Respecte de la mateixa peça ordinària això equival a ×1,41, ×2,24 o ×3,16 aproximadament. En viralitat negativa, sortejar desmonetització amb un 10%, 25% o 50% respectivament. Augmentar el risc quan tots dos caps confirmen desinformació i quan la credibilitat inicial és baixa. Proposta de prova de +15 pp per desinformació i +10 pp si la credibilitat és inferior a 30, amb límit del 100%. Si s’activa, només aquest terme passa a zero. No afecta els imports per seguidors ni els contractes complerts.

## 219 · Marques i crisis

Aplicar al pròxim sorteig ordinari d’oferta +5, +10 o +20 pp per viralitat positiva i un risc del 10%, 25% o 50% de perdre el proper patrocini potencial per viralitat negativa. Aplicar només la intensitat màxima de cada signe per ronda. Primer sortejar l’oferta amb la probabilitat augmentada, limitada al 100%. Si surt, comprovar si la marca es retira abans d’emetre-la. Respectar la ronda garantida de risc alt, les ofertes guardades i els acords complerts.

**Retirada segons la intensitat.** A més de la possible retirada abans d’emetre la pròxima oferta, algunes marques responsables poden deixar d’oferir campanyes durant dues rondes i les controvertides guanyen pes. Proposta de prova per ×2, ×5 i ×10 respectivament: suspendre 0, 1 o 2 marques responsables disponibles i multiplicar el pes de les controvertides per 1,1, 1,3 o 1,5. Classificar les marques al catàleg abans d’aplicar-ho. No acumular multiplicadors per crisis simultànies ni revelar el risc a la bústia.

Si hi ha viralitat negativa, proposar una crisi privada amb probabilitat del 15%, 30% o 50%. Una etiqueta negativa confirmada sense viralitat dona un 15% de seguiment. Fer un únic sorteig per equip i ronda amb el risc més alt. Programar una conseqüència compatible per a la ronda següent segons el [capítol 26](26-probabilitats.md), sense saltar requisits narratius ni alterar el 25% ordinari de la bústia. Si no hi ha cap cas compatible, usar un avís privat informatiu. A la darrera ronda, traslladar el cas al debat sense exigir cap publicació nova.

## 220 · ArrelsLive

×2 genera una notícia lateral i entra al rànquing. ×5 hi afegeix avís als mòbils i reproducció durant els resultats. ×10 obre una presentació especial a pantalla completa durant els resultats. Distingir el signe amb text, icona i animació. Agrupar avisos coincidents. La moderació interromp la reproducció.

## Exemple de control

Vuit equips, tuit individual, S = M, P = 50, T = 20, Q = 8, sense ratxa, accessori, afinitat ni exclusivitat. Una marca de potencial viral, tres likes, dos comentaris de rivals diferents i un dislike.

- Positiva = 5 + 10 + 10 + (2 × 3 + 2) + 50/25 = **35%**.
- Negativa = 3 − 1 + (3 × 1 + 2) + 20/10 = **9%**.
- Ordinària = **56%**. Si ja hi ha hagut una viralització, passen a 17,5%, 4,5% i 78%. Després de dues, passen a 8,75%, 2,25% i 89%.
- Amb u = 35 i v = 70 surt negativa ×5. Amb u = 44 surt ordinària. Amb u = 12 i v = 96 surt positiva ×10.
