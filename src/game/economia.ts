// Imports en cèntims. Tarifes de prova per al pilot.
export const tarifes = { fix: 100000, costMil: 200, ingresMil: 500, perLike: 10 } as const
type Balanç = {
  saldo: number, seguidors: number, likesNous: number,
  campanyes?: number, altres?: number, bonusLikesPercent?: number
}
function natural(n:number) {
  if (!Number.isSafeInteger(n) || n < 0) throw new RangeError('Import o quantitat invàlida')
  return n
}
export function liquida({saldo,seguidors,likesNous,campanyes=0,altres=0,bonusLikesPercent=0}:Balanç){
  ;[saldo,seguidors,likesNous,campanyes,bonusLikesPercent].forEach(natural)
  if (!Number.isSafeInteger(altres)) throw new RangeError('Ajust invàlid')
  // Arrodonim el net conjunt per evitar que un seguidor extra resti un cèntim.
  const variable = natural(Math.round(seguidors*tarifes.costMil/1000))
  const netComunitat = natural(Math.round(seguidors*(tarifes.ingresMil-tarifes.costMil)/1000))
  const ingressosComunitat = natural(netComunitat+variable)
  const costVida = natural(tarifes.fix+variable)
  const ingressosLikes = natural(Math.round(likesNous*tarifes.perLike*(100+bonusLikesPercent)/100))
  const abansLimit = saldo+netComunitat+ingressosLikes+campanyes+altres-tarifes.fix
  if (!Number.isSafeInteger(abansLimit)) throw new RangeError('Saldo fora de rang')
  const saldoFinal = Math.max(0,abansLimit)
  return {ingressosComunitat,ingressosLikes,campanyes,altres,costVida,saldoFinal,crisi:saldoFinal===0}
}
type Article = {id:string, preuEUR:number, durada:string}
export function compra(cataleg:Article[],id:string,saldo:number,ronda:number,permanents:number){
  ;[saldo,ronda,permanents].forEach(natural)
  const article=cataleg.find(a=>a.id===id)
  if(!article) throw new Error('Article fora de la botiga')
  const preu=natural(article.preuEUR*100)
  if(preu>=saldo) throw new Error('La compra ha de deixar saldo positiu')
  const places=permanents+Number(article.durada==='permanent')
  if(places>3) throw new Error('Màxim de tres permanents')
  return {id,saldo:saldo-preu,activacio:ronda+1,permanents:places}
}
export function sorteig<T extends {pes:number}>(premis:T[],atzar:number){
  if(!(atzar>=0 && atzar<1) || !premis.length) throw new RangeError('Sorteig invàlid')
  const total=premis.reduce((n,p)=>n+natural(p.pes),0)
  let valor=atzar*total
  for(const p of premis){ if(valor<p.pes) return p; valor-=p.pes }
  throw new RangeError('No hi ha premis amb pes positiu')
}
