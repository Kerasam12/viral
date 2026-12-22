# 18 · Cost de vida i campanyes

[Índex](README.md) · [Fórmules](15-formules.md) · [Botiga](17-botiga.md)

## Regla de joc

Tots els equips paguen cada ronda una despesa de manteniment que puja amb la comunitat. A igualtat de la resta de condicions, guanyar seguidors millora sempre el resultat econòmic abans d’arrodonir. Per això la tarifa variable de despesa ha de ser inferior a la tarifa d’ingrés per seguidor en tots els perfils.

## Tarifes proposades per al pilot

- Cost de vida = 1.000 € + 2 € per cada 1.000 seguidors, amb fraccions proporcionals.
- Ingrés de comunitat = 5 € per cada 1.000 seguidors.
- Ingrés ordinari per likes = 0,10 € per like nou. El Criptobro en cobra 0,12 €.
- Balanç de la ronda = ingressos de comunitat + likes + campanyes netes + altres canvis de carta − imprevistos − penalitzacions − cost de vida.
- Saldo final = màxim entre zero i el saldo disponible més el balanç. Els preus ja pagats no es tornen a restar.

Cada 1.000 seguidors més deixen 3 € nets addicionals, fins i tot abans de considerar l’abast. A 30.000 seguidors, el cost és de 460 € i la comunitat aporta 150 €. Calen 3.100 likes per cobrir la diferència sense patrocinis, o una campanya que aporti els euros restants. Un canal amb 50.000 seguidors només necessita 2.500 likes en les mateixes condicions.

## Quan es cobra

1. Obrir la ronda, activar l’inventari pendent i fixar els seguidors de referència per a ingressos i despeses. Els guanys de la nova publicació repercuteixen en la següent ronda.
2. Mostrar el cost previst al mòbil de l’equip. En confirmar una compra, cobrar-la al moment i exigir saldo positiu. El cost previst és informatiu.
3. En tancar la ronda, liquidar un cop per equip i ronda, inclosos descansos i sancions. Mantenir l’ingrés de comunitat encara que no hi hagi peça. Desglossar els conceptes en privat. Sense publicació, no hi ha ingressos per likes nous. Una segona publicació no duplica el cost ni l’ingrés de comunitat.
4. Si el balanç deixa el saldo a zero, activar la [crisi econòmica](16-crisis.md). Si ja estava oberta, no duplicar-la. Cal desar els resultats al servidor amb una clau única de partida, ronda i equip.

Es treballa en cèntims. Per evitar que els arrodoniments penalitzin un seguidor extra, es calcula el net de comunitat arrodonit i se’n deriva l’ingrés brut sumant-hi la part variable arrodonida.

## Comparació de sis rondes

Executa `npm run economia`. La prova manté els seguidors inicials i 1.000 likes nous a cada ronda. Compara cap contracte amb una campanya a la tercera ronda que ja aporta 600 € després dels modificadors. Sense compres, sancions ni altres esdeveniments. És una comparació de tarifes, no una predicció del resultat de la partida.

| Canal | Saldo inicial | Cost per ronda | Balanç per ronda sense campanya | Final sense campanya | Final amb una campanya |
|---|---:|---:|---:|---:|---:|
| Gamer | 1.800 | 472 | −192 | 648 | 1.248 |
| Humorista | 1.200 | 478 | −183 | 102 | 702 |
| Activista | 1.400 | 436 | −246 | 0 | 524 |
| Fitness | 2.600 | 454 | −219 | 1.286 | 1.886 |
| Foodie | 3.100 | 458 | −213 | 1.822 | 2.422 |
| Criptobro | 4.600 | 446 | −211 | 3.334 | 3.934 |
| Cantant | 1.900 | 484 | −174 | 856 | 1.456 |
| Escolta | 1.700 | 442 | −237 | 278 | 878 |
| Misteriós | 2.200 | 462 | −207 | 958 | 1.558 |

Imports en euros ficticis. L’Activista té 170 € després de cinc rondes sense campanyes i entra en crisi a la sisena. Una campanya neta de 600 € a la tercera evita el zero als nou equips en aquesta simulació. Els imprevistos i les compres poden avançar una crisi.

## Imprevistos i balanç privat

Proposta de prova: 20% de probabilitat d’una despesa per equip i ronda. Reparació de material (60 €), viatge a una gala (80 €), comissió (100 €), pantalla trencada (120 €) o drets musicals (150 €). Sortejar una vegada i registrar el concepte. Descomptar-lo també si no hi ha campanya. No duplicar una despesa ja prevista a la carta.

El [resum interactiu](../../resum.html) permet alternar compliment i incompliment. En la web, separar els canvis econòmics per concepte, identificar l’imprevist i mostrar el saldo inicial i final. Les quatre barres percentuals mostren valor anterior i nou amb la mateixa escala. Els seguidors, els likes, els diners i els premis es presenten com a quantitats. Només el canal i els caps poden veure el desglossament complet.

## Simulació amb el nou cost de vida

Amb 2.000 partides de sis rondes i vuit equips per escenari, el saldo mitjà final és de 3.496 € amb l’estratègia habitual del simulador i de 863 € sense acceptar campanyes. El 27,03% i el 81,41% dels equips, respectivament, acaben almenys una ronda a zero. La segona ronda concentra el risc més alt amb l’estratègia habitual, amb un 10,70%.

Per repetir els dos escenaris, executa `npm run simula:partida -- --economia` i `npm run simula:partida -- --economia --sense-campanyes`.
