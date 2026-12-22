# 13 · Arquitectura del pilot

[Índex](README.md) · [Pla de desenvolupament](../PLA.md) · [Sales](45-sales.md) · [Connexió](46-connexio.md) · [Privacitat](14-privacitat.md)

## Una aplicació web

Conservar React, Next.js i TypeScript en un sol projecte. Fer servir Supabase per a PostgreSQL, sessions, avisos de canvis i fitxers privats. Per al pilot en línia, preveure una instància de l’aplicació amb Node i HTTPS i un únic projecte Supabase. L’allotjament es prepara una vegada fora de la partida. No cal instal·lar aplicacions als mòbils, preparar servidors a cada reunió ni disposar de claus d’IA per jugar. No contractar serveis ni desplegar sense autorització. Desenvolupar amb dades fictícies i recursos locals.

## Responsabilitats

- **Navegador.** Presentació, esborrany propi, temps estimat i enviament d’ordres. Rutes separades per a equip, caps i projector. Una sola interfície adaptable a cada rol.
- **Servidor.** Validar sessions, terminis, decisions, inventari i resultats. Retornar només els camps permesos. La configuració de sala es copia de [partida ràpida](../../content/partida-rapida.json) en crear-la i es congela en començar. El catàleg intern no es distribueix al navegador.
- **Motor.** Funcions pures de TypeScript. Rebre estat inicial i nombres aleatoris desats. Calcular accions col·lectives, notes, viralitat, economia, missions, recompenses i crisis sense crides de xarxa. El simulador antic de quatre indicadors continua com a referència de proves.
- **Persistència.** Transaccions per a compres, places, invitacions, canvis de fase i resolució. Un únic principal actiu per canal. Una única versió vigent per peça, dues notes de caps diferents i un únic efecte per fet. Les polítiques de base de dades també han d’aïllar sales i rols.
- **Temps i neteja.** Tasques del servidor per tancar terminis i eliminar dades caducades, amb verificació addicional quan arriba una ordre. Reprendre feines pendents després d’un reinici. Avisar només de canvis de versió i recuperar la vista filtrada.
- **Desplegament.** L’operador prepara l’accés d’organitzador, secrets de servidor, migracions, espai privat i neteja. Comprovar accés HTTPS, cost i capacitat amb dades fictícies abans del pilot. Si falla el vídeo, mantenir el mode de text. Si manca connexió, oferir la [reserva](../RESERVA.md).

## Criteri de prioritat

En conflictes, aplicar la decisió explícita més recent, després els valors del pilot dels capítols 44–46 i finalment les propostes antigues. El cap no ha de decidir coeficients. Mantenir els valors de prova als fitxers de dades i permetre restaurar els predeterminats. No activar contingut local que no s’hagi proporcionat ni desbloquejos secrets sense regla.
