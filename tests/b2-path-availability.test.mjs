import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';

const app=readFileSync(new URL('../gramatika/ibilbidea/app.js',import.meta.url),'utf8');

function functionSource(start,end){
  const begin=app.indexOf(start),finish=app.indexOf(end,begin);
  assert.ok(begin>=0&&finish>begin,`Missing function boundary: ${start}`);
  return app.slice(begin,finish);
}

const transfer=new Script(functionSource('function renderTransfer(','function openUnit(')+'\nrenderTransfer("current", el("div"));');
const student=new Script(functionSource('async function loadStudent()','async function loadTeacher()')+'\nloadStudent();');
const teacher=new Script(functionSource('async function renderTeacherGroup(','async function renderStudentEvidence(')+'\nrenderTeacherGroup("group", el("div"));');

function fixture(units,assignments=[]){
  const nodes=[],buttons=[],opened=[],ui=new Map();
  const el=(tag,text,className)=>{
    const node={tagName:tag,textContent:text??'',className:className||'',children:[],dataset:{},disabled:false,
      append(...children){this.children.push(...children);},
      replaceChildren(...children){this.children=children;},
      setAttribute(name,value){this[name]=value;},
      addEventListener(){},classList:{add(){},toggle(){}}};
    nodes.push(node);return node;
  };
  const button=(label,onclick,className)=>{
    const b=el('button',label,className);b.onclick=onclick;buttons.push(b);return b;
  };
  const client={
    rpc:async()=>({data:[{id:'group',name:'Group'}],error:null}),
    from(){
      const query={select(){return this;},in(){return this;},eq(){return this;},order(){return this;},
        limit(){return Promise.resolve({data:assignments,error:null});}};
      return query;
    }
  };
  const context={
    state:{units,entries:new Map(units.filter(u=>u.available).map(u=>[u.entry_code,{title_eu:u.entry_code}])),
      modules:[{module_no:1,title_eu:'Module 1'},{module_no:2,title_eu:'Module 2'},{module_no:3,title_eu:'Module 3'}],
      client,teacherGroups:[{id:'group',name:'Group',code:'TEST',students:[]}]},
    QUESTIONS:{current:{transfer:'Task'}},designFor:()=>null,
    own:()=>({practiced_at:'2020-01-01',transferred_at:'2020-01-01'}),
    section:()=>el('section'),addP(){},listValues(){},el,row(){},button,
    hasAccount:()=>true,$:id=>{if(!ui.has(id))ui.set(id,el('div'));return ui.get(id);},
    signIn(){},check:r=>{if(r.error)throw r.error;return r.data||[];},
    renderStudentFeedback:async()=>{},openUnit:code=>opened.push(code),Date,console
  };
  return {context,nodes,buttons,opened};
}

test('Next lesson skips unavailable units and opens the next readable topic',()=>{
  const f=fixture([
    {entry_code:'current',module_no:1,available:true},
    {entry_code:'withdrawn',module_no:1,available:false},
    {entry_code:'next-readable',module_no:1,available:true}
  ]);
  f.context.hasAccount=()=>false;
  transfer.runInNewContext(f.context);
  const next=f.buttons.find(b=>b.textContent==='Hurrengo gaia');
  assert.ok(next,'A readable next topic should be offered');
  next.onclick();
  assert.deepEqual(f.opened,['next-readable']);
});

test('No next-lesson action is offered when only unavailable units remain',()=>{
  const f=fixture([
    {entry_code:'current',module_no:1,available:true},
    {entry_code:'withdrawn',module_no:1,available:false}
  ]);
  f.context.hasAccount=()=>false;
  transfer.runInNewContext(f.context);
  assert.equal(f.buttons.some(b=>b.textContent==='Hurrengo gaia'),false);
});

test('Assignments open a readable module topic and disable unavailable destinations',async()=>{
  const f=fixture([
    {entry_code:'withdrawn',module_no:2,available:false},
    {entry_code:'module-entry',module_no:2,available:true},
    {entry_code:'empty-module-topic',module_no:3,available:false}
  ],[
    {id:'module-assignment',group_id:'group',module_no:2},
    {id:'topic-assignment',group_id:'group',entry_code:'withdrawn'},
    {id:'empty-module-assignment',group_id:'group',module_no:3}
  ]);
  await student.runInNewContext(f.context);
  const links=f.buttons.filter(b=>b.className.includes('b2-assignment-link'));
  assert.equal(links.length,3,'Assignments should remain visible');
  assert.equal(links[0].disabled,false);
  links[0].onclick();
  assert.deepEqual(f.opened,['module-entry']);
  assert.equal(links[1].disabled,true,'An unavailable individual assignment must not be actionable');
  assert.equal(links[2].disabled,true,'A module without readable topics must not be actionable');
});

test('Teachers cannot select an unavailable topic for a new assignment',async()=>{
  const f=fixture([
    {entry_code:'readable',module_no:1,global_order:1,available:true},
    {entry_code:'withdrawn',module_no:1,global_order:2,available:false}
  ]);
  await teacher.runInNewContext(f.context);
  const select=f.nodes.find(n=>n.id==='pathAssignTarget');
  assert.ok(select);
  const topicOptions=select.children.filter(n=>String(n.value).startsWith('u:'));
  assert.deepEqual(topicOptions.map(n=>n.value),['u:readable']);
});
