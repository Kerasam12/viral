// Probabilitats en punts percentuals. La validació del fet precedeix el sorteig.
export type EstatRegals = {
  rondes: number, ronda: number, rebuts: number, automaticsRonda: number,
  fallades: number, mode: 'escas'|'normal'|'generos'|'caotic'
}
const modes = {escas:0.6, normal:1, generos:1.4, caotic:2.2}
export function probabilitatObjecte(base:number, e:EstatRegals) {
  if (!Number.isFinite(base) || base<0 || base>100 ||
      ![e.rondes,e.ronda,e.rebuts,e.automaticsRonda,e.fallades].every(n=>Number.isSafeInteger(n)&&n>=0) ||
      !e.ronda || e.ronda>e.rondes || !Object.hasOwn(modes,e.mode)) throw new RangeError('Paràmetres invàlids')
  if (!base || e.automaticsRonda>=2) return 0
  if (!e.rebuts && e.ronda>Math.ceil(e.rondes/2)) return 100
  const factor=[1,1,0.85,0.60,0.40,0.20][Math.min(5,e.rebuts)]
  return Math.min(100,(base*6/e.rondes*modes[e.mode]+Math.min(20,5*e.fallades))*factor)
}
export function baseRegal(afinitat:number, generositat=1) {
  if (!Number.isFinite(afinitat) || Math.abs(afinitat)>100 || !Number.isFinite(generositat) || generositat<0)
    throw new RangeError('Afinitat o generositat invàlida')
  return Math.min(100,generositat*(afinitat < -20 ? 0 : afinitat<=20 ? 5 : afinitat<=50 ? 15 : afinitat<=80 ? 30 : 50))
}
