# Fita 6 · Estabilitat i justícia del joc

19 de desembre de 2026 · [Guia ràpida](GUIA-RAPIDA.md) · [Joc en xarxa](MULTIJUGADOR.md) · [Joc local](PARTIDA-LOCAL.md) · [Revisió prèvia](REVISIO-FITA-5.md)

## Què ha de fer un cap durant la partida

1. **Puntua com sempre.** Hi ha dues valoracions d’1 a 10 per peça. En xarxa pots obrir **Corregeix la teva nota** a la fitxa de l’equip abans de resoldre. Canviar la xifra manté les marques de la revisió. El servidor comprova la versió i la nota anterior. L’altre avaluador no veu la teva nota.
2. **Comprova la col·laboració.** A les partides de cinc a vuit rondes, quan dos canals es trien i tots dos han publicat, la fitxa de cada canal amb una missió cooperativa oberta mostra el seu objectiu i les dues aportacions. Un cap marca la casella de cada objectiu acreditat. Si només un equip el compleix, marca només aquell equip. El recompte abans de resoldre ajuda a detectar omissions. Deixar una casella buida és vàlid.
3. **Espera els adjunts confirmats.** En tancar els enviaments es pot seguir puntuant. Si hi ha transferències confirmades, la resolució queda bloquejada fins que es resolguin i hi hagi dues notes per peça. Un avís indica quantes falten.
4. **Revisa els vots.** El sistema conserva les paperetes dels caps i comprova el quòrum en cada sincronització. Calen dues paperetes com a mínim i el vot de cada cap que encara consta connectat. Si algú marxa, deixa de comptar com a connectat quan passen 30 segons des del darrer senyal. Els guardons s’apliquen una sola vegada.
5. **Si falta un vot de desempat**, intenta recuperar el principal amb **Vincula un mòbil nou**. Si no torna, un cap pot confirmar l’abstenció definitiva del canal desconnectat. No es pot abstenir un canal connectat ni un que ja hagi votat. Es conserven els vots emesos. Si no hi ha vots vàlids o persisteix l’empat al màxim, els finalistes empatats comparteixen la victòria.
6. **Tanca i esborra.** El cap rep una confirmació de neteja verificada o un avís de neteja pendent. En el segon cas, deixa el servidor en marxa. El servei reintenta la neteja cada minut i conserva el registre tècnic dels fitxers pendents. Abans d’apagar, comprova el directori privat i els avisos del servei si hi ha hagut errors.

## Criteris de missió

Una selecció recíproca permet aplicar els efectes normals de col·laborar. Per superar la missió concreta també cal l’acreditació del cap, una mitjana de la principal d’almenys 5, totes dues principals visibles i una plaça disponible dins del màxim de dues missions per ronda. La segona missió cooperativa exigeix haver completat la primera en una ronda anterior. Es manté l’ordre automàtic del pilot si coincideixen més de dues proves. Els llindars estadístics continuen sent automàtics.

Si es reobre un torn, l’acreditació de la parella caduca. Cal revisar les aportacions noves. Retirar una principal impedeix que la parella puntuï la missió quan es recalcula el mur. A la demostració de dues a quatre rondes es manté la validació manual de missions.

En un únic dispositiu, els caps tenen els controls d’acreditació i de correcció de les dues notes a **Tot a punt!**, després de les revisions i abans de resoldre. La privacitat és visual. El servidor i les transferències multimèdia només intervenen en el mode de xarxa.

## Què pot fer l’equip si la connexió és lenta

- Tria la foto o el vídeo i escriu el peu. Quan el servidor ja coneix el fitxer, pots prémer **Confirma durant la càrrega**. Cal que la confirmació arribi abans del tancament. Si l’adjunt ja està validat, publica com sempre.
- Si vols que es publiqui el text en cas de fallada, marca expressament la casella abans de confirmar. Per defecte està desmarcada. La confirmació fixa el fitxer, el text, l’opció i el pla. El marge és de 30 segons a partir del tancament real, inclòs el tancament anticipat. No permet una altra tria ni un fitxer diferent.
- Mantén la pestanya oberta fins al rebut. Davant d’un tall, prem **Reprèn la càrrega** quan la connexió torni. Recarregar la pestanya pot perdre els fragments encara no enviats. El navegador no conserva el vídeo de manera persistent. Si s’esgota el marge sense alternativa autoritzada, queda una incidència i la peça no es publica.
- Si es perd la resposta d’una ordre de joc, el client fa un segon intent amb el mateix identificador. El servidor reconeix les ordres ja aplicades. Si encara falta connexió, comprova el rebut en tornar. No hi ha una cua persistent d’ordres per publicar fora de línia. Les invitacions i l’esborrament no es repeteixen automàticament.

## Comprovar-ho abans del cau

| Prova | Resultat esperat |
|---|---|
| Dos equips publiquen «Hola» i es trien mútuament | Sense acreditació no obtenen la missió cooperativa |
| Un cap rectifica un 6 a 9 i l’altre ha posat un 7 | La mitjana és 8 i hi ha dues notes |
| Dos caps voten i el tercer marxa sense votar | Passat el termini de presència, la sincronització tanca els guardons |
| Un equip perd el mòbil en un desempat | Es pot substituir el principal o registrar l’abstenció quan consti absent |
| Un vídeo es confirma abans del tancament i es valida durant el marge | Arriba una sola peça amb el contingut confirmat |
| S’interromp el rebut després de desar la publicació | El reintent recupera la peça sense duplicar-la |
| La carpeta de fitxers no és accessible | Es manté la feina pendent fins que la neteja es pot verificar |

La [bateria de proves](PARTIDA-SENCERA.md#assaig-tècnic-reproduïble) utilitza dades fictícies. La [simulació](SIMULACIO-PARTIDA.md) pressuposa que les parelles recíproques acrediten l’objectiu. No estima quants caps l’acceptarien en una sessió real.

**Límits.** Queda pendent l’assaig amb Android, iPhone, projector i la Wi-Fi del cau. El servidor local per HTTP no xifra el trànsit. Manteniu el mode de text si no s’ha verificat la connexió i l’autorització per a imatges. La comprovació de neteja cobreix l’emmagatzematge gestionat pel joc, sense abastar les galeries dels mòbils, les captures ni les còpies externes. L’avís d’esborrament pendent reflecteix l’estat en tancar la sala i no s’actualitza després de revocar-ne la sessió.
