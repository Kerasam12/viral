# 04 · Victòria per missions

[Índex](README.md) · [Fitxes i comprovació de missions](09-perfils.md)

## Regla confirmada

Guanya l’equip que ha completat més missions assignades. Cada missió completada compta una vegada. En cas d’empat, guanya qui té el nombre més gran d’estadístiques superiors entre els equips empatats. Els diners i els premis són dues de les vuit estadístiques. Es compara el saldo després de les compres, sense afegir el valor dels accessoris. La suma antiga del simulador deixa de determinar la victòria.

## Ordre de desempat

1. Revelar i liquidar una vegada les [conseqüències pendents](26-probabilitats.md) a la gala final. Tancar la revisió de missions i adjudicar els premis que comptin per al desempat. Només llavors congelar el marcador.
2. Seleccionar només els equips que tenen el màxim de missions. Si en queda un, ja ha guanyat.
3. Comparar per separat seguidors, likes, diners, premis, popularitat, credibilitat, salut mental i polèmica entre els finalistes. Comptar un punt per cada màxim únic, independentment de la magnitud de la diferència. La polèmica també la guanya qui té el valor més alt.
4. Proposta pendent de validació: si diversos equips comparteixen el màxim en una estadística, ningú hi suma. Si encara hi ha empat, **els altres equips voten** entre els finalistes que continuen empatats.
5. Calcular el desempat al servidor. En públic, mostrar el resultat agregat sense exposar valors privats ni el contingut de les missions.

## Exemple per comprovar el motor

Els equips A i B han completat quatre missions. C n’ha fet tres i queda fora del desempat, encara que tingui més seguidors que tots dos.

| Indicador | A | B | Punt proposat |
|---|---:|---:|---|
| Seguidors | 21.000 | 35.000 | B |
| Likes | 7.000 | 6.000 | A |
| Diners | 800 € | 2.000 € | B |
| Premis | 1 | 1 | Cap |
| Popularitat | 63 | 60 | A |
| Credibilitat | 76 | 40 | A |
| Salut mental | 70 | 55 | A |
| Polèmica | 10 | 50 | B |

A guanya per 4 indicadors a 3. Si B hagués completat cinc missions, guanyaria directament. Una missió validada dues vegades ha de continuar comptant una sola vegada.

## Votació final

Proposta de funcionament: un vot privat per equip que no sigui finalista, inclosos els eliminats en comparar les estadístiques. Guanya el finalista amb més vots. En el pilot, compartir la victòria si torna a haver-hi empat o no hi ha votants.

Exemple: A i B guanyen quatre estadístiques cadascun. C, D i E voten. Amb dos vots per a B i un per a A, guanya B. Els likes de les publicacions no fan de paperetes.

## Premis i victòria

Els [tres guardons](39-guardons.md) es resolen una vegada abans del desempat. «El més ric» no revela el saldo i «Influencer de l’any» no assigna la victòria general. Cada cap té un vot als premis. La votació entre equips descrita més amunt només correspon al desempat general.
