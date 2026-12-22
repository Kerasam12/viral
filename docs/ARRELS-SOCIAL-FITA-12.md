# VIRAL! · Arrels Social i formats de publicació

> [Funcionament actual del mur i l’editor](ARRELS-SOCIAL.md) · La iteració posterior posa el mur cronològic a **Inici** i els tres formats bàsics al mateix nivell.

> [Coautoria i republicacions](COAUTORIA-I-REPUBLICACIONS.md) · Dos canals poden compartir una secundària. El mur mostra l’autoria original en republicar.

## Del repte al mur

En el torn de l’equip, **Prepara la resposta** porta directament a les opcions i a l’editor. El botó per adjuntar fotos i vídeos continua al costat del repte. Es mantenen les dreceres quadrades d’Arrels OS i el marcador compacte.

El mur segueix l’estil Camp base, amb la foto o l’avatar, el nom i l’especialització a la capçalera de la peça. Les publicacions apareixen abans del directori i de la conversa general dels personatges. Les reaccions i els comentaris es fan a la publicació. El filtre per format encara separa ArrelsX, ArrelsGram, ArrelsTok i Històries.

**Per a tu** fa servir un ordre comú basat en la popularitat del canal, la viralitat de la peça i un petit desempat estable de la ronda. **Més recents** ordena els enviaments per hora de recepció. La publicació segueix la fase de la sala i les regles de visibilitat del servidor.

## Dos formats nous

| Format | Com publicar-lo | On es veu |
|---|---|---|
| Comunicat oficial | Marca **Publica un comunicat oficial** i escriu un text de fins a 600 caràcters. | ArrelsX, amb etiqueta pròpia i el text destacat. |
| Mem | Amb adjunts activats, tria **Foto**, marca **Converteix la foto en un mem** i afegeix un text de fins a 72 caràcters a sobre de la imatge. Escriu també un peu. | ArrelsGram, amb el text superposat sobre la foto. |

Els caps veuen el format i el contingut abans de valorar. Un comunicat o un mem poden ocupar la plaça principal o una secundària. El motor identifica el format i aplica la bonificació de la carta quan coincideix amb el suggeriment de la peça principal. Si falla la càrrega d’un mem i l’equip havia autoritzat el text alternatiu, la sala publica el peu com a text.

## Abast i proves

La [guia d’Arrels Social](ARRELS-SOCIAL.md) descriu la resta de formats i els límits dels adjunts. Els formats nous s’han integrat a la sala multijugador. El fitxer portàtil conserva l’editor escrit. La coautoria i la republicació vinculada a l’original es documenten a la [guia de publicacions compartides](COAUTORIA-I-REPUBLICACIONS.md).

Per reproduir la verificació dels formats i el mur, executeu `npm run test:prova` i, després de compilar, `npm run test:social`. La prova de quatre rols publica una història, un mem, una enquesta i un comunicat, comprova l’ordre de recepció al mur i tanca la gala.
