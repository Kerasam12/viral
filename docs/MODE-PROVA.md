# VIRAL! · Mode de prova en un navegador

## Provar una campanya privada

Crea una sala de sis rondes. A **Opcions avançades**, posa **Oferta addicional (%)** a 100 per garantir una oferta a la primera ronda. Entra com a equip i obre **Bústia**. Revisa l’activitat de l’empresa, l’import i els passos abans de triar. Tanca la finestra, escriu la resposta i prova **Afegeix la marca i #publi**. Per ajornar-la, torna a la bústia i prem **Desa per a més endavant** abans de publicar. Si la publiques, canvia als caps assignats per comprovar l’encàrrec i puntuar la peça.

> [Coautoria i republicacions](COAUTORIA-I-REPUBLICACIONS.md) · Dos canals poden compartir una secundària. El mur mostra l’autoria original en republicar.

## Arrenca i canvia de rol

Amb les dependències del projecte instal·lades, executa des de l’arrel del joc:

```sh
npm run prova
```

Obre [la sala de prova](http://127.0.0.1:3010/prova). La configuració inicial crea **6 rondes**, **4 equips**, **2 caps**, un ajudant per equip i **ArrelsLive**, amb fotos i vídeos activats. Tria dues o tres rondes amb dos equips per a una prova curta. Pots seleccionar de dos a quatre caps i fins a nou equips. Amb cinc rondes o més, **Opcions avançades** ofereix la configuració de la temporada. Per exemple, redueix els minuts de creació o augmenta la freqüència d’ofertes i esdeveniments per observar aquests sistemes.

Quan prems **Crea una sala de prova**, entres com a **Cap 1**. Prem **Comença la partida**. Amb la barra **Mode de prova** canvies de cap, equip o pantalla des de la mateixa pestanya. Desplega **Ajudants** per entrar amb aquest rol. El selector forma part de la pàgina i es desplaça amb el contingut. La finestra d’ArrelsLive oberta des del panell dels caps mostra la projecció sense selector. Els rols creats per a la pràctica es mantenen disponibles quan canvies. Els esborranys del principal i de l’ajudant es desen per separat. Els caps reben la cua normal de valoració i es mantenen les dues notes per peça.

A **Fitxers de mostra**, pots descarregar una foto i un vídeo sintètics per pujar-los com a participant. El vídeo de mostra es genera si l’ordinador disposa de FFmpeg i ffprobe. Desmarca **Fotos i vídeos activats** abans de crear la sala si vols exercitar la petició d’adjunts i l’autorització del cap durant la partida.

## Recorregut ràpid

1. Amb **Equip Groc**, tria una resposta, prem **Foto** i **Tria una foto**. Adjunta una imatge inventada. A **Altres formats**, marca **Publica com a història** i espera el rebut abans de canviar de rol. També pots posar una foto tocant el nom del canal.
2. Amb **Equip Rosa**, obre **Altres formats** i prem **Fes una enquesta**. Torna a **Cap 1** i prem **Tanca els enviaments**. Valora les dues peces. Canvia a **Cap 2**, valora-les i prem **Resol la ronda**.
3. Amb **Equip Groc**, vota l’enquesta. Amb **Equip Rosa**, obre **Històries** per veure la foto. En avançar la ronda, la història desapareix i els likes es mantenen.
4. A la ronda següent, prova **Vídeo** amb un equip i **Text** amb l’altre. Espera **Adjunt validat**, afegeix un resum i confirma per veure el rebut. A **Inici**, toca el vídeo per reproduir-lo. A la gala, confirma amb els dos caps. Per al vídeo, l’ordinador necessita FFmpeg i ffprobe.

**Sales de prova** torna a la portada del mode. **Reprèn la sala de prova** recupera la sala en curs. **Crea una sala de prova** substitueix la sala anterior d’aquest navegador.

## Recorreguts de la partida completa

| Què vols provar | Com arribar-hi en un ordinador |
| --- | --- |
| Ajudants i perfil | A **Ajudants**, tria el del Groc. Envia una proposta de text i recupera-la des d’**Equip Groc**. Toca el nom del canal i canvia la foto amb la mostra. El nom i l’especialització es canvien a la sala d’espera. |
| Gravació i mur | Fes servir **Text**, **Foto** o **Vídeo** des del principal. Les secundàries permeten coautoria amb un altre equip. Valora les peces amb dos caps. Després prova històries, comentaris, reaccions, republicacions, enquestes i retirades des de l’equip o cap corresponent. |
| Botiga, campanyes i missions | Crea una temporada de cinc rondes o més. A cada equip, consulta **Bústia**, **Missions** i **Botiga** des del canal d’Arrels Social. La botiga s’obre sobre la partida amb el mateix equip i la compra queda activa a la ronda següent. Els caps poden escollir la notícia al vestíbul i entre rondes. Les ofertes i les situacions depenen de la carta i de la partida. |
| Regals i reptes | Amb **Cap 1**, obre **Regals** per donar un objecte immediat o programat. Canvia a l’equip per veure l’inventari i activar-lo quan pertoqui. Prova les variants entre dos equips. En els encàrrecs que necessiten una ronda futura, deixa marge abans de la gala. |
| Comptes ficticis | Amb un cap, obre **Comptes de ficció**, assumeix un compte i publica o modera durant el mur. Canvia a un equip per respondre o reaccionar. |
| Panell dels caps | Engega la ronda i tria **Marcador**, **Controls** o **Cua**. Envia una peça com a equip i torna a cada cap per comprovar les valoracions assignades. |
| Projector i comandament | Prem **Obre el projector** i **Mostra ArrelsLive aquí** per veure la projecció sobre el panell. Per continuar gestionant la sala mentre es projecta, escaneja el QR en un altre dispositiu abans de fer servir la invitació local. Cada invitació és d’un sol ús. |
| Gala i desempat | Tanca les rondes i confirma els premis amb els caps presents. Si hi ha empat en la classificació general, canvia als equips habilitats per emetre els vots. Un tercer equip dona més possibilitats de reproduir aquest recorregut. |
| Invitacions i connexió | Obre l’enllaç privat d’un altre rol en un context de navegador independent. Per provar la recuperació, talla i torna a activar la connexió de la pestanya de l’equip mentre hi ha un esborrany. La Wi-Fi, les càmeres i l’experiència entre dispositius físics s’han de validar al cau. |

## Tornar a jugar sense el mode de prova

Atura `npm run prova` amb **Ctrl+C**. Després arrenca **`npm run xarxa`** per jugar amb altres dispositius, o **`npm run build`** seguit de **`npm start`** per fer servir la sala normal en local. També pots obrir [VIRAL.html](../VIRAL.html) per jugar amb un dispositiu i text.

El mode de prova escolta només a `127.0.0.1:3010` i fa servir dades temporals i una sessió separada. En aturar-lo, s’esborra l’entorn temporal. El joc normal conserva el seu desament, els QR i les sessions pròpies. La ruta de canvi de rol queda desactivada fora del llançador de prova.

## Prova automàtica

`npm run test:prova` arrenca una instància temporal, crea dos caps, dos equips, els seus ajudants i ArrelsLive en Chromium, i comprova l’esborrany per equip, els tres formats, el retorn a text després d’un error, el mur a 360 i 390 px, les interaccions i els guardons. La prova usa els fitxers sintètics del llançador i obre també una sala de sis rondes amb tres caps, quatre equips, temps personalitzat i projector amb un dispositiu simulat del mateix context de navegador. També verifica els cinc indicadors públics, la lectura autoritzada de vídeo i el missatge que reben els equips mentre esperen el mur. `npm run test:xarxa` comprova també que la ruta de prova no es pot utilitzar a la sala ordinària.
