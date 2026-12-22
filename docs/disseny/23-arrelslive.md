# 23 · ArrelsLive

## Projecció de la sala web

[Vista del vestíbul](../imatges/arrelslive-barres.png) · [Notícia i consigna](../imatges/arrelslive-noticia.png)

ArrelsLive comparteix la capçalera granat i la il·lustració de muntanyes amb els canals. Al vestíbul, el QR de la sala ocupa la zona de la notícia. Durant la creació s’hi veuen el titular, el resum i el temps restant. La consigna pot ocupar més d’una línia al peu. El marcador associa cada nom amb el seu avatar i l’estat públic. En amplades intermèdies s’oculta l’avatar per reservar espai al nom. A la projecció no apareixen els diners, la credibilitat ni la salut mental.


## Balanç de cada ronda

[Projecció amb quatre equips ficticis](../imatges/arrelslive-balanc.png) · [Balanç al mòbil](../imatges/canal-balanc.png)

A sota de cada total hi ha la diferència respecte al tancament de la ronda anterior. A la primera ronda es pren el valor inicial. El signe **+** en verd indica augment, el **−** en vermell indica disminució i el **0** en gris indica que el valor es manté. Els colors indiquen direcció. Per exemple, una baixada de polèmica també surt en vermell. Les xifres grans s’abreugen i el títol de la variació conté el valor exacte.

Quan arriba el primer balanç d’una ronda, les barres que han canviat s’omplen o es buiden des del valor anterior durant 1,05 segons. Les sincronitzacions i les reaccions posteriors actualitzen el marcador sense repetir el moviment. El navegador recorda la ronda per sala i rol a la pestanya. Amb el moviment reduït activat, els valors apareixen directament. Si el navegador bloqueja l’emmagatzematge de sessió, recarregar la pàgina pot tornar a mostrar l’animació.

Al vestíbul i abans de la primera resolució només es veuen els totals. Al mur, **Balanç provisional · R1** identifica la ronda que s’està valorant i les reaccions poden modificar el resultat. Quan comença la ronda següent, **Balanç · R1** manté l’última variació tancada. A la gala, els premis s’actualitzen quan el joc els atorga. Només s’hi mostren els cinc indicadors públics.

Les barres del marcador tenen contorn fosc i marques cada cinquè de l’escala. Els seguidors i els likes mostren només el total i la variació, sense barra. La popularitat i la polèmica van de 0 a 100. Els premis tenen tres segments. Les xifres indiquen els valors de cada equip.

> [Fita 10 · Arrels OS i primera partida](../FITA-10.md) · Premeu **Prova una ronda** per practicar sense publicar. Durant el joc, **Crear** porta directament a la resposta. La barra segmentada indica el progrés de les rondes.

> [Fita 7 · Panell dels caps i ArrelsLive](../FITA-7.md) · Aquesta fitxa inclou propostes futures. La guia de la fita diferencia les funcions del pilot de les ampliacions pendents.

[Índex](README.md) · [Maqueta pública amb comandament de prova](../../arrelslive.html) · [Panell dels caps](22-panell-caps.md)

## 107 i 108-E · Canal públic

El nom és **ArrelsLive**. Adaptar la composició a cada fase amb els colors del fulard i el vermell de Pioners. Dissenyar per a projecció horitzontal 16∶9, amb contrast fort, textos breus i xifres grans. En producció el comandament queda als dispositius dels caps.

| Moment | Què veu la sala |
|---|---|
| Espera | Presentació del concurs i equips connectats |
| Notícia | Informatiu amb el titular i la situació global |
| Debat i creació · 109-B | Situació, temps restant i estat públic de tots els equips, amb les cinc estadístiques sota cada nom i sense rotació de publicacions |
| Mur · 110-A | Publicacions públiques automàtiques, una rere l’altra |
| Resultats · 112-B | Vista d’equips i vista general amb personatges, totes dues ordenades per seguidors |
| Premis | Gala amb categoria i equip guardonat |
| Final · 116-D | Resum, moments virals, premis, missions, classificació progressiva, podi i celebració |

A la vista general i a la classificació, mostrar sota cada nom els seguidors, els likes, els premis, la popularitat i la polèmica. Les dues últimes xifres van de 0 a 100. Conservar les mateixes icones i el mateix ordre que al resum dels caps. La classificació continua ordenada per seguidors.

Proposta per als estats públics: creant, enviat, descans i fora de línia. No explicar per què descansa un equip. No enviar informació privada al projector, inclosos saldos, missions secretes, notes, avisos interns o prediccions exactes. En la gala final es revela el recompte de missions de cada equip.

La [vista general de classificació](28-personatges.md) diferencia visualment els secundaris dels participants. La pantalla de creació continua mostrant els equips. Només els participants apareixen al podi final.

