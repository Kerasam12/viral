export type Choice = 'A' | 'B' | 'C'
export type Stat = 'P' | 'D' | 'C'
export type Stats = Record<Stat, number> & { L: number }
export type Team = { id: string, stats: Stats }
export type Card = {
  id: number, title: string, story: string, task: string,
  options: Record<Choice, Record<Stat, number> & { label: string }>,
  event: {choice: Choice, when: 'meitat' | 'unic', target: Choice | 'tots',
          stat: Stat, value: number, why: string}
}
export type Entry = {
  team: string, choice: Choice,
  rubric: {coherencia: boolean, concrecio: boolean, respecte: boolean}
}
const choices: Choice[] = ['A','B','C']
const stats: Stat[] = ['P','D','C']
export function initial(): Stats { return {P:50,D:50,C:50,L:0} }
export function total(s: Stats){ return s.P+s.D+s.C+s.L }
const clamp = (v:number) => Math.min(100,Math.max(0,v))
const present = (v:unknown) => typeof v === 'string' && v.trim().length > 0
export function checkCard(card: Card){
  const ev=card.event
  if(!Number.isSafeInteger(card.id) || card.id<1 || ![card.title,card.story,card.task,ev.why].every(present)
    || !choices.includes(ev.choice) || !['meitat','unic'].includes(ev.when)
    || !(ev.target==='tots' || choices.includes(ev.target)) || !stats.includes(ev.stat)
    || !Number.isSafeInteger(ev.value)
    || !choices.every(k=>present(card.options[k]?.label) && stats.every(s=>Number.isSafeInteger(card.options[k][s]))))
    throw new Error('Carta incorrecta')
}
// La llista d’equips es fixa en obrir la ronda. Les absències no canvien el llindar.
export function resolveRound(card:Card, teams:Team[], entries:Entry[]){
  checkCard(card)
  const ids=new Set(teams.map(t=>t.id))
  if(teams.length<2 || ids.size!==teams.length || teams.some(t=>!present(t.id)
     || !Number.isSafeInteger(t.stats.L) || t.stats.L<0
     || stats.some(s=>!Number.isInteger(t.stats[s]) || clamp(t.stats[s])!==t.stats[s])))
    throw new Error('Equips incorrectes')
  const byId=new Map<string,Entry>()
  for(const entry of entries){
    const r=entry.rubric
    if(!ids.has(entry.team) || byId.has(entry.team) || !choices.includes(entry.choice)
      || !r || ![r.coherencia,r.concrecio,r.respecte].every(x=>typeof x==='boolean'))
      throw new Error('Resposta incorrecta o duplicada')
    byId.set(entry.team,entry)
  }
  const ev=card.event
  const count=entries.filter(e=>e.choice===ev.choice).length
  const triggered=ev.when==='unic' ? count===1 : 2*count>=teams.length
  const results=teams.map(t=>{
    const e=byId.get(t.id)
    const base=e ? card.options[e.choice] : {P:0,D:0,C:0}
    const affected=!!e && triggered && (ev.target==='tots' || ev.target===e.choice)
    const bonus={P:0,D:0,C:0}
    if(affected) bonus[ev.stat]=ev.value
    const likes=e ? 2*[e.rubric.coherencia,e.rubric.concrecio,e.rubric.respecte].filter(Boolean).length : 0
    const next={...t.stats,L:t.stats.L+likes}
    for(const s of stats) next[s]=clamp(t.stats[s]+base[s]+bonus[s])
    return {id:t.id, choice:e?.choice ?? null, before:{...t.stats},
      base:{P:base.P,D:base.D,C:base.C}, bonus, likes, reason:affected ? ev.why : null,
      stats:next, total:total(next)}
  })
  return {count,triggered,results}
}
