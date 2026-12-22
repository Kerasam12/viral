# 03 · Estadístiques i economia

> [Marcador compacte, adjunts i enquestes](../MARCADOR-I-ENQUESTES.md) · Els indicadors ocupen dues files i els equips poden demanar adjunts des del torn.

> [Marcador, perfils i adjunts](../INTERFICIE-I-ADJUNTS.md) · Les estadístiques són al capdamunt. Els caps poden activar fotos i vídeos des de la sala existent.

[Índex del disseny](README.md) · Decisions 1–180 · 17 de desembre de 2026

**Estat** · El funcionament general està acordat. Els paràmetres de les [fórmules](15-formules.md) i els valors inicials continuen oberts. El simulador anterior encara fa servir quatre indicadors.

## Què veu cada persona?

Cada equip gestiona un personatge amb **vuit estadístiques**. L’equip veu la fitxa completa del seu personatge. Els caps poden consultar totes les fitxes. El projector, el mur i els altres equips només reben les dades públiques.

| Indicador | Presentació | Accés | Què mesura |
|---|---|---|---|
| Seguidors | Nombre de comptes | Públic | Comunitat actual del canal |
| Likes | Nombre de m’agrades | Públic | Reaccions simulades acumulades a les publicacions |
| Diners | Import en euros ficticis | Privat | Resultat econòmic, amb un mínim de 0 € |
| Premis | Nombre de guardons | Públic | Reconeixements rebuts a la gala final |
| Popularitat | Barra de 0 a 100 | Públic | Atenció que desperta el canal ara mateix |
| Credibilitat | Barra de 0 a 100 | Privat | Confiança que inspira el personatge |
| Salut mental | Barra de 0 a 100 | Privat | Benestar del personatge dins la ficció |
| Polèmica | Barra de 0 a 100 | Públic | Intensitat de la controvèrsia que envolta el canal |

El [resum dels caps i ArrelsLive](12-pantalles.md) comparteixen els cinc indicadors públics sota el nom de cada equip. Una barra sempre mostra també el valor numèric. Les dades privades s’han de filtrar abans d’enviar-les al dispositiu. Ni els comentaris automàtics ni el desglossament públic poden revelar-ne el valor. No s’ha acordat publicar-les a la gala final.

## Consulta des d’Arrels OS · 92-D

A Stats, mostrar els quatre comptadors en targetes i les quatre barres amb el valor sobre 100. Tocar qualsevol indicador obre el gràfic de la seva evolució per ronda. Cada punt mostra la ronda i el valor. Mantenir els mateixos permisos també a l’historial. El primer valor disponible és l’inici de la sèrie. No omplir rondes futures amb zeros.

## Com funciona cada indicador

### Seguidors

Representen la comunitat que el canal conserva al llarg de la partida. Poden coexistir molts seguidors i poca popularitat, com li passaria a una antiga estrella que ha deixat de ser notícia. Els seguidors contribueixen als ingressos. En rondes ordinàries, els guanys i les pèrdues han de ser comparables. A mesura que el canal creix, ha de costar més mantenir el mateix ritme percentual. Amb 10.000 seguidors i una nota de 10, una peça ordinària aporta 2.000 seguidors abans dels efectes de carta. Alguns esdeveniments excepcionals poden generar una pujada viral o una caiguda molt forta.

### Likes

Cada publicació rep likes d’una audiència fictícia. La simulació incorpora una nota de qualitat de la peça. Per al pilot es proposa introduir-la manualment. Les reaccions manuals dels altres equips queden fora d’aquest recompte. El mur mostra els likes de cada peça i la fitxa del canal n’acumula el total. Tornar a obrir el mur o rebre dues vegades la mateixa avaluació no pot incrementar-lo.

La qualitat pesa molt. La taxa de likes va de l’1% al 20% de les visualitzacions. L’abast té una petita variació aleatòria i hi pot haver viralitat positiva o negativa. Aplicar les [fórmules](15-formules.md) i deixar la peça pendent fins que tingui dues notes. Vegeu [avaluació](08-avaluacio.md).

