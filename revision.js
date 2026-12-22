// All dates are local calendar days, including when studying across midnight.
const dayNo=d=>Date.parse(d)/86400000
const weekName=(m,r)=>'Week '+(r+(m===1?0:1))
function panel(title,content){
 const box=$('revision')
 box.ontouchstart=box.ontouchend=null
 box.innerHTML='<header><h2>'+esc(title)+'</h2><button data-close>Close</button></header>'+content
 study97.calculator(box)
 if(!box.open)box.showModal()
 box.scrollTop=0
 return box
}
function recap(m,r=-1){
 const list=revisionData.summaries[m]
 const html=list.map(([title,idea,rule,detail,q,a],i)=>r>=0&&i!==r?'':`
 <article><em>${weekName(m,i)}</em><h3>${esc(title)}</h3><p>${esc(idea)}</p><p><b>${esc(rule)}</b></p>
 <p>${esc(detail)}</p>${study97.summary(m,i)}<details><summary>${esc(q)}</summary>${esc(a)}</details>
 ${r<0?'<button data-week="'+i+'">Review '+weekName(m,i)+'</button>':
 '<button id=fullBook>Open full guide</button>'}</article>`).join('')
 const box=panel(names[m]+' · Exam day recap',`<p>${pretty(profile.dates[m])} · ${esc(profile.examTimes?.[m]||'')} ${m===2?' · Covers weeks 1–11':''}</p>
 <select aria-label="Recap week" id=scanWeek><option value="-1">All weeks · one-hour recap</option>${list.map(([title],i)=>'<option value="'+i+'">'+weekName(m,i)+' · '+esc(title)+'</option>').join('')}</select>
 <p>Spend ${m===0?5:4} minutes per week. Use the remaining ${m===0?10:16} minutes to retry the checks you found hardest.</p>${html}${r>=0?'<button data-week="-1">All weeks</button> '+(r?'<button data-week="'+(r-1)+'">Previous</button> ':'')+(r+1<list.length?'<button data-week="'+(r+1)+'">Next week →</button>':''):''}`)
 $('scanWeek').value=r
 $('scanWeek').onchange=e=>recap(m,+e.target.value)
 box.querySelectorAll('[data-week]').forEach(b=>b.onclick=()=>recap(m,+b.dataset.week))
 if(r>=0)$('fullBook').onclick=()=>{box.close();document.querySelector('#library55 [data-open="'+m+'-'+r+'"]').click()}
}
function recalls(){
 return Object.keys(ls).filter(k=>k.startsWith('@bite/')||k.startsWith('recall53/')).map(k=>get(k))
 .sort((a,b)=>a.at-b.at)
}
function recallXP(){return Object.keys(ls).filter(k=>k.startsWith('recall53/')&&get(k).ok).length*10}
function streak(today){
 const days=new Set(recalls().map(h=>dayNo(iso(new Date(h.at)))))
 let n=0,i=dayNo(today)
 if(!days.has(i))i--
 while(days.has(i--))n++
 return n
}
function feed(count=5,module=-1,only=null){
 const today=iso(new Date()),history=recalls()
 const eve=profile.modules.filter(m=>dayNo(profile.dates[m])-dayNo(today)===1)
 const latest=new Map(history.map(h=>[h.id,h]))
 const rotation='quickRotation/'+(only?'review':module)
 const seen=new Set(get(rotation,[]))
 const last=get('quickLast',-1)
 // IDs 0–31 are the original weekly cards, also used by adaptive revision.
 const cards=[]
 revisionData.cards.concat(revisionData.quick).forEach(([q,a,b,why],id)=>{
  const week=id<32?id:Math.floor((id-32)/19)
  const m=week<10?0:week<21?1:2,r=week-[0,10,21][m]
  if(!profile.modules.includes(m)||only&&!only.includes(week))return
  if(module===-2?!profile.done[m+'-'+r]:module>=0&&module!==m)return
  const old=latest.get(id)
  const age=old?dayNo(today)-dayNo(iso(new Date(old.at))):99
  // Light weighting keeps today's topics in the mix without monopolising it.
  const score=Math.random()+(eve.includes(m) ? 0.15:0)+(old&&!old.ok ? 0.1:0)+
   (scheduled.some(x=>x.date===today&&x.id===m+'-'+r) ? 0.08:0)-(age===0 ? 0.25:0)
  cards.push({m,r,q,a,b,why,id,score,age})
 })
 if(cards.length&&cards.every(c=>seen.has(c.id)))seen.clear()
 cards.sort((a,b)=>Number(seen.has(a.id))-Number(seen.has(b.id))||
  Number(a.id===last)-Number(b.id===last)||b.score-a.score)
 const menu=`<select id=subject53 aria-label="Recall subject"><option value="-1">All my modules</option><option value="-2">Covered topics</option>${profile.modules.map(m=>'<option value="'+m+'">'+names[m]+'</option>').join('')}</select>`
 if(!cards.length){
  panel('Revision feed',menu+'<p>Complete a workbook to practise its topics here, or choose another filter.</p>')
  $('subject53').value=module
  $('subject53').onchange=e=>feed(count,+e.target.value)
  return
 }
 let limit=Math.min(count,cards.length)
 function draw(i){
  const c=cards[i],opts=Math.random()<.5?[c.a,c.b]:[c.b,c.a]
  if(seen.has(c.id))seen.clear()
  seen.add(c.id)
  ls[rotation]=JSON.stringify([...seen])
  ls.quickLast=String(c.id)
  const box=panel('Revision feed · '+(i+1)+' / '+limit,`${menu}
  <article><em>${names[c.m]} · ${weekName(c.m,c.r)}</em><h3>${esc(c.q)}</h3>
  ${opts.map((s,j)=>'<button class=choice53 data-choice="'+j+'">'+esc(s)+'</button>').join('')}
  <p id=feedback53 role=status>${c.age?'First try today · 10 XP for a correct answer':'Practice only · already attempted today'}</p>
  <button id=next53 disabled>${i+1===limit?'Finish':'Next card →'}</button> <button id=review53>Review week</button> <button id=lesson54>Read lesson</button></article>`)
  if(only)$('subject53').hidden=true
 $('subject53').value=module
  $('subject53').onchange=e=>feed(count,+e.target.value)
  $('lesson54').onclick=()=>{box.close();document.querySelector('#library55 [data-open="'+c.m+'-'+c.r+'"]').click()}
  let startY
  box.ontouchstart=e=>{startY=e.touches[0].clientY}
  box.ontouchend=e=>{if(startY-e.changedTouches[0].clientY>65&&box.scrollHeight<=box.clientHeight+1)$('next53')?.click()}
  $('review53').onclick=()=>recap(c.m,c.r)
  box.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{
   box.querySelectorAll('[data-choice]').forEach(v=>v.disabled=true)
   const ok=opts[b.dataset.choice]===c.a,day=iso(new Date())
   const fresh=!recalls().some(x=>x.id===c.id&&iso(new Date(x.at))===day)
   if(fresh)ls['recall53/'+day+'/'+c.id]=JSON.stringify({id:c.id,at:Date.now(),ok})
   $('feedback53').textContent=(ok?(fresh?'Correct · +10 XP. ':'Correct. '):'Answer — '+c.a+'. ')+c.why
   b.classList.add(ok?'yes67':'no67')
   b.prepend(ok?'✓ ':'✕ ')
   b.append(' · Your answer')
   learning66.log(c.m,c.r,'feed'+c.id,ok,'Recall')
   if(i+1===limit&&limit<cards.length){
    const more=document.createElement('button')
    more.textContent='Another question →'
    more.onclick=()=>{limit++;draw(i+1)}
    $('next53').after(more)
   }
   $('next53').disabled=false
   render();reconcile()
  })
  $('next53').onclick=()=>i+1===limit?box.close():draw(i+1)
 }
 draw(0)
}
function forecast(today,earned,remaining,planSlots=scheduled){
 const full=get('full'),rows=[],dates=new Set(),activity=new Map()
 for(const k of Object.keys(ls))if(k.startsWith('@xp30/quiz/')&&!k.endsWith('/bonus')){
  const id=k.slice(11,k.lastIndexOf('/'))
  activity.set(id,(activity.get(id)||0)+1)
 }
 let available=0,future=0
 for(const x of planSlots){
  const groups=x.bonus?[]:revisionData.groups[x.m+'/'+x.r]||[]
  const left=groups.reduce((n,[id,size])=>n+Math.max(0,size-(activity.get(id)||0)),0)
  const value=25+(!x.bonus&&!full[x.id]?100:0)+10*Math.floor(.375*left)
  dates.add(x.date)
  if(x.date===today){
   available+=value
   rows.push(names[x.m]+' · '+(x.bonus?x.title:weekName(x.m,x.r)+' · '+left+' unanswered')+' · ~'+value+' XP left')
  }else future+=value
 }
 const capacity=earned+available,pace=5*Math.round((remaining+earned)*capacity/Math.max(1,capacity+future)/5)
 return {target:Math.min(capacity,Math.max(earned,pace)),rows,short:Math.max(0,remaining-available-future),days:dates.size}
}
function revisionUI(all,today,queue){
 const earned=Math.max(0,xp()-get('baseline').value)
 const remaining=Math.max(0,Math.round(thresholds31.at(-1)*profile.modules.reduce((n,m)=>n+[.16,.39,.45][m],0))-xp())
 const f=forecast(today,earned,remaining)
 const coach=$('coach')
 const pace=!remaining?'Level 25 reached':f.short?'Estimated gap of '+f.short+' XP. Try daily recall or more first attempts.':'On track for level 25 at the estimated pace.'
 coach.insertAdjacentHTML('beforeend',`<div class="bar53"><button class=primary id=one53>Quick practice</button><button id=exam97>Exam-style practice</button><button id=stats97>Revision insights</button><button id=tools99>Revision tools</button></div>
 <div class=xp55><strong>Daily XP goal · ${earned} / ${f.target} XP</strong> · ${pace} <p>${remaining} XP to level 25 · ${f.days} scheduled days left</p>
 ${f.rows.map(t=>'<p>'+esc(t)+'</p>').join('')}<small>25 XP per session, 100 for completing all workbook sections and 10 per correct first try. Estimates assume you try half the unanswered questions at 75% accuracy. Bonuses and recall are extra. The target adapts to remaining work.</small></div>`)
 $('stats97').onclick=()=>growth.insights(profile.modules[0])
 $('exam97').onclick=()=>examBank.open()
 $('one53').onclick=()=>feed(1)
 $('tools99').onclick=()=>tools99()
 document.querySelectorAll('#dashboard .grid section').forEach((card,i)=>{
  const b=document.createElement('button');b.textContent='Exam day recap';b.className='recap53'
  b.onclick=()=>recap(profile.modules[i]);card.append(b)
 })
 const agenda=document.querySelector('#dashboard section h2')
 if(agenda){
 const pending=scheduled.filter(s=>s.date===today)
 if(pending.length){
 const defer=document.createElement('button')
 defer.textContent='Move today’s remaining slots'
 defer.onclick=()=>{workload();$('work53').querySelectorAll('[type=time]').forEach(t=>t.value='');$('work53').requestSubmit()}
 $('optional').querySelector('details').append(defer)
 }
 const adjust=document.createElement('button')
 adjust.textContent='Adjust workload';adjust.onclick=()=>workload()
 agenda.append(' ',adjust)
 }
 enableDrag()
}
function attachPip(doc,x){
 if(!doc.body||x.url.endsWith('.pdf'))return
 function add(p){
  if(p.querySelector('.pip53'))return
  const b=doc.createElement('button');b.className='pip53';b.type='button';b.textContent='Ask Pip to explain each step'
  const out=doc.createElement('div');out.setAttribute('role','status');out.style.cssText='white-space:pre-wrap;line-height:1.65;margin-top:12px'
  b.onclick=async()=>{
   const context=p.cloneNode(true)
   context.querySelectorAll('.pip53,[role=status]').forEach(n=>n.remove())
   b.disabled=true
   out.innerHTML='<span class="pipThinking" style="display:inline-block;width:50px;vertical-align:middle">'+pet(xp())+'</span> Pip is thinking…'
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)out.firstChild.animate([{transform:'rotate(-7deg)'},{transform:'rotate(7deg)'}],{duration:650,direction:'alternate',iterations:Infinity})
   try{
    if(pipHelp.pixel.test(context.querySelector('.whyPrompt')?.textContent||'')){pipHelp.pixels(out);return}
    const reply=await api('/ask',{context:x.title+' '+context.textContent.trim().slice(0,2200),question:'Give a concise model answer, then explain each step, defining every symbol and tracing each value. Explain why and check the result. Do not repeat these instructions.'})
    pipHelp.render(out,reply.answer)
   }catch{out.textContent='Pip could not connect. Check your local tutor. The written walkthrough is still available.'}
   finally{b.disabled=false}
  }
  p.append(b,out)
 }
 const scan=n=>{
  if(n.nodeType!==1)return
  if(n.matches('.whyPanel'))add(n)
  n.querySelectorAll('.whyPanel').forEach(add)
 }
 scan(doc.body)
 const obs=new MutationObserver(list=>list.forEach(change=>change.addedNodes.forEach(scan)))
 obs.observe(doc.body,{childList:true,subtree:true})
 doc.defaultView.addEventListener('pagehide',()=>obs.disconnect(),{once:true})
}
function initRevision(){
 const light=document.createElement('button')
 const setLight=()=>{document.body.classList.toggle('light53',ls.light53==='yes');light.textContent=ls.light53==='yes'?'Dark mode':'Light mode'}
 light.onclick=()=>{ls.light53=ls.light53==='yes'?'no':'yes';setLight()}
 $('guide').append(light);setLight()
 $('planner').onclick=()=>planner()
 $('help54').oninput=()=>{
 const term=$('help54').value.toLowerCase().trim()
 let count=0
 for(const el of $('guide').querySelectorAll(':scope > p:not(#none54),:scope > div,:scope > button:not([data-close])')){
 el.hidden=(el.id==='pairing'&&!localPC)||!el.textContent.toLowerCase().includes(term)
 if(!el.hidden)count++
 }
 $('none54').hidden=count!==0
 }
 $('dim').onclick=()=>{
  const dim=$('book').classList.toggle('dim53')
  $('dim').setAttribute('aria-pressed',dim);$('dim').textContent=dim?'Brighten':'Dim'
 }
 $('guide').insertAdjacentHTML('beforeend','<p>Sidebar · In guides with a side menu, select Sidebar in the workbook toolbar to hide or show the lesson list.</p><p>Revision feed · Swipe up after answering, or press Next. Read lesson opens the linked workbook. Later hides a practice suggestion for today.</p><p>Calendar reminders · Import the ICS download into your calendar. Import PDF stores private papers on the computer. Keep a separate copy of each paper.</p><p>Sync · Wait for Synced before switching devices. The computer works offline while its launcher is running. The phone needs a connection to that computer.</p><p>Use Timetable to move sessions, import a PDF or download reminders. Open Exam day recap on a module card. Revision feed prioritises missed cards and today’s lessons. Open an answer to see its walkthrough and ask Pip about the steps.</p>')
}

function readerTools(doc){
 const nav=doc?.querySelector('aside.sidebar,main>aside:first-child:has(nav)')
 const b=$('side53')
 b.hidden=!nav
 if(!nav)return
 nav.classList.add('readerNav')
 nav.parentElement.classList.add('readerLayout')
 const style=doc.createElement('style')
 style.textContent='@media screen{body.closed .readerNav{display:none!important}body.closed .content{margin-left:0!important}body.closed .readerLayout{grid-template-columns:minmax(0,1fr)!important}}'
 doc.head.append(style)
 const show=hidden=>{
  doc.body.classList.toggle('closed',hidden)
  b.setAttribute('aria-expanded',String(!hidden))
  b.title=hidden?'Show sidebar':'Hide sidebar'
 }
 show(JSON.parse(sessionStorage.getItem('side53'))??innerWidth<760)
 b.onclick=()=>{
  const hide=!doc.body.classList.contains('closed')
  show(hide);sessionStorage.setItem('side53',JSON.stringify(hide))
  if(!hide&&innerWidth<760)nav.scrollIntoView()
 }
}
