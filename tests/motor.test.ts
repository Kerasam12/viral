import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {initial,resolveRound,checkCard,total,type Card,type Choice} from '../src/game/motor.ts'
const deck:Card[]=JSON.parse(readFileSync(new URL('../content/cartes.json',import.meta.url),'utf8'))
const teams=['a','b','c','d'].map(id=>({id,stats:initial()}))
const entry=(team:string,choice:Choice)=>({team,choice,rubric:{coherencia:true,concrecio:true,respecte:true}})
const responses=[entry('a','A'),entry('b','A'),entry('c','B'),entry('d','C')]
test('24 cartes amb identificadors únics, tres opcions i efectes vàlids',()=>{
  assert.equal(deck.length,24)
  assert.equal(new Set(deck.map(c=>c.id)).size,24)
  deck.forEach(checkCard)
})
test('donació, llindar inclusiu i suma de la rúbrica',()=>{
  const r=resolveRound(deck[0],teams,responses)
  assert.equal(r.triggered,true)
  assert.deepEqual(r.results[0].stats,{P:58,D:38,C:60,L:6})
  assert.equal(r.results[0].total,162)
  assert.equal(r.results[2].bonus.C,4)
})
test('un equip pot beneficiar un altre i no rebre el mateix efecte',()=>{
  const r=resolveRound(deck[1],teams,responses)
  assert.equal(r.results[2].bonus.P,7)
  assert.equal(r.results[0].bonus.P,0)
})
test('la meitat de cinc requereix tres i passar no aporta punts',()=>{
  const r=resolveRound(deck[0],[...teams,{id:'e',stats:initial()}],responses)
  assert.equal(r.triggered,false)
  assert.deepEqual(r.results[4].stats,initial())
  assert.deepEqual(resolveRound(deck[0],teams,responses.slice(0,2)).results[3].stats,initial())
})
test('només una tria diferent activa l’exclusiva',()=>{
  assert.equal(resolveRound(deck[3],teams,responses).results[3].bonus.P,8)
  assert.equal(resolveRound(deck[3],teams,[entry('a','C'),entry('b','C')]).triggered,false)
})
test('el motor rebutja duplicats, equips desconeguts i notes inventades',()=>{
  assert.throws(()=>resolveRound(deck[0],teams,[...responses,responses[0]]))
  assert.throws(()=>resolveRound(deck[0],teams,[entry('x','B')]))
  const invalid=JSON.parse('{"team":"a","choice":"C","rubric":{"punts":99}}')
  assert.throws(()=>resolveRound(deck[0],teams,[invalid]))
})
test('límits i acumulació de m’agrades',()=>{
  const other=structuredClone(teams)
  other[0].stats={P:99,D:1,C:99,L:12}
  assert.deepEqual(resolveRound(deck[0],other,responses).results[0].stats,{P:100,D:0,C:100,L:18})
})
test('totes les combinacions de quatre equips, sense mutacions ni biaix per ordre',()=>{
  const before=structuredClone(teams)
  for(const card of deck) for(let n=0;n<81;n++){
    const inputs=teams.map((t,i)=>entry(t.id,'ABC'[Math.floor(n/3**i)%3] as Choice))
    const r=resolveRound(card,teams,inputs)
    assert.deepEqual(resolveRound(card,teams,[...inputs].reverse()),r)
    for(const row of r.results) assert.equal(total(row.stats),row.total)
  }
  assert.deepEqual(teams,before)
})
