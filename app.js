const names=['FML','CV','Ethics'], $=id=>document.getElementById(id)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const store='studySpace.v1'
let profile=JSON.parse(localStorage.getItem(store)||'null')
const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const pretty=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})
const mins=t=>Number(t.slice(0,2))*60+Number(t.slice(3))
function setup(){
 $('dashboard').hidden=$('controls').hidden=true
 $('setup').hidden=false
 $('cancel').hidden=!profile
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
function toggle(id){
 if(profile.done[id]){
 const [date,time]=profile.done[id].split(' ')
 delete profile.done[id]
 if(profile.original&&!profile.original.some(s=>s.id===id)&&time!=='extra')profile.original.push({date,time,id})
 }
 else{
 const today=iso(new Date()),slot=scheduled.find(x=>x.id===id&&x.date===today)
 profile.done[id]=today+' '+(slot?.time||'extra')
 }
 save();render()
}
function render(){
 $('setup').hidden=true
 $('dashboard').hidden=$('controls').hidden=false
 const {assigned,queue}=plan(profile),today=iso(new Date()),all=guides(profile)
 if(!profile.original){profile.original=assigned.map(slotOf);save()}
 scheduled=assigned
 const row=x=>'<div class=line><small>'+(x.date?pretty(x.date)+' · '+x.time+'<br>':'')+names[x.m]+' · '+timesFor(x)+' min</small><button data-open="'+x.id+'">'+esc(x.title)+'</button><input aria-label="Complete '+x.id+'" type=checkbox data-done="'+x.id+'" '+(profile.done[x.id]?'checked':'')+'></div>'
 $('dashboard').innerHTML='<em>'+pretty(today)+'</em><h1>Hi, '+esc(profile.name)+'</h1><div id=coach></div><section><h2>Today’s agenda</h2>'+(assigned.filter(x=>x.date===today).map(row).join('')||'<p>No more scheduled starts today.</p>')+all.filter(x=>profile.done[x.id]?.startsWith(today)).map(row).join('')+'<div id=optional></div></section><div class=grid>'+profile.modules.map(m=>{
 const list=all.filter(x=>x.m===m),count=list.filter(x=>profile.done[x.id]).length
 return '<section><em>'+names[m]+' · '+pretty(profile.dates[m])+'</em><h2>'+esc(data[m][0])+'</h2><progress value="'+count+'" max="'+list.length+'"></progress>'+count+' / '+list.length+' workbooks</section>'
 }).join('')+'</div>'+(queue.length?'<section><h2>'+queue.length+' unscheduled · check availability</h2>'+queue.map(row).join('')+'</section>':'')+'<section id=week55></section><section id=library55><h2>Workbook library</h2>'+all.map(row).join('')+'</section>'
 const library=$('dashboard').lastElementChild
 library.insertAdjacentHTML('afterbegin','<label>Find a workbook <input type=search id=search54 placeholder="Module or title"></label>')
 library.prepend(library.querySelector('h2'))
 const weeks=new Map()
 for(const x of [...assigned,...all.filter(x=>profile.done[x.id]).map(x=>({...x,date:profile.done[x.id].slice(0,10),time:profile.done[x.id].slice(11)}))].sort(chronological)){
  const d=new Date(x.date+'T12:00')
  d.setDate(d.getDate()-(d.getDay()+6)%7)
  const key=iso(d)
  if(!weeks.has(key))weeks.set(key,[])
  weeks.get(key).push(x)
 }
 const starts=[...weeks.keys()]
 function week(date){
  const i=Math.max(0,starts.findIndex(k=>dayNo(date)-dayNo(k)<7))
  const rows=weeks.get(starts[i])||[]
  $('week55').innerHTML='<div class=bar53><button id=prev55 aria-label="Previous week">←</button><h2>Week of '+(starts[i]?pretty(starts[i]):pretty(today))+'</h2><button id=next55 aria-label="Next week">→</button><button id=now55>Today</button></div>'+rows.map(row).join('')
  $('prev55').disabled=!i
  $('next55').disabled=i>=starts.length-1
  $('prev55').onclick=()=>week(starts[i-1])
  $('next55').onclick=()=>week(starts[i+1])
  $('now55').onclick=()=>week(today)
  enableDrag()
 }
 week(today)
 $('search54').oninput=e=>{
 const text=e.target.value.trim().toLowerCase()
 library.querySelectorAll('.line').forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(text))
 }
 const optional=practiceSets().filter(x=>profile.modules.includes(x.m)&&!all.some(g=>g.url===x.url))
 if(optional.length)library.insertAdjacentHTML('beforeend','<h3>Extra practice</h3>'+optional.map(x=>'<div class=line><button data-open="'+x.id+'">'+names[x.m]+' · '+x.title+'</button></div>').join(''))
 enhance(all,today)
 offerOptions(today,assigned,queue)
 revisionUI(all,today,queue)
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
$('reader').onclose=()=>{$('book').src='about:blank'}
window.addEventListener('message',e=>{if(e.source===$('book').contentWindow&&e.data==='home')$('reader').close()})
$('edit').onclick=setup
$('cancel').onclick=render
initSpace();initRevision();connections()
if(profile){
 history.scrollRestoration='manual';window.scrollTo(0,0)
 render()
 const js=document.createElement('script');js.src='practice.js';document.body.append(js)
 let day=iso(new Date())
 setInterval(()=>{if(day!==iso(new Date())&&$('setup').hidden){day=iso(new Date());render()}},30000)
}else setup()
