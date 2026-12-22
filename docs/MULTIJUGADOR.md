# VIRAL! · Jugar en xarxa al cau

> [Mode de prova en un sol navegador](MODE-PROVA.md) · Executa `npm run prova` per crear dos caps i dos equips i canviar de rol en una pestanya.

> [Històries i fotos de perfil](HISTORIES-I-PERFILS.md) · Les històries caduquen en tancar la ronda. El principal pot triar una foto pròpia quan els adjunts estan activats.

> [Marcador compacte, adjunts i enquestes](MARCADOR-I-ENQUESTES.md) · Els indicadors ocupen dues files i els equips poden demanar adjunts des del torn.

> [Marcador, perfils i adjunts](INTERFICIE-I-ADJUNTS.md) · Les estadístiques són al capdamunt. Els caps poden activar fotos i vídeos des de la sala existent.

> [Fita 10 · Arrels OS i primera partida](FITA-10.md) · Premeu **Prova una ronda** per practicar sense publicar. Durant el joc, **Crear** porta directament a la resposta.

> [Fita 9 · Narrativa i equilibri](FITA-9.md) · En partides de 5 a 8 rondes, obriu **Què ha passat després?** per veure com repercuteixen les decisions anteriors. Els caps no han de fer cap pas extra.

> [Fita 8 · Personatges a Arrels Social](FITA-8.md) · Intervencions al mur, comptes de ficció i control des del panell dels caps.


> [Fita 7 · Panell dels caps i ArrelsLive](FITA-7.md) · En xarxa, cada cap veu la seva cua i pot controlar la projecció. Les deu etiquetes opcionals també funcionen en local.

> [Fita 6 · Estabilitat i justícia](FITA-6.md) · Validació per canal de les missions cooperatives, correcció de notes, marge per als adjunts confirmats, votacions i neteja verificada.

> [Regals, cinc variants i opcions avançades](REGALS-I-REPTES.md) · En partides de 5 a 8 rondes, els caps poden repartir regals ara o programar-los. Els reptes es responen a la ronda següent. Els ajustos són opcionals.

> **Fita 5 · Partida sencera** · [Guia i assaig general](PARTIDA-SENCERA.md) · [Simulació de 100 partides](SIMULACIO-PARTIDA.md). Trieu de 5 a 8 rondes per jugar amb tots els sistemes del pilot. De 2 a 4 rondes es conserva la demostració curta.

> **Públic fictici** · [Públic fictici, marcador i gala](PUBLIC-I-BALANC.md) · [Informe de balanç](BALANC.md). Al mur, desplegueu **Per què ha canviat el marcador?** abans de passar de ronda.

> **Multimèdia** · [Guia d’Arrels Social](ARRELS-SOCIAL.md). El text està actiu per defecte. El cap pot habilitar fotos i vídeos autoritzats en crear la sala.

La partida es desa a l’ordinador que fa de servidor. Els mòbils només necessiten el navegador. El fitxer [VIRAL.html](../VIRAL.html) continua sent la versió per passar-se un sol dispositiu.

## 1. Arrencar

Connecteu l’ordinador i els mòbils a la mateixa Wi-Fi de confiança. A l’arrel del projecte executeu aquesta ordre amb Node.js 24.12 o posterior.

```sh
npm run xarxa
```

Si heu descarregat el ZIP, extraieu-lo i executeu abans `npm ci --ignore-scripts` amb internet. No cal cap servei de pagament. Si hi ha un altre servidor de VIRAL! obert, atureu-lo amb Ctrl+C abans de començar.

El terminal imprimeix una **clau temporal privada** i les adreces de xarxa disponibles. Espereu que acabi la compilació i que aparegui «Ready». Obriu al navegador del cap l’adreça de la Wi-Fi que acaba en `/sala`. Feu servir aquesta mateixa adreça també a l’ordinador perquè funcioni el QR. Si hi ha diverses adreces, proveu la que obri la pantalla «Juguem en xarxa» al mòbil. L’adreça localhost apunta al mateix dispositiu que l’obre.

Mantingueu l’ordinador encès, sense suspensió i amb el terminal obert. El llançador escolta al port 3000 de totes les interfícies IPv4. No obriu ports al router. El pilot utilitza HTTP local sense xifrar. Feu servir dades fictícies, una xarxa privada i una clau exclusiva per al joc.

## 2. Obrir la sala

1. El primer cap tria **Soc cap**, introdueix la clau i un àlies fictici i prem **Partida ràpida**. Per a una prova trieu tres rondes. El valor inicial és de sis rondes.
2. Amb **Convida un cap**, mostreu el QR privat al segon cap. Ha d’acceptar-lo en un navegador independent amb un àlies diferent. Cada invitació dura dos minuts i és d’un sol ús. Repetiu-ho si hi ha més caps.
3. Amb **ArrelsLive**, obriu la invitació en un altre dispositiu o perfil de navegador. Projecteu només aquesta vista. Si el projector és al mateix ordinador, feu servir una finestra privada separada del panell. Les pestanyes del mateix perfil comparteixen sessió.
4. Cada equip escaneja el **QR públic** o entra a **Uneix-te** amb el codi de sis caràcters. Tria un nom fictici i una especialització. Si el perfil està ocupat, el servidor n’assigna un de lliure. Es pot canviar abans de començar.
5. Cada equip té un mòbil principal. Amb **Convida ajudant** pot sumar fins a quatre dispositius que proposen textos. Només el principal publica. Amb dos equips i dos caps connectats ja podeu començar.

