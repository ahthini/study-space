const localPC=location.hostname==='127.0.0.1'
const api=async(path,data)=>{
 const r=await fetch(path,{keepalive:path==='/sync'&&JSON.stringify(data).length<12000,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(path==='/ask'?170000:9000)})
 if(!r.ok)throw Error(r.status)
 return r.json()
}
const marker='@spaceSync2'
function snapshot(){
 const v={...localStorage};delete v[marker];return v
}
let pending=false
async function reconcile(){
 if(pending)return
 pending=true
 try{
 const sent=snapshot(),prior=get(marker),delta=Object.create(null)
 for(const k of new Set([...Object.keys(sent),...Object.keys(prior)])){
  if(sent[k]!==prior[k])delta[k]=[prior[k]??null,sent[k]??null]
 }
 const remote=await api('/sync',delta)
 let changed=false
 for(const k of new Set([...Object.keys(sent),...Object.keys(remote)])){
  if((ls.getItem(k)??undefined)!==sent[k]||remote[k]===sent[k])continue
  if(Object.hasOwn(remote,k))ls.setItem(k,remote[k]);else ls.removeItem(k)
  changed=true
 }
 ls[marker]=JSON.stringify(remote)
 if(changed){
 if(!profile&&ls[store]){location.reload();return}
 profile=get(store,profile)
 if(profile&&$('setup').hidden)render()
 }
 $('status').textContent='Synced · '+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})
 }catch{$('status').textContent=localPC?'Browser only · reopen from the launcher to sync':'Waiting for computer · check Tailscale or pair again'}
 finally{pending=false}
}
function connections(){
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
 const result=await api('/pair',{disable:b.dataset.pair==='off'})
 if(result.message){out.textContent=result.message;return}
 const canvas=document.createElement('canvas'),w=result.qr.length
 canvas.width=canvas.height=w*6
 canvas.style.maxWidth='100%'
 const ctx=canvas.getContext('2d')
 result.qr.forEach((row,j)=>row.forEach((black,i)=>{ctx.fillStyle=black?'black':'white';ctx.fillRect(i*6,j*6,6,6)}))
 out.textContent='Scan in the next five minutes. Keep this code private.'
 out.append(document.createElement('br'),canvas)
 }catch{out.textContent='Open Tailscale and connect. If needed, reopen Study Space from the launcher.'}
 }
 $('reader').addEventListener('close',reconcile)
 $('lab44').addEventListener('close',reconcile)
 window.addEventListener('pagehide',reconcile)
 setInterval(reconcile,6000)
 document.addEventListener('visibilitychange',reconcile)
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
