import {probabilitatObjecte, type EstatRegals} from '../src/game/recompenses.ts'
let seed=251262
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const n=100000
for(const [missions,cartes,regals] of [[1,1,1],[3,2,2],[5,3,3]]){
  let total=0, zero=0, dosOTres=0
  for(let partida=0;partida<n;partida++){
    const e:EstatRegals={rondes:6,ronda:1,rebuts:0,automaticsRonda:0,fallades:0,mode:'normal'}
    const pla:number[][]=Array.from({length:5},()=>[])
    for (const [nombre,base] of [[missions,40],[cartes,25],[regals,15]]) {
      const disponibles=[0,1,2,3,4]
      for(let j=0;j<nombre;j++) pla[disponibles.splice(Math.floor(random()*disponibles.length),1)[0]].push(base)
    }
    for (const [r,proves] of pla.entries()){
      e.ronda=r+1;e.automaticsRonda=0
      if(random()<0.6) proves.push(20)
      for(const base of proves){
        const p=probabilitatObjecte(base,e)
        if(!p) continue
        if(random()*100<p){e.rebuts++;e.automaticsRonda++;e.fallades=0}
        else e.fallades++
      }
    }
    total+=e.rebuts
    if(!e.rebuts)zero++
    if(e.rebuts===2||e.rebuts===3)dosOTres++
  }
  console.log({missions,cartes,regals,mitjana:total/n,zeroPct:zero*100/n,dosOTresPct:dosOTres*100/n})
}