## 3. Conduir les rondes

- La primera carta és G14. L’equip consulta les missions, tria una resposta i escriu un tuit de fins a 280 caràcters. Pot passar o publicar una peça principal i fins a dues secundàries de la mateixa tria. Les secundàries reben el 50% de l’abast i no tornen a cobrar el cost de vida.
- Espereu el rebut. Els esborranys queden a la pestanya. Una proposta enviada per un ajudant es comparteix amb el seu principal. Les tries confirmades queden bloquejades. Durant la creació els caps poden reobrir un torn i descartar les notes de la versió anterior.
- El servidor controla els quatre minuts. Els caps poden pausar, reprendre, afegir un minut o tancar abans. Cada peça s’assigna a dos caps diferents. Cada cap prem una nota de l’1 al 10 sense veure l’altra. Un cap desconnectat durant 30 segons pot ser substituït en les tasques pendents. Si falten caps, convideu-ne un altre.
- A la demostració curta, els caps marquen fins a dues missions per equip. En partida sencera, marqueu les proves aplicables abans de posar la nota. A la fitxa de cada canal, compareu les dues aportacions i marqueu els objectius acreditats. Podeu corregir la vostra pròpia nota abans de resoldre. El motor comprova les estadístiques i els acords recíprocs. Un sol cap prem **Resol la ronda**. Al mur es veuen els textos, les cinc estadístiques públiques i les variacions. Podeu reaccionar o avisar un cap. **Retira** oculta una publicació a la resta d’equips i al projector en la pròxima actualització.
- A la gala cada cap confirma o modifica les tres propostes. Calen dues votacions i la dels altres caps connectats. Guanyen les missions. En cas d’empat compten els màxims únics de les vuit estadístiques i després els vots dels altres equips. L’empat definitiu dona victòria compartida.
- En acabar, el cap prem **Tanca i esborra** i confirma. La sala caduca al cap de quatre hores. La neteja s’executa cada minut mentre el servei de dades està actiu i també en rebre peticions. Si l’ordinador està aturat, la neteja queda pendent fins al retorn del servei.

## Si alguna cosa falla

| Símptoma | Acció |
| --- | --- |
| El QR obre una pàgina inaccessible | Comproveu l’adreça de la Wi-Fi, el tallafoc i si la xarxa de convidats aïlla els dispositius. |
| No queda clar si s’ha enviat | Premeu la fletxa d’actualització. Comproveu si hi ha rebut abans de tornar a prémer. |
| S’ha perdut el mòbil principal | Un cap prem **Vincula un mòbil nou** al costat de l’equip. Quan s’accepta la invitació, la sessió anterior queda revocada. Es recupera el que havia arribat al servidor. |
| S’ha reiniciat l’ordinador | Arrenqueu de nou el servidor i entreu amb la mateixa adreça i navegador. La clau temporal nova serveix per crear sales. Les sessions existents depenen de la galeta i de la caducitat. |
| No torna la xarxa | Feu servir la [reserva en paper](RESERVA.md) o comenceu una [partida local](PARTIDA-LOCAL.md). Els dos modes tenen desaments independents. |

## Desenvolupament i proves

La [ruta de Next.js](../src/app/api/sala/route.ts) autentica amb una galeta HttpOnly i SameSite estricta. A la base de dades només es desen resums criptogràfics dels identificadors de sessió i dels secrets d’invitació. La [lògica de sala](../src/server/sala.ts) filtra la vista i valida el rol, la fase, la ronda i la versió de l’enviament. Les ordres tenen identificador per evitar duplicats. La sala es bloqueja amb SELECT FOR UPDATE. El resultat únic per sala i ronda i l’actualització del marcador es confirmen en una mateixa transacció.

El pilot utilitza [PostgreSQL local amb PGlite](../src/server/db.ts) en un sol procés. La [migració inicial](../supabase/migrations/202612180001_sala.sql) crea tres taules privades amb RLS que denega la lectura directa. Les dades relacionades de cada partida s’agrupen en JSONB dins la sala. Els dispositius i els resultats tenen claus externes i esborrament en cascada. El servidor aplica els permisos dels participants. Per a un PostgreSQL extern de proves cal aplicar abans les dues migracions de sales i multimèdia amb el propietari de les taules i configurar la connexió privada de servidor segons [.env.example](../.env.example). No exposeu aquesta connexió al navegador.

Les pantalles consulten la vista autoritzada cada dos segons, en recuperar connexió i en tornar al primer pla. El termini és vinculant encara que no hi hagi cap client connectat. La pantalla canvia de fase quan arriba la primera petició després del venciment.

```sh
npm test
npm run demo
npm run lint
npm run typecheck
npm run build
npm run assaig
npm run test:xarxa
npm run test:social
npm run test:html
```

La prova multijugador arrenca un servidor temporal a 127.0.0.1, port 3107, amb dades aïllades que elimina en acabar. Per provar el mode compartit des de Next.js, executeu `npm start` i en un segon terminal `npm run e2e`. Si falta Chromium, feu servir `npx --no-install playwright install chromium`. Per editar la web localment, `npm run dev` escolta només a l’ordinador.
