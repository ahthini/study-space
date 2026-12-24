const chronological=(a,b)=>(a.date+a.time).localeCompare(b.date+b.time)
const slotOf=({id,date,time})=>({id,date,time})
function allowedDay(p,m,date){
 return date<p.dates[m]&&!p.off.includes(date)&&!p.modules.some(j=>p.dates[j]===date||(m!==j&&dayNo(p.dates[j])-dayNo(date)===1))
}
function fits(p,x,date,time,booked){
 const times=booked.filter(s=>s.date===date&&s.id!==x.id).map(s=>s.time)
 for(const [id,v] of Object.entries(p.done))if(id!==x.id&&v.startsWith(date))times.push(v.slice(11))
 return allowedDay(p,x.m,date)&&times.length<2&&times.every(t=>!validCompletionTime(t)||Math.abs(mins(time)-mins(t))>=60)
}
function plan(p,now=new Date()){
 if(!p.original)return basePlan(p,now)
 const today=iso(now),all=guides(p).filter(x=>!p.done[x.id]&&!p.excluded?.includes(x.id))
 const items=new Map(all.map(x=>[x.id,x])),assigned=[],waiting=[]
 const saved=p.original.slice().sort(chronological)
 for(const s of saved){
  const x=items.get(s.id)
  if(!x)continue
  items.delete(x.id)
  if(s.date>=today&&fits(p,x,s.date,s.time,assigned))assigned.push({...x,...s})
  else waiting.push(x)
 }
 if(!waiting.length)return {assigned,queue:[...items.values()]}
 // A missed day moves work through future slots in the saved order.
 const ordered=waiting.concat(assigned,[...items.values()]).map(x=>({...x}))
 const slots=assigned.map(slotOf)
 const d=new Date(now)
 for(let i=0;i<730&&iso(d)<p.modules.map(m=>p.dates[m]).sort().at(-1);i++,d.setDate(d.getDate()+1)){
  const date=iso(d)
  if(p.off.includes(date))continue
  for(const time of p.overrides?.[date]||p.times[d.getDay()]){
   if(date===today&&mins(time)<now.getHours()*60+now.getMinutes())continue
   if(!slots.some(s=>s.date===date&&s.time===time))slots.push({date,time})
  }
 }
 const result=[]
 for(const {date,time} of slots.sort(chronological)){
  const i=ordered.findIndex(x=>fits(p,x,date,time,result))
  if(i>=0)result.push({...ordered.splice(i,1)[0],date,time})
 }
 return {assigned:result,queue:ordered.map(({date,time,...x})=>x)}
}
function commitPlan(list){
 profile.original=list.map(slotOf).sort(chronological)
 save();render();planner()
}
function enableDrag(){
 const dash=$('dashboard')
 for(const b of dash.querySelectorAll('[data-open]')){
  if(!scheduled.some(x=>x.id===b.dataset.open))continue
  b.draggable=true
  b.ondragstart=e=>e.dataTransfer.setData('text/plain',b.dataset.open)
 }
 for(const d of dash.querySelectorAll('[data-date]')){
  d.ondragover=e=>{e.preventDefault();d.classList.add('drop53')}
  d.ondragleave=()=>d.classList.remove('drop53')
  d.ondrop=e=>{
   e.preventDefault();d.classList.remove('drop53')
   const x=scheduled.find(x=>x.id===e.dataTransfer.getData('text/plain'))
   if(x)editSession(x,d.dataset.date)
  }
 }
}
function planner(){
 const all=guides(profile),today=iso(new Date()),{queue}=plan(profile)
 const past=all.filter(x=>profile.done[x.id]).map(x=>({...x,date:profile.done[x.id].slice(0,10),time:profile.done[x.id].slice(11),done:true}))
 const rows=[...scheduled,...past].sort(chronological).concat(queue,all.filter(x=>profile.excluded?.includes(x.id)&&!profile.done[x.id]))
 const box=panel('Study timetable',`<div class=bar53><button id=add53 class=primary>+ Add session</button><button id=load53>Adjust workload</button><button id=balance53>Rebalance</button><button id=ical53>Calendar reminders</button><button id=file53>Import PDF</button></div>
 <p>Drag a workbook onto a date in Calendar overview, or use Edit below. The day before an exam is reserved for that subject. Two sessions maximum per day.</p>
 ${rows.map((x,i)=>`<div class=line><small>${x.date?pretty(x.date)+' · '+(esc(x.time)||'Time not recorded'):'Unscheduled'} · ${names[x.m]}</small><span>${x.done?'✓ ':''}${esc(x.title)}</span><button data-edit="${i}">Edit</button></div>`).join('')}`)
 box.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editSession(rows[b.dataset.edit]))
 $('add53').onclick=()=>editSession()
 $('load53').onclick=()=>workload()
 $('balance53').onclick=()=>rebalance(today)
 $('ical53').onclick=()=>calendarFile()
 $('file53').onclick=()=>uploadPaper()
}
function rebalance(today){
 const now=new Date()
 const p={...profile,original:null,cutoff:now.getHours()*60+now.getMinutes()}
 const {assigned,queue}=basePlan(p,now)
 const changes=assigned.filter(x=>!scheduled.some(y=>x.id===y.id&&x.time===y.time&&x.date===y.date))
 panel('Review new plan',`<p>Rebuild from your availability starting now. This replaces manual moves and keeps completed sessions. ${changes.length} changes · ${queue.length} unscheduled.</p>
 ${queue.map(x=>'<p>Needs a slot · '+esc(x.title)+'</p>').join('')}
 <button id=apply53>Apply this plan</button> <button id=cancel53>Keep my timetable</button>
 ${changes.map(s=>'<article>'+pretty(s.date)+' · '+s.time+' · '+names[s.m]+' · '+esc(s.title)+'</article>').join('')}`)
 $('apply53').onclick=()=>commitPlan(assigned)
 $('cancel53').onclick=planner
}
function editSession(item,date=item?.date,resource){
 const all=guides(profile),today=iso(new Date()),day=date||today
 const choices=resource?[resource]:item?[item]:all.concat(practiceSets().filter(g=>profile.modules.includes(g.m)&&!all.some(x=>x.url===g.url)))
 const available=profile.overrides?.[day]||profile.times[new Date(day+'T12:00').getDay()]
 const time=available.find(t=>fits(profile,choices[0],day,t,scheduled)&&(!date||date!==today||mins(t)>=new Date().getHours()*60+new Date().getMinutes()))
 panel(item?'Edit session':'Add session',`<form id=session53>
 <label>Workbook or paper<select id=source53>${choices.map((x,i)=>'<option value="'+i+'">'+names[x.m]+' · '+esc(x.title)+'</option>').join('')}</select></label>
 <label>Session title (optional)<input id=title53 maxlength=90></label>
 <label>Date<input type=date id=date53 required value="${day}"></label>
 <label>Start time<input type=time required id=time53></label>
 <label><input type=checkbox id=complete53> Already completed</label>
 <small>Choose a time outside your commitments. Adding an already scheduled workbook creates a separate review.</small>
 <p role=alert id=error53></p><button class=primary>Save session</button> <button type=button id=cancel53>Cancel</button>
 ${item&&!profile.done[item.id]?'<button type=button id=delete53>Remove from plan</button>':''}</form>`)
 $('complete53').checked=!!profile.done[item?.id]
 $('time53').value=(day===item?.date&&item.time!=='extra'?item.time:time)||'18:30'
 $('cancel53').onclick=planner
 if($('delete53'))$('delete53').onclick=()=>{
  profile.excluded=[...new Set([...(profile.excluded||[]),item.id])]
  commitPlan(scheduled.filter(x=>x.id!==item.id))
 }
 $('session53').onsubmit=e=>{
  e.preventDefault()
  const date=$('date53').value,time=$('time53').value,done=$('complete53').checked,now=new Date()
  const fail=msg=>$('error53').textContent=msg
  const source=choices[+$('source53').value],title=$('title53').value.trim()
  const duplicate=!item&&(resource||scheduled.some(s=>s.id===source.id)||profile.done[source.id]||!all.some(g=>g.id===source.id))
  const x=duplicate?{m:source.m,url:source.url,r:source.r,title:title||(resource?source.title:'Review · '+source.title),custom:true,bonus:true,id:'review-'+Date.now()}:source
  if(done&&date>today)return fail('Completed work needs today’s date or an earlier one.')
  if(!done&&(date<today||date===today&&mins(time)<now.getHours()*60+now.getMinutes()&&!(date===item?.date&&time===item.time)))return fail('Choose an upcoming start or mark this session complete.')
  if(!fits(profile,x,date,time,scheduled))return fail('Choose a free day before the exam, at least an hour from another start. Check days off, exam eves and the two-session limit.')
  if(duplicate)(profile.extra??=[]).push(x)
  else if(title)(profile.labels??={})[x.id]=title
  profile.excluded=(profile.excluded||[]).filter(id=>id!==x.id)
  const list=scheduled.filter(t=>t.id!==x.id)
  if(done){
   completeSession(x.id,date,time)
   if(date<today&&item?.date>=today)fillGap(list,item,now)
  }else{
   delete profile.done[x.id];list.push({...x,date,time})
  }
  commitPlan(list)
 }
}
function fillGap(list,freed,now){
 const today=iso(now),minute=now.getHours()*60+now.getMinutes()
 let gap=freed
 if(gap.date===today&&mins(gap.time)<minute){
  const time=(profile.overrides?.[today]||profile.times[now.getDay()]).find(t=>mins(t)>=minute&&!list.some(x=>x.date===today&&x.time===t))
  if(!time)return
  gap={date:today,time}
 }
 for(const x of list.sort(chronological)){
  if(x.date<=gap.date||!fits(profile,x,gap.date,gap.time,list))continue
  const prev=slotOf(x);x.date=gap.date;x.time=gap.time;gap=prev
 }
}
function calendarFile(){
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Study Space//Revision//EN']
 const utc=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
 function event(id,date,time,title){
  const summary=title.replace(/\\/g,'\\\\').replace(/[\r\n]+/g,' ').replace(/[,;]/g,c=>'\\'+c)
  lines.push('BEGIN:VEVENT','UID:'+id+'@studyspace.local','DTSTAMP:'+utc,'DTSTART:'+date.replaceAll('-','')+'T'+time.replace(':','')+'00','DURATION:PT1H','SUMMARY:'+summary,'BEGIN:VALARM','TRIGGER:-PT15M','ACTION:DISPLAY','DESCRIPTION:'+summary,'END:VALARM','END:VEVENT')
 }
 scheduled.forEach(s=>event(s.id,s.date,s.time,names[s.m]+' · '+s.title))
 lines.push('END:VCALENDAR')
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([lines.join('\r\n')+'\r\n'],{type:'text/calendar'}))
 link.download='Study Space.ics';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