### Diners

Els diners permeten comprar accessoris i el saldo disponible compta en el desempat. Ingressos i despeses del canal:

- Les decisions de les cartes poden generar ingressos o costos, com una donació.
- La comunitat de seguidors genera ingressos.
- El rendiment de les publicacions genera ingressos.
- Les [campanyes privades](19-campanyes.md) i les col·laboracions comercials tenen remuneració pròpia. El seu pes en relació amb els ingressos habituals depèn del perfil inicial.
- Les compres a la [botiga Arrels](17-botiga.md) resten el preu del saldo privat.

- Cada ronda es cobra el [cost de vida](18-economia.md), que creix més lentament que els ingressos per seguidors.

Les compres han de deixar saldo positiu. Els accessoris s’activen a la ronda següent i poden completar missions. Les despeses imprevistes i les penalitzacions també resten diners. No hi ha deute. Si el balanç aplicable és de −120 € i el saldo anterior és de 80 €, el resultat mínim és 0 €. Falta acordar si es permet escollir una donació superior al saldo i en quin moment es liquiden els ingressos. Un contracte registrat en una carta s’ha de comptar una sola vegada.

**Saldo a 0 €.** L’equip passa una ronda sense jugar la carta ordinària. Durant aquella ronda ha de gravar un vídeo patrocinant un producte. L’empresa ha de portar Arrels al nom. La remuneració és de 500 a 2.000 € segons la qualitat i l’anunci té rendiment ordinari.

### Premis

Hi haurà una [única gala final](10-gales.md) amb tres categories secretes. El recompte públic augmenta quan s’atorga un guardó. Convé guardar la gala, la categoria i l’equip per poder reconstruir el palmarès. Els premis intervenen en el desempat per estadístiques. Els caps revisen la proposta de l’algoritme abans de confirmar cada premi.

### Popularitat

Cada ronda perd un percentatge del valor actual i incorpora l’activitat recent. El càlcul té en compte els likes recents, les polèmiques i les interaccions. Una publicació viral pot fer pujar un canal petit per damunt d’un de gran durant unes rondes. Sense nous estímuls, la popularitat decau.

Cal utilitzar activitat recent en comptes de tornar a premiar tots els likes històrics cada ronda. Falta acordar la velocitat de caiguda, la finestra temporal i el pes de cada interacció. Totes les interaccions augmenten la popularitat, fins i tot si són crítiques. Que una reacció pugui influir en la popularitat no la converteix en un like simulat.

### Credibilitat

Mesura la confiança del públic en el personatge. Una notícia que atrau moltíssima atenció pot perjudicar la confiança. La gestió d’una polèmica importa. Encara cal concretar com es perd i es recupera la confiança i quin efecte té sobre la resta d’indicadors.

**Crisi de confiança.** Per recuperar un nivell baix de credibilitat cal completar dues accions, publicar un vídeo de disculpa al mur del joc i fer una donació benèfica en diners ficticis. Una sola acció és insuficient. A 0 de credibilitat, la donació és del 50% dels diners i el retorn és de 10 a 30 punts segons la qualitat de la disculpa. La credibilitat afecta patrocinis i polèmiques negatives.

**Exemple per debatre.** Difondre un fragment sense context podria augmentar la popularitat i reduir la credibilitat. Rectificar amb proves podria recuperar part de la confiança.

### Salut mental

Quan arriba a **0**, l’equip descansa obligatòriament una ronda. En acabar, torna amb la barra al **30%**. També pot triar descansar abans d’arribar a zero. És una característica del personatge fictici. No es valora ni es dedueix la salut real dels participants.

El descans voluntari suma 30 punts. Tuit, fotografia i vídeo resten 2, 4 i 6 punts, respectivament. Es retira el directe. Amb salut mental baixa, el rendiment disminueix. El descans sense decisió global queda fora del recompte col·lectiu. Es manté l’ingrés de comunitat. Falta concretar si es pot reaccionar durant la pausa. El joc ha d’evitar encadenar descansos automàtics sense oportunitat de recuperar-se. El projector no ha d’explicar el motiu privat de l’absència.

