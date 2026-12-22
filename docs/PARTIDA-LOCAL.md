# VIRAL! · Primera partida en un sol dispositiu

> [Fita 10 · Arrels OS i primera partida](FITA-10.md) · Premeu **Prova una ronda** per practicar sense publicar. Durant el joc, **Crear** porta directament a la resposta.

> [Fita 9 · Narrativa i equilibri](FITA-9.md) · En partides de 5 a 8 rondes, obriu **Què ha passat després?** per veure com repercuteixen les decisions anteriors. Els caps no han de fer cap pas extra.

> [Fita 8 · Personatges a Arrels Social](FITA-8.md) · Intervencions al mur, comptes de ficció i control des del panell dels caps.


> [Fita 7 · Panell dels caps i ArrelsLive](FITA-7.md) · Abans de tocar la nota, podeu triar fins a tres etiquetes opcionals. Les revisions es fan per torns. El comandament i el projector requereixen sala en xarxa.

> [Fita 6 · Estabilitat i justícia](FITA-6.md) · Validació per canal de les missions cooperatives, correcció de notes, marge per als adjunts confirmats, votacions i neteja verificada.

> [Regals, cinc variants i opcions avançades](REGALS-I-REPTES.md) · En partides de 5 a 8 rondes, els caps poden repartir regals ara o programar-los. Els reptes es responen a la ronda següent. Els ajustos són opcionals.

> **Fita 5 · Partida sencera** · [Guia i assaig general](PARTIDA-SENCERA.md) · [Simulació de 100 partides](SIMULACIO-PARTIDA.md). Trieu de 5 a 8 rondes per jugar amb tots els sistemes del pilot. De 2 a 4 rondes es conserva la demostració curta.

> **Públic fictici** · [Públic fictici, marcador i gala](PUBLIC-I-BALANC.md) · [Informe de balanç](BALANC.md). Al mur, desplegueu **Per què ha canviat el marcador?** abans de passar de ronda.

Obriu [VIRAL.html](../VIRAL.html) amb un navegador. Si l’heu rebut dins del ZIP, extraieu-lo abans. El fitxer conté el joc, les tipografies i la il·lustració. Funciona sense xarxa. Feu servir una sola pestanya, àlies i històries inventades.

## Partida sencera

Premeu **Més Rondes** fins a sis. La bústia, les compres i les col·laboracions són al torn privat de cada canal. Marqueu les proves creatives i comercials abans de la nota. A **Tot a punt!** valideu per separat les missions cooperatives i, si cal, corregiu les notes abans de resoldre. En resoldre es passa directament al mur. La partida local es juga per torns i admet una sola peça escrita per canal i ronda. El temps total pot ser superior al de xarxa.

## Primera prova curta amb tres equips i dos caps

1. Deixeu **3 equips** i **2 rondes** i premeu **Prepara els equips**. Podeu mantenir els noms i perfils proposats. Triar un perfil ocupat intercanvia les dues especialitzacions.
2. Quan aparegui **Torn de…**, passeu el dispositiu. Cada equip obre les seves missions, llegeix la mateixa notícia i tria A, B o C. Escriviu un tuit de fins a 280 caràcters. Podeu acordar col·laboracions parlant i citar l’altre canal al tuit.
3. Premeu **Envia i passa el dispositiu**. El rellotge opcional de quatre minuts és compartit i orientatiu. Si passeu sense publicar, confirmeu-ho. En aquesta demostració el marcador de l’equip que passa queda congelat aquella ronda.
4. El primer cap puntua tots els tuits i després ho fa el segon. Cada toc de l’1 al 10 desa la nota i avança. El segon cap no veu la primera nota. Marqueu «Original» abans de puntuar si escau. Resoleu la ronda i valideu fins a dues missions per equip amb les proves disponibles.
5. Mostreu el mur a tothom. Compareu els cinc indicadors públics i els canvis. A la primera notícia, si tres equips trien C, cadascun perd un 10% dels likes nous per saturació. Si els dos caps marquen «Original», la pèrdua es redueix al 5%.
6. Després de la segona ronda, confirmeu o canvieu els tres premis. Guanya qui completa més missions. Si hi ha empat, es compten els màxims únics en les vuit estadístiques, inclosa la polèmica. Si persisteix, voten els altres equips. Sense vots decisius es comparteix la victòria.
7. Premeu la paperera i confirmeu l’esborrament en acabar. **Nova partida** també demana confirmació.

## Privacitat i recuperació

La pantalla de traspàs oculta el torn anterior. Qui inspeccioni l’emmagatzematge del navegador pot llegir o editar la partida. No projecteu els torns privats. El navegador desa una única partida amb el text, la fase, les notes confirmades i l’historial. El rellotge es desa a part. Les caselles sense confirmar es poden perdre en recarregar.

Torneu a obrir el mateix fitxer al mateix navegador. Canviar de ruta, navegador o mode privat pot impedir la recuperació. L’HTML i la web local tenen desaments independents. Si el navegador bloqueja el desament, mantingueu la pestanya oberta.

## Abast de la demostració de dues a quatre rondes

- De 2 a 9 equips i de 2 a 8 rondes. Nou perfils amb cinc missions cadascun. En dues rondes es poden acreditar com a màxim quatre missions. Les tres primeres estan disponibles d’entrada i les altres dues s’obren a la segona ronda curta.
- 39 cartes globals autònomes admeses. G14 sempre obre la partida. La resta se sortegen sense repetir. El motor conserva la versió, les tries, les notes, la variació aleatòria, els efectes de grup i els valors anteriors i posteriors.
- Seguidors, likes, popularitat, polèmica i premis són públics. El saldo, la credibilitat i la salut mental es consulten al torn propi i durant la validació dels caps. Hi ha cost de vida i ingressos per comunitat i likes, sense deute.
- Les propostes de premi valoren la polèmica, el saldo i la trajectòria de les publicacions visibles. Els caps poden canviar-lo. Les missions es validen a mà.
- Queden fora les sales, el projector sincronitzat, els vídeos, les reaccions, els patrocinis, la botiga, les crisis, les habilitats passives, les situacions encadenades i els esdeveniments entre rondes. Les maquetes i els simuladors mantenen la seva funció de disseny.

## Desenvolupament amb Codex

Obriu l’arrel del projecte amb Node.js 24.12 o posterior. El codi de la web és a [page.tsx](../src/app/page.tsx) i la lògica a [partida.ts](../src/game/partida.ts). L’HTML és un artefacte generat. Editeu les fonts i torneu a executar `npm run portable`.

```sh
npm ci --ignore-scripts
npm test
npm run demo
npm run typecheck
npm run lint
npm run build
npm start
```

Amb el servidor en marxa, obriu [la web local](http://127.0.0.1:3000) o executeu `npm run e2e` en un altre terminal. Per provar el fitxer autònom executeu `npm run test:html`. Les proves de navegador necessiten Chromium de Playwright. Si falta, instal·leu-lo amb `npx --no-install playwright install chromium`. Per editar amb recàrrega automàtica feu servir `npm run dev` amb el servidor de producció aturat.
