import {readFileSync,writeFileSync} from 'node:fs'
import {liquida} from '../src/game/economia.ts'
import {decideix,genera,imprevist,resol,vistaEquip} from '../src/game/campanyes.ts'
const cat=JSON.parse(readFileSync(new URL('../content/campanyes.json',import.meta.url),'utf8'))
const equip={equip:'Riera',perfil:'gamer',seguidors:36000,credibilitat:47,coeficientPatrocini:1.05}
const o=genera(cat,equip,2,4,0,.26)!
const v=vistaEquip(o,equip.equip)
const fmt=(x:number)=>new Intl.NumberFormat('ca-ES',{style:'currency',currency:'EUR'}).format(x/100)
const despesa=imprevist(cat,.01,.01)!
function resum(ok:boolean){
 const x=resol(decideix(o,equip.equip,3,true,47),3,ok)
 const b=liquida({saldo:180000,seguidors:36000,likesNous:1000,campanyes:x.campanyes,altres:x.altres-despesa.euros*100})
 const rows=[['Saldo inicial',180000],['Comunitat',b.ingressosComunitat],['1.000 likes nous',b.ingressosLikes],['Patrocini',x.campanyes],['Cost de vida',-b.costVida],[despesa.motiu,-despesa.euros*100],['Penalització',x.altres]] as const
 const stats=[['Popularitat',57,62],['Credibilitat',47,47+x.credibilitat],['Salut mental',63,55],['Polèmica',28,18+x.polemica]] as const
 return `<section><article><h2>Balanç de la ronda</h2>${rows.map(([t,n])=>'<p>'+t+'<b>'+fmt(n)+'</b></p>').join('')}<p class="end">Saldo final<b>${fmt(b.saldoFinal)}</b></p></article><article><h2>Estadístiques del canal</h2><p>Seguidors <b>36.000</b></p><p>Likes acumulats <b>4.200</b></p><p>Premis <b>1</b></p>${stats.map(([t,a,z])=>'<p>'+t+'<b>'+a+' → '+z+'</b></p><div class="bar"><i style="width:'+z+'%"></i><em style="left:'+a+'%"></em></div>').join('')}<small>Barres de 0 a 100. La ratlla indica el valor anterior.</small></article></section>`
}
const html=`<!doctype html><html lang="ca"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Viral! · Resum privat</title>
<style>*{box-sizing:border-box}body{margin:0;background:#f3f5f2;color:#182b36;font:16px/1.5 system-ui}main{max-width:920px;margin:auto;padding:28px 16px}header{color:#006959;font-weight:800;letter-spacing:1px}h1{font-size:clamp(28px,5vw,46px);margin:12px 0}article,aside{background:white;border:1px solid #d5dfde;border-radius:20px;padding:20px}aside{background:#173445;color:white}h2{font-size:20px;margin:0 0 12px}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,335px),1fr));gap:16px}p{display:flex;justify-content:space-between;gap:8px;margin:13px 0}b{font-variant-numeric:tabular-nums}p b{white-space:nowrap}.bar{position:relative;background:#e4e9e9;height:12px;border-radius:12px}.bar i{display:block;height:100%;background:#00836f;border-radius:12px}.bar em{position:absolute;height:18px;top:-3px;border-left:3px solid #192c39}small{display:block;margin-top:18px}label{cursor:pointer;display:inline-block;font-weight:bold;margin:20px 14px 20px 2px}input{accent-color:#006959}#a:checked~.bad,#b:checked~.good{display:none}.end{color:#006959;border-top:2px solid;padding-top:16px;font-size:19px}</style>
<main><header>VIRAL!　/　RONDA 3　·　VISTA PRIVADA</header><h1>Canal Riera · Gamer</h1>
<aside><h2>${v.empresa} · ${fmt(v.importCentims)}</h2>Oferta rebuda a la ronda 2 i acceptada a la 3. Format de vídeo.<br>${v.encarrec} Integra-ho a la resposta global i indica que és publicitat.</aside>
<input type="radio" name="r" id="a" checked><label for="a">Encàrrec complert</label><input type="radio" name="r" id="b"><label for="b">Incomplert</label>
<div class="good">${resum(true)}</div><div class="bad">${resum(false)}</div>
<small>Exemple interactiu amb dades fictícies. El mòdul calcula el balanç i els efectes del contracte. La resta de canvis de la ronda són il·lustratius.</small></main></html>`
writeFileSync(new URL('../resum.html',import.meta.url),html)
