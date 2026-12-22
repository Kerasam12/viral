# Regals, reptes i opcions avançades

En una partida nova de **5 a 8 rondes** podeu deixar totes les opcions tancades. Per provar un repte, doneu el **Pastís viral** a un equip a la primera ronda. L’equip tria un rival i, a la segona ronda, el rival decideix si vol participar. Si accepta, tots dos integren la broma a la resposta habitual.

## Com repartir un regal

1. En xarxa, un cap obre **Reparteix regals** durant la creació amb el temps actiu. En local, el cap ho fa a la pantalla de traspàs abans del primer equip de la ronda. No projecteu aquesta pantalla.
2. Trieu **Ara** o una ronda futura i marqueu un o més canals. Per a una entrega immediata, feu-ho abans que els destinataris enviïn la principal o passin el torn. En cas de crisi, programeu el regal per a més endavant.
3. Trieu un objecte pel nom, una raresa o un sorteig. Per garantir una de les cinc variants, seleccioneu-la pel nom. Els sortejos manuals oberts i per raresa només inclouen objectes ordinaris.
4. Escriviu el **motiu privat** per als altres caps. El remitent fictici i el missatge són opcionals i els veu el destinatari. Eviteu dades personals. Si algun destinatari incompleix el límit, l’operació sencera es rebutja.
5. Comproveu el rebut i l’historial. El recompte permet detectar diferències entre equips. Un avís apareix quan el recompte previst supera el mínim actual en dos o més regals.

Podeu retirar un regal pendent o rebut que no s’hagi utilitzat. Per corregir el destinatari, retireu-lo i torneu-lo a enviar. Després de l’ús, qualsevol compensació és una concessió nova amb motiu propi. El marcador anterior no es reescriu. En xarxa queda registrat l’àlies del cap que fa cada intervenció. En local consta «Cap local» i la privacitat depèn de qui té el dispositiu.

## Què fa l’equip

El principal obre **Regals** abans d’enviar la publicació. Pot fer **una activació manual per ronda**. Els objectes automàtics s’apliquen quan correspon. Els regals dels caps que requereixen activació queden a l’inventari. Amb els valors inicials, el motor gestiona els premis ordinaris que s’han guanyat jugant. Es pot delegar l’activació dels que ho admeten als equips des de la configuració.

| Variant | Acció | Què apareix al mur si s’accepta |
|---|---|---|
| V01 · Pastís viral | Proposar una broma fictícia entre canals | Les dues rèpliques humorístiques |
| V02 · Hemeroteca | Escollir una principal pública anterior del rival | La peça original i les dues respostes, amb espai per matisar |
| V03 · Altaveu mediàtic | Escollir una ronda on tots dos canals haguessin publicat | Les dues peces anteriors i les dues rèpliques actuals |
| V04 · Repte públic | Proposar un duel defensant posicions contràries | Les dues defenses amb la mateixa visibilitat |
| V05 · Escut mediàtic | Es consumeix automàticament davant la pròxima proposta vàlida | Res. La intervenció queda bloquejada en privat |

Les quatre propostes es gasten quan s’envien. Cada destinatari pot rebre una proposta per a la ronda següent. No es pot triar el propi canal ni un rival en crisi. Les fonts han de ser visibles i de rondes ja tancades. L’escut no atura la moderació ni les penalitzacions.

La resposta és voluntària i no gasta l’activació del destinatari. Rebutjar o deixar passar el torn no penalitza. El destacat només es mostra al mur d’aquella ronda si hi ha acceptació i totes dues principals són visibles. Es mantenen les dues revisions de cada peça. No es creen publicacions, notes ni punts addicionals. Si s’amaga una rèplica, desapareix el destacat. En xarxa, l’accés a l’adjunt antic es verifica per sessió mentre la referència és pública.

## Opcions avançades abans de crear la partida

| Ajust | Valor inicial | Efecte |
|---|---|---|
| Creació | 4 minuts | D’1 a 10. En xarxa mana el servidor. En local és un temporitzador compartit |
| Regals dels caps | 0, sense límit | Màxim per equip durant la partida, fins a 99. Compta els programats i els gastats, exclou els retirats |
| Freqüència | Normal | Escassa ×0,6, normal ×1, generosa ×1,4 o caòtica ×2,2 |
| Individual i esdeveniment | 25% i 60% | Probabilitat sobre cartes disponibles i compatibles |
| Oferta addicional i despesa | 40% i 20% | Afecten els sortejos ordinaris |
| Viralitat i interaccions | 75% i 25% | Límit conjunt de viralitat i límit de l’aportació social per signe |
| Preferits del remitent | 70% | Tria el grup preferit o la resta abans de ponderar rareses |
| Missions | 25%, 40%, 60% i 50% | Fàcil, mitjana, difícil i sorpresa. Les tres primeres missions parteixen de mitjana. Canviar la dificultat només afecta el regal |
| Rareses | [Pesos inicials](../content/ajustos-regals.json) | Cada origen ha de sumar 100 entre comú, rar, èpic i llegendari |
| Regals per carta | 15 globals, 10 individuals i 20 esdeveniments | La base s’aplica quan es compleix el requisit de la carta |

Les bases es modulen segons la [fórmula de recompenses](disseny/41-obtencio-objectes.md). Es mantenen el màxim de dos regals automàtics per equip i ronda i la protecció dels equips sense regals. Els manuals compten per a l’acumulació quan s’entreguen. No consumeixen el límit d’automàtics. A l’última ronda es filtren els regals que necessiten rondes posteriors. A la gala es tanca el repartiment.

**Restaura els valors inicials** desfà els canvis abans de començar. Creeu una sala nova per canviar els paràmetres o per provar la versió actual si teniu una partida desada d’una versió anterior.

## Com contrastar-ho

- Executeu `npm test` per comprovar els permisos, els límits, les cinc variants, les fonts ocultes, la retirada, la programació i els sortejos.
- Amb `npm run test:html`, proveu la versió sense connexió. L’automatització introdueix una suma de rareses invàlida, restaura els valors, fixa tres minuts i juga un duel.
- Després de `npm run build`, executeu `npm run assaig`. Comproveu el regal de la primera ronda, l’acceptació a la segona, l’absència del motiu privat al projector i el final de la sisena ronda.
- Al cau, proveu l’Hemeroteca amb una peça autoritzada de la primera ronda. Proposeu-la a la segona, accepteu-la a la tercera i comproveu l’àudio i la lectura al projector. Repetiu amb una rèplica amagada. Aquesta prova física queda pendent.
