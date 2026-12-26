const ranges=['55–75 75–100 60–85 70–95 60–80 65–90 70–95 80–105 100–135 110–150','75–105 60–85 65–90 60–85 70–95 75–100 105–140 90–120 80–110 85–115 95–125','55–80 65–90 60–85 65–90 55–75 60–85 55–80 60–85 55–80 35–50 40–55']
const timesFor=x=>x.bonus?'60–90':ranges[x.m].split(' ')[x.r]
const palette=[['Midnight',1],['Forest',5],['Ocean',10],['Plum',15],['Sunset',20],['Final glow',25]]
const ls=localStorage
const get=(k,f={})=>JSON.parse(ls.getItem(k)||'null')??f
// Keep historical totals unchanged. New completed focus sessions have distinct
// immutable keys, so offline desktop and phone work can merge without losing minutes.
const focusEventPrefix='@focus2/session/',focusTimerKey='@focus2/timer-local'
function focusMinutes(day){
 let total=0
 try{const old=Number(get('focus')[day]);if(Number.isFinite(old)&&old>=0)total=old}catch{}
 for(const key of Object.keys(ls)){
  if(!key.startsWith(focusEventPrefix))continue
  try{const v=get(key);if(v.day===day&&Number.isInteger(v.minutes)&&v.minutes>0&&v.minutes<=120)total+=v.minutes}catch{}
 }
 return total
}

