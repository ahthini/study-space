const ranges=['55–75 75–100 60–85 70–95 60–80 65–90 70–95 80–105 100–135 110–150','75–105 60–85 65–90 60–85 70–95 75–100 105–140 90–120 80–110 85–115 95–125','55–80 65–90 60–85 65–90 55–75 60–85 55–80 60–85 55–80 35–50 40–55']
const timesFor=x=>x.bonus?'60–90':ranges[x.m].split(' ')[x.r]
const palette=[['Midnight',1],['Forest',5],['Ocean',10],['Plum',15],['Sunset',20],['Final glow',25]]
const ls=localStorage
const get=(k,f={})=>JSON.parse(ls.getItem(k)||'null')??f
function xp(){
 return recallXP()+(profile.carryXP||0)+Object.keys(ls).filter(k=>k.startsWith('@xp30/quiz/')).reduce((n,k)=>n+(Number(ls[k])||0),0)+25*Object.keys(profile.done).length+100*Object.keys(get('full')).length
}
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
 const reviews=all.filter(valid).flatMap(x=>['W','N'].map(t=>{const key=t+([0,10,21][x.m]+x.r);return {...x,key,...get('@lab44/'+key)}})).filter(x=>x.due<=Date.parse(today)/86400000).sort((a,b)=>Number(!!b.miss)-Number(!!a.miss)||a.due-b.due)
 const percent=goalXP?Math.min(100,Math.round(100*earned/goalXP)):0
 const focus=get('focus')[today]||0
 $('coach').innerHTML='<div class=hero><button data-pip aria-label="Say hello to Pip">'+pet(total)+'</button><div class=grow><em>Level '+level+' · '+ranks31[level-1]+'</em><progress value="'+(total-thresholds[level-1])+'" max="'+((thresholds[level]||total+1)-thresholds[level-1])+'"></progress><small>'+total+' XP · '+(level===25?'Top level':(thresholds[level]-total)+' XP to the next level')+' · '+focus+' min focused</small><small style="display:block">Today · '+earned+' XP'+(goalXP?' / '+goalXP+' XP daily goal':'')+'</small></div><div class=ring style="--fill:'+percent+'%"><b>'+percent+'%</b></div></div>'
 befriendButton($('coach').querySelector('button'))
 if(level>prior)$('coach').querySelector('button').click()
 const goal=completed[0]||slots[0]
 const moments=completed.filter(valid)
 const next=reviews.find(x=>!get('later54')[today]?.includes(x.key))
 const energy=get('energy',{})[today]||'Normal'
 const short=energy==='Low'
 const recommendation=exam.length?'Exam day · '+exam.map(m=>names[m]).join(' + ')+'. Use the library for a short recap.':next?(next.miss?'Retry a missed question':'A review is due')+' · '+names[next.m]+' · '+next.title:short?'Try one short question, then take a break.':slots.length?'Start with '+names[slots[0].m]+' · '+slots[0].title:goal?'Your planned work is done. Take a break.':'No tasks due. Pick a guide if you feel like studying.'
 $('optional').innerHTML='<details><summary>Optional practice · '+reviews.length+' due</summary><label>Energy <select id="energy"><option>Low</option><option>Normal</option><option>Motivated</option></select></label><p><em>Pip recommends</em><br>'+esc(recommendation)+'</p><button id=quick>Quick practice</button> <button data-room>Focus with Pip</button></details>'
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
 settings.innerHTML='<h2>Themes and levels</h2>'+palette.map(([s,l])=>'<button data-skin="'+s+'" '+(level<l?'disabled':'')+'>'+s+' · '+l+'</button>').join(' ')+'<p>Level targets adapt to your chosen modules. Quiz XP stays with your profile.</p>'
 settings.onclick=e=>{if(e.target.dataset.skin)ls.skin=document.body.dataset.skin=e.target.dataset.skin}
 $('dashboard').append(settings)
}
function befriendButton(b){b.onclick=()=>{const s=b.querySelector('svg');s.classList.remove('cheer');void s.offsetWidth;s.classList.add('cheer')}}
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
 if(!doc)return
 const x=current&&doc.location.pathname.endsWith('/'+current.url)?current:guides(profile).find(t=>doc.location.pathname.endsWith('/'+t.url))
 if(!x)return
 current=x
 readerTools(doc)
 $('finish').hidden=x.bonus&&!profile.extra?.some(g=>g.id===x.id)
 $('finish').textContent=profile.done[x.id]?'Undo completion':'Mark complete'
 attachPip(doc,x)
 if(x.bonus)return
 const check=()=>{
 const ticks=[...doc.querySelectorAll(['input[data-complete]','input[data-section]','input.master-tick[data-save]'][x.m])]
 if(!ticks.length)return
 const full=get('full'),ok=ticks.every(t=>t.checked)
 if(ok===!!full[x.id])return
 if(ok)full[x.id]=true;else delete full[x.id]
 ls.full=JSON.stringify(full)
 if(ok&&!profile.done[x.id])toggle(x.id);else render()
 $('finish').textContent=profile.done[x.id]?'Undo completion':'Mark complete'
 }
 doc.addEventListener('change',()=>setTimeout(check,100))
 doc.addEventListener('click',()=>setTimeout(check,120))
 }
 $('guide').insertAdjacentHTML('beforeend',' <button id=forget>Forget remembered questions</button>')
 $('forget').onclick=()=>{ls.removeItem('pipNotes');$('forget').textContent='Questions cleared'}
 $('reader').addEventListener('close',()=>{if(profile&&$('setup').hidden)render()})
 $('export').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'study-space-1',values:snapshot()})],{type:'application/json'}))
 a.download='study-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 $('restore').onchange=async()=>{
 try{
 const {format,values}=JSON.parse(await $('restore').files[0].text())
 const p=JSON.parse(values[store])
 if(format!=='study-space-1'||!p.modules.length||!p.modules.every(m=>[0,1,2].includes(m))||!Object.values(values).every(x=>typeof x==='string'))throw Error()
 if(!confirm('Replace this browser’s Study Space data? Only load a backup you created yourself.'))return
 const old={...ls}
 try{ls.clear();if(old[marker])ls[marker]=old[marker];for(const [k,v] of Object.entries(values))ls.setItem(k,v)}catch(err){ls.clear();if(old[marker])ls[marker]=old[marker];for(const [k,v] of Object.entries(old))ls.setItem(k,v);throw err}
 location.reload()
 }catch{alert('Unable to restore this backup.')}
 }
 let rest=false,left=1500,end=0
 const tick=()=>{
 if(end){
 left=Math.max(0,Math.ceil((end-Date.now())/1000))
 if(!left){
 if(!rest){const a=get('focus'),day=iso(new Date());a[day]=(a[day]||0)+25;ls.focus=JSON.stringify(a);render()}
 end=0;rest=!rest;left=rest?300:1500
 }
 }
 $('minutes').textContent=(get('focus')[iso(new Date())]||0)+' focus minutes today'
 $('phase').textContent=rest?'Break':'Focus'
 $('change').textContent=rest?'Back to focus':'Take a break'
 $('clock').textContent=$('miniClock').textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0')
 $('run').textContent=end?'Pause':'Start'
 }
 $('run').onclick=()=>{end=end?0:Date.now()+left*1000;tick()}
 $('reset').onclick=()=>{end=0;left=rest?300:1500;tick()}
 $('change').onclick=()=>{rest=!rest;$('reset').click()}
 tick();setInterval(tick,500)
 $('ask').onclick=()=>{
 const doc=$('book').contentDocument
 $('ref').textContent=(doc?.getSelection()?.toString()||doc?.title||current.title).slice(0,1200)
 $('reply').textContent='Uses your own local Ollama model. See How to for setup.'
 $('vision').value='';$('remember').checked=false
 $('question').value='';open('tutor')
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
 $('reply').classList.add('thinking');$('send').disabled=true;$('reply').innerHTML=pet(xp())+' Pip is thinking…'
 try{
 const question=$('question').value||'Explain this image step by step.',image=await imageForPip($('vision').files[0])
 const result=await api('/ask',{context:contextFor(current)+'\n'+$('ref').textContent,question,image})
 $('reply').textContent=result.answer.replaceAll('**','')
 if($('remember').checked&&current){const notes=get('pipNotes');notes[current.id]=question.slice(0,400);ls.pipNotes=JSON.stringify(notes)}
 }catch{$('reply').textContent='Check the image and local model. Text needs qwen2.5:1.5b and Vision needs gemma3:4b. Open from the launcher to connect.'}
 finally{$('reply').classList.remove('thinking');$('send').disabled=false}
 }
}
