'use strict';
const HBText=(()=>{
 const words=text=>(text.match(/[\p{L}\p{N}]+(?:['’·-][\p{L}\p{N}]+)*/gu)||[]).length;
 const paragraphs=text=>text.split(/\n+/).filter(p=>p.trim()).map(words);
 function parse(text){
   const lines=text.replace(/\r\n?/g,'\n').split('\n').map(l=>l.trim()).filter(Boolean);
   const outline=lines.findIndex(l=>/^ESKEMA(?:\s*(?:\/|ETA|·)\s*OHARRAK)?\s*:?$/i.test(l));
   const notes=outline===-1?'':lines.splice(outline).slice(1).join('\n');
   const i=lines.findIndex(l=>/\b\d+\s*hitz\b/i.test(l)&&/\b20\d\d[./-]\d{1,2}[./-]\d{1,2}\b/.test(l));
   let prompt='',title='',signature='';
   if(i>=0){
     title=i>0?lines[i-1].replace(/\s*[·-]\s*ZUZENDUTA$/i,''):'';
     prompt=lines.slice(0,i-1).join('\n');
     lines.splice(0,i+1);
     const start=lines.findIndex(l=>/\(\d+\)\s*$/.test(l));
     if(start>0&&!prompt&&lines.filter(l=>/\(\d+\)$/.test(l)).length>1)prompt=lines.splice(0,start).join('\n');
   }
   if(lines.length&&/^\(\d+\)$/.test(lines.at(-1)))lines.pop();
   const clean=lines.map(l=>l.replace(/\s*\(\d+\)\s*$/,'')).filter(Boolean);
   const bye=clean.findLastIndex(l=>/^(?:adeitasunez|begirunez|agur bero bat|agur bero bat jaso|agur|adeitasunez agurtzen zaitut)[.,!]?$/i.test(l));
   if(bye>=0&&bye>=clean.length-2&&clean.slice(bye).join(' ').length<=150)signature=clean.splice(bye).join(' ');
   return {title,prompt,notes,signature,body:clean.join('\n')};
 }
 function mark(text,from,to,marks){
   let a=from,b=to;
   while(a<b&&/\s/.test(text[a]))a++;
   while(b>a&&/\s/.test(text[b-1]))b--;
   const quote=text.slice(a,b),start=Array.from(text.slice(0,a)).length,end=start+Array.from(quote).length;
   if(!quote||quote.includes('\n')||end-start>500||marks.some(m=>start<m.end&&m.start<end))return null;
   return {start,end,quote};
 }
 function segments(doc){
   const chars=Array.from(doc.body),out=[];
   let at=0;
   for(const m of doc.marks||[]){
     if(m.start<at||chars.slice(m.start,m.end).join('')!==m.quote)continue;
     out.push({text:chars.slice(at,m.start).join('')},{text:m.quote,m});at=m.end;
   }
   out.push({text:chars.slice(at).join('')});return out;
 }
 const fail=()=>{throw Error('Ezin izan da dokumentua irakurri. Gorde DOCX edo TXT gisa, edo itsatsi testua.');};
 const utf8=new TextDecoder(),utf16=new TextDecoder('utf-16le');
 const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
 // Read only the main Word story. No macros, relationships or embedded objects.
 function binaryDoc(bytes){
   const h=view(bytes),sector=2**h.getUint16(30,true);
   if(![512,4096].includes(sector)||h.getUint16(32,true)!==6)fail();
   function block(i){if(i<0||(i+2)*sector>bytes.length)fail();return bytes.subarray((i+1)*sector,(i+2)*sector);}
   const fat=[];
   const count=h.getUint32(44,true);
   if(count>109)fail();
   for(let i=0;i<count;i++){
     const v=view(block(h.getUint32(76+i*4,true)));
     for(let j=0;j<sector;j+=4)fat.push(v.getInt32(j,true));
   }
   function chain(i,size,small=false){
     if(size>bytes.length)fail();
     const seen=new Set(),out=new Uint8Array(size);
     let at=0;
     while(i>=0&&at<size){
       if(seen.has(i))fail();seen.add(i);
       const b=small?mini.subarray(i*64,i*64+64):block(i);
       if(!b.length)fail();
       out.set(b.subarray(0,size-at),at);at+=b.length;
       i=small?miniFat.getInt32(i*4,true):fat[i];
     }
     return out.subarray(0,at);
   }
   const dir=chain(h.getInt32(48,true),bytes.length),dv=view(dir),entries=new Map();
   for(let i=0;i+128<=dir.length;i+=128){
     const key=utf16.decode(dir.subarray(i,i+64)).split('\0')[0];
     if(['Root Entry','WordDocument','0Table','1Table'].includes(key))entries.set(key,[dv.getInt32(i+116,true),dv.getUint32(i+120,true)]);
   }
   const mini=chain(...entries.get('Root Entry')),miniFat=view(chain(h.getInt32(60,true),h.getUint32(64,true)*sector));
   const stream=name=>{const [i,n]=entries.get(name);return chain(i,n,n<4096);};
   const word=stream('WordDocument'),w=view(word),flags=w.getUint16(10,true);
   if(w.getUint16(0,true)!==0xa5ec||(flags&0x100))fail();
   const table=stream(flags&512?'1Table':'0Table'),t=view(table);
   let pos=w.getUint32(418,true);
   while(table[pos]===1)pos+=3+t.getUint16(pos+1,true);
   if(table[pos]!==2)fail();
   const n=(t.getUint32(pos+1,true)-4)/12,max=w.getUint32(76,true);
   if(!Number.isInteger(n)||n>10000||max>200000)fail();
   let out='';pos+=5;
   for(let k=0;k<n;k++){
     const a=t.getUint32(pos+4*k,true),b=Math.min(max,t.getUint32(pos+4*k+4,true));
     if(a>=max)break;
     if(b<a||out.length+b-a>200000)fail();
     const off=t.getUint32(pos+4*(n+1)+8*k+2,true),compressed=!!(off&0x40000000),start=(off&0x3fffffff)/(compressed?2:1);
     out+=(compressed?new TextDecoder('windows-1252'):utf16).decode(word.subarray(start,start+(b-a)*(compressed?1:2)));
   }
   return out.replace(/[\x07\x0b\x0c]/g,'\n').replace(/[\x00-\x08\x0e-\x1f]/g,'');
 }
 async function docx(bytes){
   const v=view(bytes),u16=n=>v.getUint16(n,true),u32=n=>v.getUint32(n,true);
   let p=bytes.length-22;
   while(p>=Math.max(0,bytes.length-65557)&&u32(p)!==0x06054b50)p--;
   if(p<0||u32(p)!==0x06054b50)fail();
   const count=u16(p+10);p=u32(p+16);
   for(let i=0;i<Math.min(count,3000);i++){
     if(u32(p)!==0x02014b50)fail();
     const l=u16(p+28),name=utf8.decode(bytes.subarray(p+46,p+46+l));
     if(name==='word/document.xml'){
       const f=u32(p+42),method=u16(p+10),s=f+30+u16(f+26)+u16(f+28),size=u32(p+24);
       if(size>3000000||![0,8].includes(method))fail();
       const blob=new Blob([bytes.subarray(s,s+u32(p+20))]);
       let stream=blob.stream();
       if(method)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'));
       const xml=new Uint8Array(size);let offset=0;
       for await(const part of stream){if(part.length+offset>size)fail();xml.set(part,offset);offset+=part.length;}
       const raw=utf8.decode(xml);
       if(/<!DOCTYPE|<!ENTITY/i.test(raw))fail();
       const dom=new DOMParser().parseFromString(raw,'application/xml');
       if(dom.querySelector('parsererror'))fail();
       return Array.from(dom.getElementsByTagNameNS('*','p'),p=>Array.from(p.getElementsByTagNameNS('*','t'),t=>t.textContent).join('')).join('\n');
     }
     p+=46+l+u16(p+30)+u16(p+32);
   }
   fail();
 }
 async function read(file){
   if(file.size>5000000)throw Error('Gehienez 5 MB.');
   const bytes=new Uint8Array(await file.arrayBuffer());let text;
   try{
     if(bytes[0]===0xd0&&bytes[1]===0xcf)text=binaryDoc(bytes);
     else if(bytes[0]===80&&bytes[1]===75)text=await docx(bytes);
     else if(/\.txt$/i.test(file.name))text=utf8.decode(bytes);
     if(!text?.trim()||text.includes('\0'))fail();
   }catch{fail();}
   if(text.length>50000)throw Error('Testua luzeegia da. Itsatsi zatika.');
   return parse(text);
 }
 async function download(d){
   if(!window.docx)await new Promise((ok,no)=>{
     const js=document.createElement('script');js.src='/jokoak/gurutzegramak/vendor/docx-9.6.1.js';
     js.onload=ok;js.onerror=no;document.head.append(js);
   });
   const {TextRun,Paragraph,Packer,Document,Table,TableRow,TableCell,WidthType}=window.docx;
   const run=(text,size=30,extra={})=>new TextRun({text,font:'Arial',size,...extra});
   const heading=text=>new Paragraph({alignment:'center',children:[run(text,40,{font:'Arial Narrow',bold:true})]});
   const corrected=!!(d.marks?.length||d.teacher_note);
   const children=[heading((d.title||'Idazlana')+(corrected?' · ZUZENDUTA':'')),heading([d.author,words(d.body)+' hitz',new Date().toISOString().slice(0,10)].filter(Boolean).join(' · '))];
   const edge={style:'single',size:5,color:'000000'};
   if(d.prompt)children.push(new Paragraph({border:{top:edge,bottom:edge,left:edge,right:edge},children:d.prompt.split('\n').map((s,i)=>run(s,18,{bold:i===d.prompt.split('\n').length-1,break:i?1:0}))}));
   let line=[],source='';
   function flush(){
     if(source.trim())children.push(new Paragraph({alignment:'both',spacing:{line:480},children:[...line,run(' ('+words(source)+')',20)]}));
     line=[];source='';
   }
   for(const {text,m} of segments(d))text.split('\n').forEach((s,i)=>{
     if(i)flush();
     source+=s;line.push(run(s,30,m?{underline:{type:'single'}}:{}));
     if(m)line.push(run(' ['+m.code+' · '+m.correction+']',28,{color:'11685A',bold:true}));
   });
   flush();
   if(d.signature)children.push(new Paragraph({children:[run(d.signature)]}));
   const comments=[d.teacher_note,...(d.marks||[]).map(m=>m.code+' · '+m.quote+' → '+m.correction+' '+m.note)].filter(Boolean);
   if(d.notes||comments.length){
     const cell=(label,items)=>new TableCell({children:[new Paragraph({children:[run(label,20,{bold:true})]}),...items.map(t=>new Paragraph({children:[run(t,20)]}))]});
     children.push(new Table({width:{size:100,type:WidthType.PERCENTAGE},borders:{top:{...edge,size:18}},rows:[new TableRow({children:[cell('ESKEMA',(d.notes||'').split('\n')),cell('OHARRAK',comments)]})]}));
   }
   const doc=new Document({sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:363,right:363,bottom:391,left:283}}},children}]});
   const url=URL.createObjectURL(await Packer.toBlob(doc)),link=document.createElement('a');
   link.href=url;link.download='HitzBira-Idazlana'+(corrected?'-Zuzenduta':'')+'.docx';link.click();setTimeout(()=>URL.revokeObjectURL(url),20000);
 }
 return {words,paragraphs,mark,segments,parse,read,download,binaryDoc};
})();
if(typeof module!=='undefined')module.exports=HBText;
