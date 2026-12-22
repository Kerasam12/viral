import {test} from 'node:test'
import assert from 'node:assert/strict'
import {formats,potPublicar,reacciona,efectes,reparteix,mur} from '../src/game/social.ts'
test('nou formats, un principal, dues secundàries i descans',()=>{
 assert.equal(formats.length,9)
 assert.ok(potPublicar(false,false,0,'principal'))
 assert.ok(!potPublicar(false,true,0,'principal'))
 assert.ok(potPublicar(false,true,1,'secundaria'))
 assert.ok(!potPublicar(false,true,2,'secundaria'))
 assert.ok(!potPublicar(true,false,0,'principal'))
})
test('un canvi de reacció substitueix el vot, sense autovots dels coautors',()=>{
 const a=reacciona(new Map(),['a','b'],'c','agrada')
 const b=reacciona(a,['a','b'],'c','desagrada')
 assert.equal(b.size,1)
 assert.equal(efectes([{vots:b,enganyConfirmat:false}]).polemica,1)
 assert.equal(efectes([{vots:b,enganyConfirmat:false}]).abastPercent,0)
 assert.equal(reacciona(b,['a'],'c',null).size,0)
 for(const x of ['a','b'])assert.throws(()=>reacciona(a,['a','b'],x,'suport'))
})
test('les reaccions es limiten per ronda',()=>{
 const vots=new Map([['a','indignacio'],['b','brutal'],['c','gracia'],['d','suport'],['e','sorpresa']] as const)
 const r=efectes(Array(8).fill({vots,enganyConfirmat:false}))
 assert.deepEqual([r.polemica,r.viralPositivaPP+r.viralGeneralPP,r.salut,r.abastPercent],[6,5,3,15])
})
test('beneficis proporcionals i cap unitat perduda',()=>{
 assert.deepEqual(reparteix(1200,30000,10000),[900,300])
 assert.deepEqual(reparteix(11,0,0),[6,5])
 for(let i=0;i<100;i++){const [x,y]=reparteix(i,3,8);assert.equal(x+y,i)}
})
test('mur mixt amb caducitat, moderació i ordre estable',()=>{
 const p={antiguitat:0,popularitat:50,viral:false,atzar:.2,historia:false,aprovada:true}
 const items=[{...p,id:'a'},{...p,id:'b',viral:true},{...p,id:'c',aprovada:false},{...p,id:'d',historia:true,antiguitat:1}]
 assert.deepEqual(mur(items).map(x=>x.id),['b','a'])
 assert.deepEqual(mur([...items].reverse()),mur(items))
})
