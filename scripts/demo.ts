import {readFileSync} from 'node:fs'
import {initial,resolveRound,type Card,type Choice} from '../src/game/motor.ts'
const deck:Card[]=JSON.parse(readFileSync(new URL('../content/cartes.json',import.meta.url),'utf8'))
const input=process.argv.slice(2)
const card=deck.find(c=>c.id===Number(input[0]??1))
const votes=input.slice(1).length?input.slice(1):['A3','A2','B3','C1']
if(!card || votes.length<2 || votes.some(v=>!/^([ABC][0-3]|-)$/.test(v))){
  console.error('Ús: npm run demo -- 1 A3 A2 B3 C1 (mínim dos equips, guionet per passar)')
  process.exit(1)
}
const teams=votes.map((_,n)=>({id:'Equip '+(n+1),stats:initial()}))
const entries=votes.flatMap((v,n)=>v==='-'?[]:[{team:teams[n].id,choice:v[0] as Choice,
  rubric:{coherencia:+v[1]>=1,concrecio:+v[1]>=2,respecte:+v[1]>=3}}])
const round=resolveRound(card,teams,entries)
console.log(card.title+'\n'+card.story+'\n'+card.task)
for(const [k,v] of Object.entries(card.options)) console.log(k,v.label)
console.log(round.count+' de '+teams.length+' trien '+card.event.choice+'.',
  round.triggered?card.event.why:'No s’activa l’efecte de grup.')
console.table(round.results.map(r=>({equip:r.id,opció:r.choice??'–',...r.stats,total:r.total})))
