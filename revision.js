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
// Reveal the answer visually and in text; never called for unsubmitted timed mocks.
function markChoices(buttons,selected,correct,valueOf=b=>b.textContent){
 for(const b of buttons){
  const value=valueOf(b),right=value===correct,picked=value===selected
  b.disabled=true
  b.classList.toggle('yes67',right)
  b.classList.toggle('no67',picked&&!right)
  if(right)b.textContent='✓ '+value+(picked?' · Your answer':' · Correct answer')
  else if(picked)b.textContent='✕ '+value+' · Your answer'
  else b.textContent=value
 }
}
function answerFeedback(answer,reason,ok,earned=0){
 const a=String(answer).trim(),why=String(reason||'').trim()
 const lead=ok?'Correct.'+(earned?' +'+earned+' XP.':''):'Not quite. The correct option is highlighted.'
 // An earlier bank used a literal repeat as feedback; omit only exact repetitions.
 const norm=x=>String(x).replace(/[.!?]+$/,'').trim().toLowerCase()
 const explanation=norm(why)===norm(a)||norm(why.replace(/^Key distinction:\s*/i,''))===norm(a)?'':why
 return lead+(explanation?' '+explanation:'')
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
 revisionData.cards.concat(revisionData.quick).forEach(([q,a,b,why,third],id)=>{
  const week=id<32?id:Math.floor((id-32)/19)
  const m=week<10?0:week<21?1:2,r=week-[0,10,21][m]
  if(!profile.modules.includes(m)||only&&!only.includes(week))return
  if(module===-2?!profile.done[m+'-'+r]:module>=0&&module!==m)return
  const old=latest.get(id)
  const age=old?dayNo(today)-dayNo(iso(new Date(old.at))):99
  // Light weighting keeps today's topics in the mix without monopolising it.
  const score=Math.random()+(eve.includes(m) ? 0.15:0)+(old&&!old.ok ? 0.1:0)+
   (scheduled.some(x=>x.date===today&&x.id===m+'-'+r) ? 0.08:0)-(age===0 ? 0.25:0)
  cards.push({m,r,q,a,b,why,third,id,score,age})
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
  const c=cards[i],opts=[c.a,c.b,...(c.third?[c.third]:[])]
  for(let k=opts.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[opts[k],opts[j]]=[opts[j],opts[k]]}
  if(seen.has(c.id))seen.clear()
  seen.add(c.id)
  ls[rotation]=JSON.stringify([...seen])
  ls.quickLast=String(c.id)
  const box=panel('Revision feed · '+(i+1)+' / '+limit,`${menu}
  <article><em>${names[c.m]} · ${weekName(c.m,c.r)}</em><h3>${esc(c.q)}</h3>
  ${opts.map((s,j)=>'<button class=choice53 data-choice="'+j+'">'+esc(s)+'</button>').join('')}
  <p id=feedback53 role=status>Foundation · first independent success 5 XP; eligible delayed recovery 15 XP</p>
  <div class=feedActions53><button id=next53 disabled>${i+1===limit?'Finish':'Next card →'}</button><button id=review53>Review week</button><button id=lesson54>Read lesson</button></div></article>`)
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
   mastery2.ensure()
   const ok=opts[b.dataset.choice]===c.a,day=iso(new Date())
   const fresh=!recalls().some(x=>x.id===c.id&&iso(new Date(x.at))===day)
   if(fresh)ls['recall53/'+day+'/'+c.id]=JSON.stringify({id:c.id,at:Date.now(),ok})
   const earned=learning66.log(c.m,c.r,'feed'+c.id,ok,'Recall',false,{difficulty:'Foundation',verified:true,source:'Recall'})
   $('feedback53').textContent=answerFeedback(c.a,c.why,ok,earned)
   markChoices(box.querySelectorAll('[data-choice]'),opts[b.dataset.choice],c.a,v=>opts[v.dataset.choice])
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
  const value=10+5*Math.floor(.375*left)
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
 const pace=!remaining?'Level 25 reached · keep your mastery fresh.':'XP is a study motivator. Prioritise independent answers, delayed recovery and exam readiness over reaching level 25 by a date.'
 coach.insertAdjacentHTML('beforeend',`<div class="bar53"><button class=primary id=one53>Quick practice</button><button id=exam97>Exam-style practice</button><button id=stats97>Revision insights</button><button id=tools99>Revision tools</button></div>
 <div class=xp55><strong>Daily XP goal · ${earned} / ${f.target} XP</strong> · ${pace} <p>${remaining} XP to level 25 · ${f.days} scheduled days left</p>
 ${f.rows.map(t=>'<p>'+esc(t)+'</p>').join('')}<small>10 XP per first completed session; first independent correct answers earn 5/10/20 XP by difficulty. Delayed mistake recovery: 15 XP; exam-ready topic: 30 XP; qualifying reviewed mock: 50 XP. Estimate uses remaining foundation opportunities only; XP does not predict exam marks.</small></div>`)
 learningPath2.install()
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
// Visual thinking state shared by inline workbook help and the Ask Pip dialog.
function pipThought53(host,busy){
 if(!host)return
 const doc=host.ownerDocument
 if(!doc.getElementById('pipThoughtStyle53')){
  const style=doc.createElement('style');style.id='pipThoughtStyle53'
  style.textContent=`
   .pipThoughtActive53{position:relative!important;display:inline-flex!important;align-items:flex-end!important;justify-content:flex-start!important;width:68px!important;height:62px!important;flex:0 0 68px!important;vertical-align:middle;overflow:visible!important}
   .pipThoughtActive53 .pipFace{width:48px!important;height:48px!important;display:block!important;flex:none}
   .pipClouds53{position:absolute;inset:0;pointer-events:none;overflow:visible;z-index:2}
   .pipClouds53 span{position:absolute;display:block;border-radius:50%;background:#d5fff1;border:1px solid #387c72;box-shadow:0 0 0 1px #b9eddd44;opacity:.9;animation:pipFloatCloud53 1.8s ease-in-out infinite}
   .pipClouds53 span:nth-child(1){width:7px;height:7px;left:39px;top:26px;animation-delay:0s}
   .pipClouds53 span:nth-child(2){width:12px;height:12px;left:47px;top:14px;animation-delay:.18s}
   .pipClouds53 span:nth-child(3){width:19px;height:14px;left:49px;top:0;animation-delay:.36s;box-shadow:0 0 0 1px #b9eddd44,5px 1px 0 -2px #d5fff1}
   .pipThinkingLine53{display:flex;align-items:center;gap:10px;min-height:62px;line-height:1.35;font-weight:600}
   @keyframes pipFloatCloud53{0%,100%{opacity:.55;transform:translateY(2px) scale(.88)}50%{opacity:1;transform:translateY(-4px) scale(1.12)}}
   @media(prefers-reduced-motion:reduce){.pipClouds53 span{animation:none!important;opacity:1;transform:none}}
  `;doc.head.append(style)
 }
 host.classList.toggle('pipThoughtActive53',busy)
 let clouds=host.querySelector(':scope>.pipClouds53')
 if(busy&&!clouds){
  clouds=doc.createElement('span');clouds.className='pipClouds53';clouds.setAttribute('aria-hidden','true')
  for(let i=0;i<3;i++)clouds.append(doc.createElement('span'))
  host.append(clouds)
 }else if(!busy)clouds?.remove()
}
function pipStepAnswer53(panel){
 const steps=[...panel.querySelectorAll(':scope>.whyStep,:scope>p')].filter(x=>x.classList.contains('whyStep')||/^\s*Step\s+\d+/i.test(x.textContent))
 const work=panel.querySelectorAll('.whyWork>li')
 const q=panel.querySelector('.whyPrompt')?.textContent||''
 const answer=panel.querySelector('.model24,.whyResult')
 const calculation=/\b(calculate|compute|evaluate|derive|solve|multiply|divide|subtract|add|how (?:many|far|much)|find (?:the |a )?(?:value|distance|area|probability|output|result|gradient|rate)|new address)\b/i.test(q)
 const answerText=answer?.textContent||''
 const combined=[answerText,...steps.map(x=>x.textContent)].join(' ')
 const numericWork=/[0-9]\s*[+×÷−*/]\s*[-−]?[0-9]/.test(combined)&&combined.includes('=')
 const explicitProcedure=steps.filter(x=>/^Step\s+\d+/i.test(x.textContent)&&/\b(find|calculate|compute|substitute|evaluate|derive|solve|update|multiply|divide|subtract|add|measure|recover|apply|transform|trace the example values|put the values)\b/i.test(x.querySelector('b,strong')?.textContent||'')).length>1
 const mathematical=!!(panel.querySelector('math,.katex,.formula')||/[0-9]\s*[+×÷=−/]|[√∑]/.test(combined))
 return numericWork||(calculation&&mathematical)||((explicitProcedure||work.length>1)&&mathematical)
}
function attachPip(doc,x){
 if(!doc.body||x.url.endsWith('.pdf'))return
 let alive=true
 const busyCards=new Set()
 function add(p){
  if(p.querySelector('.pip53'))return
  const steps=pipStepAnswer53(p)
  const b=doc.createElement('button');b.className='pip53';b.type='button';b.textContent=steps?'Ask Pip to explain each step':'Ask Pip to explain this answer'
  const out=doc.createElement('div');out.className='pipReply53';out.setAttribute('role','status');out.hidden=true
  b.onclick=async()=>{
   if(b.disabled||!alive)return
   const context=p.cloneNode(true)
   context.querySelectorAll('.pip53,.pipReply53,[role=status]').forEach(n=>n.remove())
   b.disabled=true;out.hidden=false;busyCards.add(out);p.setAttribute('aria-busy','true')
   if(typeof offlineStudy!=='undefined'&&offlineStudy.ready()&&!offlineStudy.canConnect()){out.textContent='Live Pip needs your Mac online. The written walkthrough is still available offline.';busyCards.delete(out);p.removeAttribute('aria-busy');b.disabled=false;return}
   out.innerHTML='<div class="pipThinkingLine53"><span class="pipThinking">'+pet(0,1)+'</span><span>Pip is thinking…</span></div>'
   const avatar=out.querySelector('.pipThinking');avatar.querySelectorAll('.love,.happy,.pipArm').forEach(el=>el.remove());pipThought53(avatar,true)
   try{
    if(pipHelp.pixel.test(context.querySelector('.whyPrompt')?.textContent||'')){pipHelp.pixels(out);return}
    const reply=await api('/ask',{context:x.title+' '+context.textContent.trim().slice(0,2200),question:steps?'Give a concise model answer, then explain each step, defining every symbol and tracing each value. Explain why and check the result. Do not repeat these instructions.':'Explain this answer clearly in plain language. Explain why it is correct and how the key concept applies to this question. Give a short example only if it helps; do not invent calculation steps or repeat these instructions.'})
    if(alive&&p.isConnected)pipHelp.render(out,reply.answer)
   }catch{if(alive&&p.isConnected)out.textContent='Pip could not connect. Check your local tutor. The written walkthrough is still available.'}
   finally{busyCards.delete(out);if(alive&&p.isConnected){b.disabled=false;p.removeAttribute('aria-busy');out.querySelector('.pipThinkingLine53')?.remove();out.hidden=!out.textContent.trim()}}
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
 doc.defaultView.addEventListener('pagehide',()=>{alive=false;obs.disconnect();for(const out of busyCards){out.replaceChildren();out.hidden=true}busyCards.clear()},{once:true})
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