### Polèmica

És una estratègia arriscada que pot donar bons resultats. Les conseqüències depenen del tipus de polèmica i de com es gestioni. La intensitat per si sola no determina si una resposta és bona. La polèmica disminueix 10 punts cada ronda. Es pot accelerar la baixada amb accions reparadores. Si un altre equip protagonitza una polèmica més important, la barra baixa 20 punts addicionals.

**Crisi al 100%.** L’equip perd seguidors i diners perquè es retiren patrocinadors. Ha de gravar un vídeo de disculpa. La donació és un requisit de la crisi de confiança, no pas d’aquesta crisi per si sola. Les pèrdues són del 20% dels seguidors, el 30% dels diners, 10 punts de credibilitat i 10 de salut mental. Després de la disculpa, la polèmica torna al 30%.

**Exemple per debatre.** Dos canals amb el mateix nivell de polèmica poden tenir resultats diferents si l’un documenta una denúncia i l’altre amplifica un rumor.

## Relacions acordades i límits

| Origen | Efecte acordat | Pendent de quantificar |
|---|---|---|
| Audiència simulada i qualitat de la peça | Likes de la peça | Corba entre l’1% i el 20% |
| Temps, likes recents, polèmiques i interaccions | Canvi de popularitat | Decaïment i finestra temporal |
| Decisions, seguidors, rendiment i contractes | Variació dels diners | Tarifes i moment de liquidació |
| Tipus de polèmica i resposta | Risc i possibles beneficis | Efectes concrets per carta |
| Salut mental crítica | Una ronda de descans | Llindar de rendiment reduït |
| Gala periòdica | Premis | Calendari i categories |

Aquests efectes descriuen crisis aïllades. Amb dues o més crisis alhora hi ha dues rondes sense participar, una disculpa i recuperació parcial. Les penalitzacions són temporals i depenen de l’indicador i la situació. No s’elimina cap equip. No s’ha acordat que tots els extrems siguin dolents ni que cada indicador tingui una sanció.

## Inicialització i resolució proposades per a OpenCode

Cada equip tria una especialització amb història, passiva, debilitat i cinc missions secretes. Consulteu [perfils](09-perfils.md). La seqüència següent és una proposta tècnica per evitar que un mateix efecte es multipliqui dins la ronda.

1. Desar els vuit valors inicials, el perfil i les penalitzacions actives.
2. Tancar les decisions i identificar els equips que descansen.
3. Resoldre els efectes individuals i de grup a partir de la mateixa instantània.
4. Incorporar l’avaluació validada i calcular els likes de cada peça una sola vegada.
5. Actualitzar les barres, els seguidors i el saldo amb el cost de vida una sola vegada. Aplicar els límits i programar les pauses.
6. Si toca gala, adjudicar els guardons. Desar el resultat i generar les vistes pública i privada.

Per als valors i els casos simultanis, consulteu les [regles de crisi](16-crisis.md).

## Proves d’acceptació per al nou motor

- Un equip aliè rep cinc indicadors. El propietari i el cap en reben vuit.
- Un resultat negatiu mai genera deute. Cap barra surt de 0–100.
- Amb la mateixa avaluació i audiència, afegir un vot manual no suma likes directes.
- Si no hi ha estímuls nous, la popularitat positiva disminueix. Els likes acumulats es conserven.
- Amb salut mental a 1 no hi ha pausa obligatòria. A 0 es descansa una ronda i es torna al 30%.
- La recuperació de credibilitat requereix vídeo i donació, en qualsevol ordre.
- Al 100% de polèmica es registren les quatre pèrdues i la disculpa pendent.
- A 0 € el repte de patrocini substitueix la carta ordinària durant una ronda.
- Tornar a processar la mateixa ronda o gala no duplica ingressos, likes ni guardons.
