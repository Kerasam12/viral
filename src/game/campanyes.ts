// Només per al servidor. Enviar al canal exclusivament la projecció vistaEquip.
type Marca={id:string,empresa:string,sector:string,activitat?:string,baseEUR:number,preferits:string[],format:string,encarrec:string,intern:{risc:string,credibilitat:number,polemica:number}}
type Cat={empreses:Marca[],probabilitatExtra:number,probabilitatDespesa:number,despeses:{motiu:string,euros:number}[]}
type Canal={equip:string,perfil:string,seguidors:number,credibilitat:number,coeficientPatrocini:number}
type Oferta={id:string,equip:string,marca:Marca,rebuda:number,importCentims:number,estat:'pendent'|'acceptada'|'rebutjada'|'complerta'|'incomplerta',ronda?:number}
function valid(x:number){if(!(x>=0 && x<1)) throw Error('Sorteig invàlid');return x}
export function rondaControvertida(rondes:number,x:number){
 if(!Number.isSafeInteger(rondes)||rondes<1)throw Error('Durada invàlida')
 return 1+Math.floor(valid(x)*Math.min(4,rondes))
}
export function genera(cat:Cat,c:Canal,r:number,especial:number,arribada:number,tria:number):Oferta|null{
 if(r!==especial && valid(arribada)>=cat.probabilitatExtra)return null
 const grup=cat.empreses.filter(m=>r!==especial||m.intern.risc==='alt')
 if(!grup.length) throw Error('Catàleg incomplet')
 const marca=grup[Math.floor(valid(tria)*grup.length)]
 const afinitat=marca.preferits.includes(c.perfil)?1.15:1
 const cr=c.credibilitat
 const factor=cr>80?1.3:cr>60?1.15:cr>40?1:cr>20 ? 0.75 : 0.5
 const importCentims=Math.round(100*marca.baseEUR*(1+c.seguidors/100000)*c.coeficientPatrocini*afinitat*factor)
 return {id:c.equip+'-'+r+'-'+marca.id,equip:c.equip,marca,rebuda:r,importCentims,estat:'pendent'}
}
function propietari(o:Oferta,equip:string){if(o.equip!==equip)throw Error('Oferta privada')}
export function vistaEquip(o:Oferta,equip:string){
 propietari(o,equip)
 const {empresa,format,encarrec}=o.marca
 return {id:o.id,empresa,activitat:o.marca.activitat ?? o.marca.sector,format,encarrec,importCentims:o.importCentims,rebuda:o.rebuda,estat:o.estat}
}
export function decideix(o:Oferta,equip:string,r:number,accepta:boolean,credibilitat:number):Oferta{
 propietari(o,equip)
 if(o.estat!=='pendent'||r<o.rebuda||!Number.isSafeInteger(r))throw Error('Oferta no disponible')
 if(accepta && credibilitat<=0)throw Error('Cal recuperar la credibilitat')
 return {...o,ronda:r,estat:accepta?'acceptada':'rebutjada'}
}
export function resol(o:Oferta,r:number,compleix:boolean){
 if(o.estat!=='acceptada'||o.ronda!==r)throw Error('Contracte fora de ronda')
 const oferta:Oferta={...o,estat:compleix?'complerta':'incomplerta'}
 return {oferta,campanyes:compleix?o.importCentims:0,altres:compleix?0:-Math.round(.2*o.importCentims),
  credibilitat:compleix?o.marca.intern.credibilitat:-10,polemica:compleix?o.marca.intern.polemica:0}
}
export function imprevist(cat:Cat,x:number,y:number){
 if(valid(x)>=cat.probabilitatDespesa)return null
 return cat.despeses[Math.floor(valid(y)*cat.despeses.length)]
}
