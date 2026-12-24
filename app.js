const names=['FML','CV','Ethics'], $=id=>document.getElementById(id)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const store='studySpace.v1'
let profile=null,profileRecovery=false
try{const stored=localStorage.getItem(store);if(stored)profile=studyBackup.validateProfile(JSON.parse(stored));profileRecovery=studyBackup.damagedKeys({...localStorage}).length>0}
catch{profileRecovery=true}
if(!profileRecovery)studyBackup.migrateProgress()

const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const pretty=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})
const mins=t=>Number(t.slice(0,2))*60+Number(t.slice(3))
function setup(){
 // Help remains available during setup even when the dashboard's utility menu is closed.
 if($('help')?.closest('#dashboardMore'))document.querySelector('body>header').append($('help'))
 $('dashboard').hidden=$('controls').hidden=true
 $('setup').hidden=false
 if(profileRecovery&&!$('profileRecoveryNotice')){
  const notice=document.createElement('section');notice.id='profileRecoveryNotice';notice.setAttribute('role','alert')
  notice.innerHTML='<h2>Study plan recovery</h2><p>Some saved study records are incomplete or damaged. They have not been deleted or synced. Restore a valid backup, or keep your valid records and repair only damaged entries.</p><div class=bar53><button type=button id=recoveryCopy>Save recovery copy</button><button type=button data-import>Restore backup</button><button type=button id=recoveryPrevious>Recover previous plan</button><button type=button id=recoveryRepair>Keep valid progress and repair damaged records</button></div>'
  $('setup').prepend(notice);$('recoveryCopy').onclick=studyBackup.recoveryCopy
  $('recoveryPrevious').onclick=()=>{if(!studyBackup.recoverPrevious())alert('No valid previous plan is available. Your existing data was not deleted.')}
  const repair=$('recoveryRepair');repair.hidden=!profile||!studyBackup.damagedKeys({...localStorage}).length
  repair.onclick=()=>{if(!confirm('Save a recovery copy and remove only the damaged records? All validated progress and your plan will stay.'))return;studyBackup.recoveryCopy();studyBackup.removeDamaged();location.reload()}
 }
 $('cancel').hidden=!profile||profileRecovery
 $('drills').checked=!!profile?.extra?.some(g=>!g.custom)
 $('nickname').value=profile?.name||''
 $('off').value=profile?.off.join(', ')||''
 $('modules').innerHTML=data.map(([title],m)=>'<div class=line><label><input type=checkbox id=m'+m+' '+(profile?.modules.includes(m)?'checked':'')+'> '+esc(title)+'</label><input aria-label="'+names[m]+' exam date" type=date id=d'+m+' value="'+(profile?.dates[m]||'2027-01-'+[11,15,26][m])+'"><input type=time aria-label="'+names[m]+' exam time" id=exam'+m+' value="'+(profile?.examTimes?.[m]||['15:30','15:30','12:30'][m])+'"></div>').join('')
 $('week').innerHTML=[1,2,3,4,5,6,0].map(i=>'<div class=line><label>'+days[i]+'</label>'+[0,1].map(j=>'<input aria-label="'+days[i]+' slot '+(j+1)+'" type=time id=t'+i+j+' value="'+(profile?profile.times[i][j]||'':i%6===0?['10:00','15:00'][j]:j?'':'18:30')+'">').join('')+'</div>').join('')
}
$('setup').onsubmit=e=>{
 e.preventDefault()
 const name=$('nickname').value.trim(),modules=[0,1,2].filter(i=>$('m'+i).checked),dates=names.map((_,i)=>$('d'+i).value)
 const times=days.map((_,i)=>[0,1].map(j=>$('t'+i+j).value).filter(Boolean).sort())
 const off=$('off').value.split(',').map(s=>s.trim()).filter(Boolean)
 const fail=s=>$('error').textContent=s
 if(!name||!modules.length||modules.some(m=>!dates[m]))return fail('Enter a name and select at least one module with its exam date.')
 if(!times.flat().length||times.some(t=>t.length===2&&mins(t[1])-mins(t[0])<60))return fail('Choose at least one start time and separate sessions by an hour.')
 if(off.some(s=>!/^\d{4}-\d\d-\d\d$/.test(s)||iso(new Date(s+'T12:00'))!==s))return fail('Use YYYY-MM-DD for days off, separated by commas.')
 const examTimes=names.map((_,i)=>$('exam'+i).value)
 const extra=$('drills').checked?(profile?.extra?.some(g=>!g.custom)?profile.extra:practiceSets().concat(profile?.extra||[])):(profile?.extra||[]).filter(g=>g.custom)
 if(profileRecovery){if(!confirm('Create a new study plan after saving a recovery copy? The damaged plan will be replaced.'))return;studyBackup.recoveryCopy();studyBackup.removeDamaged();profileRecovery=false}
 const keep=profile&&JSON.stringify([modules,dates,times,off,extra])===JSON.stringify([profile.modules,profile.dates,profile.times,profile.off,profile.extra||[]])
 profile={...profile,extra,examTimes,original:keep?profile.original:null,overrides:keep?profile.overrides:null,startsOn:profile?.startsOn||iso(new Date()),startMinute:profile?.startMinute??(new Date().getHours()*60+new Date().getMinutes()),name,modules,dates,times,off,done:profile?.done||{}}
 if(!keep){
  const now=new Date()
  profile.original=basePlan({...profile,original:null,cutoff:now.getHours()*60+now.getMinutes()},now).assigned.map(slotOf)
 }
 save();location.reload()
}
function save(){localStorage.setItem(store,JSON.stringify(profile));setTimeout(reconcile,0)}
function practiceSets(){
 return [['0/FML_Maths_Workbook.html'],['1/CV_Maths.html','1/Exam.html'],['2/Ethics_Maths_Workbook.html','2/Exam_Practice.html']].flatMap((urls,m)=>urls.map((url,j)=>({id:'practice-'+m+'-'+j,title:j?'Mock exam':'Calculation practice',url,m,r:20+j,bonus:true})))
}
function guides(p){return p.modules.flatMap(m=>data[m][2].map(([title,url],r)=>({title,url,m,r,id:m+'-'+r}))).concat((p.extra||[]).filter(x=>p.modules.includes(x.m)).map(x=>({...x}))).map(x=>({...x,title:p.labels?.[x.id]||x.title}))}
function basePlan(p,now=new Date()){
 const queue=guides(p).filter(x=>!p.done[x.id]&&!p.excluded?.includes(x.id)).sort((a,b)=>p.dates[a.m].localeCompare(p.dates[b.m])||a.r-b.r)
 const slots=[],d=new Date(now),today=iso(now)
 d.setHours(12,0,0,0)
 for(let n=0;n<730&&queue.length;n++){
  const date=iso(d),times=p.overrides?.[date]||p.times[d.getDay()]
  d.setDate(d.getDate()+1)
  if(p.off.includes(date)||p.modules.some(m=>p.dates[m]===date))continue
  const eve=p.modules.filter(m=>p.dates[m]===iso(d))
  for(const time of times){
   if(date===today&&p.cutoff!=null&&mins(time)<p.cutoff)continue
   if(date===today&&p.startsOn===today&&mins(time)<p.startMinute)continue
   if(Object.values(p.done).some(v=>v===date+' '+time))continue
   if(Object.values(p.done).filter(v=>v.startsWith(date)).length+slots.filter(s=>s.date===date).length>=2)continue
   slots.push({date,time,eve})
  }
  if(p.modules.every(m=>date>=p.dates[m]))break
 }
 // Reserve exam eves, then allocate ordinary slots in deadline order.
 const assigned=[]
 for(const special of [true,false])for(const slot of slots){
  if(Boolean(slot.eve.length)!==special)continue
  const j=queue.findIndex(x=>slot.date<p.dates[x.m]&&(!special||slot.eve.includes(x.m)))
  if(j>=0)assigned.push({...slot,...queue.splice(j,1)[0]})
 }
 assigned.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
 // Bring late work forward into spare days, keeping exam eves restricted.
 for(const slot of slots){
  if(assigned.some(x=>x.date===slot.date&&x.time===slot.time))continue
  const later=assigned.slice().reverse().find(x=>(x.date+x.time>slot.date+slot.time)&&(!slot.eve.length||slot.eve.includes(x.m)))
  if(later)Object.assign(later,slot)
 }
 assigned.sort((a,b)=>a.date.localeCompare(b.date)||a.time.localeCompare(b.time))
 // Swap only when the later slot remains legal for the displaced subject.
 for(let i=1;i<assigned.length;i++){
  const a=assigned[i]
  if(a.eve.length||a.m!==assigned[i-1].m)continue
  const b=assigned.slice(i+1).find(x=>!x.eve.length&&x.m!==a.m&&x.date<p.dates[a.m])
  if(b)[a.m,b.m]=[b.m,a.m]
 }
 for(const m of p.modules){
  const items=guides(p).filter(x=>x.m===m&&!p.done[x.id]&&!p.excluded?.includes(x.id))
  for(const x of assigned.concat(queue))if(x.m===m){delete x.bonus;Object.assign(x,items.shift())}
 }
 return {assigned,queue}
}
let current,scheduled=[]
// All completion routes share the same stable, once-only XP award.
function completeSession(id,date,time){
 if(!profile.done[id])mastery2.complete(id)
 profile.done[id]=date+' '+time
}
const validCompletionTime=t=>typeof t==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t)
function toggle(id){
 const completing=!profile.done[id],before=xp()
 if(profile.done[id]){
 const [date,time]=profile.done[id].split(' ')
 delete profile.done[id]
 // Date-only legacy completions and extra sessions never had a timed slot.
 // Return them to the normal unscheduled queue rather than inventing one.
 if(profile.original&&!profile.original.some(s=>s.id===id)&&validCompletionTime(time))profile.original.push({date,time,id})
 }
 else{
 const today=iso(new Date()),slot=scheduled.find(x=>x.id===id&&x.date===today)
 completeSession(id,today,slot?.time||'extra')
 }
 save();render()
 if(completing)growth.celebrate(id,before)
}
function render(){
 const focusState=dashboardFocusState();
 $('setup').hidden=true
 $('dashboard').hidden=$('controls').hidden=false
 const {assigned,queue}=plan(profile),today=iso(new Date()),all=guides(profile)
 if(!profile.original){profile.original=assigned.map(slotOf);save()}
 scheduled=assigned
 const row=x=>'<div class=line><small>'+(x.date?pretty(x.date)+' · '+x.time+'<br>':'')+names[x.m]+' · '+timesFor(x)+' min</small><button data-open="'+x.id+'">'+esc(x.title)+'</button><input aria-label="Complete '+x.id+'" type=checkbox data-done="'+x.id+'" '+(profile.done[x.id]?'checked':'')+'></div>'
 for(const id of ['planner','edit'])if($(id))$('controls').append($(id))
 $('dashboard').innerHTML='<em>'+pretty(today)+'</em><h1>Hi, '+esc(profile.name)+'</h1><div id=coach></div><section><h2>Today’s agenda</h2>'+(assigned.filter(x=>x.date===today).map(row).join('')||'<p>No more scheduled starts today.</p>')+all.filter(x=>profile.done[x.id]?.startsWith(today)).map(row).join('')+'<div id=optional></div></section><div class=grid>'+profile.modules.map(m=>{
 const list=all.filter(x=>x.m===m),count=list.filter(x=>profile.done[x.id]).length
 const left=dayNo(profile.dates[m])-dayNo(today),pct=100*count/(list.length||1)
 const next=list.find(x=>!x.bonus&&!profile.done[x.id])||list[0]
 return `<section data-m="${m}"><div class=row57><h2>${names[m]}</h2><small>${pretty(profile.dates[m])} · ${esc(profile.examTimes?.[m]||'')} · ${left>0?left+(left===1?' day':' days'):left===0?'Today':'Past'}</small></div>
 <div>${esc(data[m][0])}</div><div class=row57><strong style="--pct:${pct}%">${Math.round(pct)}%</strong>${count} / ${list.length} sessions</div>
 <div id="stat57-${m}" class=stat57></div><button class=start57 data-open="${next.id}">Start studying → ${timesFor(next)} min</button></section>`
 }).join('')+'</div>'+(queue.length?'<section id=unscheduled56><h2>'+queue.length+' untimetabled</h2>'+queue.map(row).join('')+'</section>':'')+'<section id=week55></section><section id=library55><h2>Guide library</h2>'+all.map(row).join('')+'</section>'
 const library=$('dashboard').lastElementChild
 library.insertAdjacentHTML('afterbegin','<label>Find a workbook <input type=search id=search54 placeholder="Module or title"></label>')
 library.prepend(library.querySelector('h2'))
 const extra=practiceSets().filter(x=>!all.some(g=>g.url===x.url))
 library.querySelectorAll('.line').forEach(x=>x.remove())
 for(const m of profile.modules){
  const books=all.filter(x=>x.m===m&&!x.bonus)
  library.insertAdjacentHTML('beforeend','<details data-m="'+m+'"><summary><span>'+esc(data[m][0])+'</span><small>'+books.filter(x=>profile.done[x.id]).length+' / '+books.length+'</small></summary>'+books.map(row).join('')+
   [...all.filter(x=>x.m===m&&x.bonus),...extra.filter(x=>x.m===m)].map(x=>'<div class=line><button data-open="'+x.id+'">'+esc(x.title)+'</button></div>').join('')+'</details>')
 }
 $('search54').oninput=e=>{
  const text=e.target.value.trim().toLowerCase()
  library.querySelectorAll('details').forEach(group=>{
   group.querySelectorAll('.line').forEach(r=>r.hidden=!(names[group.dataset.m]+' '+group.querySelector('summary').textContent+' '+r.textContent).toLowerCase().includes(text))
   group.hidden=!group.querySelector('.line:not([hidden])')
   group.open=!!text&&!group.hidden
  })
 }
 enhance(all,today)
 offerOptions(today,assigned,queue)
 revisionUI(all,today,queue)
 restore56(all,today,assigned,queue)
 profile.modules.forEach(stats57)
 finalsDashboard(all,today,assigned)
 growth.decorate(all,assigned)
 dashboardFocus(focusState,assigned,today)
}
// Present today's work first, disclose secondary tools and retain all original controls.
function dashboardFocusState(){
 const root=$('dashboard')
 return {open:new Set([...root.querySelectorAll('details[id][open]')].map(d=>d.id)),
  groups:new Set([...root.querySelectorAll('#library55 details[open]')].map(d=>d.dataset.m)),
  search:$('search54')?.value||'',more:!!$('dashboardMore')?.open}
}
function dashboardFocus(state,assigned,today){
 const root=$('dashboard'),coach=$('coach'),mission=$('mission'),agenda=$('agenda45'),controls=$('controls')
 if(!mission||!coach||!agenda)return
 function disclose(id,title,nodes,parent,before=null){
  const parts=nodes.filter(Boolean);if(!parts.length)return
  const d=document.createElement('details');d.id=id;d.className='focusDisclosure';d.open=state.open.has(id)
  const h=document.createElement('summary');h.textContent=title;d.append(h)
  const body=document.createElement('div');body.className='focusDisclosureBody';d.append(body)
  if(before)parent.insertBefore(d,before);else parent.append(d)
  body.append(...parts);return d
 }
 // Header has two direct study rooms and one utility menu, using the existing handlers.
 let more=$('dashboardMore')
 if(!more){
  more=document.createElement('details');more.id='dashboardMore';more.className='focusUtility'
  const title=document.createElement('summary');title.textContent='More tools';more.append(title)
  const menu=document.createElement('div');menu.className='focusUtilityMenu';more.append(menu)
  controls.append(more)
 }
 const menu=more.querySelector('.focusUtilityMenu')
 for(const node of [$('theme58'),$('save58'),controls.querySelector('[data-import]'),controls.querySelector('.calc97'),$('planner'),$('edit'),$('help')])if(node)menu.append(node)
 more.open=state.more
 if(!more.dataset.bound){
  more.dataset.bound='yes'
  more.addEventListener('click',e=>{if(e.target.closest('button'))more.open=false})
  document.addEventListener('click',e=>{if(more.open&&!more.contains(e.target))more.open=false})
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&more.open){more.open=false;more.querySelector('summary').focus()}})
 }
 // Compact welcome and XP strip, then the actionable agenda. Keep detail accessible.
 mission.prepend(coach)
 const xpInfo=coach.querySelector('.xp55')
 disclose('xpDetailFocus','XP goal and breakdown',[xpInfo],coach)
 const primary=document.createElement('div');primary.id='primaryStudyActions';primary.className='bar53 focusStudyActions'
 const names=[['pathLaunch2','Learn → Practise → Exam'],['one53','Quick practice'],['exam97','Exam-style practice']]
 for(const [id,label] of names){const b=$(id);if(b){b.textContent=label;b.classList.toggle('primary',id==='pathLaunch2');primary.append(b)}}
 const actions=document.createElement('section');actions.id='studyActionFocus';actions.className='focusActions';const label=document.createElement('h3');label.textContent='Practise your knowledge';actions.append(label,primary);mission.append(actions)
 const revisionExtras=document.createElement('div');revisionExtras.className='bar53'
 for(const id of ['readyLaunch2','stats97','tools99'])if($(id))revisionExtras.append($(id))
 disclose('revisionExtrasFocus','More revision tools',[revisionExtras],actions)
 for(const bar of coach.querySelectorAll(':scope>.bar53'))if(!bar.children.length)bar.remove()
 const first=agenda.querySelector('.item45:not(.done45) [data-open]')
 if(first){first.classList.add('focusNextSession');first.setAttribute('aria-label','Start next scheduled session: '+first.textContent.trim())}
 // Show study duration first; XP projections stay available as a tooltip, not the main target.
 for(const small of agenda.querySelectorAll('.item45 small')){
  const full=small.textContent
  if(full.includes(' · ~')){small.title=full;small.textContent=full.split(' · ~')[0]}
 }

 // Today's agenda already displays today's next session; avoid a duplicate call to action.
 const next=$('next58')
 if(next&&first&&assigned[0]?.date===today&&first.dataset.open===assigned[0].id){next.hidden=true}
 const library=$('library55'),cards=$('cards'),warning=$('unscheduled56')
 if(cards&&library)cards.after(library)
 // Always keep the unscheduled warning visible. Only the potentially lengthy list is collapsed.
 if(warning){
  const list=[...warning.querySelectorAll(':scope>.line')]
  const note=document.createElement('p');note.textContent='These sessions still need a date before your exams.'
  warning.querySelector('h2').after(note)
  const detail=disclose('unscheduledListFocus','Show unscheduled sessions',list,warning)
  if(detail)warning.append(detail)
  for(const id of ['adjust','reviewNow'])if($(id))warning.insertBefore($(id),detail||null)
  const redundant=$('optional').querySelector(':scope>p');if(redundant)redundant.hidden=true
  mission.after(warning)
 }
 // Planning and appearance are one level deeper: full timetable, week and settings remain intact.
 const full=[...root.querySelectorAll(':scope>.months55'),$('week55'),$('focus58')]
 const time=disclose('fullPlanFocus','Full study timetable and focus tools',full,root)
 const themes=disclose('themesFocus','Themes and level rewards',[$('themes61')],root)
 if(time&&themes)time.after(themes)
 if(state.open.has('extras46'))$('extras46').open=true
 if(state.search){$('search54').value=state.search;$('search54').dispatchEvent(new Event('input'))}
 else library.querySelectorAll('details').forEach(d=>d.open=state.groups.has(d.dataset.m))
}
$('dashboard').onclick=e=>{
 const {open,done}=e.target.dataset
 if(done)toggle(done)
 if(open){
 current=guides(profile).find(x=>x.id===open)
 $('finish').hidden=!current
 if(!current)current=practiceSets().find(x=>x.id===open&&profile.modules.includes(x.m))
 if(!current)return
 $('book').src=current.url
 $('finish').textContent=profile.done[open]?'Undo completion':'Mark complete'
 $('reader').showModal()
 }
}
$('finish').onclick=()=>{toggle(current.id);$('reader').close()}
$('back').onclick=()=>$('reader').close()
$('reader').onclose=()=>{if(!$('reader').open)$('book').src='about:blank'}
window.addEventListener('message',e=>{if(e.source===$('book').contentWindow&&e.data==='home')$('reader').close()})
$('edit').onclick=setup
$('cancel').onclick=render
initSpace();initRevision();offlineStudy.init()
if(profile&&!profileRecovery){
 history.scrollRestoration='manual';window.scrollTo(0,0)
 try{render()}catch{profileRecovery=true;setup()}
 const js=document.createElement('script');js.src='practice.js';document.body.append(js)
 let day=iso(new Date())
 setInterval(()=>{if(day!==iso(new Date())&&$('setup').hidden){day=iso(new Date());render()}},30000)
}else setup()
connections()

