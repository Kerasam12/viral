import {readFileSync} from 'node:fs'
import {liquida} from '../src/game/economia.ts'
const {perfils}=JSON.parse(readFileSync(new URL('../content/perfils.json',import.meta.url),'utf8'))
console.log('Sis rondes amb audiència estable i 1.000 likes per ronda. La campanya opcional aporta 600 € nets a la tercera. Imports en euros.')
const files=[]
for(const p of perfils){
  const {seguidors,diners}=p.inicials
  const base={seguidors,likesNous:1000,bonusLikesPercent:p.id==='criptobro'?20:0}
  const una=liquida({...base,saldo:diners*100})
  function sis(amb:boolean){
    let saldo=diners*100
    for(let i=1;i<=6;i++) saldo=liquida({...base,saldo,campanyes:amb&&i===3?60000:0}).saldoFinal
    return saldo/100
  }
  files.push({perfil:p.especialitzacio,seguidors,inici:diners,cost:una.costVida/100,net:una.saldoFinal/100-diners,sense:sis(false),amb:sis(true)})
}
console.table(files)
