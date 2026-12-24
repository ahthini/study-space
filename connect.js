const localPC=location.hostname==='127.0.0.1'
const api=async(path,data)=>{
 const duration=path==='/ask'?170000:['/backup','/restore-materials'].includes(path)?60000:9000
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),duration)
 try{
  const r=await fetch(path,{keepalive:path==='/sync'&&JSON.stringify(data).length<12000,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:controller.signal})
  if(!r.ok){const error=Error(r.status);error.status=r.status;throw error}
  const result=await r.json()
  if(path==='/sync')Object.defineProperty(result,'_conflicts',{value:Number(r.headers.get('X-Study-Sync-Conflicts')||0),enumerable:false})
  return result
 }finally{clearTimeout(timer)}
}

const marker='@spaceSync2'
function snapshot(){
 const v={...localStorage};delete v[marker];for(const k of Object.keys(v))if(studyBackup.localOnly(k))delete v[k];return v
}
let pending=false,syncWarning=false,syncInvalidProfile=false,nextSyncAt=0,retry=6000
async function reconcile(){
 if(pending||profileRecovery)return
 if(Date.now()<nextSyncAt)return
 studyBackup.migrateProgress()
 studyBackup.storageWarning()
 if(!navigator.onLine){if(typeof offlineStudy!=='undefined')offlineStudy.connection(false);$('status').textContent='Offline · your progress is saved on this device';return}
 pending=true
 let localDirty=false
 try{
 const sent=snapshot(),prior=studyBackup.compactBaseline(get(marker)),delta=Object.create(null)
 if(studyBackup.damagedKeys(sent).length){profileRecovery=true;setup();$('status').textContent='Local records need recovery · sync paused';return}
 for(const k of Object.keys(prior))if(studyBackup.localOnly(k)||k===marker)delete prior[k]
 for(const k of new Set([...Object.keys(sent),...Object.keys(prior)])){
  if(studyBackup.immutable(k)){if(Object.hasOwn(sent,k)&&prior[k]!==studyBackup.immutablePresent)delta[k]=[null,sent[k]];continue}
  if(sent[k]!==prior[k])delta[k]=[prior[k]??null,sent[k]??null]
 }
 const remote=await api('/sync',delta)
 nextSyncAt=0;retry=6000
 if(typeof offlineStudy!=='undefined')offlineStudy.connection(true)
 let changed=false,deferred=false
 if(!remote||typeof remote!=='object'||Array.isArray(remote))throw Object.assign(Error('Invalid sync response'),{storageRecovery:true})
 // Inspect every record before applying any writes. Preserve this device's
 // last valid value for damaged remote keys, and never sync device-local timers.
 const baseline=Object.create(null),bad=new Set(),changes=[]
 for(const [k,v] of Object.entries(remote)){
  if(k===marker||studyBackup.localOnly(k))continue
  try{studyBackup.validateRecord(k,v);baseline[k]=v}catch{bad.add(k)}
 }
 if(Object.hasOwn(sent,store)&&!Object.hasOwn(remote,store))bad.add(store)
 syncInvalidProfile=bad.size>0
 const openBook=$('reader')?.open,openLab=$('lab44')?.open
 const inMemory=k=>(openBook&&/^(?:fml-|cv-|surrey-ethics-workbook-|ethics-study-|eth-final-|study64\/dictionary-v1\/|study-draft-)/.test(k))||(openLab&&k.startsWith('@lab44/'))
 for(const k of new Set([...Object.keys(sent),...Object.keys(remote)])){
  if(k===marker||studyBackup.localOnly(k))continue
  if(studyBackup.immutable(k)&&Object.hasOwn(sent,k)&&!Object.hasOwn(remote,k)){delete baseline[k];continue}
  if(bad.has(k)||(ls.getItem(k)??undefined)!==sent[k]||(inMemory(k)&&remote[k]!==sent[k])){
   // Compare future edits against the value actually sent. Never copy a bad
   // remote value into the baseline, or advertise corrupt data as synced.
   if(Object.hasOwn(sent,k))baseline[k]=sent[k];else delete baseline[k]
   if((ls.getItem(k)??undefined)!==sent[k])localDirty=true;else if(!bad.has(k))deferred=true
   continue
  }
  if(remote[k]===sent[k])continue
  changes.push([k,Object.hasOwn(remote,k)?remote[k]:null])
 }
 // Validate the combined candidate, not just the individual remote entries.
 // A quota error or a subsequent render error leaves the prior browser
 // storage intact, rather than a mixture of old/new progress.
 const old={...ls},candidate={...old},oldProfile=profile
 for(const [k,v] of changes){if(v===null)delete candidate[k];else candidate[k]=v}
 if(Object.hasOwn(candidate,store))studyBackup.validateValues(candidate)
 else if(studyBackup.damagedKeys(candidate).length)throw Error('Invalid combined state')
 try{
  for(const [k,v] of changes){if(v===null)ls.removeItem(k);else ls.setItem(k,v)}
  ls[marker]=JSON.stringify(studyBackup.compactBaseline(baseline))
  changed=changes.length>0
  if(changed){
   if(!profile&&ls[store]){location.reload();return}
   profile=get(store,profile)
   if(profile&&$('setup').hidden)render()
  }
  if(profile&&!mastery2.base()){mastery2.ensure(true);if($('setup').hidden)render()}
 }catch(err){
  ls.clear()
  for(const [k,v] of Object.entries(old))ls.setItem(k,v)
  profile=oldProfile
  // Leave the previous valid dashboard usable if possible; otherwise activate
  // the protected recovery screen, without publishing any damaged records.
  try{if(profile&&$('setup').hidden)render()}catch{profileRecovery=true;setup()}
  if(studyBackup.isQuota(err))studyBackup.storageWarning(true)
  throw Object.assign(Error('Sync records could not be applied.'),{storageRecovery:true})
 }
 if(remote._conflicts)syncWarning=true
 $('status').textContent=syncInvalidProfile?'Server records need recovery · browser progress protected':syncWarning?'Saved · simultaneous edit preserved in local recovery copy':deferred?'Synced · workbook updates on reopen':'Synced · '+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})
 }catch(err){
  if(typeof offlineStudy!=='undefined')offlineStudy.connection(false)
  if(err?.storageRecovery){$('status').textContent='Sync records could not be applied · browser progress protected'}
  else if(err?.status===403&&!localPC){
   $('status').textContent='Pair again from the Mac · local progress retained'
   if(typeof offlineStudy!=='undefined')offlineStudy.revoked()
  }else $('status').textContent=typeof offlineStudy!=='undefined'&&offlineStudy.ready()?'Offline · progress saved; resync when Mac is online':localPC?'Browser only · reopen from the launcher to sync':'Waiting for Mac · progress saved on this device'
  nextSyncAt=Date.now()+retry;retry=Math.min(60000,retry*2)
 }
 finally{pending=false;if(localDirty)setTimeout(reconcile,100)}
}
function connections(){
 if(!profileRecovery){studyBackup.migrateProgress();studyBackup.storageWarning()}
 if(localPC)api('/updates',{}).then(r=>{
 if(r.available)$('status').insertAdjacentHTML('afterend','<p>New Study Space version available. Save a backup and run Setup option 2.</p>')
 }).catch(()=>{})
 $('pairing').hidden=!localPC
 $('phone').onclick=async e=>{
 const b=e.target.closest('[data-pair]')
 if(!b)return
 const out=$('code')
 out.textContent='Checking Tailscale…'
 try{
 const result=await api('/pair',{disable:b.dataset.pair==='off',offline:b.dataset.pair==='offline'})
 if(result.message){out.textContent=result.message;return}
 const canvas=document.createElement('canvas'),w=result.qr.length
 canvas.width=canvas.height=w*6
 canvas.style.maxWidth='100%'
 const ctx=canvas.getContext('2d')
 result.qr.forEach((row,j)=>row.forEach((black,i)=>{ctx.fillStyle=black?'black':'white';ctx.fillRect(i*6,j*6,6,6)}))
 out.textContent='Scan in the next five minutes. Keep this code private.'
 out.append(document.createElement('br'),canvas)
 if(result.code&&result.home){
  const link=document.createElement('a');link.href=result.home;link.textContent=result.home;link.target='_blank';link.rel='noopener noreferrer'
  const code=document.createElement('strong');code.textContent='Pairing code: '+result.code
  const instructions=document.createElement('p');instructions.textContent='On iPhone, scan the QR or open the private HTTPS address in Safari. Enter the code if asked. Add Study Space to Home Screen, then open the Home Screen app while the Mac is online and download offline study. If it asks you to pair again, get another code.'
  out.append(document.createElement('br'),code,document.createElement('br'),link,instructions)
 }
 }catch{out.textContent='Open Tailscale and connect. If needed, reopen Study Space from the launcher.'}
 }
 $('reader').addEventListener('close',reconcile)
 $('lab44').addEventListener('close',reconcile)
 window.addEventListener('pagehide',reconcile)
 setInterval(reconcile,6000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){nextSyncAt=0;reconcile()}})
 window.addEventListener('online',()=>{nextSyncAt=0;reconcile()})
 window.addEventListener('offline',()=>{$('status').textContent='Offline · your progress is saved on this device'})
 reconcile()
}
async function imageForPip(file){
 if(!file)return ''
 const img=new Image(),url=URL.createObjectURL(file)
 try{
 img.src=url;await img.decode()
 const c=document.createElement('canvas'),scale=Math.min(1,1350/Math.max(img.width,img.height))
 c.width=img.width*scale;c.height=img.height*scale
 const ctx=c.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height)
 return c.toDataURL('image/jpeg',.87).split(',')[1]
 }finally{URL.revokeObjectURL(url)}
}
function contextFor(x){
 if(!x)return ''
 const id=[0,10,21][x.m]+x.r
 const misses=['N','W'].filter(t=>get('@lab44/'+t+id).miss)
 return x.title+' '+(misses.length?'Review '+misses.map(t=>t==='N'?'calculations':'written explanations').join(' and '):'')+' '+(get('pipNotes')[x.id]||'')
}