function legacyXP(){
 return recallXP()+(profile.carryXP||0)+Object.keys(ls).filter(k=>k.startsWith('@xp30/quiz/')).reduce((n,k)=>n+(Number(ls[k])||0),0)+25*Object.keys(profile.done).length+100*Object.keys(get('full')).length
}
function xp(){return mastery2.total(legacyXP())}
let toastTimer
function notify(text){
 $('toast').textContent=text;$('toast').hidden=false
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3800)
}
function enhance(all,today){
 const total=xp(),scale=profile.modules.reduce((n,m)=>n+[.16,.39,.45][m],0)
 const thresholds=thresholds31.map(x=>Math.round(x*scale))
 const level=thresholds.filter(n=>n<=total).length
 const prior=Number(ls.level)||1
 const baseline=get('baseline')
 if(baseline.day!==today)ls.baseline=JSON.stringify({day:today,value:total})
 const earned=Math.max(0,total-get('baseline').value)
 const goalXP=forecast(today,earned,thresholds.at(-1)-total).target
 if(level>prior)notify('Level '+level+' · '+ranks31[level-1])
 ls.level=level
 const unlocked=palette.filter(([,l])=>level>=l).map(([s])=>s)
 document.body.dataset.skin=unlocked.includes(ls.skin)?ls.skin:unlocked[0]
 const slots=scheduled.filter(x=>x.date===today),completed=all.filter(x=>profile.done[x.id]?.startsWith(today))
 const exam=profile.modules.filter(m=>profile.dates[m]===today)
 const eve=profile.modules.filter(m=>Date.parse(profile.dates[m])-Date.parse(today)===86400000)
 const valid=x=>!x.bonus&&profile.dates[x.m]>today&&(!eve.length||eve.includes(x.m))
 const reviews=all.filter(valid).flatMap(x=>['W','N'].map(t=>{const key=t+([0,10,21][x.m]+x.r);return {...x,key,...get('@lab44/'+key)}})).filter(x=>x.due<=Date.parse(today)/86400000).sort((a,b)=>Number(!!b.miss)-Number(!!a.miss)||a.due-b.due).slice(0,2)
 const percent=goalXP?Math.min(100,Math.round(100*earned/goalXP)):0
 const focus=focusMinutes(today)
 $('coach').innerHTML='<div class=hero><button data-pip aria-label="Say hello to Pip">'+pet(total)+'</button><div class=grow><em>Level '+level+' · '+ranks31[level-1]+'</em><progress value="'+(total-thresholds[level-1])+'" max="'+((thresholds[level]||total+1)-thresholds[level-1])+'"></progress><small>'+total+' XP · '+(level===25?'Top level':(thresholds[level]-total)+' XP to the next level')+' · '+focus+' min focused</small><small style="display:block">Today · '+earned+' XP'+(goalXP?' / '+goalXP+' XP daily goal':'')+'</small></div><div class=ring style="--fill:'+percent+'%"><b>'+percent+'%</b></div></div>'
 if(level>prior)$('coach').querySelector('button').click()
 learning66.wave(today,goalXP,earned)
 const goal=completed[0]||slots[0]
 const moments=completed.filter(valid)
 const next=reviews.find(x=>!get('later54')[today]?.includes(x.key))
 const energy=get('energy',{})[today]||'Normal'
 const short=energy==='Low'
 const recommendation=exam.length?'Exam day · '+exam.map(m=>names[m]).join(' + ')+'. Use the library for a short recap.':next?(next.miss?'Retry a missed question':'A review is due')+' · '+names[next.m]+' · '+next.title:short?'Try one short question, then take a break.':slots.length?'Start with '+names[slots[0].m]+' · '+slots[0].title:goal?'Your planned work is done. Take a break.':'No tasks due. Pick a guide if you feel like studying.'
 $('optional').innerHTML='<details><summary>Optional practice · '+reviews.length+' suggested</summary><label>Practice intensity <select id="energy"><option>Low</option><option>Normal</option><option>Motivated</option></select></label><p><em>Pip recommends</em><br>'+esc(recommendation)+'</p><button id=quick>Quick practice</button> <button data-room>Focus with Pip</button></details>'
 if(next&&!exam.length){
 const b=document.createElement('button')
 b.textContent='Later'
 b.onclick=()=>{ls.later54=JSON.stringify({[today]:[...(get('later54')[today]||[]),next.key]});render();$('optional').querySelector('details').open=true}
 $('optional').querySelector('details').append(b)
 }
 $('energy').value=energy
 $('energy').onchange=e=>{ls.energy=JSON.stringify({[today]:e.target.value});render();$('optional').querySelector('details').open=true}
 $('quick').textContent=energy==='Motivated'?'Mixed challenge':short?'One question':'Quick practice'
 $('quick').onclick=()=>{
 if(energy==='Motivated'&&!exam.length){window.classMix(all.filter(valid).map(x=>[0,10,21][x.m]+x.r));return}
 const x=exam.length?all.find(g=>exam.includes(g.m)&&!g.bonus):moments[0]||slots.find(valid)||all.find(valid)
 const k=(!exam.length&&next?.key)||(x?'W'+([0,10,21][x.m]+x.r):null)
 if(k&&window.practiceTopic)window.practiceTopic(k);else $('launch44').click()
 }
 const calendar=document.createElement('section')
 calendar.className='months55';calendar.innerHTML='<h2>Study timetable</h2>'
 const months=[...new Set([...Object.values(profile.done).map(s=>s.slice(0,10)),...scheduled.map(x=>x.date),...profile.modules.map(m=>profile.dates[m])].map(d=>d.slice(0,7)))].sort()
 for(const month of months){
 const d=new Date(month+'-01T12:00'),grid=document.createElement('div')
 grid.className='month'
 calendar.insertAdjacentHTML('beforeend','<h2>'+d.toLocaleDateString('en-GB',{month:'long',year:'numeric'})+'</h2>')
 grid.innerHTML='Mo Tu We Th Fr Sa Su'.split(' ').map(x=>'<small>'+x+'</small>').join('')
 for(let j=0;j<(d.getDay()+6)%7;j++)grid.append(document.createElement('span'))
 while(iso(d).startsWith(month)){
 const dt=iso(d),day=document.createElement('div'),events=scheduled.filter(x=>x.date===dt)
 day.textContent=d.getDate()
 day.dataset.date=dt
 for(const x of all.filter(t=>profile.done[t.id]?.startsWith(dt)))day.insertAdjacentHTML('beforeend','<small>✓ '+names[x.m]+'</small>')
 if(dt===today)day.className='today'
 for(const m of profile.modules.filter(m=>profile.dates[m]===dt))day.insertAdjacentHTML('beforeend','<small>'+names[m]+' '+esc(profile.examTimes?.[m]||'')+' exam</small>')
 for(const x of events)day.insertAdjacentHTML('beforeend','<button data-open="'+x.id+'" title="'+x.time+'">'+names[x.m]+'</button>')
 grid.append(day);d.setDate(d.getDate()+1)
 }
 const block=document.createElement('div')
 block.append(calendar.lastElementChild,grid)
 calendar.append(block)
 }
 $('dashboard').querySelector('.grid').after(calendar)
 const settings=document.createElement('section')
 settings.id='themes61'
 const upcoming=palette.find(([,l])=>l>level)
 const hint=upcoming?(thresholds[upcoming[1]-1]-total).toLocaleString('en-GB')+' XP to unlock '+upcoming[0]:'All themes unlocked'
 settings.innerHTML='<div class="themeHead"><h2>Themes and levels</h2><span>Level '+level+' · '+hint+'</span></div><div class="themeGrid"></div>'
 const grid61=settings.lastElementChild
 const icons61={
  locked:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2"/>',
  selected:'<path d="m5 12 5 5 9-10"/>'
 }
 function refreshThemes(){
  for(const button of grid61.children){
   const active=button.dataset.skin===document.body.dataset.skin
   const status=button.disabled?'locked':active?'selected':'available'
   button.setAttribute('aria-pressed',String(active))
   button.setAttribute('aria-label',button.dataset.skin+', '+status+', level '+button.dataset.level)
   button.querySelector('svg').innerHTML=icons61[status]||''
   button.querySelector('small').textContent=active?'Selected':button.disabled?'Level '+button.dataset.level:'Unlocked'
  }
 }
 for(const [name,min] of palette){
  const button=document.createElement('button')
  button.dataset.skin=name
  button.dataset.level=min
  button.disabled=level<min
  button.innerHTML='<span class="swatches" aria-hidden="true"><i></i><i></i><i></i></span><svg aria-hidden="true" viewBox="0 0 24 24"></svg><span>'+name+'</span><small></small>'
  button.onclick=()=>{
   if(button.disabled)return
   ls.skin=document.body.dataset.skin=name
   refreshThemes()
  }
  grid61.append(button)
 }
 refreshThemes()
 $('dashboard').append(settings)
}
// Resume weekly workbooks from the first unfinished teaching section.
function resumeWorkbook(doc,x,explicitJump=false){
 if(x.bonus||!/^\d\/Week_\d+_Revision_Guide\.html$/i.test(x.url))return
 const selectors=['input[data-complete]','input[data-section]','input.master-tick[data-save]']
 const ticks=[...doc.querySelectorAll(selectors[x.m])].filter(t=>t.closest('section[id],article[id]'))
 if(!ticks.length)return
 const key='@result'+x.m+'-'+x.r,prev=get(key),visited=prev.opened===true||Number(prev.total)>0||ticks.some(t=>t.checked)||Number(prev.attempts)>0
 // Preserve existing counters and sync this monotonic visit marker with ordinary workbook progress.
 if(prev.opened!==true)try{ls.setItem(key,JSON.stringify({...prev,opened:true}))}catch(e){if(studyBackup.isQuota(e))studyBackup.storageWarning(true)}
 // Explicit section links and notebook jumps always win.
 if(explicitJump||doc.location.hash||!visited)return
 const rows=ticks.map(t=>({t,section:t.closest('section[id],article[id]')}))
 // The introduction is the initial landing page, not a mandatory return stop.
 const first=rows[0],intro=/^start here\b/i.test(first.section.querySelector('h2,h3')?.textContent.trim()||'')
 const eligible=rows.filter((_,i)=>!intro||i!==0)
 const target=(eligible.find(r=>!r.t.checked)||eligible.at(-1)||first).section
 const nav=[...doc.querySelectorAll('aside nav a[href^="#"]')].find(a=>a.getAttribute('href')==='#'+target.id)
 if(nav)nav.click()
 else doc.defaultView.location.hash=target.id
 // Some weekly layouts display all lessons. Respect the section selection and scroll it into view.
 doc.defaultView.requestAnimationFrame(()=>{if(!target.hidden&&$('reader').open&&$('book').contentDocument===doc&&doc.location.hash==='#'+target.id)target.scrollIntoView({block:'start',behavior:'instant'})})
}
// Derive the Ethics aggregate from saved question identities, not ephemeral
// button colours. Latest independent answers remain distinct from first
// recorded answers and assisted activity. Legacy first-only records are
// retained conservatively, without guessing a wrong/assisted result.
function workbookResultStats(m,r,previous={},history=null){
 if(m!==2)return previous
 const week=r+1,late=r>=9,events=history||mastery2.history(),byQuestion=new Map()
 const getRow=id=>{if(!byQuestion.has(id))byQuestion.set(id,{seen:false,first:null,latest:null,assisted:0,legacyKnown:false,legacyUnknown:false});return byQuestion.get(id)}
 const identity=late?new RegExp('^workbook-mcq/2/'+week+'/lesson/([0-9]+)/item/([0-9]+)$'):new RegExp('^ethics-workbook/'+week+'/(case|coverage)/([0-9]+)/(?:field|item)/([0-9]+)$')
 for(const h of events){
  if(h.m!==2||h.r!==r||h.attempted===false||!h.verified||!mastery2.validEvidence(h))continue
  const match=identity.exec(String(h.canonical||h.key||''))
  if(!match)continue
  const row=getRow(late?match[1]+'/'+match[2]:(match[1]==='coverage'?'coverage/':'')+match[2]+'/'+match[3]);row.seen=true
  if(h.help){row.assisted++;continue}
  if(row.first===null)row.first=!!h.ok
  row.latest=!!h.ok
 }
 if(late){
  const prefix='@xp30/quiz/eth/'+week+'/'
  for(const k of Object.keys(ls)){
   if(!k.startsWith(prefix))continue
   const match=/^([0-9]+)\/([0-9]+)$/.exec(k.slice(prefix.length))
   if(!match)continue
   const row=getRow(match[1]+'/'+match[2]),v=ls.getItem(k)
   if(v==='10'){
    // The legacy key is an independent first-correct marker; it can predate
    // the stable events. Never let it replace a later independent result.
    row.first=true
    if(row.latest===null){row.latest=true;row.legacyKnown=true}
   }else if(v==='0'&&!row.seen){row.legacyUnknown=true}
  }
 }else{
  const legacy=get('surrey-ethics-workbook-3:'+week),byLegacy=new Map()
  for(const [k,v] of Object.entries(legacy.first||{})){
   const match=/^([FC]?)([0-9]+)_([0-9]+)$/.exec(k);if(!match||typeof v!=='boolean')continue
   const id=(match[1]==='C'?'coverage/':'')+match[2]+'/'+match[3],row=byLegacy.get(id)||{first:[],current:[]};row.first.push(v);byLegacy.set(id,row)
  }
  for(const [k,v] of Object.entries(legacy.q||{})){
   const match=/^([FC]?)([0-9]+)_([0-9]+)$/.exec(k);if(!match||typeof v?.ok!=='boolean')continue
   const id=(match[1]==='C'?'coverage/':'')+match[2]+'/'+match[3],row=byLegacy.get(id)||{first:[],current:[]};row.current.push(v.ok);byLegacy.set(id,row)
  }
  for(const [id,v] of byLegacy){
   const row=getRow(id)
   // Older records did not identify assisted attempts or chronological order
   // across equivalent section/cumulative questions. Use only unambiguous
   // outcomes when no stable attempt can establish the latest result.
   const unanimous=a=>a.length&&a.every(t=>t===a[0])?a[0]:null
   if(!row.seen){
    row.first=unanimous(v.first);row.latest=unanimous(v.current.length?v.current:v.first)
    row.legacyKnown=row.first!==null||row.latest!==null;row.legacyUnknown=row.latest===null
   }
  }
 }
 if(!byQuestion.size)return previous
 const rows=[...byQuestion.values()]
 return {...previous,right:rows.filter(x=>x.latest===true).length,attempts:rows.filter(x=>x.latest!==null).length,firstRight:rows.filter(x=>x.first===true).length,firstAttempts:rows.filter(x=>x.first!==null).length,assisted:rows.reduce((n,x)=>n+x.assisted,0),legacyUnknown:rows.filter(x=>x.legacyUnknown).length,legacyKnown:rows.filter(x=>x.legacyKnown).length}
}
function initSpace(){
 document.querySelectorAll('[data-pip]').forEach(b=>b.innerHTML=pet())
 befriendPip(document)
 const open=id=>$(id).showModal()
 document.addEventListener('click',e=>{
 if(e.target.closest('[data-room]'))open('studio')
 if(e.target.closest('[data-close]'))e.target.closest('dialog').close()
 if(e.target.closest('[data-import]'))$('restore').click()
 })
 $('help').onclick=()=>open('guide')
 $('lab44').onclose=()=>{if(profile&&$('setup').hidden)render()}
 $('book').onload=()=>{
 const doc=$('book').contentDocument
 if(!doc?.location||!$('reader').open)return
 const x=current&&doc.location.pathname.endsWith('/'+current.url)?current:[...guides(profile),...practiceSets().filter(t=>profile.modules.includes(t.m))].find(t=>doc.location.pathname.endsWith('/'+t.url))
 if(!x){$('finish').hidden=true;return}
 current=x
 growth.begin(x)
 readerTools(doc)
 $('finish').hidden=x.bonus&&!profile.extra?.some(g=>g.id===x.id)
 $('finish').textContent=profile.done[x.id]?'Undo completion':'Mark complete'
 selected87=''
 const remember87=()=>{const passage=doc.getSelection()?.toString().trim();if(passage)selected87=passage.slice(0,1200)}
 doc.addEventListener('selectionchange',remember87)
 doc.addEventListener('pointerdown',()=>{selected87=''},true)
 doc.addEventListener('pointerup',remember87,true)
 doc.addEventListener('keydown',e=>{if(e.key==='Escape')selected87=''})
 pipHelp.attach(doc,x)
 attachPip(doc,x)
 $('notes64').onclick=()=>studyTools.notebook()
 const explicitJump=studyTools.attach(doc,x)
 resumeWorkbook(doc,x,explicitJump)
 workbookObjectives.attach(doc,x)
 workbookFocus.attach(doc,x)
 paper98.attach(doc,x)
 examBank.attach(doc,x)
 if(x.bonus)return
 const check=(initial=false)=>{
 if(current!==x||!$('reader').open)return
 const ticks=[...doc.querySelectorAll(['input[data-complete]','input[data-section]','input.master-tick[data-save]'][x.m])]
 if(!ticks.length)return
 const {m,r}=x,d=doc
 let all=q=>[...d.querySelectorAll(q)],right=0,attempts=0
 if(m===0){for(let v of Object.values(JSON.parse(ls['fml-mcq-1-'+(r+1)]||'{}')))for(let item of v.items||[])if(item.pick!=null){attempts++;right+=Number(item.pick===item.correct)}}
 if(m===1){attempts=all('.studybox .question.answered').length;right=attempts-all('.studybox .question.answered .choice.wrong').length}
 const key='@result'+m+'-'+r
 const prev=get(key)
 const counts={...prev,done:ticks.filter(t=>t.checked).length,total:ticks.length,right:attempts?right:prev.right||0,attempts:attempts||prev.attempts||0}
 ls[key]=JSON.stringify(workbookResultStats(m,r,counts))
 stats57(m)
 if(initial)return
 const full=get('full'),ok=ticks.every(t=>t.checked)
 if(ok===!!full[x.id])return
 if(ok)full[x.id]=true;else delete full[x.id]
 ls.full=JSON.stringify(full)
 if(ok&&!profile.done[x.id])toggle(x.id);else render()
 $('finish').textContent=profile.done[x.id]?'Undo completion':'Mark complete'
 }
 if(x.m===2)check(true)
 doc.addEventListener('change',()=>setTimeout(check,100))
 doc.addEventListener('click',()=>setTimeout(check,120))
 }
 $('guide').insertAdjacentHTML('beforeend',' <button id=forget>Forget remembered questions</button>')
 $('forget').onclick=()=>{ls.removeItem('pipNotes');$('forget').textContent='Questions cleared'}
 $('reader').addEventListener('close',()=>{if(profile&&$('setup').hidden)render()})
 $('export').onclick=()=>studyBackup.exportBackup($('export'))
 $('restore').onchange=async()=>{await studyBackup.restoreFile($('restore').files[0]);$('restore').value=''}
 let duration=Math.min(120,Math.max(1,Math.floor(Number(ls.duration66)||25))),rest=false,left=duration*60,end=0,sessionId=null
 const newFocusId=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
 function readTimer(){
  try{
   const v=JSON.parse(ls.getItem(focusTimerKey)||'null')
   if(!v||!Number.isInteger(v.duration)||v.duration<1||v.duration>120||typeof v.rest!=='boolean'||!Number.isInteger(v.left)||v.left<0||v.left>7200||!Number.isFinite(v.end)||v.end<0||(v.sessionId!==null&&(typeof v.sessionId!=='string'||!/^[a-z0-9-]{1,100}$/i.test(v.sessionId))))return false
   ;({duration,rest,left,end,sessionId}=v);return true
  }catch{return false}
 }
 function persistTimer(){
  try{ls.setItem(focusTimerKey,JSON.stringify({duration,rest,left,end,sessionId}))}catch{notify('Timer state could not be saved on this device. Keep this tab open.')}
 }
 readTimer()
 $('phase').insertAdjacentHTML('afterend','<label>Focus minutes <input id=duration66 type=number min=1 max=120 step=1 style="width:6em"></label>')
 const minutes=$('duration66')
 minutes.value=duration
 minutes.onchange=()=>{
  if(minutes.value&&minutes.checkValidity()&&!end){duration=+minutes.value;ls.duration66=duration;if(!rest){left=duration*60;sessionId=null}persistTimer();tick()}
  else minutes.value=duration
 }
 const tick=()=>{
  if(end){
   left=Math.max(0,Math.ceil((end-Date.now())/1000))
   if(!left){
    // Do not consume a completed focus session while damaged learner data awaits recovery.
    if(!rest&&profileRecovery)return
    if(!rest&&profile){
     const id=sessionId||newFocusId(),key=focusEventPrefix+id
     try{
      if(ls.getItem(key)===null){ls.setItem(key,JSON.stringify({day:iso(new Date(end)),minutes:duration,at:end}));setTimeout(reconcile,0)}
      setTimeout(()=>{if(profile&&!profileRecovery&&$('setup').hidden)render()},0)
     }catch{notify('Focus minutes could not be saved. Free some browser storage and try again.');return}
    }
    end=0;rest=!rest;left=rest?300:duration*60;sessionId=null;persistTimer()
   }
  }
  $('minutes').textContent=focusMinutes(iso(new Date()))+' focus minutes today'
  minutes.disabled=!!end||(!rest&&left!==duration*60)
  if(document.activeElement!==minutes)minutes.value=duration
  $('phase').textContent=rest?'Break':'Focus'
  $('change').textContent=rest?'Back to focus':'Take a break'
  $('clock').textContent=$('miniClock').textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0')
  $('run').textContent=end?'Pause':'Start'
 }
 $('run').onclick=()=>{
  if(end){tick();if(end)end=0}
  else{if(!rest&&!sessionId)sessionId=newFocusId();end=Date.now()+left*1000}
  persistTimer();tick()
 }
 $('reset').onclick=()=>{end=0;left=rest?300:duration*60;sessionId=null;persistTimer();tick()}
 $('change').onclick=()=>{rest=!rest;$('reset').click()}
 window.addEventListener('storage',e=>{if(e.key===focusTimerKey){if(!readTimer()){rest=false;left=duration*60;end=0;sessionId=null}tick()}})
 tick();setInterval(tick,500)
 let pipCapability=null,pipCapabilitySeq=0
 const status=document.createElement('div');status.id='pipCapabilityStatus';status.className='pipCapabilityStatus';status.setAttribute('aria-live','polite')
 status.innerHTML='<p id="pipCapabilityText">Local tutor availability not checked.</p><button type="button" id="pipCapabilityRefresh">Check availability</button><button type="button" id="pipRemoveImage" hidden>Remove image</button>'
 $('tutor').querySelector('.pipActions').before(status)
 function updatePipLimit(){
  const image=!!$('vision').files.length
  const limit=image?(pipCapability?.visionQuestionLimit||800):(pipCapability?.textQuestionLimit||800)
  $('question').maxLength=limit
  $('pipRemoveImage').hidden=!image
 }
 async function refreshPipCapability(){
  if(!navigator.onLine){pipCapability={text:false,vision:false,textQuestionLimit:500,visionQuestionLimit:800};$('vision').disabled=true;$('visual87').disabled=true;$('pipCapabilityText').textContent='Offline: live Pip needs your Mac. Written workbook explanations are still available.';updatePipLimit();return}
  const seq=++pipCapabilitySeq
  $('pipCapabilityRefresh').disabled=true
  $('pipCapabilityText').textContent='Checking local tutor…'
  try{
   const caps=await api('/capabilities',{})
   if(seq!==pipCapabilitySeq)return
   if(typeof caps.text!=='boolean'||typeof caps.vision!=='boolean')throw Error()
   pipCapability=caps
   if(typeof offlineStudy!=='undefined')offlineStudy.connection(true)
   $('vision').disabled=!caps.vision
   $('visual87').disabled=!caps.vision||$('send').disabled
   const txt=caps.text?'Text available ('+caps.textBackend+', local) · '+caps.textQuestionLimit+' question characters; '+caps.textContextLimit+' context characters.':'Text tutor unavailable. Open the local tutor or set up Ollama.'
   const image=caps.vision?'Image tutor available.':'Image tutor unavailable. Start Ollama with the optional gemma3:4b model to attach a picture.'
   $('pipCapabilityText').textContent=txt+' '+image
   updatePipLimit()
  }catch{
   if(seq!==pipCapabilitySeq)return
   pipCapability=null;$('vision').disabled=false;$('visual87').disabled=false
   $('pipCapabilityText').textContent='Tutor status unavailable. Text uses the local service; image requires the optional local vision model. Reopen the updated app and check again.'
   updatePipLimit()
  }finally{if(seq===pipCapabilitySeq)$('pipCapabilityRefresh').disabled=false}
 }
 $('pipCapabilityRefresh').onclick=refreshPipCapability
 $('vision').addEventListener('change',updatePipLimit)
 $('pipRemoveImage').onclick=()=>{$('vision').value='';updatePipLimit()}
 let request87=0
 function pipBusy(busy){
  const head=$('tutor').querySelector('.pipHead')
  head.classList.toggle('thinking',busy)
  pipThought53(head.querySelector('[data-pip]'),busy)
  head.querySelector('h2').textContent=busy?'Pip is thinking…':'Ask Pip'
  $('tutor').querySelectorAll('.pipShortcuts button,#send').forEach(b=>b.disabled=busy)
  $('visual87').disabled=busy||pipCapability?.vision===false
  if(busy){
   $('tutor').querySelector('.pipShortcuts').open=false
   $('reply').textContent=''
   $('tutor').scrollTop=0
  }
 }
 $('tutor').addEventListener('close',()=>{request87++;pipBusy(false)})
 $('question').onkeydown=e=>{
  if(e.key!=='Enter'||e.shiftKey||e.isComposing||e.keyCode===229)return
  e.preventDefault()
  if(!e.repeat)$('send').click()
 }
 $('visual87').onclick=()=>{
  if($('send').disabled||pipCapability?.vision===false)return
  if(!$('vision').files.length){$('reply').textContent='Choose a picture first. You can also paste a screenshot into the question box.';$('vision').click();return}
  if(!$('question').value.trim())$('question').value='Explain the diagram. Identify the labels and axes, trace one example and explain what it shows. Say if anything is unreadable.'
  $('send').click()
 }
 $('question').onpaste=e=>{
  const file=[...e.clipboardData.files].find(f=>/^image\/(png|jpeg|webp)$/.test(f.type))
  if(!file)return
  if(pipCapability?.vision===false){e.preventDefault();$('reply').textContent='Image tutor is not available. Check the local vision model first.';return}
  e.preventDefault()
  const transfer=new DataTransfer();transfer.items.add(file);$('vision').files=transfer.files;updatePipLimit()
 }
 let selected87=''
 $('ask').onpointerdown=()=>{selected87=$('book').contentDocument?.getSelection()?.toString().trim()||selected87}
 $('ask').onclick=e=>{
 const doc=$('book').contentDocument
 $('ref').textContent=(selected87||doc?.getSelection()?.toString()||doc?.title||current.title).slice(0,1200)
 selected87=''
 $('reply').textContent='Ask a question using your local tutor. No cloud model is selected by Study Space.'
 $('vision').value='';$('remember').checked=false
 $('question').value='';open('tutor');$('tutor').scrollTop=0;$('question').focus();refreshPipCapability()
 }
 $('tutor').querySelectorAll('[data-prompt]').forEach(b=>b.onclick=()=>{
 if($('send').disabled)return
 $('question').value=b.dataset.prompt;$('send').click()
 })
 $('mark').onclick=()=>{
 if(!$('question').value.trim()&&!$('vision').files.length){$('reply').textContent='Enter your attempt or attach a photo first.';return}
 $('question').value='Review my attempt against the selected question. Give one strength, one correction and an example answer. Only estimate marks if a rubric is supplied. '+$('question').value
 $('send').click()
 }
 $('send').onclick=async()=>{
 if(!$('question').value.trim()&&!$('vision').files.length)return
 if($('vision').files.length&&pipCapability?.vision===false){$('reply').textContent='The image tutor is unavailable. Remove the image to ask a text question, or start the optional model.';return}
 updatePipLimit();if($('question').value.length>$('question').maxLength){$('reply').textContent='Please shorten your question to '+$('question').maxLength+' characters before sending.';return}
 if(typeof offlineStudy!=='undefined'&&offlineStudy.ready()&&!offlineStudy.canConnect()){ $('reply').textContent='Live Pip needs the Mac online. Use the written workbook explanations while offline, or check availability after reconnecting.';return }
 const seq87=++request87,topic87=current,ref87=$('ref').textContent
 pipBusy(true)
 try{
 const question=$('question').value||'Explain this image step by step.',image=await imageForPip($('vision').files[0])
 const context106=ref87+' '+question
 if(!image&&/cosine distance/i.test(context106)&&/cosine similarity/i.test(context106)&&/euclidean/i.test(context106)&&/table|compar|difference between/i.test(question)&&!/[0-9]/.test(question)){
  pipHelp.render($('reply'),String.raw`For x = (1, 0) and y = (1, 1)
| Measure | Formula | Result |
| --- | --- | --- |
| Euclidean distance | $\sqrt{\sum_i(x_i-y_i)^2}$ | $\sqrt{0^2+1^2}=1$ |
| Cosine similarity | $s=\frac{x\cdot y}{\lVert x\rVert\lVert y\rVert}$ | $1/\sqrt{2}\approx0.707$ |
| Cosine distance | $1-s$ | $1-1/\sqrt{2}\approx0.293$ |
Euclidean distance measures the straight-line gap. Cosine similarity compares direction. The usual cosine distance subtracts that similarity from 1. Both cosine measures require nonzero vectors.`)
 }else if(!image&&pipHelp.pixel.test(ref87)&&question.startsWith('Show a different worked example.')){
  pipHelp.pixels($('reply'))
 }else{
 const result=await api('/ask',{context:ref87+'\n'+contextFor(topic87),question,image})
 if(seq87!==request87)return
 pipHelp.render($('reply'),result.answer)
 }
 $('reply').scrollIntoView({block:'start'})
 if($('remember').checked&&current){const notes=get('pipNotes');notes[current.id]=question.slice(0,400);ls.pipNotes=JSON.stringify(notes)}
 }catch{if(seq87!==request87)return;$('reply').textContent=$('vision').files.length?'The image tutor could not answer. Check the optional local vision model or remove the image.':'The local text tutor could not answer. Check availability or reopen Study Space. Your revision material remains available.'}
 finally{if(seq87===request87){pipBusy(false)}}
 }
}
