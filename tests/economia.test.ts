import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {liquida,compra,sorteig} from '../src/game/economia.ts'
const cat=(s:string)=>JSON.parse(readFileSync(new URL('../content/'+s+'.json',import.meta.url),'utf8'))
const {articles}=cat('botiga'), {premis}=cat('premis')
test('més seguidors no empitjoren el balanç i cada mil aporten 3 € nets',()=>{
 let last=0
 for(let s=0;s<=100000;s++){
  const r=liquida({saldo:100000,seguidors:s,likesNous:0})
  assert.ok(r.saldoFinal>=last)
  if(s%1000===0) assert.equal(r.saldoFinal,60000+300*s/1000)
  last=r.saldoFinal
 }
})
test('un anunci de 600 € evita arribar a zero al final de sis rondes amb mil likes per als nou perfils',()=>{
 for(const p of cat('perfils').perfils){
 const start=p.inicials.diners*100
 for(const extra of [0,60000]){
 let saldo=start
 for(let n=1;n<=6;n++) saldo=liquida({saldo,seguidors:p.inicials.seguidors,likesNous:1000,bonusLikesPercent:p.id==='criptobro'?20:0,campanyes:n===3?extra:0}).saldoFinal
 assert.ok(extra?saldo>0:saldo<start)
 }
 }
})
test('cost de vida sense deute i cobrament en descans',()=>{
 const r=liquida({saldo:50,seguidors:10000,likesNous:0})
 assert.equal(r.costVida,42000);assert.equal(r.saldoFinal,0);assert.ok(r.crisi)
})
test('compres amb saldo positiu, torn següent i límit de permanents',()=>{
 assert.throws(()=>compra(articles,'camera',90000,2,0))
 const a=compra(articles,'camera',90001,2,2)
 assert.deepEqual(a,{id:'camera',saldo:1,activacio:3,permanents:3})
 assert.throws(()=>compra(articles,'llum',100000,2,3))
 assert.equal(compra(articles,'cotxe',300000,2,3).permanents,3)
})
test('els vint objectes són exclusius i accessibles al sorteig de prova',()=>{
 assert.equal(premis.length,20); assert.equal(articles.length,12)
 const seen=new Set()
 for(let n=0;n<100;n++)seen.add(sorteig(premis,(n+0.5)/100).id)
 assert.equal(seen.size,20)
 for(const p of premis)assert.throws(()=>compra(articles,p.id,500000,2,0))
})

test('la gala final no activa objectes i els pesos de raresa coincideixen amb el catàleg',()=>{
 const data=cat('premis')
 assert.equal(data.repartirGalaFinal,false)
 assert.equal(data.variants.length,5)
 assert.equal(new Set([...premis,...data.variants].map(p=>p.fitxa)).size,25)
 const total=premis.reduce((n:number,p:any)=>n+p.pes,0)
 for(const [rar,percent] of Object.entries(data.pesosRaresa)){
   const sum=premis.filter((p:any)=>p.raresa===rar).reduce((n:number,p:any)=>n+p.pes,0)
   assert.equal(100*sum/total,percent)
 }
})

test('251 · cinc vies durant la partida, objectiu orientatiu i cap objecte a la gala',()=>{
 const data=cat('premis')
 assert.deepEqual(data.origen,['missio','esdeveniment','situacio_global_o_individual','regal_personatge','concessio_cap'])
 assert.deepEqual(data.objectiuPerEquip,{minOrientatiu:2,maxOrientatiu:3})
 assert.equal(data.repartirGalaFinal,false)
})
