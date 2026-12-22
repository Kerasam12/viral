# 19 · Campanyes privades

[Índex](README.md) · [Catàleg intern amb els encàrrecs](../../content/campanyes.json) · [Economia](18-economia.md)

## Decisions confirmades 70–76

Cada ronda pot arribar una oferta privada a cada equip. Les empreses tenen dues o tres especialitzacions preferides, però tots els canals reben també ofertes controvertides. Un altre equip no pot veure ni prendre una oferta. El preu depèn del sector i augmenta amb els seguidors en el moment d’emetre l’oferta.

L’equip pot acceptar-la ara, conservar-la per a una ronda posterior o rebutjar-la sense penalització. Quan l’accepta, l’ha de completar en aquella mateixa ronda dins de la resposta a la situació global. Cap contracte dura diverses rondes. Si incompleix, no cobra, perd credibilitat i paga una penalització.

## Exemple tal com el veu el canal

> **Arrels Gaming · 1.477,98 €**  
> Publica un vídeo. Presenta el dilema com un nivell amb un obstacle i una recompensa. Integra-hi el nom de la marca i identifica la publicitat fictícia.  
> **Accepta ara** · **Desa** · **Rebutja**

L’oferta mostra l’empresa, la remuneració, el format i la tasca. No inclou risc, efectes, preferències ni pistes sobre la reputació, ni tan sols amb el radar. El detall de sancions per incompliment es pot consultar a les regles generals. El contingut es queda dins del joc. Per a les marques d’apostes, els reptes són de rol sobre patrocinis ficticis, sense apostes, enllaços ni crides a jugar.

## Parametrització del pilot · Pendent de validació

1. Reservar en secret una ronda a l’atzar entre les quatre primeres de cada equip, o entre les disponibles si n’hi ha menys. En aquesta ronda se sorteja una oferta de risc alt entre sis marques. En la resta, probabilitat del 40% de rebre una oferta entre les vint empreses. Amb sis rondes això dona tres ofertes de mitjana. Rebre’n una no obliga a acceptar-la.
2. Preu en euros = base del sector × (1 + seguidors / 100.000) × factor del perfil × factor de credibilitat × afinitat. L’afinitat és 1,15 si el perfil és preferit i 1 altrament. Arrodonir al cèntim i desar el preu. Amb credibilitat zero, es poden guardar ofertes, però queda bloquejada l’acceptació fins a recuperar-la. El rescat obligatori es regeix pel capítol 16.
3. En el pilot, limitar l’acceptació a una campanya ordinària per equip i ronda. Les altres continuen a la bústia fins al final de la partida. En una pausa forçada, conservar les propostes. Les notificacions, el sorteig i els efectes no es repeteixen en reconnectar.
4. Si el cap confirma que la mateixa peça compleix l’encàrrec i respon al dilema, pagar el preu pactat. Aplicar després els canvis interns de confiança i polèmica. Si falla, cobrar 0 €, restar 10 punts de credibilitat i descomptar un 20% de l’import promès. El saldo mai baixa de zero. Cap penalització per ignorar o rebutjar una oferta pendent.
5. Les modificacions temporals de botiga i premis es comptaran una vegada a la liquidació final. El mòdul de prova encara no enllaça l’inventari ni desa la bústia.

## Només per als caps i el servidor

El risc queda al servidor. En el pilot, un contracte complert de risc baix no té impacte addicional. El de risc mitjà resta 3 de credibilitat i suma 5 de polèmica. El de risc alt resta 10 de credibilitat i suma 15 de polèmica abans dels modificadors. El catàleg complet inclou la tasca específica de cada marca.

| Empresa | Sector | Base | Perfils preferits | Peça | Risc intern |
|---|---|---:|---|---|---|
| Aigua Arrels | Aigua mineral | 450 € | fitness, escolta | Tuit | baix |
| Arrels Outdoor | Acampada | 600 € | escolta, fitness | Foto | baix |
| Arrels Burger | Restauració | 650 € | foodie, humorista | Vídeo | mitjà |
| Arrels Sport | Esport | 650 € | fitness, gamer | Foto | baix |
| Arrels Gaming | Videojocs | 850 € | gamer, misteri | Vídeo | mitjà |
| Arrels Mobile | Tecnologia | 900 € | gamer, cantant, misteri | Foto | baix |
| Arrels Fashion | Moda ràpida | 900 € | cantant, humorista | Foto | mitjà |
| Arrels Airlines | Viatges | 900 € | escolta, cantant | Tuit | mitjà |
| Arrels Energy | Begudes energètiques | 950 € | fitness, gamer | Vídeo | mitjà |
| EcoArrels | Sostenibilitat | 500 € | activista, escolta | Foto | baix |
| Arrels Coin | Moneda virtual fictícia | 1450 € | criptobro, gamer | Tuit | alt |
| Casino Arrels | Casino fictici | 1800 € | criptobro, misteri | Vídeo | alt |
| Arrels Express | Comerç electrònic | 800 € | foodie, criptobro | Tuit | mitjà |
| Arrels Music | Música | 700 € | cantant, humorista | Vídeo | baix |
| Arrels Beauty | Cosmètica | 650 € | cantant, foodie | Foto | mitjà |
| Arrels AI | Intel·ligència artificial | 850 € | gamer, activista, misteri | Tuit | mitjà |
| Arrels Bet | Apostes esportives fictícies | 1750 € | fitness, criptobro | Tuit | alt |
| Arrels Jackpot | Saló de joc fictici | 1900 € | humorista, cantant | Foto | alt |
| Arrels Crèdit Flaix | Crèdit ràpid fictici | 1550 € | criptobro, foodie | Vídeo | alt |
| Arrels Dades | Comerç de dades fictici | 1650 € | activista, escolta, misteri | Tuit | alt |

## [Viralitat · 196–210](37-viralitat.md)

Una integració ben valorada aporta un 12,5% o un 25% extra al patrocini complert. La viralitat pot facilitar ofertes o provocar la retirada de patrocinadors. La [retirada segons intensitat](38-calcul-viralitat.md) pot afectar noves ofertes i suspendre algunes marques dues rondes. Es mantenen les ofertes guardades i els acords complerts.
