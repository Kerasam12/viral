# Fita 4 · El públic i el marcador

> [Fita 9 · Narrativa i equilibri](FITA-9.md) · En partides de 5 a 8 rondes, obriu **Què ha passat després?** per veure com repercuteixen les decisions anteriors. Els caps no han de fer cap pas extra.

> [Fita 7 · Panell dels caps i ArrelsLive](FITA-7.md) · En xarxa, cada cap veu la seva cua i pot controlar la projecció. Les deu etiquetes opcionals també funcionen en local.

> **Fita 5 · Partida sencera** · [Guia i assaig general](PARTIDA-SENCERA.md) · [Simulació de 100 partides](SIMULACIO-PARTIDA.md). Trieu de 5 a 8 rondes per jugar amb tots els sistemes del pilot. De 2 a 4 rondes es conserva la demostració curta.

## Prova de cinc minuts

1. Obriu una [sala de text](MULTIJUGADOR.md) amb dos caps i dos equips. En la primera notícia, publiqueu dues respostes diferents. Cada cap posa una nota de l’1 al 10 i pot marcar **Original** o **Candidat a premi**.
2. Obriu el mur. Llegiu el requadre **Públic fictici** i desplegueu **Per què ha canviat el marcador?**. Els likes simulats representen l’audiència del canal. El comptador de reaccions recull únicament les dels equips.
3. En una publicació rival, marqueu indignació i després suport. Observeu com desapareix la polèmica afegida per la primera reacció. Comenteu dues vegades amb el mateix equip. Només compta una participació per comentaris en aquella peça.
4. Abans d’avançar, llegiu la pregunta **Per debatre**. Per exemple, si el cartell deia que l’esmorzar estava inclòs, qui hauria d’assumir el cost de l’error? Doneu veu a dos equips que hagin respost diferent.
5. Tanqueu el mur avançant de ronda. A la gala, els caps poden acceptar o canviar la proposta de cada premi. La victòria es decideix per [missions i desempats](disseny/04-puntuacio.md).

En [mode compartit](PARTIDA-LOCAL.md) també hi ha públic, viralitat, explicacions, debat i gala. No hi ha reaccions entre mòbils. Per veure totes les novetats, comenceu una partida nova. Les partides antigues sense tirades desades no generen viralitat retroactiva.

## Què calcula el joc

Cada peça visible rep un comentari en català. El joc selecciona una de 21 frases segons el resultat públic, amb prioritat per a la viralitat. També distingeix saturació, polèmica, creixement i pèrdua de seguidors. La veu fictícia no llegeix el contingut enviat, no envia dades a cap IA i no vota. Les 39 cartes globals del pilot tenen una pregunta pròpia.

Al mur en xarxa el marcador és provisional. El servidor torna a calcular la ronda des dels valors inicials amb les mateixes tirades quan canvien reaccions, comentaris o moderació. En avançar en desa el resultat definitiu. Això evita pagar dos cops el cost de vida. Una peça retirada conserva el resultat base de la resposta avaluada, però perd viralitat, interaccions i puntuació de trajectòria. Un comentari retirat deixa de comptar. Passar torn congela els indicadors.

- **Popularitat**. Es conserva el 86% del valor anterior. S’hi suma el percentatge de likes sobre totes les visualitzacions de la ronda, els efectes de la tria, del grup i de la viralitat, i 4 punts per interacció dividits pel nombre de rivals. El resultat s’arrodoneix i es limita a 0–100. Cada rival aporta com a màxim una reacció i una participació per comentaris per peça.
- **Reaccions**. No m’agrada afegeix 1 de polèmica i indignació en suma 2, fins a 6 per ronda. Suport recupera fins a 3 de salut mental. M’agrada i sorpresa milloren l’abast de la pròxima principal fins al 15%. Gràcia i brutal afegeixen fins a 5 punts percentuals de viralitat en conjunt.
- **Viralitat**. La nota mitjana, el format, les estadístiques i la resposta dels rivals modulen la probabilitat. La suma positiva i negativa es limita al 75% i es redueix a la meitat per cada viral anterior del mateix equip a la ronda. Una peça viral multiplica l’abast per 2, 5 o 10 amb pesos del 70%, 25% i 5%. Els likes remunerats es divideixen per l’arrel del multiplicador. Una viralitat negativa pot deixar la peça sense ingressos per likes.
- **Privacitat**. ArrelsLive i els rivals veuen seguidors, likes, popularitat, polèmica i premis. Els diners, la credibilitat i la salut mental s’expliquen a l’equip propi i als caps. En un dispositiu compartit, respecteu els torns privats.

## Gala

Les categories es revelen a la gala. Els caps reben fins a tres propostes ordenades per categoria. El projector no rep els saldos ni el detall de les nominacions.

| Premi | Criteri del pilot | Si empaten |
|---|---|---|
| El més polèmic | Polèmica final | Suma de polèmica de totes les rondes i després nombre de virals negatius visibles |
| El més ric | Saldo final | Increment respecte del saldo inicial |
| Influencer de l’any | Mitjana de puntuació de les peces visibles | Nota mitjana i després marques d’originalitat |

Per peça, la nota aporta fins a 40 punts, les dues marques de candidatura fins a 25, la proporció de rivals diferents que hi participen fins a 20, l’originalitat fins a 10 i un viral positiu 5. Si ningú ha publicat cap peça visible, els caps trien amb totes les puntuacions de trajectòria a zero. L’ordre inicial resol la igualtat de mèrits. En xarxa, si hi ha empat de vots, preval la proposta automàtica si és entre els empatats i, si no, el primer dels empatats.

## Balanç i límits

Executeu `npm run balanc` per regenerar [l’informe](BALANC.md). Amb les mateixes decisions i interaccions, baixar la retenció del 90% al 86% redueix les rondes d’equip al màxim de popularitat del 35,4% al 13,5%. El saldo final mitjà passa de 2.742 a 2.674 € i la proporció d’equips que acaben sense saldo passa de l’1% a l’1,2%. És un ajust provisional per deixar marge a les decisions finals.

Cap opció domina les altres dues en tots els contextos provats. Cal observar G17, G19, G27 i G44 durant l’assaig perquè una opció en domina una altra quan es premia la polèmica alta. Hem conservat les cartes. La simulació no mesura si els participants entenen les decisions ni si les missions tenen la mateixa dificultat.

La fita 7 amplia la revisió a deu etiquetes opcionals. Al mur de xarxa, els caps poden rectificar la viralitat amb motiu privat i les mateixes tirades. Les partides de cinc rondes o més incorporen les proves de la fita 5, els objectes, les campanyes i les situacions encadenades. Abans del cau cal assajar amb els mòbils i la Wi-Fi reals.
