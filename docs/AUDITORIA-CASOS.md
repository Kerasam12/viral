# VIRAL! · Comprovacions reproduïbles de l’auditoria

> Resultats de diagnòstic de la fita 10. Les primeres reproduccions descriuen els errors originals. El comportament actual i les correccions es documenten a la [fita 11](FITA-11.md).

21 de desembre de 2026 · [Informe i prioritats](AUDITORIA.md) · [Estat del projecte](ESTAT.md)

Els casos següents descriuen el comportament observat després de la fita 10. Són proves de diagnòstic. Un canvi deliberat de regles pot modificar aquests resultats. Les xifres corresponen a dades inventades.

## Resultats del motor

Dues especialitzacions, Gamer i Humorista, sis rondes, carta G14, dues notes de 8 i tirada constant 0,95. Tots dos comencen la prova amb 40 de polèmica. El primer té 36.000 seguidors i 1.800 €. Les dades de cada fila parteixen del mateix estat inicial. Les missions es numeren des d’1.

| Cas del primer equip | Saldo | Polèmica | Likes | Missions |
|---|---:|---:|---:|---|
| Tots dos trien B | 1.988,10 € | 30 | 4.801 | 1 |
| El cap retira la primera peça | 1.988,10 € | 30 | 4.801 | Cap |
| Descans voluntari | 1.508 € | 40 | 0 | Cap |
| Pausa obligatòria de salut | 1.800 € | 40 | 0 | Cap |
| El rival tria C i genera més polèmica | 1.988,10 € | 30 | 4.801 | 1 |
| Estadística, cooperació i creativitat acreditades | 1.988,10 € | 30 | 4.801 | 1 i 2 |

- **Retirada.** La peça perd la missió i no arriba al rival. El càlcul conserva l’abast basal, els likes i l’ingrés corresponent. No hi ha una política única explícita sobre conservar beneficis anteriors a la retirada. Cal acordar-la i provar les secundàries per separat.
- **Saldo.** La comunitat aporta 180 € i el cost és de 472 €. El descans liquida −292 €. La pausa de salut conserva tot el saldo. El [capítol 18](disseny/18-economia.md) inclou les sancions en la liquidació.
- **Polèmica.** En descans es conserva el 40. Quan el rival genera més polèmica, el primer queda a 30. La fórmula proposada al [capítol 16](disseny/16-crisis.md) donaria 10 en aquest segon cas. La comparació entre rivals s’ha de fer abans de les reduccions i sense duplicar-les.
- **Missions.** El límit de dues es respecta. L’ordre de la fitxa resol la tria de manera automàtica. La prova estableix els indicadors de verificació de la col·laboració i la creativitat directament al motor.

## Reproducció

Amb les dependències del projecte instal·lades, executeu aquest bloc des de l’arrel del joc. No obre ports ni escriu en una base de dades. La segona part empra una sala en memòria i dues identitats de cap fictícies. Comprova la retirada abans de rebre les notes.

```bash
node --input-type=module <<'JS'
import {createGame,calculate} from "./src/game/partida.ts"
import {create,enter,command,view} from "./src/server/sala.ts"
for (const mode of ["base","retirada","descans","salut","rival","triple"]) {
 const g=createGame([{name:"Blau",profile:0},{name:"Verd",profile:1}],6,()=>0.95,true)
 g.phase="check"
 g.posts=g.teams.map(()=>({choice:"B",body:"Exemple",grades:[8,8],original:[]}))
 for(const t of g.teams)t.stats.polemica=40
 const a=g.season.channels[0],p=g.posts[0]
 if(mode==="retirada")p.signals=[{hidden:true}]
 if(mode==="rival")g.posts[1].choice="C"
 if(mode==="descans"||mode==="salut"){
   p.choice="";p.grades=[]
   if(mode==="descans")a.plan.rest=true
   else {a.crisis="salut";g.teams[0].stats.salutMental=0}
 }
 if(mode==="triple"){
   p.cooperation=p.creative=true
   a.plan.partner=1;g.season.channels[1].plan.partner=0
 }
 const h=calculate(g),s=h.after[0]
 console.log(mode,s.diners,s.polemica,s.likes,h.earned[0].map(i=>i+1))
}
const now=500000
const data=(op,fields={})=>({op,version:0,item:0,target:0,body:"Exemple",choice:"A",...fields})
const r=create("ABC234","a",data("create",{name:"Cap1",count:6}),now)
const run=(id,op,fields={})=>command(r,id,data(op,{epoch:r.epoch,round:r.game?.round??-1,...fields}),now,Object.keys(r.members))
const ticket=run("a","invite",{choice:"cap"})
enter(r,"b",data("enter",{ticket,name:"Cap2"}),now)
for(const [profile,name] of ["Blau","Verd"].entries())enter(r,name,data("join",{name,profile}),now)
run("a","start")
run("Blau","send",{plan:{}})
run("a","close")
run("a","hide")
const screen=id=>view(r,id,now,Object.keys(r.members))
console.log("retirada",screen("a").teams[0].posts[0].hidden,"assignada",screen("a").teams[0].posts[0].assigned,"a punt",screen("a").ready)
for(const id of ["a","b"])run(id,"grade",{grade:8})
console.log("amb dues notes",screen("a").ready)
run("a","resolve")
console.log("peces visibles per al rival",screen("Verd").teams[0].posts.length)
JS
```