function offerOptions(today,assigned,queue){
 const area=$('optional')
 if(queue.length){
 const target=$('unscheduled56')
 const fill=document.createElement('button')
 fill.textContent='Auto-schedule'
 fill.onclick=()=>{
  const additions=freeSlots(profile,assigned,queue)
  panel('Auto-schedule',additions.map(x=>'<p>'+pretty(x.date)+' · '+x.time+' · '+names[x.m]+' '+esc(x.title)+'</p>').join('')+
   '<p>'+ (queue.length-additions.length)+' left untimetabled. Existing dates stay in place.</p>'+
   (additions.length?'<button id=accept56>Apply dates</button>':'<button id=change56>Adjust availability</button>'))
  if($('change56'))$('change56').onclick=()=>{$('revision').close();setup()}
  if($('accept56'))$('accept56').onclick=()=>{
   $('revision').close()
   const fresh=plan(profile)
   if(JSON.stringify(freeSlots(profile,fresh.assigned,fresh.queue))!==JSON.stringify(additions))return render()
   profile.original=fresh.assigned.concat(additions).map(slotOf).sort(chronological)
   save();render()
  }
 }
 target.append(fill)
  area.insertAdjacentHTML('beforeend','<p>Some sessions still need a date. Use Timetable → Edit to place them. Add availability or switch off extra practice in settings. You can also use a short review while keeping your plan.</p><button id=adjust>Adjust availability</button> <button id=reviewNow>Short review</button>')
  $('adjust').onclick=setup
  $('reviewNow').onclick=()=>$('launch44').click()
 }
 finishChoices(area)
}

