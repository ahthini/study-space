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
 const newWeeks=queue.filter(x=>x.m===2&&!x.bonus&&x.r>=9)
 if(newWeeks.length){
 const additions=ethicsAdditions(profile,assigned,queue)
 if(additions.length){
 const fill=document.createElement('button')
 fill.textContent='Add Ethics · '+additions.map(x=>'Week '+(x.r+1)+' on '+pretty(x.date)+' at '+x.time).join(' · ')
 fill.onclick=()=>{
  if(JSON.stringify(ethicsAdditions(profile,assigned,queue))!==JSON.stringify(additions))return render()
  profile.original=profile.original.concat(additions.map(slotOf)).sort(chronological)
  save();render()
 }
 area.append(fill)
 }
 const b=document.createElement('button')
 b.textContent='Schedule Ethics Week '+(newWeeks[0].r+1)
 b.onclick=()=>editSession(newWeeks[0])
 area.append(b)
 }
  area.insertAdjacentHTML('beforeend','<p>Some sessions still need a date. Use Timetable → Edit to place them. Add availability or switch off extra practice in settings. You can also use a short review while keeping your plan.</p><button id=adjust>Adjust availability</button> <button id=reviewNow>Short review</button>')
  $('adjust').onclick=setup
  $('reviewNow').onclick=()=>$('launch44').click()
 }
 const done=Object.values(profile.done).filter(v=>v.startsWith(today))
 if(done.length!==1||assigned.some(x=>x.date===today)||profile.skip===today||profile.modules.some(m=>profile.dates[m]===today)||profile.off.includes(today))return
 const next=assigned[0]
 if(!next||profile.modules.some(m=>m!==next.m&&Date.parse(profile.dates[m])-Date.parse(today)===86400000))return
 const now=new Date()
 let minute=Math.ceil((now.getHours()*60+now.getMinutes()+1)/15)*15
 const used=done[0].slice(11)
 if(used!=='extra'&&Math.abs(mins(used)-minute)<60)minute=mins(used)+60
 if(minute>22*60)return
 const time=String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0')
 if(!fits(profile,next,today,time,assigned))return
 area.insertAdjacentHTML('beforeend','<p>Energy for one more? '+esc(next.title)+' at '+time+' will move later sessions forward where exam rules allow.</p><button id=more>Yes, add it</button> <button id=rest>No, rest</button>')
 $('rest').onclick=()=>{profile.skip=today;save();render()}
 $('more').onclick=()=>{
 const slots=[{date:today,time},...assigned.map(({date,time})=>({date,time}))]
 const left=assigned.slice(),out=[]
 for(const s of slots){
 const eve=profile.modules.filter(m=>Date.parse(profile.dates[m])-Date.parse(s.date)===86400000)
 const i=left.findIndex(x=>s.date<profile.dates[x.m]&&(!eve.length||eve.includes(x.m)))
 if(i>=0)out.push({...s,id:left.splice(i,1)[0].id})
 }
 if(left.length){notify('Pip could not move the plan safely. Use Adjust workload.');return}
 profile.original=out
 save();render()
 }
}
