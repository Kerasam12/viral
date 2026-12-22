# Fita 9 · Narrativa i equilibri

[Guia ràpida](GUIA-RAPIDA.md) · [Informe de simulació](EQUILIBRI.md) · [Regles dels comptes ficticis](FITA-8.md)

## Com es juga

Trieu de 5 a 8 rondes. En començar a crear contingut o en arribar a la gala, obriu **Què ha passat després?** quan aparegui. Cada notícia identifica el canal, la ronda d’origen i els punts de popularitat que ha guanyat o perdut. Per exemple, si un equip publica la guia de devolucions de l’esmorzar, pot ser que la ràdio se’n faci ressò dues rondes després.

Els caps no han de configurar ni puntuar aquests seguiments. Un personatge pot recuperar una notícia al mur si té el compte disponible. ArrelsLive mostra els desenllaços de gala. El mode curt de 2 a 4 rondes manté les regles anteriors.

## Quines decisions tornen

En tancar el mur, el motor considera com a màxim un primer seguiment per equip. Cal una principal visible amb decisió. Les 18 alternatives per manca de saldo ara expliquen una acció concreta. Fer servir una alternativa no acredita el pagament de l’opció original.

| Decisió original | Probabilitat | Popularitat |
|---|---:|---:|
| G14 A o B, G49 C | 20 % | +2 |
| G05 B, G17 A, G23 A, G42 B | 40 % | +2 |
| G14 C | 40 % | −2 |
| G35 A | 70 % | −2 |

A qualsevol global, una peça visible amb viralitat negativa o amb etiquetes que generen polèmica té prioritat sobre la taula. La probabilitat de perdre 2 punts és del 15 % per etiquetes o ×2, del 30 % per ×5 i del 50 % per ×10. Si coincideixen diversos casos s’aplica el multiplicador negatiu més alt.

El retard és d’una ronda el 50 % de les vegades, de dues el 35 % i de tres el 15 %. Un primer desenllaç abans de la gala té un 20 % de probabilitat de generar una darrera menció de +1. A la gala es resolen una sola vegada els seguiments pendents que han superat la tirada, abans dels premis i del desempat. La popularitat es limita a 0–100. El motor mostra el canvi efectiu, sense tornar a pagar campanyes ni concedir missions automàtiques.

La llavor, la ronda, la carta, l’equip i el pas de la història determinen les tirades. La sala conserva també els intents fallits. Les vistes públiques només reben els desenllaços actuals. Reconnectar-se no repeteix l’efecte.

## Què ens diu la simulació

Executeu `npm run equilibri` per regenerar [les taules](EQUILIBRI.md). Són 432 partides amb una mateixa política per sala i 324 més on només canvia la preferència d’un equip. Les decisions mixtes donen 3,72, 3,91 i 4,28 missions per equip en 5, 6 i 8 rondes. En les comparacions individuals hi ha 319 empats, 1 millora i 4 retrocessos.

Conservem els pesos de missions. Cap lletra mostra un avantatge consistent en aquesta mostra. El resultat també indica que canviar de lletra tot sol mou poc el recompte de missions. Amb 8 rondes i decisions mixtes, Gamer arriba a 4,63 missions i Foodie a 4,06. Convé observar aquests dos perfils i la baixa freqüència de crisis en una partida real abans de canviar-ne la dificultat.

Per a l’assaig presencial, proveu sis rondes amb vuit equips. Demaneu a dos equips que expliquin quin fet anterior ha provocat un canvi. Comproveu la lectura de la gala al projector i anoteu les missions, les crisis i el temps de valoració. Les simulacions no mesuren la comprensió dels participants ni la cobertura wifi del local.