function uploadPaper(){
 panel('Private PDF',`<p>Only upload a paper you may use. It stays on your computer and is available to your paired devices. Full Study Space backups can include your imported PDFs (up to 32 MB total). Keep originals separately for extra safety. Maximum 8 MB per file.</p>
 <form id=upload53><select id=module53 aria-label="Module">${profile.modules.map(m=>'<option value="'+m+'">'+names[m]+'</option>').join('')}</select><input id=pdf53 type=file accept="application/pdf" required><button>Upload and schedule</button><p id=uploadError role=status></p></form>`)
 $('upload53').onsubmit=async e=>{
  e.preventDefault()
  const file=$('pdf53').files[0],error=$('uploadError')
  if(!file||file.size>8000000){error.textContent='Select a PDF up to 8 MB.';return}
  try{
   const m=+$('module53').value,reader=new FileReader()
   const content=await new Promise((resolve,reject)=>{reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(file)})
   const {url}=await api('/paper',{content})
   editSession(null,undefined,{m,r:99,title:file.name,url})
  }catch{error.textContent='Could not import. Check that the file is a PDF and your computer is connected.'}
 }
}

// Keep the rest of the day intact and move displaced sessions as an ordered queue.
function workload(day=iso(new Date())){
 const now=new Date(),today=iso(now)
 const here=scheduled.filter(x=>x.date===day)
 const used=Object.values(profile.done).filter(s=>s.startsWith(day)).length
 const defaults=profile.overrides?.[day]||profile.times[new Date(day+'T12:00').getDay()]
 const times=[...new Set([...here.map(x=>x.time),...defaults])]
 panel('Adjust workload',`<form id=work53><label>Study date<input id=day53 type=date required min="${today}" value="${day}"></label>
 <p>${used} done · ${here.length} still planned</p>
 <strong>Motivation</strong>
 <div class="pace63" role="group" aria-label="Motivation">${['Rest','Low','Normal','Motivated'].map((name,i)=>'<button type="button" data-pace="'+name+'" aria-pressed="false">'+name+'<small>'+['Move remaining','One in total','Keep plan','Up to two'][i]+'</small></button>').join('')}</div>
 <p id=hint63 aria-live=polite>Choose a pace or edit your start times. Preview before applying.</p>
 ${[0,1].slice(used).map((_,i)=>'<label>Remaining start '+(i+1)+'<input type=time id=slot53'+i+' value="'+(here[i]?.time||'')+'"></label>').join('')}
 <small>Normal starts · ${times.join(', ')||'none'}. Choose only times you can study.</small>
 <p role=alert id=error53></p><button>Preview changes</button> <button type=button id=usual53>Weekly availability</button></form>`)
 const fields=[...$('work53').querySelectorAll('[type=time]')]
 const options=[...$('work53').querySelectorAll('[data-pace]')]
 let pace=null
 function mark(value){
  pace=value
  options.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pace===value)))
  $('error53').textContent=''
 }
 fields.forEach(f=>f.oninput=()=>{mark(null);$('hint63').textContent='Custom times · check the preview before applying.'})
 for(const b of options)b.onclick=()=>{
  mark(b.dataset.pace)
  const current=here.map(x=>x.time).sort()
  const chosen=pace==='Rest'?[]:pace==='Low'?current.slice(0,Math.max(0,1-used)):current.slice()
  let note={Rest:'Move unfinished sessions to later dates. Completed work stays put.',Low:'Keep at most one session today, including completed work. Pip will offer shorter practice.',Normal:'Keep the current start times and return to standard practice.',Motivated:'Bring the next eligible workbook forward if there is room. Pip will offer mixed practice.'}[pace]
  if(pace==='Motivated'){
   for(const t of [...new Set([...defaults,...profile.times[new Date(day+'T12:00').getDay()]])].sort()){
    if(!t||chosen.length>=fields.length||chosen.includes(t)||new Date(day+'T'+t)<=new Date())continue
    if(scheduled.some(x=>!x.bonus&&x.date>day&&fits(profile,x,day,t,scheduled)))chosen.push(t)
   }
   if(used+chosen.length<2)note+=' No spare regular start. Enter a time only if you are free.'
   else if(used+here.length===2)note='Already at the two-session limit. Pip can still offer mixed practice.'
  }
  chosen.sort()
  fields.forEach((f,i)=>f.value=chosen[i]||'')
  $('hint63').textContent=note
 }
 $('day53').onchange=e=>{if(e.target.value>=today)workload(e.target.value)}
 $('usual53').onclick=()=>{$('revision').close();setup()}
 $('work53').onsubmit=e=>{
  e.preventDefault()
  const chosen=[...e.target.querySelectorAll('[type=time]')].map(t=>t.value).filter(Boolean).sort()
  const fail=s=>$('error53').textContent=s
  if(pace==='Motivated'&&!chosen.length&&used<2)return fail('Choose a free start time or keep today as it is.')
  if(day<today||profile.off.includes(day)||profile.modules.some(m=>profile.dates[m]===day))return fail('Choose a study day outside your exams and days off.')
  if(day===today&&chosen.some(t=>mins(t)<now.getHours()*60+now.getMinutes()&&!here.some(x=>x.time===t)))return fail('Choose a future start.')
  const earlier=scheduled.filter(x=>x.date<day),waiting=scheduled.filter(x=>x.date>=day)
  const list=earlier.slice()
  for(const time of chosen){
   const i=waiting.findIndex(x=>(pace!=='Motivated'||here.some(s=>s.time===time)||!x.bonus)&&fits(profile,x,day,time,list))
   if(i<0)return fail('No eligible session fits. Leave an hour between starts or choose another day.')
   list.push({...waiting.splice(i,1)[0],date:day,time})
  }
  const d=new Date(day+'T12:00')
  const end=profile.modules.map(m=>profile.dates[m]).sort().at(-1)
  for(let j=0;j<730&&waiting.length;j++){
   d.setDate(d.getDate()+1)
   const date=iso(d)
   if(date>=end)break
   const planned=scheduled.filter(x=>x.date===date).map(x=>x.time)
   const regular=profile.overrides?.[date]||profile.times[d.getDay()]
   const starts=chosen.length<here.length?[...new Set([...planned,...regular])].sort():planned
   for(const time of starts){
    const i=waiting.findIndex(x=>fits(profile,x,date,time,list))
    if(i>=0)list.push({...waiting.splice(i,1)[0],date,time})
   }
   if(waiting.length<scheduled.length&&waiting.every(x=>scheduled.some(s=>s.id===x.id&&s.date>date))&&list.length+waiting.length===scheduled.length&&chosen.length===here.length){list.push(...waiting.splice(0));break}
  }
  if(waiting.length)return fail('Pip couldn’t fit '+waiting.length+' sessions. Try another day, add weekly availability, or remove an optional session first. Your plan is unchanged.')
  const changes=list.filter(s=>!scheduled.some(t=>t.id===s.id&&s.date===t.date&&s.time===t.time))
  const earned=Math.max(0,xp()-get('baseline').value)
  const remaining=Math.max(0,Math.round(thresholds31.at(-1)*profile.modules.reduce((n,m)=>n+[.16,.39,.45][m],0))-xp())
  const target=forecast(today,earned,remaining,list).target
  panel('Review workload',`<p>${changes.length} sessions move. Completed work stays in place.</p><p>${pace||'Custom'} · ${pretty(day)} · ${chosen.length} remaining</p><p>Today’s XP goal · ${target} XP</p><button id=apply53>Apply changes</button> <button id=cancel53>Keep my timetable</button>${changes.map(x=>'<article>'+pretty(x.date)+' · '+x.time+' · '+names[x.m]+' · '+esc(x.title)+'</article>').join('')}`)
  $('apply53').onclick=()=>{
   if(pace==='Rest')profile.skip=day
   else if(profile.skip===day)delete profile.skip
   if(pace)ls.energy=JSON.stringify({...get('energy'),[day]:pace==='Rest'?'Low':pace})
   profile.overrides={...profile.overrides,[day]:chosen.concat(Object.values(profile.done).filter(s=>s.startsWith(day)).map(s=>s.slice(11)).filter(validCompletionTime)).sort()}
   commitPlan(list)
  }
  $('cancel53').onclick=planner
 }
}


// Preview only, preserve all existing dates, including finished sessions.
function freeSlots(p,assigned,queue,now=new Date()){
 const booked=[...assigned],added=[],d=new Date(now)
 const pending=queue.slice().sort((a,b)=>p.dates[a.m].localeCompare(p.dates[b.m])||a.r-b.r)
 for(let i=0;i<730&&pending.length&&iso(d)<p.modules.map(m=>p.dates[m]).sort().at(-1);i++,d.setDate(d.getDate()+1)){
  const date=iso(d)
  for(const time of [...(p.overrides?.[date]||p.times[d.getDay()])].sort()){
   if(!time||new Date(date+'T'+time)<=now)continue
   const j=pending.findIndex(x=>fits(p,x,date,time,booked)&&
    (x.bonus||!booked.some(y=>!y.bonus&&y.m===x.m&&(y.r-x.r)*chronological(y,{date,time})<0)))
   if(j<0)continue
   const x={...pending.splice(j,1)[0],date,time}
   added.push(x);booked.push(x)
  }
 }
 return added
}