La sala retorna «retirada true», «assignada true» i «a punt false». Després de dues notes passa a «a punt true». El rival rep zero peces de Blau. El cas reprodueix el risc d’haver de puntuar una peça retirada fins i tot si l’adjunt ja no és consultable. No implica que el contingut es mostri al projector.

## Cobertura de formats

En les 50 globals hi ha 36 bonificacions de format. El [motor](../src/game/partida.ts) tracta el text com a tuit, la foto com a fotografia amb peu i el vídeo com a vídeo curt. La bonificació específica de carta només s’aplica a la principal. Es pot escriure un guió, però el motor no rep el format que representa.

| Format amb bonus | Cartes | Es pot identificar |
|---|---:|---|
| Tuit | 5 | Sí |
| Fotografia amb peu | 8 | Amb foto habilitada |
| Vídeo curt | 11 | Amb vídeo habilitat |
| Comunicat | 5 | No · G05, G23, G28, G41, G47 |
| Història | 4 | No · G07, G20, G32, G42 |
| Mem | 2 | No · G12, G13 |
| Enquesta | 1 | No · G49 |

Les dotze últimes cartes tenen un bonus del 5%. El recompte mesura possibilitats de format, no la freqüència d’aparició en una partida.

```bash
node --input-type=module <<'JS'
import g from "./content/situacions-globals.json" with {type:"json"}
const rows=g.cartes.filter(x=>x.vista.bonus)
for(const f of new Set(rows.map(x=>x.vista.bonus.format))){
 const cards=rows.filter(x=>x.vista.bonus.format===f)
 console.log(f,cards.length,cards.map(x=>x.id).join(", "))
}
JS
```

## Guardó fora de la terna

Amb quatre canals i dues paperetes dels caps, el servidor accepta un quart equip com a guanyador sense modificar les nominacions. La prova passa sis rondes buides per aïllar la votació. Els índexs comencen a 0. En la prova, la terna era 1, 0 i 2 i el guardó va anar a l’equip 3. La comprovació rellevant és que el guanyador coincideix amb l’equip exclòs, sigui quin sigui l’ordre dels candidats.

```bash
node --input-type=module <<'JS'
import {create,enter,command,view} from "./src/server/sala.ts"
const now=500000
const data=(op,fields={})=>({op,version:0,item:0,target:0,body:"Exemple",choice:"A",...fields})
const r=create("ABC234","a",data("create",{name:"Cap1",count:6}),now)
const run=(id,op,fields={})=>command(r,id,data(op,{epoch:r.epoch,round:r.game?.round??-1,...fields}),now,Object.keys(r.members))
const ticket=run("a","invite",{choice:"cap"})
enter(r,"b",data("enter",{ticket,name:"Cap2"}),now)
for(const [profile,name] of ["Blau","Verd","Groc","Rosa"].entries())enter(r,name,data("join",{name,profile}),now)
run("a","start")
for(let n=0;n<6;n++){
 run("a","close");run("a","resolve");run("a","next")
}
const v=view(r,"a",now,Object.keys(r.members))
const names=v.nominations[0].map(x=>x.team)
const outsider=[0,1,2,3].find(k=>!names.includes(k))
for(const id of ["a","b"])run(id,"award",{ids:[outsider,...v.proposed.slice(1)]})
console.log("terna",names,"fora",outsider,"premi",r.game.awards[0])
JS
```

## Verificació del conjunt

| Prova executada | Resultat i abast |
|---|---|
| `npm test` | 108 de 108, cap omissió a l’execució final. Inclou el catàleg, les fórmules, els permisos, la moderació i la persistència. |
| `npm run demo`, `npm run typecheck`, `npm run lint`, `npm run build` | Correctes. La demostració antiga de quatre indicadors només comprova el seu simulador. |
| `npm run test:html` | Fitxer portàtil sense connexió. El SHA-256 després de regenerar-lo coincideix amb l’original. |
| `npm start` i `npm run e2e` en terminals diferents | Versió web compilada. En ambdós recorreguts locals, partida curta a 360, 390 i 1.366 px i partida llarga de sis rondes a 360 px. |
| `npm run test:xarxa` i després `npm run test:social` | Dues execucions de tres rondes. Rols, QR, aïllament, substitucions, moderació, rebuts, fotos i vídeos sintètics, gala i esborrament. Projecció de 1.366 × 768. |
| `npm run assaig` | Sis rondes i gala. Dues sales aïllades, 40 participants simulats repartits en vuit equips, quatre caps i un projector a la sala principal. Són sessions simulades, no 45 navegadors físics. |
| `npm run economia` i `node scripts/simula-objectes.ts` | Nou perfils i tres escenaris de 100.000 recorreguts d’objectes cadascun. Mitjanes d’1,82, 2,89 i 3,76 en augmentar les oportunitats. Els supòsits difereixen de la partida real. |
| `npm run balanc`, `npm run simula:partida`, `npm run equilibri` | Executats sobre una còpia del projecte. Els tres informes generats coincideixen byte a byte amb [balanç](BALANC.md), [100 partides](SIMULACIO-PARTIDA.md) i [756 comparacions i partides de referència](EQUILIBRI.md). |

La primera execució en entorn restringit va ometre una prova i la compilació va fallar en llegir la configuració de TypeScript. Amb els permisos de xarxa local concedits, la compilació i la suite completa han passat. Les proves han utilitzat Chromium i servidors locals amb dades fictícies. No s’ha provat cap desplegament extern ni s’han certificat dispositius reals o còpies de seguretat.
