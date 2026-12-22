# Balanç de VIRAL! · Fita 4

Informe reproduïble amb `npm run balanc` i llavor 18122026. No modifica el catàleg ni els pesos.

## Opcions que dominen les altres

Per a cada carta del pilot es comparen A, B i C amb les mateixes tirades. Hi ha 9 perfils, notes 3, 6 i 9 i quatre patrons de tres rivals (AAA, BBB, CCC i ABC). Són 108 contextos per carta, 12636 resolucions en total. S’aplica l’alternativa prevista quan no es compleix un requisit.

Una opció domina una altra quan iguala o millora els set indicadors de ronda i en millora almenys un. El primer criteri usa la polèmica alta com al desempat. El segon afavoreix evitar-la. Els premis encara no s’han atorgat. Dominar en aquesta mostra no garanteix completar més missions ni guanyar la partida.

- Domini sobre les altres dues en els 108 contextos segons el desempat — Cap.
- Domini sobre les altres dues si es minimitza la polèmica — Cap.
- Parelles amb domini constant segons el desempat — G17 A > C, G19 A > B, G27 A > C, G44 C > B.

## Comparació amb decisions idèntiques

150 partides simulades de sis rondes amb nou perfils cadascuna. G14 primer i cinc cartes sense repetició. Una principal de text per canal, opció uniforme i dues notes independents de 4 a 9. Cada rival té un 25% de probabilitat de reaccionar uniformement entre set reaccions i un 10% de comentar. Cada variant comparteix notes, decisions i variació d’abast. La referència desactiva viralitat i interaccions. La segona variant aïlla la viralitat sense intervenció de rivals. Les dues darreres comparen retenir un 90% o un 86% de la popularitat anterior, sense canviar les accions.

| Variant | Likes nous | Δ seguidors | Saldo final € | Acaben a 0 € | Rondes amb popularitat 100 | Viral + | Viral − |
|---|---:|---:|---:|---:|---:|---:|---:|
| Referència | 20836 | 6213 | 2202 | 2,1% | 15,6% | 0,0% | 0,0% |
| Viralitat | 31196 | 10480 | 2604 | 1,3% | 24,0% | 14,3% | 4,6% |
| Viralitat i mur · 90% | 33933 | 10864 | 2742 | 1,0% | 35,4% | 16,0% | 6,4% |
| Pilot actual · 86% | 32978 | 10804 | 2674 | 1,2% | 13,5% | 15,8% | 6,4% |

Les tres primeres columnes són mitjanes per equip després de sis rondes. Les taxes de viralitat són per peça. No hi ha objectes, campanyes, descansos ni suspensions en la simulació. Arribar a saldo zero no atura el pilot. No es modelen missions manuals ni la probabilitat de victòria.

### Per perfil amb el mur actiu

| Perfil | Likes nous | Δ seguidors | Saldo final € | Acaben a 0 € | Rondes amb popularitat 100 | Viral + | Viral − |
|---|---:|---:|---:|---:|---:|---:|---:|
| Gamer | 37527 | 12063 | 2683 | 0,0% | 12,8% | 15,2% | 5,8% |
| Humorista | 43816 | 12820 | 2648 | 0,0% | 22,1% | 13,7% | 6,2% |
| Activista | 20617 | 8136 | 735 | 8,7% | 6,8% | 16,8% | 5,3% |
| Fitness | 28579 | 9389 | 2585 | 0,0% | 9,9% | 14,7% | 5,6% |
| Foodie | 32961 | 11638 | 3452 | 0,0% | 11,0% | 17,9% | 6,0% |
| Criptobro | 29281 | 10299 | 4511 | 0,0% | 17,0% | 16,8% | 7,0% |
| Cantant | 46067 | 13275 | 3592 | 0,0% | 20,7% | 14,8% | 8,0% |
| Escolta influencer | 22987 | 8704 | 1186 | 2,0% | 7,0% | 16,9% | 6,2% |
| Personatge misteriós | 34971 | 10911 | 2674 | 0,0% | 14,4% | 15,3% | 7,7% |

## Detall de les cartes

Cada terna indica quantes vegades A, B i C dominen totes dues alternatives, o quantes vegades es substitueixen per manca de requisits. Les opcions amb avantatges diferents no sumen cap domini.

| Carta | Desempat A/B/C | Menys polèmica A/B/C | Substitucions A/B/C |
|---|---|---|---|
| G01 | 0/0/0 | 0/0/0 | 0/0/0 |
| G03 | 0/0/0 | 0/0/0 | 0/0/0 |
| G04 | 0/0/0 | 0/0/0 | 0/0/0 |
| G05 | 0/0/0 | 0/0/0 | 0/84/0 |
| G06 | 0/0/0 | 0/0/0 | 0/0/0 |
| G07 | 0/0/0 | 0/0/0 | 0/0/0 |
| G09 | 0/0/0 | 0/0/0 | 0/0/0 |
| G10 | 0/0/0 | 0/0/0 | 0/0/0 |
| G11 | 0/0/0 | 0/0/0 | 0/0/0 |
| G12 | 0/0/0 | 0/0/0 | 0/0/0 |
| G13 | 0/0/0 | 0/0/0 | 0/0/0 |
| G14 | 0/0/0 | 0/0/0 | 0/0/0 |
| G15 | 0/0/0 | 0/0/0 | 0/0/0 |
| G16 | 0/0/0 | 0/0/0 | 0/0/0 |
| G17 | 54/0/0 | 0/0/0 | 0/0/0 |
| G19 | 0/0/0 | 0/0/0 | 0/0/60 |
| G20 | 0/0/0 | 0/0/0 | 0/0/0 |
| G21 | 0/0/0 | 0/0/0 | 0/0/0 |
| G23 | 0/0/0 | 0/0/0 | 0/0/0 |
| G25 | 0/0/0 | 0/0/0 | 0/0/0 |
| G26 | 0/0/0 | 0/0/0 | 0/0/0 |
| G27 | 0/0/0 | 0/0/0 | 0/0/0 |
| G28 | 0/0/0 | 0/0/0 | 0/0/0 |
| G29 | 0/0/0 | 0/0/0 | 0/0/0 |
| G32 | 0/0/0 | 0/0/0 | 0/0/0 |
| G33 | 0/0/0 | 0/0/0 | 0/0/0 |
| G34 | 0/0/0 | 0/0/0 | 0/0/0 |
| G35 | 0/0/0 | 0/0/0 | 0/0/0 |
| G37 | 0/0/0 | 0/0/0 | 0/0/0 |
| G40 | 0/0/0 | 0/0/0 | 0/0/0 |
| G41 | 0/0/0 | 0/0/0 | 0/0/0 |
| G43 | 0/0/0 | 0/0/0 | 0/0/0 |
| G44 | 0/0/0 | 0/0/0 | 0/0/0 |
| G45 | 0/0/0 | 0/0/0 | 0/0/0 |
| G46 | 0/0/0 | 0/0/0 | 0/0/0 |
| G47 | 0/0/0 | 0/0/0 | 0/0/0 |
| G48 | 0/0/0 | 0/0/0 | 0/0/0 |
| G49 | 0/0/0 | 0/0/0 | 0/0/0 |
| G50 | 0/0/0 | 0/0/0 | 0/0/0 |
