/* One row per HitzBira record. Ids are stable across the cloud and bundled edition. */
'use strict';
const HBForms=(()=>{
 const systems=['NOR','NOR-NORI','NOR-NORK','NOR-NORI-NORK'];
 const modes=['Indikatiboa · Oraina','Indikatiboa · Iragana','Baldintza','Ondorioa · Oraina','Ondorioa · Iragana','Ahalera · Oraina','Ahalera · Iragana','Ahalera · Alegiazkoa','Subjuntiboa · Oraina','Subjuntiboa · Iragana','Agintera'];
 const normal=s=>s.trim().toLocaleLowerCase('eu').normalize('NFD').replace(/\p{M}/gu,'');
 function decode([id,form,example,page]){
   const [sys,verb,m,...rest]=id.split('|'),tr=sys==='tr';
   let roles=tr?rest[1]==='-'?[rest[0]]:[rest[1]==='sg'?'hura':'haiek',rest[0]]:[m,...rest];
   const group=tr?verb:systems[+sys],mode=+(tr?m:verb);
   const names=tr?(roles.length===1?['NOR']:['NOR','NORK']):group.split('-');
   return {id,group,mode,form,roles,names,example,page,tr,search:normal([form,group,...roles,modes[mode]].join(' '))};
 }
 const matches=(row,q)=>normal(q).split(/\s+/).every(t=>row.search.includes(t));
 const accepts=(row,s)=>normal(row.form).split(/\s*[/,;]\s*/).includes(normal(s));
 const shuffle=arr=>{const out=arr.slice();for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
 return {systems,modes,normal,decode,matches,accepts,shuffle};
})();
if(typeof module!=='undefined')module.exports=HBForms;
