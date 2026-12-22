# Simulació de partides senceres

Amb `npm run simula:partida` es reprodueixen 100 partides de sis rondes, vuit equips per partida i perfils rotatius. Llavor 181225. Són 800 trajectòries i 4800 torns. Es comproven el podi, els límits inferiors, la unicitat de les missions i les globals sense repetir.

## Resultats

- 284 esdeveniments entre rondes, 1157 situacions individuals i 1934 campanyes integrades.
- 1 torns de pausa obligatòria i 14 torns amb encàrrec de recuperació.
- 2.32 regals per canal de mitjana. 24 canals sense cap regal i 526 amb dos o tres.
- Repartiment per nombre de regals (quantitat → canals) · 0 → 24 · 1 → 152 · 2 → 272 · 3 → 254 · 4 → 91 · 5 → 7.
- Repartiment per missions completades (quantitat → canals) · 1 → 3 · 2 → 45 · 3 → 207 · 4 → 329 · 5 → 216.
- 10 partides amb vot de desempat.

## Com s’ha simulat

El motor resol les sis rondes i la gala. G14 obre la partida. Es tria uniformement entre opcions disponibles, amb notes independents del 4 al 9. Cada principal rep una reacció rival. Es dona per validada la prova específica quan hi ha una parella recíproca. Els canals intenten col·laborar per parelles el 35% de les rondes. Es marca la prova creativa amb un 20% de probabilitat. S’intenta comprar el 20% de les vegades abans de l’última ronda, integrar una oferta pendent el 60% i descansar el 5% si no hi ha campanya. Les individuals es responen amb A si es publica. S’accepten les propostes de gala i es vota el primer finalista en cas de desempat.

És una prova del motor amb decisions inventades. No mesura la dificultat percebuda, el temps dels caps ni el comportament del Wi-Fi. El simulador antic d’objectes parteix d’oportunitats prefixades i no és directament comparable.
