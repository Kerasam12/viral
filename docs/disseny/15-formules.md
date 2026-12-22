# 15 · Fórmules de simulació

> **Pilot de la fita 4** · Vegeu [les regles implementades](../PUBLIC-I-BALANC.md) i [la simulació](../BALANC.md). El pilot conserva el 86% de popularitat, pondera totes les visualitzacions de la ronda i utilitza dues etiquetes per a la gala. Aquest capítol conserva el disseny de referència.

[Índex](README.md) · [Estadístiques](03-estadistiques.md) · [Crisis](16-crisis.md)

## Decisions 23–28 confirmades

L’abast varia lleugerament a l’atzar i admet pics virals positius i negatius. La qualitat determina un percentatge de likes entre l’1% i el 20%. Amb 10.000 seguidors i una nota de 10, el guany ordinari és de 2.000 seguidors. El perfil determina el pes dels patrocinadors. Totes les interaccions augmenten la popularitat, independentment del to.

La credibilitat modifica els patrocinis ordinaris i la salut mental baixa redueix el rendiment. Vegeu les [regles 29–34](16-crisis.md) per als modificadors i les excepcions.

Descomptar les compres una sola vegada en confirmar-les. Activar els efectes a la ronda següent abans de fixar S. Consultar els [modificadors de la botiga](17-botiga.md) abans de calcular l’abast, els likes i el desgast.

## Qualitat confirmada de cada publicació

Dos caps diferents triats a l’atzar puntuen de l’1 al 10. Aplicar Q = (nota 1 + nota 2) / 2 sense arrodonir. Si manca una nota, Q queda pendent. Amb un 7 i un 8 s’aplica 7,5. El rang matemàtic del simulador inclou el zero, però cap cap pot puntuar amb zero.

## Efectes socials · 131–138

Aplicar les [regles col·lectives](25-efectes-collectius.md) abans de liquidar. Distingir les modificacions d’abast, els likes nous afectats per saturació i els canvis de barres. Conservar les notes de qualitat independents de la classificació de l’estratègia.

## Fórmules proposades per al pilot

Els valors anteriors són requisits. Les corbes, tarifes, probabilitats i altres coeficients que segueixen encara són ajustables. Partim de S seguidors, P de popularitat, T de polèmica i Q de qualitat entre 0 i 10. Fem servir l’estat anterior a la ronda. L’abast és un càlcul intermedi.

| Pas | Càlcul proposat |
|---|---|
| Visualitzacions A | (1.000 + 0,40 × S) × (1 + P/100 + T/200) × variació × multiplicador viral |
| Likes nous L | A × (0,01 + 0,019 × Q) |
| Popularitat | 0,90 × P + 100 × L/A + 4 × I + impacte mediàtic de la carta |
| Canvi ordinari de seguidors | 2.000 × √((S + 1.000) / 11.000) × (Q − 5) / 5 |
| Ingressos | a × S + b × L + import net de les campanyes complertes + saldo de la carta |

- **Atzar.** Provar una variació uniforme de 0,90 a 1,10. Desar el sorteig per publicació i reutilitzar-lo si es repeteix la petició. Un sol resultat viral per peça, ordinari, positiu o negatiu.
- **Viralitat.** Provar ×1 en una peça ordinària i ×2, ×5 o ×10 en tots dos tipus de viralitat. Una peça negativa pot tenir molt abast. Proposem distingir-la amb polèmica i pèrdua de confiança si correspon al contingut. Prevalen les [probabilitats i els efectes confirmats](37-viralitat.md). Evitar recompensar o penalitzar dues vegades el mateix fet.
- **Interaccions.** I és el nombre d’interaccions vàlides dels rivals dividit pel nombre de rivals habilitats. Si no n’hi ha cap, I val 0. Tots els tipus hi sumen, sense convertir-se en likes. Per evitar enviaments repetits, comptar una sola reacció per rival i peça, i comptar cada menció o col·laboració vàlida una vegada.
- **Perfils.** Com a exemple, a = 0,005 €, b = 0,10 € i c = 1 per a un perfil neutre. Un perfil comercial podria tenir c = 1,5 i un d’independent c = 0,5. El preu de l’[oferta privada](19-campanyes.md) ja incorpora aquests factors. Comptar-lo una sola vegada i restar imprevistos i penalitzacions en liquidar. Falta equilibrar les tarifes.
- **Límits.** Excepte els diners, arrodonir cada resultat final a l’enter més proper, amb els mitjos allunyant-se de zero. Les barres es mantenen entre 0 i 100. Els seguidors i el saldo no poden ser negatius. Afegir els efectes de carta i de crisi després del càlcul ordinari.
- **Absències.** Sense peça, ometre L/A i el canvi de seguidors per qualitat. Si falta Q, deixar la peça pendent de revisió. No assignar-li un 0 ni fer servir la nota de missió. Vegeu [avaluació manual](08-avaluacio.md).

## Liquidació

Al saldo disponible, sumar els ingressos i restar el [cost de vida](18-economia.md) de 1.000 € + 2 € per mil seguidors en el pilot. Els ingressos de comunitat i el cost usen els mateixos seguidors inicials. Liquidar els euros en cèntims i aplicar el límit de zero al final. No restar de nou les compres.

## Exemple verificable

Canal amb 10.000 seguidors, 60 de popularitat, 40 de polèmica i 800 €. Hi ha dues interaccions de quatre rivals. Perfil neutre, salut mental alta, variació ×1, sense viralitat ni imports de carta o contracte. L’abast és de 9.000 visualitzacions i el cost de vida és de 420 € en tots els casos.

| Nota | Taxa | Likes nous | Popularitat final | Seguidors finals | Saldo final |
|---|---|---|---|---|---|
| 2 | 4,8% | 432 | 61 | 8.800 | 473,20 € |
| 5 | 10,5% | 945 | 67 | 10.000 | 524,50 € |
| 8 | 16,2% | 1.458 | 72 | 11.200 | 575,80 € |
| 10 | 20% | 1.800 | 76 | 12.000 | 610,00 € |

Amb un 8 i sense interaccions, conserva els 1.458 likes i acaba amb 70 de popularitat. Una crítica addicional augmenta la popularitat calculada, amb el límit de 100. La taxa de likes és independent de l’abast. Per això, un pic viral només altera la popularitat si també canvien les interaccions o l’impacte mediàtic.

Les [col·laboracions](05-interaccions.md) reparteixen el benefici proporcionalment als seguidors inicials. Agregar les peces abans de cobrar un únic cost de vida, calcular el decaïment de popularitat i resoldre les crisis. El recompte de reaccions dels equips es manté separat dels likes simulats.

## Decisions 181–195

[Avaluació ràpida de les publicacions](36-avaluacio-publicacions.md). Les etiquetes tenen un pes independent de Q. Consulteu les [taules aprovades](37-viralitat.md) i la [fórmula amb els paràmetres de prova](38-calcul-viralitat.md).
