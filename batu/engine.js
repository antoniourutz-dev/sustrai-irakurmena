'use strict';
const Batu = (() => {
 const words=s=>String(s||'').trim().match(/[\p{L}\d]+(?:[-’'][\p{L}\d]+)*/gu)||[];
 const clean=s=>String(s??'').normalize('NFC').trim().replace(/\s+/g,' ');
 const norm=s=>clean(s).toLocaleLowerCase('eu').replace(/[.!?]+$/u,'');
 const shuffle=arr=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const choice=(id,prompt,answer,wrong,why,extra={})=>({id,prompt,answer,options:shuffle([answer,...wrong]),why,...extra});
 const match=(q,v)=>!!clean(v)&&(clean(v)===clean(q.answer)||(!q.options?.length&&String(q.answer).split(' / ').some(a=>norm(a)===norm(v))));
 const cleanMD=s=>String(s||'').replace(/\[([^\]]*)\]\(https?:\/\/[^)]+\)/g,'$1').replace(/\*\*/g,'').trim();
 const grammar=c=>choice('g.'+c.id,c.prompt,c.answer,c.wrong,c.why,{name:c.title,topic:c.family,help:[c.explain,...c.examples||[]].join('\n'),type:'grammar'});
 function story(index,lv,chapters){
   const c=chapters[index],m=BatuData.mini[index],h=BatuData.challenge[index],g=c.levels[lv<2?0:lv<4?1:2];
   const q=lv===0?[m[1],m[2],m[3],m[4],m[5]]:lv>=4?h:[c.question,...c.answers,c.why];
   const body=lv===0?m[0]:c.story;
   return [
     choice('r.'+index+'.'+lv,q[0],q[1],q.slice(2,4),q[4],{context:body,translation:lv===0?m[5]:c.es,type:'reading',name:c.title}),
     choice('f.'+index+'.'+lv,g.line,g.answers[0],g.answers.slice(1),g.tip,{help:g.cue,translation:g.translation,type:'grammar',next:g.next,name:g.topic})
   ];
 }
 function caseItems(org,unit){
   return unit.slice(2,5).map(([prompt,answer,x,y,why],i)=>choice('az.'+org+'.'+i,prompt,answer,[x,y],why,{name:unit[0],context:unit[1],type:'reading'}));
 }
 function city(row,n){
   const [name,context,phrase,wrong,why,reply,second,es]=row;
   const answer=phrase.match(/\[([^\]]+)\]/)[1],pieces=phrase.replace(/[\[\]]/g,'').split('|');
   const prompt=phrase.replaceAll('|',' ').replace('['+answer+']','_____');
   const q=choice('ga.'+n,prompt,answer,wrong.split('|'),why,{name,context,type:'grammar'});
   return {name,context,q,pieces,model:pieces.join(' '),reply,second,es}
 }
 const parseOptions=raw=>{
   const lines=cleanMD(raw).split('\n').map(l=>l.trim().replace(/^[-•]\s*/,'')).filter(Boolean);
   const options=[],lead=[];
   for (const l of lines){if(/^[A-H][.)]\s*/.test(l))options.push(l);else lead.push(l);}
   return [lead.join(' '),options];
 };
 const named=(arr,a)=>arr.find(x=>x[0]===a&&/[.)]/.test(x[1]))||a;
 const format=(row)=>{
   const {code,title,area,body:b}=row;
   const pack=(t,i)=>({name:title,type:area==='reading'?'reading':area==='radio'?'listening':'grammar',remote:code,idx:i,...t});
   if(area==='scene')return [pack(choice(code,b[3],b[4],[b[5],b[7]],b[9],{context:b[1]+' · '+b[2],specific:[[b[5],b[6]],[b[7],b[8]]]}),0)];
   if(area==='press')return b.items.map(([id,text,p,o,k,r],i)=>pack({id,context:text,prompt:p,options:o,answer:o[k.charCodeAt(0)-65],why:r},i));
   if(area==='radio')return b.items.map(([id,text,key,start,end],i)=>{
     const [q,options]=parseOptions(text),model=cleanMD(key),a=model.match(/^\d+[.)]\s*([A-D])\b/)?.[1];
     return pack({id,prompt:q.replace(/^\d+[.)]\s*/,''),options,answer:a?named(options,a):model,why:model,self:!a,cue:[start,end].filter(Boolean).join(' – '),drive:b.drive},i);
   });
   if(!['reading','gap'].includes(area))return [];
   const passage=b.context.filter(([k])=>k==='passage').map(([,label,t])=>'§'+label+'   '+t).join('\n\n');
   const gapText=b.context.filter(([k,l,t])=>k==='context'&&(/^Testua/.test(l)||(!l&&/\[[1-6]\]/.test(t)))).map(r=>r[2]).join('\n\n');
   const bank=b.context.find(t=>t[1]==='Aukerak')?.[2]||'';
   return b.items.map(([id,part,label,raw,key,why],i)=>{
     let [prompt,options]=parseOptions(raw);
     const gap=area==='gap'||part==='D'||(part==='B'&&!row.code.endsWith('-001'));
     let answer=key.split(' — ')[0];
     if(gap&&!options.length&&bank){
       options=/^A[.)]/.test(bank)?parseOptions(bank)[1]:bank.split(' / ').map(clean);
     }
     if(options.length)answer=named(options,answer);
     if(!prompt)prompt='Hutsunea '+label;
     const task=b.context.find(t=>t[0]==='instruction'&&t[1]===part)?.[2];
     if(part==='C'&&!options.length&&task)prompt=task+'\n'+prompt;
     return pack({id,part,prompt,options,answer,why,context:gap?gapText:passage,help:task||'',type:gap?'grammar':'reading'},i);
   });
 };
 function decline(data,kase,number){
   return data.flatMap((m,mi)=>Object.entries(m.forms).flatMap(([k,val])=>{
     if(kase!=='*'&&kase!==k)return [];
     return val.flatMap((a,n)=>!a||a==='-'||number!=='*'&&(m.fixed||n!==Number(number))?[]:[{
       id:'d.'+mi+'.'+k+'.'+n,type:'grammar',name:'Deklinabidea · '+k,prompt:m.lemma+' → '+k+' · '+(m.fixed?'forma finkoa':['singularra','plurala','mugagabea'][n]),
       answer:[a,...m.variants?.[k+':'+(m.fixed?'fixed':['sg','pl','mgg'][n])]||[]].join(' / '),why:m.lemma+' → '+k+' · '+(m.fixed?a:val.map((v,j)=>v?['sg','pl','mgg'][j]+' = '+v:'').filter(Boolean).join(' / ')),help:m.group
     }]);
   }));
 }
 const modes=['Oraina','Iragana','Baldintza','Ondorioa · oraina','Ondorioa · iragana','Ahalera · oraina','Ahalera · iragana','Ahalera · alegiazkoa','Subjuntiboa · oraina','Subjuntiboa · iragana','Agintera'];
 const systems=['NOR','NOR-NORI','NOR-NORK','NOR-NORI-NORK','Trinkoak'];
 function verbs(rows){
   return rows.map(({payload:p})=>{
     const title=p.lemma||systems[p.s], roles=p.roles||[p.person,p.obj].filter(Boolean);
     return {id:'v.'+p.id,name:title+' · '+modes[p.m??p.mode],prompt:[p.example||p.funExample||'',roles.join(' · ')].filter(Boolean).join('\n'),answer:p.form,type:'grammar',why:[p.form,p.source||p.lemma].join(' · ')};
   }).filter(v=>v.answer&&v.prompt);
 }
 // The first attempt is evidence. Revealing a solution or pressing Next never counts as success.
 function record(db,q,ok,day){
   const old=db.reviews[q.id],stage=ok?Math.min(5,(old?.stage||0)+1):0;
   if(!ok||old||q.next) {
     const card=q.remote?{remote:q.remote,idx:q.idx}:q;
     db.reviews[q.id]={card,stage,errors:(old?.errors||0)+(ok?0:1),due:day+[0,1,3,7,14,30][stage],last:day};
   }
   const t=q.type||'grammar';
   const stats=db.stats[t]??={right:0,total:0};
   stats.total++;if(ok)stats.right++;
   const entries=Object.entries(db.reviews).sort((a,b)=>a[1].due-b[1].due);
   if(entries.length>100)db.reviews=Object.fromEntries(entries.slice(0,100));
 }
 function again(q){
   if(q.next)return {...q,prompt:q.next,options:[],context:'',translation:'',help:q.name};
   return {...q,options:q.options?.length&&q.options.every(t=>!/^[A-H][.)]/.test(t))?shuffle(q.options):q.options};
 }
 function select(bank,limit,seen){return [...shuffle(bank.filter(q=>!seen.includes(q.id))),...shuffle(bank.filter(q=>seen.includes(q.id)))].slice(0,limit)}
 return {norm,clean,cleanMD,words,choice,grammar,city,caseItems,verbs,systems,modes,story,format,decline,match,select,shuffle,record,again};
})();
