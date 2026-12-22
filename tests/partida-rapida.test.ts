import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const load=(name:string)=>JSON.parse(readFileSync(new URL('../content/'+name+'.json',import.meta.url),'utf8'))
const config=load('partida-rapida')
test('els tres horaris inclouen quatre minuts de creació, dues sorpreses i temps de gala',()=>{
 const seconds=Object.values<number>(config.segonsRonda).reduce((a,b)=>a+b,0)
 assert.equal(config.segonsRonda.creacio,240)
 assert.equal(config.duradaMinuts,75)
 assert.deepEqual(config.presets.map((x:any)=>x.minuts),[60,75,90])
 for(const p of config.presets){
  assert.equal(p.entrada+p.rondes*seconds/60+p.final,p.minuts)
  const [a,b]=p.missionsSorpresa
  assert.ok(a>1 && b>a && b<=p.rondes)
 }
})
test('primera notícia autònoma amb tuit, sense càmera ni antecedents',()=>{
 const card=load('situacions-globals').cartes.find((c:any)=>c.id===config.primeraGlobal)
 assert.equal(card.id,'G14')
 assert.ok(!card.intern.antecedent && card.vista.formats.includes('Tuit'))
 assert.equal(config.mitjans.activats,false)
 assert.equal(config.capsPerPeca,2)
})
test('la sala de referència admet quaranta dispositius i un perfil exclusiu per equip',()=>{
 const t=config.equips
 assert.equal(t.principalsPerEquip,1)
 assert.equal(t.previstos*t.dispositiusPerEquip,40)
 assert.equal(t.maxim,new Set(load('perfils').perfils.map((p:any)=>p.id)).size)
})
