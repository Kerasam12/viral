# 21 · Arrels OS i disseny visual

> [Històries i fotos de perfil](../HISTORIES-I-PERFILS.md) · Les històries caduquen en tancar la ronda. El principal pot triar una foto pròpia quan els adjunts estan activats.

> [Marcador compacte, adjunts i enquestes](../MARCADOR-I-ENQUESTES.md) · Els indicadors ocupen dues files i els equips poden demanar adjunts des del torn.

> [Marcador, perfils i adjunts](../INTERFICIE-I-ADJUNTS.md) · Les estadístiques són al capdamunt. Els caps poden activar fotos i vídeos des de la sala existent.

> [Implementació del pilot a la fita 11](../FITA-11.md) · Consulteu les regles vigents i les diferències respecte de la proposta inicial.

> [Fita 10 · Arrels OS i primera partida](../FITA-10.md) · Premeu **Prova una ronda** per practicar sense publicar. Durant el joc, **Crear** porta directament a la resposta. El pilot agrupa les eines en vuit accessos i una barra contextual de tres botons. Les dotze icones de la maqueta són una referència de disseny.

[Índex](README.md) · [Maqueta d’inici](../../arrels-os.html) · [Pantalles i permisos](12-pantalles.md) · [Arrels Social](20-arrels-social.md)

## Decisions 87–91 · Identitat i entrada al joc

**87-D i 88-A.** VIRAL! simula una xarxa social realista en mode clar. Després d’entrar a la partida, cada equip veu el seu mòbil fictici, Arrels OS. Els noms, els missatges i les notificacions pertanyen a la ficció del joc.

**89-E.** La identitat visual surt del fulard del cau. El rosa, el granat i el groc del fulard es combinen amb el vermell de la branca de Pioners. El vermell és un color principal i apareix també en accions habituals. Els avisos de perill han de portar text i un símbol propi. Els tons següents són una proposta per a la maqueta, pendent de comparar amb el fulard real.

| Ús proposat | Color | Codi |
|---|---|---|
| Acció principal, navegació activa, icones i avisos | Vermell de Pioners | `#D51E32` |
| Marca, títols i contrast | Granat | `#86183F` |
| Icones, gràfics i accents | Rosa | `#D83269` |
| Avisos, premis i detalls del fulard | Groc | `#FFCF36` |
| Text sobre fons clar o groc | Pruna fosc | `#351528` |
| Fons de l’escriptori | Rosa molt clar | `#FFF5F4` |

**90-C.** Arrels Social manté un únic perfil i una identitat comuna. Canvia la composició per afavorir la lectura a ArrelsX, la fotografia a ArrelsGram i el vídeo a ArrelsTok.

**91-C.** Inici porta a l’escriptori d’Arrels OS. L’equip ha de poder veure de seguida quant temps queda, què està passant i com respondre.

## Proposta de pantalla d’inici

1. A dalt, el símbol del fulard i el nom Arrels OS. El saldo privat obre el Banc i la bossa obre la Botiga.
2. Una il·lustració del campament emmarca la ronda, el temps restant i la fase. A sota, una targeta obre el repte a Actualitat.
3. Dotze icones quadrades amb nom curt a sota, com en un mòbil. Mantenir la proporció 1∶1, amb costats de 48 a 58 píxels i cantonades lleugerament arrodonides (11 píxels a la maqueta). El vermell destaca a ArrelsX, Notícies, Botiga, Missions i Stats, al botó Crear i al paisatge del campament. Els comptadors indiquen novetats per consultar.
4. La barra inferior manté Inici, Actualitat, Crear, Activitat i Perfil. Crear queda al centre per respondre al repte des de qualsevol aplicació.

| Fila | Primera | Segona | Tercera | Quarta |
|---|---|---|---|---|
| Publicacions | ArrelsX | ArrelsGram | ArrelsTok | Notícies |
| Gestió | Botiga | Banc | Campanyes | Missions |
| Canal | Premis | Stats | Perfil | Ajustos |

**Recorregut de prova.** Obriu «La riera es desborda», toqueu «Prepara la resposta» i escriviu un esborrany. Torneu a Inici, consulteu Campanyes i torneu a Crear. El text ha de continuar disponible mentre la maqueta estigui oberta.

## 92-D · Estadístiques

Quatre targetes numèriques mostren seguidors, likes, diners i premis. Quatre barres mostren popularitat, credibilitat, salut mental i polèmica. Tocar un indicador desplega la seva evolució per ronda. Respectar [els permisos de les vuit estadístiques](03-estadistiques.md) en totes les vistes.

## 93-D · Avisos segons el context

| Esdeveniment | Com apareix | On s’obre |
|---|---|---|
| Repte global | Notícia d’última hora | Actualitat |
| Patrocini privat | Correu de l’empresa, sense indicador de risc | Campanyes |
| Crisi econòmica | Avís bancari privat | Banc |
| Crisi de reputació | Onada de comentaris | Activitat |
| Gala | Invitació | Premis |
| Missió secreta | Sobre tancat fins al desbloqueig | Missions |
| Canvi d’algoritme | Comunicat de la plataforma | Actualitat |
| Viralitat positiva o negativa | Avís de tendència | Publicació afectada |

Agrupar els comentaris simultanis en un sol avís. Si hi ha un esborrany obert, conservar-lo en consultar la notificació. El projector rep únicament els esdeveniments públics.

## Decisions 94–96 · Icones, moviment i so

- **94-F.** Icones vectorials modernes amb etiquetes llegibles. Il·lustracions originals per als objectes, premis i elements del joc.
- **95-D.** Transicions discretes en la navegació habitual. Reservar les celebracions i els efectes més vistosos per a premis, gales i moments virals. Amb moviment reduït, mantenir el resultat en text i imatge estàtica.
- **96-D.** Als mòbils, només sons de notificació. Efectes especials al projector. La decisió 114-E exclou la música. Es manté el so propi dels vídeos. Permetre silenciar cada dispositiu i mostrar també visualment qualsevol avís sonor.

## Validació per a OpenCode

- Comprovar a 320, 360 i 390 píxels que la ronda, el temps i el repte es llegeixen sense desplaçament horitzontal. Fer que el text i les icones siguin accessibles amb teclat i tacte.
- En la partida real, mantenir el temps sincronitzat entre dispositius quan l’equip canvia d’aplicació. Mostrar la pausa dels caps i el tancament de fase.
- Verificar amb dos equips que el saldo, les ofertes, les missions secretes i els esborranys només són visibles per a qui té permís.
- La maqueta és una prova de navegació amb temps fix i dades fictícies. Les pantalles interiors són exemples abreujats. No publica contingut, no executa compres, no reprodueix sons ni sincronitza equips.
