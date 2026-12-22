import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {baseRegal,probabilitatObjecte, type EstatRegals} from '../src/game/recompenses.ts'
const cat=(s:string)=>JSON.parse(readFileSync(new URL('../content/'+s+'.json',import.meta.url),'utf8'))
const rules=cat('recompenses'), p=cat('premis')
const ids=new Set([...p.premis,...p.variants].map(o=>o.fitxa))
const e:EstatRegals={rondes:6,ronda:3,rebuts:0,automaticsRonda:0,fallades:0,mode:'normal'}
test('compensació, límit, garantia i modes',()=>{
 const calc=(x:Partial<EstatRegals>)=>probabilitatObjecte(40,{...e,...x})
 assert.equal(calc({fallades:8}),60)
 assert.equal(calc({ronda:4}),100)
 assert.equal(calc({ronda:4,automaticsRonda:2}),0)
 assert.equal(probabilitatObjecte(0,{...e,ronda:4}),0)
 assert.equal(calc({rebuts:2,fallades:2}),42.5)
 assert.equal(calc({rondes:12}),20)
 assert.equal(calc({mode:'escas'}),24)
 assert.equal(calc({rondes:3,mode:'caotic',rebuts:1}),100)
 assert.throws(()=>calc({rondes:0}))
})
test('regals dels 22 personatges i els sis caus amb preferències vàlides',()=>{
 assert.deepEqual([-100,-21,-20,20,21,50,51,80,81,100].map(a=>baseRegal(a)),[0,0,5,5,15,15,30,30,50,50])
 assert.equal(baseRegal(81,1.2),60)
 assert.deepEqual(rules.personatges.map((x:any)=>x.id),cat('personatges').personatges.map((x:any)=>x.id))
 assert.deepEqual(rules.caus.map((x:any)=>x.id),cat('cau').comptes.map((x:any)=>x.usuari))
 for(const o of [...rules.personatges,...rules.caus]){
  assert.equal(new Set(o.preferits).size,2)
  assert.ok(o.preferits.every((id:string)=>ids.has(id)))
  assert.ok(o.missatge.includes('{objecte}') && o.accio)
 }
})
test('25 cartes amb opció real i 20 selectors d’esdeveniment',()=>{
 for(const [prefix,file,n] of [['G','globals',15],['I','individuals',10]] as const){
  const cards=cat('situacions-'+file).cartes
  const rows=rules.situacions.filter((r:any)=>r.carta.startsWith(prefix))
  assert.equal(rows.length,n)
  assert.equal(new Set(rows.map((r:any)=>r.carta)).size,n)
  for(const r of rows){
   const c=cards.find((c:any)=>c.id===r.carta)
   assert.ok([...c.vista.opcions,c.intern.opcioSecreta].some(o=>o?.id===r.opcio))
   assert.ok(ids.has(r.preferencia) && r.base>0)
  }
 }
 assert.equal(rules.esdeveniments.length,20)
 for(const c of cat('esdeveniments').cartes){
  const r=rules.esdeveniments.find((x:any)=>x.carta===c.id)
  assert.equal(r.selector,c.intern.selector)
  assert.ok(r.base===0 ? r.preferencia===null : ids.has(r.preferencia))
 }
 for(const v of Object.values<number[]>(rules.pesos))assert.equal(v.reduce((a,b)=>a+b),100)
})
