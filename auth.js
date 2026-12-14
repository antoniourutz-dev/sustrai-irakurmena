/* SUSTRAI · Auth and per-user cloud storage. Guest storage remains local. */
(() => {
 'use strict';
 const API_URL = "https://awdajwrzxceqazmaorxc.supabase.co";
 const API_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF3ZGFqd3J6eGNlcWF6bWFvcnhjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM2MDcyMjUsImV4cCI6MjA4OTE4MzIyNX0.OjjmvIiGf020pF2Frie2wCPiVCAPO-uWWdzoN4nkwCQ";
 const KEY_PREFIX = 'sustrai-';
 const state = {user:null,profile:null,client:null,cloud:new Map(),dirty:new Set(),deleted:new Set(),busy:false,notice:'',ready:false};
 const isWorkKey = key => typeof key==='string' && key.startsWith(KEY_PREFIX) && key.length<=180;
 let raw;
 try{raw=window.localStorage}catch{const m=new Map();raw={getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),key:i=>[...m.keys()][i]||null,get length(){return m.size}}}
 const notify = (msg) => {
   state.notice=msg;
   const target=document.getElementById('sustrai-account-status');
   if(target) target.textContent=msg||'';
 };
 const storage = {
  getItem(key) {
    if(!isWorkKey(key) || !state.user) {try{return raw.getItem(key)}catch{return null}}
    return state.cloud.has(key)?state.cloud.get(key):null;
  },
  setItem(key,value) {
    const v=String(value);
    if(!isWorkKey(key) || !state.user){try{raw.setItem(key,v)}catch{};return}
    if(v.length>250000){notify('Edukia handiegia da sinkronizatzeko.');return}
    state.cloud.set(key,v);state.deleted.delete(key);state.dirty.add(key);notify('Gordetzen…');schedule();
  },
  removeItem(key) {
    if(!isWorkKey(key) || !state.user){try{raw.removeItem(key)}catch{};return}
    state.cloud.delete(key);state.dirty.delete(key);state.deleted.add(key);schedule();
  }
 };
 let flushTimer=null;
 function schedule(){if(flushTimer!==null)return;flushTimer=setTimeout(()=>{flushTimer=null;flush()},700)}
 async function flush(){
   if(!state.client || !state.user || state.busy || (!state.dirty.size&&!state.deleted.size)) return;
   state.busy=true;
   const uid=state.user.id;
   const keys=[...state.dirty];state.dirty.clear();
   const removed=[...state.deleted];state.deleted.clear();
   let failed=false;
   try{
     if(keys.length){
       const rows=keys.filter(k=>state.cloud.has(k)).map(k=>({user_id:uid,storage_key:k,value_text:state.cloud.get(k),updated_at:new Date().toISOString()}));
       if(rows.length){
         const {error}=await state.client.from('sr_app_state').upsert(rows,{onConflict:'user_id,storage_key'});
         if(error)throw error;
       }
     }
     if(removed.length){
       const {error}=await state.client.from('sr_app_state').delete().eq('user_id',uid).in('storage_key',removed);
       if(error)throw error;
     }
     notify('Gordeta hodeian');
   }catch(err){
     failed=true;
     keys.forEach(k=>{if(state.cloud.has(k))state.dirty.add(k)});
     removed.forEach(k=>{if(!state.cloud.has(k))state.deleted.add(k)});
     notify('Ezin da gorde hodeian. Egiaztatu konexioa.');
     console.warn('SUSTRAI cloud sync error',err?.code||'connection');
   }finally{state.busy=false;if(!failed&&(state.dirty.size||state.deleted.size))schedule()}
 }
 let cloudLoaded=false;
 async function reloadCloud(){
   const {data,error}=await state.client.from('sr_app_state').select('storage_key,value_text').eq('user_id',state.user.id).limit(2000);
   if(error)throw error;
   state.cloud.clear();
   for(const row of data||[])if(isWorkKey(row.storage_key))state.cloud.set(row.storage_key,row.value_text);
 }
 async function headers(base={}){
   if(!state.client||!state.user)return {...base};
   const {data}=await state.client.auth.getSession();
   return {...base,Authorization:'Bearer '+(data?.session?.access_token||API_KEY)};
 }
 async function init(){
   try {
     if(!window.supabase?.createClient){notify('Sarrera ez dago erabilgarri. Gonbidatu modua erabil daiteke.');return}
     state.client=window.supabase.createClient(API_URL,API_KEY,{auth:{storageKey:'sb-sustrai-c1-auth',autoRefreshToken:true,persistSession:true,detectSessionInUrl:true}});
     const {data,error}=await state.client.auth.getSession();
     if(error)throw error;
     if(data?.session?.user){
       state.user=data.session.user;
       const joined=await state.client.rpc('sr_register_me');
       if(joined.error)throw joined.error;
       state.profile=joined.data;
       if(!state.profile?.active){notify('Kontua desaktibatuta dago.');return}
       await reloadCloud();
       cloudLoaded=true;
     }
     state.client.auth.onAuthStateChange((event) => {if(event==='PASSWORD_RECOVERY')openDialog('recover');if(event==='SIGNED_OUT'&&state.user)setTimeout(()=>location.reload(),0)});
   } catch(err){
     if(state.user)notify('Ezin izan dira zure datuak kargatu. Ez da ezer lokalean ordezkatu.');
     else notify('Gonbidatu modua martxan.');
     console.warn('SUSTRAI session initialization issue',err?.code||'connection');
   } finally {state.ready=true;renderAccount()}
 }
 async function importGuestData(){
   if(!state.user||!state.profile?.active)return;
   const keys=[];
   try{for(let i=0;i<raw.length;i++){const k=raw.key(i);if(isWorkKey(k) && !state.cloud.has(k))keys.push(k)}}catch{}
   if(!keys.length){notify('Ez dago inportatzeko datu berririk.');return}
   if(!confirm('Nabigatzaile honetako gonbidatu-datuak zure kontura kopiatu nahi dituzu? Ziurtatu datu horiek zureak direla.'))return;
   for(const k of keys){try{storage.setItem(k,raw.getItem(k))}catch{}}
   await flush();window.HBStudy?.reload();notify(keys.length+' datu-elementu inportatzeko prozesua osatu da.');
 }
 function dialogMarkup(){
   const div=document.createElement('div');div.id='sustrai-auth-modal';div.hidden=true;
   div.innerHTML=`
    <div class="sustrai-auth-backdrop"></div>
    <section class="sustrai-auth-card" role="dialog" aria-modal="true" aria-labelledby="sustrai-auth-title">
      <button type="button" id="sustrai-auth-close" class="sustrai-auth-close" aria-label="Itxi">×</button>
      <p class="sustrai-auth-eyebrow">HitzBira · IKASLEAREN KONTUA</p>
      <h2 id="sustrai-auth-title">Saioa hasi</h2>
      <p id="sustrai-auth-help">Gonbidatu gisa ere jarrai dezakezu. Kontuarekin zure lanak hodeian gordetzen dira, Nire espazioan ikusgai, eta administratzaileak jarraipena egin dezake.</p>
      <form id="sustrai-auth-form">
        <label for="sustrai-auth-email">Helbide elektronikoa</label>
        <input id="sustrai-auth-email" name="email" type="email" autocomplete="email" required maxlength="254">
        <label for="sustrai-auth-pass">Pasahitza</label>
        <input id="sustrai-auth-pass" name="password" type="password" autocomplete="current-password" required>
        <button type="submit" id="sustrai-auth-submit">Sartu</button>
      </form>
      <p id="sustrai-auth-message" role="status" aria-live="polite"></p>
      <div class="sustrai-auth-links">
        <button type="button" data-auth-mode="login">Saioa hasi</button>
        <button type="button" data-auth-mode="signup">Kontua sortu</button>
        <button type="button" data-auth-mode="reset">Pasahitza berreskuratu</button>
      </div>
    </section>`;
   document.body.append(div);
   div.querySelector('#sustrai-auth-close').onclick=closeDialog;
   div.querySelector('.sustrai-auth-backdrop').onclick=closeDialog;
   div.querySelectorAll('[data-auth-mode]').forEach(b=>b.onclick=()=>setDialogMode(b.dataset.authMode));
   div.querySelector('#sustrai-auth-form').onsubmit=submitDialog;
   return div;
 }
 let dialogMode='login',focusBefore=null;
 function setDialogMode(mode){
   dialogMode=mode;const $=id=>document.getElementById(id);
   $('sustrai-auth-message').textContent='';
   $('sustrai-auth-title').textContent=({login:'Saioa hasi',signup:'Kontua sortu',reset:'Pasahitza berreskuratu',recover:'Pasahitz berria'})[mode];
   $('sustrai-auth-submit').textContent=({login:'Sartu',signup:'Erregistratu',reset:'Bidali berreskurapen-esteka',recover:'Gorde pasahitz berria'})[mode];
   const pass=$('sustrai-auth-pass');
   pass.required=mode!=='reset';pass.hidden=mode==='reset';
   // Existing accounts may have shorter passwords. Validate length only when setting a new password.
   if(mode==='signup'||mode==='recover')pass.minLength=8;else pass.removeAttribute('minlength');
   const label=pass.previousElementSibling;if(label)label.hidden=mode==='reset';
   const email=$('sustrai-auth-email');email.required=mode!=='recover';
   email.parentElement.querySelector('label[for="sustrai-auth-email"]').hidden=mode==='recover';
   email.hidden=mode==='recover';
   pass.autocomplete=mode==='login'?'current-password':'new-password';
 }
 function openDialog(mode='login'){
   if(!document.getElementById('sustrai-auth-modal'))dialogMarkup();
   focusBefore=document.activeElement;
   setDialogMode(mode);
   const modal=document.getElementById('sustrai-auth-modal');
   modal.hidden=false;document.body.classList.add('sustrai-auth-open');
   modal.querySelector(mode==='recover'?'#sustrai-auth-pass':'#sustrai-auth-email')?.focus();
 }
 function closeDialog(){
   const modal=document.getElementById('sustrai-auth-modal');if(modal)modal.hidden=true;
   document.body.classList.remove('sustrai-auth-open');
   focusBefore?.focus?.();
 }
 async function submitDialog(event){
   event.preventDefault();const form=event.currentTarget,submit=form.querySelector('[type="submit"]');
   const email=form.elements.email.value.trim().toLowerCase(),password=form.elements.password.value;
   const out=document.getElementById('sustrai-auth-message');
   if(!state.client){out.textContent='Ezin da autentifikazio-zerbitzua ireki.';return}
   submit.disabled=true;out.textContent='';
   try{
     let result;
     if(dialogMode==='login')result=await state.client.auth.signInWithPassword({email,password});
     else if(dialogMode==='signup'){
       if(email.endsWith('@sustrai.app')){out.textContent='Sustrai kontuak administratzaileak sortzen ditu. Eskatu kontua edo hasi saioa.';return}
       result=await state.client.auth.signUp({email,password,options:{emailRedirectTo:location.origin+'/'}});
     }
     else if(dialogMode==='reset')result=await state.client.auth.resetPasswordForEmail(email,{redirectTo:location.origin+'/'});
     else result=await state.client.auth.updateUser({password});
    if(result.error)throw result.error;
    if(dialogMode==='login'){location.reload();return}
    if(dialogMode==='recover'){out.textContent='Pasahitza aldatuta.';setTimeout(()=>location.assign('/'),500);return}
    out.textContent=dialogMode==='signup'
       ? 'Kontsultatu posta elektronikoa eta baieztatu kontua; ondoren, hasi saioa.'
       : 'Kontua badago, berreskurapen-esteka bidaliko da posta elektronikora.';
    form.elements.password.value='';
   }catch(err){out.textContent=friendlyAuthError(err)}
   finally{submit.disabled=false}
 }
 function friendlyAuthError(err){
   const msg=String(err?.message||err||'').toLowerCase();
   if(msg.includes('invalid login')||msg.includes('invalid credentials'))return 'Helbidea edo pasahitza ez da zuzena.';
   if(msg.includes('email not confirmed')||msg.includes('email_confirmation'))return 'Baieztatu lehenik posta elektronikoa.';
   if(msg.includes('user already registered'))return 'Helbide honekin kontua badago. Hasi saioa edo berreskuratu pasahitza.';
   if(msg.includes('password')&&msg.includes('least'))return 'Pasahitzak gutxienez 8 karaktere izan behar ditu.';
   if(msg.includes('rate limit')||msg.includes('too many'))return 'Saiakera gehiegi. Itxaron une bat eta saiatu berriro.';
   if(msg.includes('network')||msg.includes('fetch'))return 'Konexio-arazoa. Egiaztatu sarea.';
   return err?.message||'Ezin izan da eskaera osatu.';
 }
 function closeAccountMenu(){
   const menu=document.getElementById('sustrai-account-menu'),trigger=document.getElementById('sustrai-account-trigger');
   if(menu)menu.hidden=true;
   if(trigger)trigger.setAttribute('aria-expanded','false');
 }
 function menuItem(tag,label,setup){
   const item=document.createElement(tag);item.className='sustrai-account-item';item.textContent=label;
   if(tag==='button')item.type='button';
   setup(item);return item;
 }
 function renderAccount(){
   const header=document.querySelector('.site-header');
   if(!header)return;
   let el=document.getElementById('sustrai-account');
   if(!el){el=document.createElement('div');el.id='sustrai-account';el.className='sustrai-account';header.append(el)}
   el.replaceChildren();
   const status=document.createElement('span');status.id='sustrai-account-status';status.className='sustrai-account-status';status.textContent=state.notice;status.setAttribute('role','status');el.append(status);
   if(state.user && state.profile?.active){
     const label=state.profile.name||state.profile.email||'Nire kontua';
     const trigger=document.createElement('button');trigger.type='button';trigger.id='sustrai-account-trigger';trigger.className='sustrai-account-trigger';
     trigger.setAttribute('aria-haspopup','true');trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls','sustrai-account-menu');trigger.setAttribute('aria-label','Nire kontua: '+label);
     const avatar=document.createElement('span');avatar.className='sustrai-account-avatar';avatar.setAttribute('aria-hidden','true');avatar.textContent=(label.trim()[0]||'S').toLocaleUpperCase('eu');
     const name=document.createElement('span');name.className='sustrai-account-user';name.textContent=label;
     trigger.append(avatar,name);
     const menu=document.createElement('div');menu.id='sustrai-account-menu';menu.className='sustrai-account-menu';menu.hidden=true;
     menu.append(menuItem('a','Nire espazioa',a=>{a.href='/mi-espacio/'}));
     if(state.profile.admin)menu.append(menuItem('a','Kudeaketa',a=>{a.href='/admin/'}));
     menu.append(menuItem('button','Inportatu gonbidatu-lanak',b=>{b.onclick=()=>{closeAccountMenu();importGuestData()}}));
     menu.append(menuItem('button','Irten',b=>{b.onclick=async()=>{closeAccountMenu();await flush();await state.client.auth.signOut();location.assign('/')}}));
     trigger.onclick=()=>{const open=menu.hidden;menu.hidden=!open;trigger.setAttribute('aria-expanded',String(open));if(open)menu.querySelector('.sustrai-account-item')?.focus()};
     el.append(trigger,menu);
   } else {
     const login=document.createElement('button');login.type='button';login.className='sustrai-account-button';login.textContent='Sartu';login.setAttribute('aria-label','Sartu edo erregistratu');login.onclick=()=>openDialog();el.append(login);
   }
 }
 window.SustraiCloud={
   studyKeys:()=>{
     if(state.user)return cloudLoaded?[...state.cloud.keys()]:[];
     try{return Array.from({length:raw.length},(_,i)=>raw.key(i)).filter(isWorkKey);}catch{return [];}
   },
   canSaveStories:()=>!state.user || (cloudLoaded && !!state.profile?.active),
   storage,headers,client:()=>state.client,profile:()=>state.profile,user:()=>state.user,
   isAdmin:()=>!!state.profile?.admin,flush,importGuestData,openLogin:openDialog,
   setProfile:(next)=>{if(next)state.profile=next},
   refreshAccount:renderAccount,
   ready:null
 };
 window.SustraiCloud.ready=init();
 document.addEventListener('keydown',event=>{if(event.key!=='Escape')return;if(!document.getElementById('sustrai-auth-modal')?.hidden&&document.getElementById('sustrai-auth-modal'))closeDialog();if(document.getElementById('sustrai-account-menu')?.hidden===false){closeAccountMenu();document.getElementById('sustrai-account-trigger')?.focus()}});
 document.addEventListener('click',event=>{if(!event.target.closest?.('#sustrai-account'))closeAccountMenu()});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush()});
 window.addEventListener('pagehide',()=>flush());
})();
