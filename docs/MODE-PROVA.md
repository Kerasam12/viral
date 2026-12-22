# VIRAL! · Mode de prova en un navegador

> [Coautoria i republicacions](COAUTORIA-I-REPUBLICACIONS.md) · Dos canals poden compartir una secundària. El mur mostra l’autoria original en republicar.

## Arrenca i canvia de rol

Amb les dependències del projecte instal·lades, executa des de l’arrel del joc:

```sh
npm run prova
```

Obre [la sala de prova](http://127.0.0.1:3010/prova). Tria **3 rondes** per veure la publicació, el mur i la gala de pressa, o **6 rondes** per practicar també l’economia, la bústia, els regals i les missions.

Quan prems **Crea una sala de prova**, entres com a **Cap 1**. La sala incorpora **Cap 2**, **Equip Groc** i **Equip Rosa** i té els adjunts activats. Prem **Comença la partida**. Amb la barra **Mode de prova** pots canviar de rol des de la mateixa pestanya. Els dos caps es mantenen disponibles per valorar les peces. Cada equip conserva el seu propi esborrany.

## Recorregut ràpid

1. Amb **Equip Groc**, tria una resposta, obre **Foto i vídeo** i adjunta una imatge inventada. Marca **Publica com a història** i espera el rebut abans de canviar de rol. També pots posar una foto al **Perfil**.
2. Amb **Equip Rosa**, publica una **enquesta**. Torna a **Cap 1** i prem **Tanca els enviaments**. Valora les dues peces. Canvia a **Cap 2**, valora-les i prem **Resol la ronda**.
3. Amb **Equip Groc**, vota l’enquesta. Amb **Equip Rosa**, obre **Històries** per veure la foto. En avançar la ronda, la història desapareix i els likes es mantenen.
4. Si vols acabar de pressa, pots tancar i resoldre els torns restants sense publicacions. A la gala, confirma els guardons amb els dos caps. Per provar vídeos, l’ordinador necessita FFmpeg i ffprobe.

**Sales de prova** torna a la portada del mode. **Reprèn la sala de prova** recupera la sala en curs. **Crea una sala de prova** substitueix la sala anterior d’aquest navegador.

## Tornar a jugar sense el mode de prova

Atura `npm run prova` amb **Ctrl+C**. Després arrenca **`npm run xarxa`** per jugar amb altres dispositius, o **`npm run build`** seguit de **`npm start`** per fer servir la sala normal en local. També pots obrir [VIRAL.html](../VIRAL.html) per jugar amb un dispositiu i text.

El mode de prova escolta només a `127.0.0.1:3010` i fa servir dades temporals i una sessió separada. En aturar-lo, s’esborra l’entorn temporal. El joc normal conserva el seu desament, els QR i les sessions pròpies. La ruta de canvi de rol queda desactivada fora del llançador de prova.

## Prova automàtica

`npm run test:prova` arrenca una instància temporal, crea els quatre rols des d’un context nou de Chromium i comprova l’esborrany per equip, la foto, la història, el vot i els guardons. `npm run test:xarxa` comprova també que la ruta de prova no es pot utilitzar a la sala ordinària.
