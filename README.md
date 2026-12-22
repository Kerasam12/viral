# Viral! · Una xarxa social fictícia per al cau

> [Mur simplificat i publicació a cada ronda](docs/ARRELS-SOCIAL.md) · Trieu **Text**, **Foto** o **Vídeo** a l’editor i consulteu les peces més recents a **Inici**.

> [Millores acordades i funcionalitats pendents](docs/PENDENTS.md) · Mur, editor multimèdia, projector, gala i avanç durant la revisió.

> [Coautoria i republicacions](docs/COAUTORIA-I-REPUBLICACIONS.md) · Dos canals poden compartir una secundària. El mur mostra l’autoria original en republicar.

> [Fita 12 · Arrels Social i formats de publicació](docs/ARRELS-SOCIAL-FITA-12.md) · Comunicats, mems i un mur amb ordre recomanat o cronològic.

> [Mode de prova en un sol navegador](docs/MODE-PROVA.md) · Executa `npm run prova` per triar la durada, els caps i els equips i alternar també entre ajudants i ArrelsLive.

> [Històries i fotos de perfil](docs/HISTORIES-I-PERFILS.md) · Les històries caduquen en tancar la ronda. El principal pot triar una foto pròpia quan els adjunts estan activats.

> [Marcador compacte, adjunts i enquestes](docs/MARCADOR-I-ENQUESTES.md) · Els indicadors ocupen dues files i els equips poden demanar adjunts des del torn.

> [Marcador, perfils i adjunts](docs/INTERFICIE-I-ADJUNTS.md) · Les estadístiques són al capdamunt. Els caps poden activar fotos i vídeos des de la sala existent.

> [Fita 11 · Justícia i editor multimèdia](docs/FITA-11.md) · Retirades sense bloqueig de ronda, alternatives escrites i càrrega des del mòbil.

> [Auditoria funcional després de la fita 10](docs/AUDITORIA.md) · [Casos reproduïbles](docs/AUDITORIA-CASOS.md). Per preparar el primer assaig, comenceu amb sis rondes i dades fictícies.

> [Fita 10 · Arrels OS i primera partida](docs/FITA-10.md) · Premeu **Prova una ronda** per practicar sense publicar. Durant el joc, **Crear** porta directament a la resposta.

**[Jugar des de diversos mòbils](docs/MULTIJUGADOR.md)** · **[Jugar en un únic dispositiu](VIRAL.html)** · [Guia local](docs/PARTIDA-LOCAL.md)

Per al multijugador, amb les dependències instal·lades, executa `npm run xarxa` i obre l’adreça Wi-Fi del terminal. La clau de cap és privada. Als equips només els cal el QR públic. Tria sis rondes per a la partida sencera o tres per a la demostració curta.

Per al mode compartit, obre el fitxer HTML sense instal·lar res o executa `npm ci --ignore-scripts` i `npm run dev` per desenvolupar. La configuració inicial proposa tres equips, dues rondes i dos caps.

**[Guia dels caps](docs/GUIA-RAPIDA.md) · [Disseny complet](docs/disseny/README.md) · [Pla tècnic](docs/PLA.md) · [Estat real](docs/ESTAT.md)**

El pilot segueix la [partida ràpida](docs/disseny/44-partida-rapida.md), les [sales i permisos](docs/disseny/45-sales.md), la [recuperació](docs/disseny/46-connexio.md) i els [valors per defecte](content/partida-rapida.json). Una notícia, una tria, una publicació. El motor gestiona els càlculs i els sortejos. Prioritza que cada persona entengui la següent acció sense haver de llegir les regles. La web multijugador amb text i multimèdia opcional està disponible a [la guia de xarxa](docs/MULTIJUGADOR.md).

<details>
<summary>Historial de funcionalitats i guies anteriors</summary>

> [Fita 9 · Narrativa i equilibri](docs/FITA-9.md) · En partides de 5 a 8 rondes, obriu **Què ha passat després?** per veure com repercuteixen les decisions anteriors. Els caps no han de fer cap pas extra.

> [Fita 8 · Personatges a Arrels Social](docs/FITA-8.md) · Intervencions al mur, comptes de ficció i control des del panell dels caps.


> [Fita 7 · Panell dels caps i ArrelsLive](docs/FITA-7.md) · En xarxa, cada cap veu la seva cua i pot controlar la projecció. Les deu etiquetes opcionals també funcionen en local.

> [Fita 6 · Estabilitat i justícia](docs/FITA-6.md) · Validació per canal de les missions cooperatives, correcció de notes, marge per als adjunts confirmats, votacions i neteja verificada.

> [Regals, cinc variants i opcions avançades](docs/REGALS-I-REPTES.md) · En partides de 5 a 8 rondes, els caps poden repartir regals ara o programar-los. Els reptes es responen a la ronda següent. Els ajustos són opcionals.

> **Fita 5 · Partida sencera** · [Guia i assaig general](docs/PARTIDA-SENCERA.md) · [Simulació de 100 partides](docs/SIMULACIO-PARTIDA.md). Trieu de 5 a 8 rondes per jugar amb tots els sistemes del pilot. De 2 a 4 rondes es conserva la demostració curta.

