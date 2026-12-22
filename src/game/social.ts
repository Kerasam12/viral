// Funcions pures per al pilot d’Arrels Social. La persistència correspon al servidor.
export const formats = ['tuit','comunicat','enquesta','foto','historia','mem','video','collaboracio','republicacio'] as const
export const reaccions = ['agrada','desagrada','gracia','sorpresa','indignacio','suport','brutal'] as const
export type Reaccio = typeof reaccions[number]
type Vots = ReadonlyMap<string,Reaccio>
export function reacciona(vots:Vots,autors:string[],equip:string,tipus:Reaccio|null){
  if(!equip.trim() || autors.includes(equip)) throw Error('Només a publicacions alienes')
  const nou=new Map(vots)
  if(tipus===null) nou.delete(equip)
  else if(reaccions.includes(tipus)) nou.set(equip,tipus)
  else throw Error('Reacció desconeguda')
  return nou
}
// Una entrada per publicació. Valors de prova per al canal receptor.
export function efectes(peces:{vots:Vots,enganyConfirmat:boolean}[]){
 let abast=0,viralitat=0,positiva=0,salut=0,polemica=0,credibilitat=0,interaccions=0
 for(const {vots,enganyConfirmat} of peces){
  const n=(t:Reaccio)=>Array.from(vots.values()).filter(x=>x===t).length
  interaccions+=vots.size
  abast+=2*n('agrada')+3*n('sorpresa')
  viralitat+=n('gracia')
  positiva+=2*n('brutal')
  salut+=n('suport')
  polemica+=n('desagrada')+2*n('indignacio')
  if(enganyConfirmat && n('desagrada'))credibilitat--
 }
 const bonusPositiu=Math.min(5,positiva)
 return {interaccions,abastPercent:Math.min(15,abast),viralPositivaPP:bonusPositiu,
 viralGeneralPP:Math.min(5-bonusPositiu,viralitat),salut:Math.min(3,salut),polemica:Math.min(6,polemica),credibilitat}
}
// Imports en cèntims i comptadors enters. El residu es conserva.
export function reparteix(total:number,a:number,b:number){
 if(![total,a,b,a+b].every(x=>Number.isSafeInteger(x)&&x>=0))throw Error('Quantitat incorrecta')
 const primer=Math.round(total*(a+b===0?0.5:a/(a+b)))
 return [primer,total-primer]
}
export function mur(p:{id:string,antiguitat:number,popularitat:number,viral:boolean,atzar:number,historia:boolean,aprovada:boolean}[]){
 const pes=(x:typeof p[number])=>0.4*Math.max(0,1-0.5*x.antiguitat)+0.25*x.popularitat/100+0.25*Number(x.viral)+0.1*x.atzar
 return p.filter(x=>x.aprovada&&(!x.historia||x.antiguitat<1))
 .sort((a,b)=>pes(b)-pes(a)||a.antiguitat-b.antiguitat||a.id.localeCompare(b.id))
}
export function potPublicar(descans:boolean,principal:boolean,secundaries:number,tipus:'principal'|'secundaria'){
 if(descans || !Number.isInteger(secundaries)||secundaries<0||secundaries>2)return false
 return tipus==='principal'?!principal:principal&&secundaries<2
}
