import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {decideix,genera,imprevist,resol,rondaControvertida,vistaEquip} from '../src/game/campanyes.ts'
const cat=JSON.parse(readFileSync(new URL('../content/campanyes.json',import.meta.url),'utf8'))
const {perfils}=JSON.parse(readFileSync(new URL('../content/perfils.json',import.meta.url),'utf8'))
const c={equip:'A',perfil:'gamer',seguidors:10000,credibilitat:50,coeficientPatrocini:1}
const oferta=genera(cat,c,2,2,.95,.25)!
test('20 empreses, sis controvertides, de dos a tres perfils preferits vàlids',()=>{
 assert.equal(cat.empreses.length,20)
 assert.equal(cat.empreses.filter((m:any)=>m.intern.risc==='alt').length,6)
 for (const m of cat.empreses){
  assert.ok(m.activitat.length>20 && m.encarrec.length>50)
  assert.equal(vistaEquip({...oferta,marca:m},'A').activitat,m.activitat)
  assert.ok([2,3].includes(m.preferits.length))
  assert.ok(m.preferits.every((id:string)=>perfils.some((p:any)=>p.id===id)))
 }
})
test('tots els perfils reben una oferta controvertida encara que no hi hagi cap oferta addicional',()=>{
 for (const p of perfils)for(let i=0;i<4;i++){
 const r=rondaControvertida(6,i/4)
 const ofertes=Array.from({length:6},(_,n)=>genera(cat,{...c,perfil:p.id},n+1,r,.99,.1)).filter(Boolean)
 assert.equal(ofertes.length,1);assert.equal(ofertes[0]!.marca.intern.risc,'alt')
 }
})
test('la vista privada no filtra risc, efectes ni afinitats',()=>{
 assert.throws(()=>vistaEquip(oferta,'B'))
 assert.deepEqual(Object.keys(vistaEquip(oferta,'A')).sort(),['id','empresa','activitat','format','encarrec','importCentims','rebuda','estat'].sort())
})
test('preu creix amb seguidors i afinitat',()=>{
 const preu=(seguidors:number,perfil:string)=>genera(cat,{...c,seguidors,perfil},1,2,0,0)!.importCentims
 assert.ok(preu(20000,'gamer')>preu(10000,'gamer'))
 assert.ok(preu(10000,'fitness')>preu(10000,'gamer'))
})
test('guardada dues rondes, contracte d’una sola ronda i sense doble cobrament',()=>{
 const o=decideix(oferta,'A',4,true,50)
 assert.throws(()=>resol(o,5,true))
 const x=resol(o,4,true)
 assert.equal(x.campanyes,oferta.importCentims)
 assert.throws(()=>resol(x.oferta,4,true))
 assert.throws(()=>decideix(oferta,'A',4,true,0))
 assert.throws(()=>resol(decideix(oferta,'A',4,false,50),4,false))
})
test('incompliment i imprevistos',()=>{
 const x=resol(decideix(oferta,'A',2,true,50),2,false)
 assert.ok(x.campanyes===0 && x.altres<0 && x.credibilitat<0)
 assert.equal(imprevist(cat,.5,.1),null)
 assert.ok(imprevist(cat,.01,.1)!.euros>0)
})
