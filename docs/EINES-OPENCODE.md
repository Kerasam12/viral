# OpenCode · Eines de VIRAL!

Revisió local del 18 de desembre de 2026 per a OpenCode 1.19.0. Les eines són de desenvolupament. El joc no necessita accés a cap MCP durant una partida.

## Ús

Obre OpenCode des de l’arrel del projecte amb `opencode --agent cau`. Si ja era obert, reinicia la sessió perquè torni a llegir la configuració. Per verificar la detecció, fes servir `opencode debug skill` i `opencode mcp list`. En una còpia nova del ZIP, amb Node compatible amb el projecte, executa primer:

```sh
npm ci --ignore-scripts
node node_modules/playwright/cli.js install chromium --only-shell
npm run pw -- --version
```

La segona ordre només cal si falta el navegador corresponent. No instal·la eines globalment amb npm. El navegador es desa a la memòria cau de Playwright de l’usuari. Les dependències i els binaris regenerables no formen part del ZIP.

## Skills

| Tasca | Skill del projecte |
|---|---|
| Fórmules, missions i resolució | viral-game-engine |
| Identitat visual i pantalles | viral-ui-design |
| Primera ronda i usabilitat | viral-player-experience |
| Sales, sessions i concurrència | viral-multiplayer |
| Catàlegs i narrativa | viral-content |
| Simulacions i equilibri | viral-game-balance |
| Menors, privacitat i aïllament de dades | viral-privacy |
| Proves de lògica i navegador | viral-testing |

Les altres set són adaptacions documentals locals de fonts oficials. Les [revisions exactes](skills-sources.json) identifiquen la procedència. Vercel aporta vercel-react-best-practices i web-design-guidelines. Supabase aporta supabase i supabase-postgres-best-practices. Anthropic aporta frontend-design i la base de viral-skill-creator, reanomenada perquè una altra skill global ja ocupava skill-creator. Microsoft aporta la base de playwright-cli.

Només s’han incorporat Markdown i avisos de llicència a les carpetes de skills. S’han retallat fluxos externs, exemples d’instal·lació global, accions de sessió i automatitzacions alienes al projecte. La skill de Supabase conserva recomanacions i exemples SQL per a entorns locals. No s’han copiat scripts de les skills, plugins ni instal·ladors globals. Les skills no són una barrera de seguretat per a una sessió de terminal.

## Servidors MCP

| Nom | Estat de projecte | Abast |
|---|---|---|
| playwright | Actiu, eines amb confirmació | Chromium sense perfil personal, sandbox actiu, servei de prova a localhost o 127.0.0.1 al port 3000. Es deneguen execució directa de codi, avaluació, pujada, arrossegament de fitxers, inspecció de peticions i instal·lació des de l’MCP. |
| context7 | Actiu, eines amb confirmació | Documentació pública a https://mcp.context7.com/mcp. Una consulta aprovada surt de l’ordinador. Envia només el nom de biblioteca i una pregunta genèrica. |
| supabase | Desactivat | Punt oficial configurat amb read_only=true i features=docs. Sense projecte vinculat ni accés a taules. |
| github | Desactivat | Punt oficial remot per a repositoris en lectura. Sense autenticació configurada. |

Per activar una integració remota opcional, comprova primer l’abast del compte de desenvolupament i modifica només el seu camp enabled a opencode.json. Si cal, autentica el servei amb OpenCode. No desis tokens al repositori. No cal fer-ho per a la primera fita. Els permisos MCP no limiten les ordres directes de terminal. El filtre d’orígens de Playwright no cobreix tots els redireccionaments. No utilitzis sessions personals ni dades de participants.

## Comprovacions i manteniment

- Versions fixades a package-lock.json. @playwright/cli 0.1.26 i @playwright/mcp 0.0.87 comparteixen playwright i playwright-core 1.66.0-alpha-2026-12-10. Són dependències de desenvolupament. L’adaptador del navegador usa el registre intern de la versió fixada. Cal tornar a provar-lo després de qualsevol canvi de versió.
- Instal·lació amb scripts desactivats. npm audit no ha indicat vulnerabilitats conegudes i npm audit signatures ha verificat les signatures de registre i les attestacions de procedència dels quatre paquets instal·lats. S’han revisat els punts d’entrada i les instruccions locals. No s’ha fet una auditoria línia per línia de tot Chromium ni dels serveis remots.
- Des de l’arrel, `sha256sum -c docs/eines.sha256` compara els fitxers instal·lats amb la revisió local. El manifest és per detectar canvis accidentals. No és una signatura independent. Revisa els canvis abans d’actualitzar-lo.
- S’ha provat la detecció de les 15 skills locals, la llista de servidors, la navegació a una pàgina sintètica local via MCP i la CLI amb una sessió temporal. No s’ha enviat contingut del projecte a un model ni s’han autenticat GitHub o Supabase. Els serveis remots i les vulnerabilitats conegudes poden canviar.

[OpenCode](https://opencode.ai/docs/mcp-servers/) · [Microsoft](https://github.com/microsoft/playwright-mcp) · [Context7](https://github.com/upstash/context7) · [Supabase](https://supabase.com/docs/guides/getting-started/mcp) · [GitHub](https://github.com/github/github-mcp-server/blob/main/docs/remote-server.md)
