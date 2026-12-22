import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

function read(name: string) {
  return JSON.parse(readFileSync(new URL('../content/' + name + '.json', import.meta.url), 'utf8'))
}
const { cartes, escala, objectiusTematics } = read('situacions-globals')
const { comptes } = read('cau')
const index = new Map<string, any>(cartes.map((g: any) => [g.id,g]))
const actors = new Set(read('personatges').personatges.map((p: any) => p.id))
test('G01–G50, resums breus, temes, formats i protagonistes', () => {
  assert.equal(cartes.length,50)
  assert.equal(index.size,50)
  assert.equal(new Set(cartes.map((g: any) => g.vista.titol)).size,50)
  assert.equal((Object.values(objectiusTematics) as number[]).reduce((a,b)=>a+b,0),100)
  for(const [tema,max] of Object.entries(objectiusTematics)){
    const count=cartes.filter((g:any)=>g.tema===tema).length
    assert.ok(count>0 && count<=Number(max))
  }
  for(let n=1;n<=50;n++){
    const g=index.get('G'+String(n).padStart(2,'0'))
    assert.ok(g && g.tema in objectiusTematics)
    assert.ok(g.vista.resum.split(/\s+/).length<=25)
    assert.ok(g.vista.ampliacio && g.vista.repte && g.intern.preguntaDebat.endsWith('?'))
    assert.equal(g.vista.formatObligatori,g.vista.formats.length===1)
    if(g.vista.bonus) assert.ok(g.vista.formats.includes(g.vista.bonus.format))
    for(const id of g.personatges) assert.ok(actors.has(id))
  }
  assert.equal(new Set(cartes.map((g:any)=>g.presentacio)).size,6)
  assert.equal(cartes.filter((g:any)=>g.dificultat==='Fàcil').length,4)
})
test('Efectes dins de l’escala, opcions viables, alternatives i secrets', () => {
  const profiles=new Set(read('perfils').perfils.map((p:any)=>p.id))
  const items=new Set(read('botiga').articles.map((a:any)=>a.id))
  function check(o:object) {
    for(const [k,v] of Object.entries(o)) assert.ok(escala[k]?.includes(Math.abs(v)), k+' '+v)
  }
  for(const g of cartes){
    const j=g.intern
    const keys=new Set(g.vista.opcions.map((o:any)=>o.id))
    assert.ok(keys.size>=2 && keys.size<=5)
    assert.deepEqual(keys,new Set(Object.keys(j.efectes)))
    assert.ok(Object.keys(j.requisits).length<keys.size)
    for(const k of Object.keys(j.efectes)){
      check(j.efectes[k])
      if(j.efectes[k].diners<0) assert.equal(j.requisits[k].minimOId,-j.efectes[k].diners)
    }
    for(const [k,req] of Object.entries<any>(j.requisits)){
      assert.ok(keys.has(k) && req.alternativa)
      check(req.efectesAlternativa)
    }
    for(const k of j.collectiu.opcions) assert.ok(keys.has(k))
    const h=j.opcioSecreta
    if(!h)continue
    check(h.efectes)
    const [target,option]=h.condicio.split(':')
    if(h.tipus==='historial')assert.ok(index.get(target)?.intern.efectes[option] && target===j.antecedent)
    if(h.tipus==='perfil')assert.ok(profiles.has(target))
    if(h.tipus==='objecte')assert.ok(items.has(target))
    if(h.tipus==='afinitat')assert.ok(actors.has(target))
  }
})
test('Sis parelles narratives sense antecedents inventats',()=>{
  const linked=new Set()
  for(const g of cartes){
    const prev=g.intern.antecedent
    if(prev){
      assert.ok(prev<g.id && index.get(prev)?.intern.candidates.includes(g.id))
      linked.add(prev);linked.add(g.id)
    }
    for(const next of g.intern.candidates) if(next.startsWith('G')) assert.equal(index.get(next)?.intern.antecedent,g.id)
  }
  assert.equal(linked.size,12)
})
test('Els sis comptes tenen veu pròpia i intervencions en cartes vàlides',()=>{
  assert.equal(new Set(comptes.map((a:any)=>a.usuari)).size,6)
  for(const a of comptes){
    assert.equal(a.jugable,false)
    assert.ok(a.intervencions.length>=2)
    for(const ev of a.intervencions){
      assert.ok(a.accions.includes(ev.accio))
      assert.ok(index.get(ev.carta)?.intern.intervencions.some((x:any)=>x.compte==='@'+a.usuari && x.text===ev.text))
    }
  }
})