// Only suggest optional practice after all planned sessions are complete.
function finishChoices(host,leave=()=>{}){
 const today=iso(new Date())
 const done=guides(profile).filter(x=>profile.done[x.id]?.startsWith(today))
 if(!done.length||scheduled.some(x=>x.date===today)||profile.skip===today||profile.off.includes(today)||profile.modules.some(m=>profile.dates[m]===today))return
 const eve=profile.modules.find(m=>dayNo(profile.dates[m])-dayNo(today)===1)
 const eligible=x=>!x.bonus&&profile.done[x.id]&&profile.dates[x.m]>today&&(eve===undefined||x.m===eve)
 const completed=guides(profile).filter(eligible)
 const older=completed.filter(x=>profile.done[x.id].slice(0,10)<today)
 const pool=older.length?older:completed
 const ids=pool.map(x=>[0,10,21][x.m]+x.r)
 const used=Object.values(profile.done).filter(v=>v.startsWith(today)).length
 const extra=used<2&&scheduled.some(x=>!x.bonus&&allowedDay(profile,x.m,today))&&new Date().getHours()<22
 const group=document.createElement('div')
 group.className='after63'
 group.innerHTML='<strong>All done for today. Energy for more?</strong><p></p>'
 group.querySelector('p').textContent=used>=2?'Two sessions complete. Keep tomorrow’s plan and try a short review, or finish here.':'Anything extra is optional. Your plan stays put unless you apply a change.'
 const add=(id,label,fn)=>{
  const b=document.createElement('button')
  b.id=(host.id==='optional'?'':'party-')+id
  b.textContent=label
  b.onclick=()=>{leave();fn()}
  group.append(b)
 }
 if(extra)add('more','Another workbook',()=>{workload();document.querySelector('#work53 [data-pace=Motivated]').click()})
 if(ids.length){
  add('questions63','Practice questions',()=>window.classMix(ids))
  add('recall63',older.length?'Recall earlier workbooks':'Recall today’s work',()=>feed(5,-1,ids))
 }
 add('rest','Finish for today',()=>{profile.skip=today;save();render()})
 host.append(group)
}
