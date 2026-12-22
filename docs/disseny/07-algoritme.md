# 07 · Audiència i popularitat

[Índex del disseny](README.md)

## Base confirmada

L’audiència fictícia i la nota de qualitat de la peça generen likes. La popularitat perd una proporció del valor actual cada ronda i es recalcula amb activitat recent.

La polèmica baixa 10 punts per ronda, 20 punts addicionals si un altre equip genera una polèmica més important i també es pot reduir amb accions reparadores. Els canvis de seguidors són equilibrats en rondes normals, amb creixement relatiu més difícil per als canals grans i excepcions virals.

L’abast té un petit component aleatori. Una peça pot esdevenir viral en sentit positiu o negatiu. La qualitat determina entre l’1% i el 20% de likes. Totes les interaccions augmenten la popularitat.

## Proposta per al primer pilot

Vegeu les [fórmules i l’exemple complet](15-formules.md).

Calcular l’audiència inicial amb l’estat anterior. Incorporar la qualitat de la peça una sola vegada. Usar els nous likes per actualitzar la popularitat que servirà a la ronda següent. Així s’evita que una peça es faci créixer a si mateixa indefinidament.

## Decisió de pilot

Fer servir els [valors de simulació](15-formules.md) i el [càlcul viral](38-calcul-viralitat.md). Cada peça es liquida una vegada. El mur pot mantenir-la visible sense tornar a pagar ingressos.

## Mur mixt d’Arrels Social

El mur mixt combina publicacions públiques no retirades d’ArrelsX, ArrelsGram i ArrelsTok. **Inici** obre el mur en ordre cronològic, amb la publicació més nova primer. Per activar la selecció per actualitat, popularitat, viralitat i atzar, obriu **Filtres i ordre** i trieu **Per a tu**. Els filtres de secció mantenen l’ordre relatiu. Les històries tenen una vista pròpia i continuen disponibles al canal dels autors. El mur exclou històries caducades, peces retirades i esborranys.

**Pesos proposats.** 40% actualitat, 25% popularitat, 25% viralitat i 10% atzar. Els quatre factors es normalitzen de 0 a 1. L’actualitat és 1 a la ronda actual, 0,5 a l’anterior i 0 abans. La popularitat és el percentatge dividit per 100. La viralitat és 1 si la peça és viral en qualsevol sentit i 0 si no. Desar el sorteig per ronda i peça per mantenir l’ordre en recarregar. En empat, primer la publicació més recent.
