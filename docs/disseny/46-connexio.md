# 46 · Publicar, sincronitzar i recuperar la partida

> [Implementació del pilot a la fita 11](../FITA-11.md) · Consulteu les regles vigents i les diferències respecte de la proposta inicial.

> [Fita 6 · Estabilitat i justícia](../FITA-6.md) · Validació per canal de les missions cooperatives, correcció de notes, marge per als adjunts confirmats, votacions i neteja verificada.

> **Fita 3 disponible** · [Guia d’Arrels Social](../ARRELS-SOCIAL.md). El text està actiu per defecte. El cap pot habilitar fotos i vídeos autoritzats en crear la sala.

[Índex](README.md) · [Sala](45-sales.md) · [Privacitat](14-privacitat.md) · [Pla tècnic](../PLA.md)

## Publicar amb qualsevol mòbil

**Text disponible sempre.** L’editor ofereix el format més senzill admès i un botó «Canvia el format». Quan la carta demana una foto, un vídeo o una intervenció de veu, admetre també una descripció, guió o transcripció breu, fins a 600 caràcters. Manté la decisió, la missió i el compliment equivalent de l’encàrrec. Aplicar el desgast del text i reservar els avantatges específics de càmera per a vídeo real. En mode només text, adaptar també les campanyes i les recuperacions en generar-les. No exigir cap imatge personal.

- Una peça principal i com a màxim dues secundàries comparteixen els quatre minuts. Les secundàries tenen el 50% de l’abast inicial abans dels multiplicadors. No repeteixen els efectes de la tria global, el cobrament del contracte, l’ingrés fix ni el cost de vida. Les publicacions conjuntes comparteixen un identificador i dues revisions en total.
- Es pot editar una proposta fins que el principal confirma. Després del rebut, bloquejar canvis per evitar que les dues notes corresponguin a versions diferents. Un cap pot reobrir una peça, arxivar la versió anterior i invalidar-ne les notes i la projecció. Exigir noves revisions de la versió substituta. Les retirades de moderació prevalen.
- Si s’han habilitat mitjans, permetre captura o selecció nativa. Foto JPEG, PNG o WebP de fins a 5 MB. Vídeo MP4, MOV o WebM de fins a 20 segons i 15 MB. Comprovar tipus real, mida, durada i reproducció. Convertir imatges compatibles al dispositiu si és possible. Si un fitxer no és llegible, mantenir el text i oferir «Prova un altre fitxer» o «Envia el text».
- Iniciar la pujada privada quan es tria el fitxer. Mostrar progrés i conservar per separat el text. Esborrany o fitxer pujat no equival a publicació. Si s’ha confirmat abans del termini i la transferència consta iniciada al servidor, reservar fins a 30 segons de marge exclusivament per acabar aquell fitxer. No admetre decisions noves. Si falla, publicar només el text alternatiu si s’havia confirmat expressament. Si no, obrir incidència de lliurament. Mai publicar un esborrany pel temps esgotat.
- Després de la comprovació tècnica, els caps poden revisar les peces confirmades. En obrir el mur es fan públiques dins la sala automàticament. El mur carrega miniatures, els mòbils reprodueixen sota demanda i ArrelsLive només descarrega la peça en curs i la següent.

## Un sol rellotge i un sol resultat

El servidor desa l’intent de ronda, fase, versió, instant límit UTC i estat de pausa. Cada vista calcula el compte enrere amb la diferència entre el seu rellotge i el temps retornat pel servidor. Pausar conserva el temps restant. Reprendre fixa un nou termini. Una petició tardana no torna a obrir la fase. Una comprovació del servidor tanca la creació fins i tot si el dispositiu del cap dorm.

Cada ordre porta identificador únic generat pel client, versió esperada i intent. El servidor dedueix la sala, equip i rol de la sessió. Si una ordre es repeteix, retorna el rebut original. Si la versió és antiga, recupera l’estat vigent abans de permetre una nova acció. Conservar les tirades, els fets i saldos dins de la mateixa transacció de resolució. Un segon cap que premi «Següent» amb la versió anterior no pot saltar una fase.

## Connexió deficient

| Senyal | Resposta del joc |
|---|---|
| Es perd el canal en temps real | Recuperar la vista autoritzada de seguida. Si passen 10 segons sense confirmació de connexió, consultar cada 5 segons fins a restablir-la. No enviar el mur sencer. |
| Sense accés al servidor | Mostrar «Sense connexió · Text desat en aquest mòbil». Desar localment només el text propi, l’opció provisional i la seva caducitat. No conservar vídeos en una memòria cau persistent. Bloquejar compres i confirmacions sense rebut. |
| Es reconnecta el mòbil | Recuperar fase, hora, enviaments i saldo. Si hi ha una confirmació pendent, consultar el rebut abans de tornar-la a enviar amb el mateix identificador. Si la finestra ha tancat, conservar l’esborrany privat per a la incidència. |
| Falla el principal | Transferir des del dispositiu anterior o amb l’ajuda d’un cap. Revocar la sessió substituïda i promocionar un ajudant o emetre un nou QR. Recuperar el que hagi arribat al servidor. |
| Diversos equips desconnectats 30 segons | Avisar els caps, oferir «Pausa» i mostrar els equips afectats. Si tampoc hi arriba el cap, anotar l’hora del tall i reobrir el lliurament en reconnectar. No prometre una pausa remota sense connexió. |
| Cau el projector | El mur, el repte, el rellotge i els resultats continuen als mòbils. Tornar a obrir ArrelsLive només recupera la vista pública. |
| No torna la xarxa | Fer servir la [reserva en paper](../RESERVA.md). La versió en línia necessita accés al servidor. No fusionar dues partides divergents. |

La recuperació es basa en la darrera versió confirmada al servidor. Mostrar l’estat «Pendent» mentre falti el rebut. Esborrar l’esborrany local després de la confirmació, en sortir de la sala o en caducar.
