import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

function read(file: string) {
  return JSON.parse(readFileSync(new URL('../content/' + file + '.json', import.meta.url), 'utf8'))
}
const globals = read('situacions-globals')
const events = read('esdeveniments')
const all = [...globals.cartes, ...read('situacions-individuals').cartes, ...events.cartes]
const byId = new Map(all.map(c => [c.id, c]))

test('20 notícies entre rondes amb emissor vàlid i sense nova decisió', () => {
  const handles = new Map(read('personatges').personatges.map((p:any) => [p.id, p.perfil.usuari]))
  const caus = new Set(read('cau').comptes.map((c:any) => c.usuari))
  assert.equal(events.probabilitatPerInterval, 0.6)
  assert.equal(events.cartes.length, 20)
  assert.deepEqual(read('plantilles-exemple').exemples[2], events.cartes[0])
  for (const [index, e] of events.cartes.entries()) {
    assert.equal(e.id, 'E' + String(index + 1).padStart(2, '0'))
    assert.equal(e.moment, 'entre_rondes')
    assert.equal(e.tipus, 'esdeveniment')
    assert.deepEqual(e.vista.opcions, [])
    assert.ok(e.vista.resum.split(/\s+/).length <= 25 && e.vista.context)
    if (e.compteCau) assert.ok(caus.has(e.compteCau))
    else assert.ok(handles.has(e.personatges[0]))
    assert.equal(e.vista.emissor, '@' + (e.compteCau || handles.get(e.personatges[0])))
    assert.ok(e.intern.validacio && e.intern.preguntaDebat.endsWith('?'))
    assert.equal(Object.keys(e.intern.efectesAutomatics).length, 1)
  }
})
test('Tres continuacions exigeixen una opció executada pel mateix equip', () => {
  const links = []
  for (const e of events.cartes) {
    const r = e.intern.requisit
    if (!r) continue
    const source = byId.get(r.carta)
    assert.ok(source.intern.candidates.includes(e.id))
    assert.ok(source.vista.opcions.some((o:any) => o.id === r.opcio))
    assert.equal(r.fet, source.intern.fet)
    assert.ok(r.delMateixEquip && r.exigirExecucio && r.rondaAcabada && r.prova)
    links.push([e.id, r.carta, r.opcio])
  }
  assert.deepEqual(links, [['E01','G01','C'], ['E02','I05','B'], ['E03','I15','B']])
})
test('100 cartes úniques, 25 dins de fils i repartiment temàtic complet', () => {
  assert.equal(all.length, 100)
  assert.equal(byId.size, 100)
  const linked = new Set()
  const counts: Record<string,number> = {}
  for (const c of all) {
    counts[c.tema] = (counts[c.tema] ?? 0) + 1
    const parent = c.intern.antecedent || c.intern.requisit?.carta
    if (parent) { linked.add(parent); linked.add(c.id) }
  }
  assert.equal(linked.size, 25)
  assert.deepEqual(counts, globals.objectiusTematics)
})