> **Públic fictici** · [Públic fictici, marcador i gala](docs/PUBLIC-I-BALANC.md) · [Informe de balanç](docs/BALANC.md). Al mur, desplegueu **Per què ha canviat el marcador?** abans de passar de ronda.

> **Multimèdia** · [Guia d’Arrels Social](docs/ARRELS-SOCIAL.md). El text està actiu per defecte. El cap pot habilitar fotos i vídeos autoritzats en crear la sala.

</details>

## Regla vigent de victòria

L’equip [tria el perfil](docs/disseny/09-perfils.md). Guanya per [missions i desempat per estadístiques](docs/disseny/04-puntuacio.md). La suma de punts només descriu la demostració antiga. Els nou perfils són jugables. Cal validar-ne l’equilibri amb participants.

> **Disseny vigent del joc** · Llegeix primer el [document de disseny](docs/disseny/README.md). Les decisions confirmades prevalen sobre les regles anteriors. El simulador de quatre indicadors continua disponible. La partida local ja utilitza les vuit estadístiques. No converteixis les propostes pendents en requisits.

Cada equip és un canal. Tothom rep la mateixa situació i tria una de tres estratègies en secret. La gràcia és decidir si us convé fer pinya, destacar o anar a contracorrent. Després cal defensar l’estratègia en una publicació. El cap valora com l’heu explicada i el programa resol totes les decisions alhora.

## Simulador antic de terminal

Obre aquesta carpeta al terminal. Cal Node.js 24.12 o posterior amb suport per a TypeScript. La demostració i les proves no requereixen cap instal·lació de paquets ni cap clau.

```sh
node --version
npm test
npm run demo
npm run demo -- 2 A2 A3 B3 C1
```

El primer número tria la carta i després hi ha una resposta per equip. B3 vol dir opció B i tres criteris assolits. Un guionet sol indica que l’equip passa. La simulació parteix de 50/50/50/0 cada vegada. Per jugar diverses rondes amb paper, feu servir el marcador del PDF. El simulador només necessita el recompte de criteris, la web local utilitza dues notes independents de l’1 al 10 per peça.

A l’exemple de la carta 2, dos equips critiquen de seguida i el que havia demanat el vídeo sencer rep 7 punts extra de popularitat. Prova a canviar A2 per C2 i compara el resultat de B3.

## Continuar amb Codex

Obre aquesta carpeta i consulta [AGENTS.md](AGENTS.md). Les skills locals són accessibles a `.agents/skills`. La propera comprovació és l’assaig presencial amb la Wi-Fi i els mòbils del cau. L’agent cau d’OpenCode es conserva com a opció. Consulta [les eines](docs/EINES-OPENCODE.md).


## On es canvia cada cosa?

| Fitxer | Funció |
| --- | --- |
| AGENTS.md | Regles permanents per a qualsevol agent |
| .opencode/agents/cau.md | Perfil seleccionable a OpenCode |
| docs/PLA.md | Pantalles, arquitectura, encàrrecs i proves d’acceptació |
| docs/ESTAT.md | Què funciona i quina feina toca ara |
| docs/JOC.md | Regles, valoració i exemples per preparar l’activitat |
| content/cartes.json | Dilemes, reptes, opcions i efectes de grup |
| src/game/motor.ts | Càlcul reproduïble de la ronda |
| scripts/demo.ts | Simulació d’una ronda des del terminal |
| tests/motor.test.ts | Proves del motor i del contingut |

## Documentació tècnica

- [OpenCode, instruccions de projecte](https://opencode.ai/docs/instructions/) i [agents](https://opencode.ai/docs/agents/)
- [TypeScript amb Node.js](https://nodejs.org/api/typescript.html) i [instal·lació de Next.js](https://nextjs.org/docs/app/getting-started/installation)
- [Sessions anònimes](https://supabase.com/docs/guides/auth/auth-anonymous), [canvis en temps real](https://supabase.com/docs/guides/realtime/postgres-changes) i [fitxers privats](https://supabase.com/docs/guides/storage/buckets/fundamentals)
- [Càmera al navegador i HTTPS](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)

## Simulació econòmica

Executa `npm run economia` per comparar sis rondes amb i sense campanya per als nou perfils. Consulta [les hipòtesis](docs/disseny/18-economia.md) i [el catàleg d’objectes especials](content/premis.json). El mòdul econòmic és independent del simulador antic de quatre indicadors.

## Campanyes i resum amb barres

Obre [el resum privat interactiu](resum.html) i alterna entre encàrrec complert i incomplert. Regenera’l amb `npm run resum`. Consulta [les regles per a les vint empreses](docs/disseny/19-campanyes.md). El JSON complet és intern del servidor.

## Eines d’OpenCode

[Instal·lació, seguretat i verificació de les 15 skills i els quatre MCP](docs/EINES-OPENCODE.md). En una còpia nova, restaura les dependències de desenvolupament amb `npm ci --ignore-scripts`. Les skills locals ja venen incloses.