function restore56(all,today,assigned,queue){
 const cal=document.querySelector('.months55'),week=$('week55'),library=$('library55')
 $('dashboard').append(library)
 const badge=m=>'<b data-m="'+m+'">'+names[m]+'</b>'
 document.querySelectorAll('#dashboard .grid section').forEach((n,i)=>n.dataset.m=profile.modules[i])
 for(const b of document.querySelectorAll('#dashboard .line [data-open]')){
  const x=all.find(x=>x.id===b.dataset.open)
  if(x)b.parentElement.dataset.m=x.m
 }
 const list=assigned.concat(all.filter(x=>profile.done[x.id]).map(x=>({...x,date:profile.done[x.id].slice(0,10),time:profile.done[x.id].slice(11)}))).sort(chronological)
 const start=[today,...list.map(x=>x.date)].sort()[0],end=profile.modules.map(m=>profile.dates[m]).sort().at(-1)
 cal.firstElementChild.insertAdjacentHTML('afterend','<div class="legend56 bar53">'+profile.modules.map(badge).join(' ')+' ✓ Done · One dot per session · Select a date to see its week</div>')
 for(const grid of cal.querySelectorAll('.month')){
  const rows=list.filter(x=>x.date.startsWith(grid.querySelector('[data-date]').dataset.date.slice(0,7)))
  grid.previousElementSibling.insertAdjacentHTML('beforeend','<small style="float:right">'+rows.filter(x=>profile.done[x.id]).length+' / '+rows.length+' done</small>')
  for(const cell of grid.querySelectorAll('[data-date]')){
   const date=cell.dataset.date
   if(date<start||date>end){cell.style.visibility='hidden';continue}
   const slots=rows.filter(x=>x.date===date)
   const exams=profile.modules.filter(m=>profile.dates[m]===date)
   cell.innerHTML='<button class=date56 aria-label="'+pretty(date)+' '+slots.map(x=>names[x.m]+' '+x.time).join(', ')+'">'+Number(date.slice(-2))+'</button>'+slots.map(x=>'<button type="button" class="sessionDot56" data-m="'+x.m+'" data-open="'+x.id+'">'+(profile.done[x.id]?'✓':'')+'</button>').join('')+exams.map(m=>'<small>'+names[m]+'</small>').join('')
   cell.querySelectorAll('.sessionDot56').forEach((button,i)=>{
    const x=slots[i],label=names[x.m]+' '+x.time+' · '+x.title+(profile.done[x.id]?' · complete':'')
    button.title=label;button.setAttribute('aria-label','Show session: '+label)
    button.onclick=e=>{
     e.stopPropagation();show(date);week.scrollIntoView({block:'nearest'})
     if(e.detail===0)week.querySelectorAll('button[data-open]').forEach(b=>{if(b.dataset.open===x.id)b.focus({preventScroll:true})})
    }
   })
   cell.onclick=e=>{e.stopPropagation();show(date);week.scrollIntoView({block:'nearest'})}
  }
 }
 function show(date){
  const d=new Date(date+'T12:00')
  d.setDate(d.getDate()-(d.getDay()+6)%7)
  const shift=n=>iso(new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12))
  week.innerHTML='<div class=bar53><button id=prev55 aria-label="Previous week">←</button><h2>'+pretty(shift(0))+' – '+pretty(shift(6))+'</h2><button id=next55 aria-label="Next week">→</button><button id=now55>Today</button></div>'
  $('prev55').onclick=()=>show(shift(-7));$('next55').onclick=()=>show(shift(7));$('now55').onclick=()=>show(today)
  for(let j=0;j<7;j++){
   const dt=shift(j),slots=list.filter(x=>x.date===dt),m=profile.modules.find(m=>profile.dates[m]===dt)
   const times=profile.overrides?.[dt]||profile.times[(j+1)%7]
   const label=profile.off.includes(dt)?'Day off':times.length?'From '+times[0]:'Unavailable'
   week.insertAdjacentHTML('beforeend','<div class="day56 '+(dt===today?'now56':'')+'" data-date="'+dt+'"><div><strong>'+pretty(dt)+'</strong><small>'+label+'</small></div><div>'+(m!==undefined?names[m]+' exam · '+esc(profile.examTimes?.[m]||''):slots.length?slots.map(x=>'<div class="session56"><input type=checkbox aria-label="Complete '+x.id+'" data-done="'+x.id+'" '+(profile.done[x.id]?'checked':'')+'>'+x.time+badge(x.m)+'<button class=title56 data-open="'+x.id+'">'+esc(x.title)+'<small style="pointer-events:none">About '+timesFor(x)+' min</small></button><button data-edit56="'+x.id+'">Edit</button></div>').join(''):'Free')+'</div></div>')
  }
  week.querySelectorAll('[data-edit56]').forEach(b=>b.onclick=()=>editSession(list.find(x=>x.id===b.dataset.edit56)))
  enableDrag()
 }
 show(today)
}

