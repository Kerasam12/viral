import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

function read(name: string) {
  return JSON.parse(readFileSync(new URL('../content/' + name + '.json', import.meta.url), 'utf8'))
}
const { personatges, relacions } = read('personatges')
const ids = new Set(personatges.map((p: { id: string }) => p.id))

test('Vint-i-dos personatges amb identitats úniques, fitxa i valors inicials vàlids', () => {
  assert.equal(personatges.length, 22)
  assert.equal(ids.size, 22)
  const handles = new Set()
  for (const { id, perfil, guioIntern } of personatges) {
    assert.match(perfil.usuari, /^[a-z0-9_]+$/)
    handles.add(perfil.usuari)
    assert.ok(Number.isInteger(perfil.seguidors) && perfil.seguidors >= 0)
    for (const x of [perfil.popularitat, perfil.polemica, guioIntern.credibilitat]) {
      assert.ok(Number.isInteger(x) && x >= 0 && x <= 100)
    }
    const doc = readFileSync(new URL('../docs/disseny/secundaris/' + perfil.usuari + '.md', import.meta.url), 'utf8')
    for (const value of [id, perfil.nom, guioIntern.publicacio, guioIntern.missatge]) assert.ok(doc.includes(value))
    for (const field of ['objectiu','credibilitat','missatge','afinitatPuja','afinitatBaixa']) assert.ok(!(field in perfil))
  }
  assert.equal(handles.size, 22)
})

test('Els guions remeten a cartes i marques existents i ofereixen respostes diferents', () => {
  const cartes = new Set(read('cartes').map((c: { id: number }) => c.id))
  const marques = new Set(read('campanyes').empreses.map((m: { id: string }) => m.id))
  for (const { guioIntern: g } of personatges) {
    assert.ok(cartes.has(g.cartaPrototipId))
    if (g.empresaId !== null) assert.ok(marques.has(g.empresaId))
    assert.ok(new Set(g.respostes).size >= 2)
    assert.equal(typeof g.respostaLliure, 'boolean')
  }
})

test('Tots els secundaris tenen vincles, sense duplicats ni autoreferències', () => {
  const seen = new Set()
  const linked = new Set()
  for (const { a, b } of relacions) {
    assert.ok(ids.has(a) && ids.has(b))
    assert.notEqual(a, b)
    const key = [a,b].sort().join('/')
    assert.ok(!seen.has(key))
    seen.add(key)
    linked.add(a)
    linked.add(b)
  }
  assert.deepEqual(linked, ids)
})

test('El repartiment conserva els dos referents, els límits actius i l’escala d’afinitat', () => {
  const { regles } = read('personatges')
  assert.deepEqual(regles.actiusPerPartida, { min: 8, max: 12 })
  assert.equal(personatges.find((p: { id: string }) => p.id === 'PS21').perfil.nom, 'Baden-Powell')
  assert.equal(personatges.find((p: { id: string }) => p.id === 'PS22').perfil.nom, 'Marcel·lí Champagnat')
  assert.deepEqual(regles.afinitat.canvis, {
    like: 1, compartir: 3, respostaPositiva: 5, defensaPublica: 10, collaboracioCompletada: 15,
    ajudaCrisi: 25, dislike: -2, criticaPublica: -10, promesaIncomplerta: -15,
    contradiccioRevelada: -20, traicio: -30
  })
})

test('Els tres exemples tenen protagonistes, variables i continuacions vàlides', () => {
  const { exemples, objectiu } = read('plantilles-exemple')
  const cau = read('cau')
  assert.equal(cau.nom, 'Cau Arrels')
  assert.deepEqual(cau.causAssociatsORivals, ['Soca','Garbí','Montserrat','AECH','GECH','Torxa'])
  assert.deepEqual(objectiu, { global: 50, individual: 30, esdeveniment: 20 })
  const refs = new Set(exemples.map((e: {id:string}) => e.id))
  assert.equal(refs.size, 3)
  const globals = read('situacions-globals').cartes
  assert.deepEqual(exemples[0], globals[0])
  for (const g of globals) refs.add(g.id)
  for (const e of exemples) {
    for (const id of e.personatges) assert.ok(ids.has(id))
    for (const id of e.intern.candidates) assert.ok(refs.has(id))
    if (e.intern.requisit) assert.ok(refs.has(e.intern.requisit.carta))
    for (const [,k] of (e.vista.context ?? e.vista.ampliacio).matchAll(/{([^}]+)}/g)) assert.ok(cau[e.variables?.[k]].length)
    if (e.tipus === 'esdeveniment') {
      assert.equal(e.moment, 'entre_rondes')
      assert.equal(e.vista.opcions.length, 0)
    } else {
      assert.ok(e.vista.opcions.length >= 2 && e.vista.opcions.length <= 5)
      for (const op of e.vista.opcions) assert.ok(e.intern.efectes[op.id])
    }
    if (e.tipus === 'individual') assert.equal(e.visibilitat, 'equip_i_caps')
  }
})