## Marcador principal i accés al projector

Al panell dels caps, **Obre el projector** genera una invitació d’un sol ús amb enllaç directe a la vista projectable. Prem **Mostra ArrelsLive aquí** per obrir una finestra dins del joc o escaneja el QR en un altre dispositiu. L’accés del projector utilitza una sessió separada i té control de pantalla completa.

La pantalla **ArrelsLive** és la que queda projectada des de l’entrada fins a la gala. En una sola vista i sense desplaçament hi ha la ronda i la fase, el temps restant quan toca, el titular o l’acció següent i el marcador. Mostrar sota cada equip seguidors, likes, premis, popularitat i polèmica. Al vestíbul i durant la partida, mostrar també **equips connectats / inscrits** i **participants connectats**. Un participant connectat és una sessió activa de principal o ajudant. Els caps i la pantalla es compten a part si es mostren. La xifra de sessions es pot diferenciar del total presencial.

El marcador ocupa la zona principal amb files d’equip, nombres grans i tres barres per equip. Els seguidors i els likes són comptadors. La popularitat i la polèmica tenen escala 0–100 i els premis escala 0–3. Les peces, els avisos i els moments de gala utilitzen una zona de la mateixa pantalla. El marcador es manté disponible. Durant la gala només incorpora els guardons ja revelats. La cortina manual dels caps es conserva. Si es perd connexió, mostrar les darreres xifres amb un avís visible fins que la vista es recuperi.

Acceptació: projectar amb vuit equips en 16∶9, comprovar lectura des del fons, reconnectar un principal i un ajudant i verificar els dos recomptes. Inspeccionar que el projector no rep saldos, credibilitat, salut mental, notes, missions secretes ni resultats de gala pendents.

## 110-A, 111-D i 114-E · Reproducció

Avançar automàticament per la cua de peces públiques. Proposta de pilot: 8 segons per text o fotografia i la durada real de cada vídeo. En acabar la cua, mostrar una espera. Si es retira una peça, ometre-la també en reprendre. Si un vídeo falla, avisar els caps i continuar.

Els vídeos s’inicien automàticament i els caps en controlen la pausa, la represa, el volum i el silenci. Si el navegador bloqueja el so, començar en silenci i permetre activar l’àudio al dispositiu de projecció. **No hi ha música ambiental ni de gala.** L’àudio propi dels vídeos es conserva. Els efectes puntuals de la decisió 96 són independents i es poden silenciar.

## 113-I · Esdeveniments

Incloure notícies d’última hora, viralitat positiva i negativa, escàndols i polèmiques, canvis d’algoritme, campanyes solidàries, la gala final, rècords i compte enrere especial dels últims deu segons. Reservar les sorpreses narratives per a l’interval entre rondes. Durant la creació, mantenir el repte estable i el rellotge visible, inclosos els últims deu segons. Una pausa també atura el compte enrere. Oferir una versió sense animacions intenses.

## 115-C i D · Comandament

La pantalla segueix la partida automàticament. Qualsevol cap la pot controlar des del panell o del mòbil. Permetre escollir escena, pausar o reprendre la projecció, avançar i tornar al seguiment automàtic. Distingir pausa de reproducció i pausa de ronda. En reconnectar, recuperar l’escena actual i el temps del servidor. Proposta per al pilot: si falla la connexió, congelar l’escena amb un avís de reconnexió.

## 116-D · Gala final

1. Revelar la part pública de les [conseqüències pendents](26-probabilitats.md) i aplicar-les al resultat. Tancar les revisions i resoldre els premis que compten per al desempat. Preparar el resultat segons la [victòria per missions](04-puntuacio.md).
2. Resumir la partida, mostrar moments virals i lliurar premis individuals.
3. Revelar el nombre de missions completades, després les posicions de l’última fins a la quarta i tot seguit el tercer lloc.
4. Revelar el segon lloc i després la victòria. Fer cada pas amb el comandament de la [gala esglaonada](10-gales.md). Celebrar amb podi i confeti sense música. Adaptar la seqüència si hi ha menys equips o una victòria compartida.

**Prova clau.** Si un equip té més seguidors i un altre té més missions, el primer encapçala la classificació pública i el segon guanya el joc. Comprovar també que cap escena ni transició exposa les dades privades.

## [Viralitat · 196–210](37-viralitat.md)

Combinar avisos i reproduccions segons signe i intensitat. Reservar la pantalla completa per als resultats i destacar els fenòmens ×10.

## [Premis Fulard d’Or](10-gales.md) · 221–250

Les categories es revelen exclusivament a la gala final. Presentar les ternes sense ordenar per saldo, amb els cinc indicadors públics. El més polèmic, El més ric i Influencer de l’any tenen una animació pròpia. Cap import privat, vot individual o nota al projector. Els equips no voten els premis.