function stats57(m){
 const out=$('stat57-'+m)
 if(!out)return
 let done=0,total=0,right=0,attempts=0,assisted=0,firstRight=0,firstAttempts=0,legacyUnknown=0,legacyKnown=0
 const history=m===2?mastery2.history():null
 data[m][2].forEach((_,r)=>{
 const s=workbookResultStats(m,r,get('@result'+m+'-'+r),history)
 done+=s.done||0;total+=s.total||0;right+=s.right||0;attempts+=s.attempts||0
 assisted+=s.assisted||0;firstRight+=s.firstRight||0;firstAttempts+=s.firstAttempts||0;legacyUnknown+=s.legacyUnknown||0;legacyKnown+=s.legacyKnown||0
 })
 out.textContent=(total?done+'/'+total+' topics in opened guides':'No topics tracked yet')+(attempts?' · '+right+'/'+attempts+' correct'+(m===2?' (latest recorded)':''):'')+(m===2&&firstAttempts?' · '+firstRight+'/'+firstAttempts+' first recorded':'')+(m===2&&assisted?' · '+assisted+' assisted':'')+(m===2&&legacyKnown?' · '+legacyKnown+' older recorded':'')+(m===2&&legacyUnknown?' · '+legacyUnknown+' older result'+(legacyUnknown===1?'':'s')+' unclassified':'')
}
function finalsDashboard(all,today,assigned){
 const root=$('dashboard'),coach=$('coach'),agenda=$('optional').parentElement
 const date=root.firstElementChild,hello=date.nextElementSibling
 const header=agenda.querySelector('h2'),adjust=header.querySelector('button')
 const todayList=assigned.filter(x=>x.date===today).concat(all.filter(x=>profile.done[x.id]?.startsWith(today)))
 const done=todayList.filter(x=>profile.done[x.id]).length
 const mission=document.createElement('section')
 mission.id='mission'
 coach.before(mission)
 mission.append(agenda,coach)
 agenda.id='agenda45'
 header.remove()
 agenda.insertAdjacentHTML('afterbegin',`<div class=head45><div><span class=label45>${pretty(today).toUpperCase()}</span><h2>Today’s agenda</h2></div></div><div class=sub45>${done} / ${todayList.length} sessions complete</div>`)
 agenda.firstElementChild.append(adjust)
 date.remove()
 const opt=$('optional').querySelector('details')
 opt.id='extras46'
 opt.querySelector('p').className='tip45'
 for(const row of agenda.querySelectorAll('.line')){
  const link=row.querySelector('[data-open]'),x=todayList.find(g=>g.id===link.dataset.open)
  if(!x)continue
  const checked=profile.done[x.id]
  row.className='item45'+(checked?' done45':'')
  row.querySelector('small').remove()
  row.insertAdjacentHTML('afterbegin','<span class=when45>'+esc(x.time||checked.slice(11))+'</span><b data-m="'+x.m+'">'+names[x.m]+'</b>')
  const group=document.createElement('div')
  link.before(group);group.append(link)
  group.insertAdjacentHTML('beforeend','<small>About '+timesFor(x)+' min</small>')
 }
 const hero=coach.querySelector('.hero'),grow=hero.querySelector('.grow'),ring=hero.querySelector('.ring')
 const goal=coach.querySelector('.xp55'),score=goal.querySelector('strong')
 const daily=document.createElement('div')
 daily.id='daily35'
 daily.innerHTML='<div id="meter33" role="progressbar" aria-label="Daily XP goal" aria-valuemin="0"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" stroke="var(--edge)"/><circle id="arc35" cx="50" cy="50" r="45" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" transform="rotate(-90 50 50)" stroke-linecap="round"/></svg><b id="pct35">0%</b></div><div><b>Daily XP goal</b><strong id="score33"></strong><small id="pace33" role="status"></small></div>'
 hero.append(daily)
 const pct=parseInt(ring.textContent)||0
 $('arc35').style.strokeDashoffset=100-pct
 $('meter33').setAttribute('aria-valuenow',pct)
 $('pct35').textContent=pct+'%'
 $('score33').textContent=score.textContent.split(' · ').pop()
 $('pace33').textContent=Math.max(0,Number($('score33').textContent.split(' / ')[1]?.split(' ')[0]||0)-parseInt($('score33').textContent))+' XP left today'
 grow.lastElementChild.remove()
 ring.remove();score.remove()
 grow.prepend(hello)
 goal.firstChild.textContent=goal.firstChild.textContent.replace(/^ · /,'')
 const info=document.createElement('details')
 info.innerHTML='<summary>How today’s goal is calculated</summary>'
 while(goal.children.length>1)info.append(goal.children[1])
 goal.append(info)
 coach.append(coach.querySelector('.bar53'))
 const controls=$('controls')
 const title=controls.previousElementSibling
 title.innerHTML='<small>'+[today,...profile.modules.map(m=>profile.dates[m])].sort().filter((x,i,a)=>i===0||i===a.length-1).map(x=>new Date(x+'T12:00').toLocaleDateString('en-GB',{month:'short',year:'numeric'}).toUpperCase()).filter((v,i,a)=>a.indexOf(v)===i).join('　/　')+'</small>Study Space'
 if(!$('theme58')){
  controls.insertAdjacentHTML('afterbegin','<button id=theme58></button><button id=save58>Save backup</button><button data-import>Restore</button>')
  $('save58').onclick=()=>$('export').click()
  const light=Array.from($('guide').querySelectorAll('button')).find(b=>/^(Light|Dark) mode$/.test(b.textContent))
  $('theme58').onclick=()=>light.click()
  const updateLabel=()=>$('theme58').textContent=light.textContent
  new MutationObserver(updateLabel).observe(light,{childList:true})
  updateLabel()
 }
 const grid=root.querySelector('.grid')
 grid.id='cards'
 const next=assigned[0]
 if(next)grid.insertAdjacentHTML('afterend','<aside id=next58><small>Up next　·　'+names[next.m]+'　·　'+pretty(next.date)+'　'+next.time+'</small><br><button data-open="'+next.id+'">'+esc(next.title)+' → '+timesFor(next)+' min</button></aside>')
 const cal=root.querySelector('.months55')
 cal.insertAdjacentHTML('beforebegin','<section id=focus58><div class=bar53><h2>Focus and workload</h2><button id=timer58>Focus timer</button><button id=load58>Rebalance</button></div><p></p></section>')
 const notes64button=document.createElement('button')
 notes64button.textContent='My notebook'
 notes64button.onclick=()=>studyTools.notebook()
 $('focus58').firstElementChild.append(notes64button,$('planner'),$('edit'))
 $('timer58').onclick=()=>document.querySelector('#controls [data-room]').click()
 $('load58').onclick=()=>workload()
 $('focus58').querySelector('p').textContent=todayList.length+' sessions today · '+focusMinutes(today)+' minutes focused'
}
