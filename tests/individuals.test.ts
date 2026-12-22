import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

function read(name: string) {
  return JSON.parse(readFileSync(new URL('../content/' + name + '.json', import.meta.url), 'utf8'))
}
const globals = read('situacions-globals')
const individuals = read('situacions-individuals')
const globalById = new Map<string,any>(globals.cartes.map((g:any)=>[g.id,g]))
const byId = new Map<string,any>(individuals.cartes.map((i:any)=>[i.id,i]))
test('30 cartes privades amb remitent vàlid, vies de resposta i efectes de l’escala',()=>{
  const actors = read('personatges')
  const handles = new Map(actors.personatges.map((p:any)=>[p.id,p.perfil.usuari]))
  const caus = new Set(read('cau').comptes.map((c:any)=>c.usuari))
  assert.equal(individuals.probabilitatPerEquip,0.25)
  assert.equal(individuals.cartes.length,30)
  assert.equal(byId.size,30)
  assert.deepEqual(read('plantilles-exemple').exemples[1],byId.get('I01'))
  for(let n=1;n<=30;n++){
    const i=byId.get('I'+String(n).padStart(2,'0'))
    assert.equal(i.tipus,'individual')
    assert.equal(i.visibilitat,'equip_i_caps')
    const v=i.vista
    assert.ok(v.resum.split(/\s+/).length<=25)
    assert.ok(v.context && v.repte && i.intern.preguntaDebat.endsWith('?'))
    if(i.compteCau)assert.ok(caus.has(i.compteCau))
    else assert.ok(handles.has(i.personatges[0]))
    assert.equal(v.emissor,'@'+(i.compteCau||handles.get(i.personatges[0])))
    assert.deepEqual(v.opcions.map((o:any)=>o.id),['A','B','C'])
    assert.ok(v.opcions.some((o:any)=>o.via==='text_privat'))
    for(const o of v.opcions){
      assert.ok(v.formats.includes(o.via))
      for(const [k,val] of Object.entries<any>(i.intern.efectes[o.id])){
        if(k==='accioAfinitat')assert.ok(!i.compteCau && val in actors.regles.afinitat.canvis)
        else assert.ok(globals.escala[k].includes(Math.abs(val)))
      }
      assert.equal(o.via==='ignorar',i.intern.senseResposta===o.id)
    }
  }
})
test('10 continuacions amb decisió executada pel mateix equip i enllaç de tornada',()=>{
  let linked=0
  for(const i of byId.values()){
    const pre=i.intern.requisit
    if(!pre)continue
    linked++
    const g=globalById.get(pre.carta)
    assert.ok(g.intern.candidates.includes(i.id))
    assert.ok(pre.delMateixEquip && pre.exigirExecucio && pre.rondaAnteriorTancada)
    assert.equal(pre.fet,g.intern.fet)
    assert.ok(g.intern.efectes[pre.opcio])
    if(pre.aportacioEUR)assert.equal(g.intern.efectes[pre.opcio].diners,-pre.aportacioEUR)
    for(const id of pre.excloureSiJugades)assert.equal(globalById.get(id).intern.antecedent,pre.carta)
  }
  assert.equal(linked,10)
  for(const g of globalById.values())for(const id of g.intern.candidates){
    if(id.startsWith('I'))assert.equal(byId.get(id).intern.requisit.carta,g.id)
  }
})
test('Les 80 cartes deixen 20 places temàtiques i 3 continuacions per als esdeveniments',()=>{
  const linked=new Set<string>()
  const remaining={...globals.objectiusTematics}
  for(const card of [...globalById.values(),...byId.values()]){
    assert.ok(--remaining[card.tema]>=0)
    const source=card.intern.antecedent||card.intern.requisit?.carta
    if(source){linked.add(source);linked.add(card.id)}
  }
  assert.equal(25-linked.size,3)
  assert.equal((Object.values(remaining) as number[]).reduce((a,b)=>a+b,0),20)
})
