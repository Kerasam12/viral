# 27 · Generació i tria de situacions

> [Fita 7 · Panell dels caps i ArrelsLive](../FITA-7.md) · Aquesta fitxa inclou propostes futures. La guia de la fita diferencia les funcions del pilot de les ampliacions pendents.

[Índex](README.md) · [Catàleg narratiu](24-situacions.md) · [Probabilitats](26-probabilitats.md)

## 143-E · Tria al panell dels caps

En [partida ràpida](44-partida-rapida.md), aplicar G14 d’entrada i després la tria directa. Si els caps obren «Una altra notícia», presentar **tres cartes diferents** escollides segons l’estat de la partida. El cap pot triar-ne una, prémer **Genera tres opcions més** o utilitzar el botó independent **Que triï l’algoritme** per delegar la selecció directament. Mantenir els modes manual i aleatori. Preparar una selecció no equival a obrir la fase de creació.

**Proposta tècnica.** Filtrar primer per antecedents, destinataris, nombre de participants, rondes disponibles i compatibilitat de les variables. No repetir cartes jugades. Triar sense reemplaçament dins de cada terna. Si queden menys de tres candidates, mostrar les disponibles. Si no en queda cap, avisar els caps i oferir una carta autònoma de reserva. En tria directa, sortejar entre totes les candidates compatibles. Desar la selecció final i les variables perquè tots els dispositius rebin la mateixa versió.

| Criteri proposat | Pes |
|---|---:|
| Base | 1 |
| Continua una història anterior | +2 |
| Categoria encara absent | +1 |
| Equilibra humor i realisme | +1 |
| Implica decisions de diversos equips | +2 |
| Respon a una estadística global extrema | +1 |

Dividir el pes de cada carta per la suma dels pesos disponibles. Amb pesos 6, 4, 3 i 2, la primera té un 40% de probabilitat en la primera extracció. Recalcular després de cada extracció. No revelar als jugadors els criteris interns basats en dades privades.

## 144-C · Cent plantilles base

| Tipus | Quantitat | Ús |
|---|---:|---|
| Globals | 50 | Repte compartit |
| [Individuals](34-individuals.md) | 30 | 20 autònomes i 10 condicionades a decisions globals de l’equip |
| [Esdeveniments inesperats](35-esdeveniments.md) | 20 | 17 autònoms i 3 condicionats, només entre rondes |

Les variants no compten com a cartes addicionals. La [primera redacció global](31-globals.md) té 4 cartes fàcils, 24 mitjanes i 22 difícils. Barrejar les dificultats sense progressió lligada a la ronda. El número de la carta no determina l’ordre. Les 24 cartes del prototip encara s’han de revisar abans de comptar-les dins del catàleg.

## 144.1-I · Variables admeses

| Variable | Font o comprovació |
|---|---|
| Empresa fictícia | Catàleg de marques i campanyes disponibles |
| Influencer participant | Perfil del canal dins la partida |
| Estadística actual | Instantània de la ronda amb permisos de visibilitat |
| Decisió anterior | Tria confirmada, mai un esborrany |
| Publicació antiga | Peça visible i no retirada |
| Aliances, pactes o rivalitats | Fets documentats, incloses col·laboracions de contingut. No crear nous tipus de contracte |
| Especialització | Perfil assignat al canal |
| Compte de cau que pot interactuar | [Soca, Garbí, Montserrat, AECH, GECH o Torxa](../../content/cau.json), segons el paper a la carta |
| Personatge secundari | [Fitxa recurrent](29-fitxes-secundaris.md) o compte dinàmic compatible amb la història |

En una carta pública, utilitzar únicament informació pública. Una carta privada tampoc pot revelar dades privades d’un rival. Si manca un antecedent, descartar la variant. Les plantilles funcionen sense una API d’IA durant la partida.

Consulteu les [plantilles i regles](30-plantilles.md) abans de crear o adaptar cartes.

## 145-C · Accions lliures

Cada repte ofereix de dues a cinc opcions guiades. Només les cartes que ho indiquen afegeixen **Una altra acció**. En les altres, ocultar el botó i rebutjar al servidor una acció lliure enviada directament. Els caps revisen la proposta i n’assignen els efectes.

Proposta per al recompte: si l’acció equival a una opció existent, vincular-la al mateix grup. Si és diferent, compta com una decisió vàlida sense atribuir-li un bàndol inventat. No comptar més d’una vegada l’equip.
