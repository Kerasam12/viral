# VIRAL! · Coautoria i republicacions

## Publicar amb un altre canal

1. Cada equip envia primer la seva pròpia resposta al repte.
2. Un equip obre **Afegeix una secundària**, prepara la publicació i selecciona l’altre canal a **Autoria**. En enviar-la, el servidor transmet una invitació privada dins la sala.
3. El mòbil principal convidat revisa la peça i prem **Accepta la coautoria** abans que es tanquin els enviaments. Cal que tingui una resposta principal i una plaça secundària lliure. També pot declinar. Si no hi ha acceptació, la peça es publica sota l’autoria del canal que l’ha enviat.
4. Al mur hi ha una sola peça amb els dos noms. Tots dos equips la poden trobar a **El meu canal**. Els caps la valoren una vegada per cap i qualsevol retirada afecta la mateixa peça.

La peça compartida ocupa una plaça secundària a cada canal. El motor parteix de l’abast del canal que envia la secundària i calcula una sola audiència, amb una única tirada viral. Els likes i els ingressos base de la peça es reparteixen segons els seguidors d’inici de ronda. Per exemple, amb 30.000 i 10.000 seguidors, els canals reben 900 i 300 d’un total de 1.200 likes. Amb tots dos canals a zero seguidors, el repartiment és a parts iguals. L’abast i els canvis directes de la peça es distribueixen proporcionalment. Les accions, els costos i les missions de la principal continuen sent propis de cada equip.

Els dos autors queden exclosos de les reaccions i els vots d’enquesta de la seva peça. Una peça acceptada queda confirmada i els caps la poden retirar. Les regles de missions cooperatives segueixen el [procediment de validació propi](FITA-6.md).

## Republicar amb autoria

Al mur, el mòbil principal pot prémer **Republica** sota una peça visible d’un altre canal. La mateixa targeta identifica qui l’ha republicat i qui l’ha escrit. L’equip que la comparteix la pot trobar a **El meu canal** i pot desfer l’acció amb **Retira la republicació**.

La republicació es vincula a la publicació de la ronda actual i comparteix el seu recompte de likes, reaccions i comentaris. Cada canal que republica compta una vegada com a senyal de viralitat positiva de l’original (+4 abans d’aplicar la normalització per rivals i el límit social). Si desfà l’acció, es recalcula el senyal amb les altres interaccions vigents. Si els caps retiren l’original, desapareix també del mur dels canals que l’han republicat. Les històries temporals conserven la seva caducitat i queden fora d’aquest flux.

## Comprovar-ho

Executeu `npm run prova` i obriu el [mode de prova](http://127.0.0.1:3010/prova). Una prova curta de dues o tres rondes ja permet publicar i acceptar la coautoria, puntuar la peça amb dos caps i republicar la principal de l’altre equip. El joc normal conserva el flux de sales de sempre. [Guia del mode de prova](MODE-PROVA.md).
