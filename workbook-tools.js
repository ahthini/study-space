// Reader enhancements are isolated from the workbook's answer and XP stores.
const studyTools=(()=>{
 const colours=['#50e4c4','#79bdff','#ffbf78']
 const prefix='study64/'
 let pending
 const clean=n=>(n?.textContent||'').trim().replace(/\s+/g,' ').slice(0,700)
 const topic=x=>[0,10,21][x.m]+x.r
 function put(key,record){
  localStorage.setItem(prefix+key,JSON.stringify({...record,at:Date.now()}))
 }
 function notebook(tab='mistake'){
  const books=[...guides(profile),...practiceSets().filter(x=>profile.modules.includes(x.m))]
  const items=Object.keys(ls).filter(k=>k.startsWith(prefix+tab+'/')).map(k=>({...get(k),k})).sort((a,b)=>b.at-a.at)
  const box=panel('My notebook','<div class=bar53><button id=miss64>Mistakes</button><button id=saved64>Bookmarks</button></div>')
  $('miss64').onclick=()=>notebook()
  $('saved64').onclick=()=>notebook('bookmark')
  $(tab==='mistake'?'miss64':'saved64').className='primary'
  const add=(title,text,action,run,remove)=>{
   const row=document.createElement('article')
   row.innerHTML='<em>'+esc(title)+'</em><p>'+esc(text)+'</p><button>'+action+'</button>'
   row.querySelector('button').onclick=run
   if(remove){
    const b=document.createElement('button')
    b.textContent=tab==='mistake'?'Resolved':'Remove'
    b.onclick=()=>{localStorage.removeItem(remove);notebook(tab);reconcile()}
    row.append(' ',b)
   }
   box.append(row)
  }
  for(const rec of items){
   const x=books.find(t=>t.url===rec.url)
   if(!x)continue
   add(names[x.m]+' · '+x.title,rec.text,'Open in workbook',()=>{
    box.close()
    if($('reader').open&&current?.url===rec.url){jump($('book').contentDocument,rec);return}
    pending=rec
    $('library55').querySelector('[data-open="'+x.id+'"]')?.click()
   },rec.k)
  }
  if(tab==='mistake')for(const x of books.filter(t=>!t.bonus&&t.id===t.m+'-'+t.r))for(const type of ['N','W']){
   const key=type+topic(x)
   if(get('@lab44/'+key).miss)add(names[x.m]+' · '+x.title,type==='N'?'Calculation to retry':'Written answer to retry','Retry question',()=>{box.close();practiceTopic(key)})
  }
  if(!box.querySelector('article'))box.insertAdjacentHTML('beforeend','<p>'+(tab==='mistake'?'No mistakes saved yet. Missed quiz answers and practice retries will appear here.':'Use Bookmark inside a guide to save a section or a highlighted passage.')+'</p>')
 }
 function jump(d,rec){
  const target=d.getElementById(rec.section)||d.querySelector('main')
  if(!target)return
  if(rec.section){
   const nav=[...d.querySelectorAll('a[href^="#"]')].find(a=>a.hash==='#'+rec.section)
   if(nav)nav.click()
   else d.defaultView.location.hash=rec.section
  }
  setTimeout(()=>{
   const match=rec.anchor&&[...target.querySelectorAll('p,h3,li,legend,strong,b,summary')].find(n=>clean(n).includes(rec.anchor))
   for(let p=match?.parentElement;p;p=p.parentElement)if(p.matches('details'))p.open=true
   const node=match||target
   node.scrollIntoView({block:match?'center':'start'})
   node.classList.add('found64');setTimeout(()=>node.classList.remove('found64'),2200)
  },200)
 }
 function attach(d,x){
  const usable=d.body&&d.contentType.includes('html')&&!x.url.endsWith('.pdf')
  $('save64').hidden=$('exam64').hidden=!usable
  if(!usable)return
  const make=(tag,cls,text)=>{
   const el=d.createElement(tag);el.className=cls;el.textContent=text
   if(tag==='button')el.type='button'
   return el
  }
  const css=make('style','',`
  :root{--subject64:${colours[x.m]}}
  body.light,html.light body{--subject64:${['#146559','#175b9c','#8d4800'][x.m]}}
  body :is(.section-label,.eyebrow,.wxLabel,.whyPrompt>b:first-child){color:var(--subject64)}
  body main h2{border-inline-start:3px solid var(--subject64);padding-inline-start:14px}
  body input[type=checkbox]{accent-color:var(--subject64)}
  .found64{outline:2px solid var(--subject64);outline-offset:4px}
  .rail64,.step64{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-block:16px;font:500 14px/1.5 system-ui}
  .rail64 button,.step64 button,.recall64 button{font:600 14px/1.4 system-ui;border-radius:11px;padding:10px 14px;background:color-mix(in srgb,var(--subject64) 11%,transparent);border:1px solid color-mix(in srgb,var(--subject64) 28%,transparent);color:var(--subject64);cursor:pointer}
  .ring64{display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:conic-gradient(var(--subject64) var(--amt),#9496ac44 0);color:var(--subject64)}
  .ring64 span{display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:#162133;color:${colours[x.m]};font-size:12px}
  .rail64 button{margin-left:auto}
  .rail64 .learn65{margin-left:0} .rail64 .learn65:only-child{margin-left:auto}
  .recall64{display:block;margin:22px 0;padding:15px 18px;border-left:3px solid var(--subject64);background:color-mix(in srgb,var(--subject64) 6%,transparent);border-radius:0 14px 14px 0}
  .recall64 button{display:block;margin-top:10px}
  .step64 output{flex:1 1 170px;color:inherit}
  .step64 textarea{width:100%;min-height:60px;font:inherit;padding:10px;color:inherit;background:#8881;border:1px solid #8887;border-radius:8px}
  body .whyPanel>.hide64.hide64{display:none!important}
  @media(max-width:560px){.rail64 button:not(.learn65){display:none}.rail64>span:nth-child(2){flex:1}}
  @media print{.rail64,.step64,.recall64{display:none!important}body .whyPanel>.hide64.hide64{display:block!important}}
  `)
  const theme=getComputedStyle(document.body)
  const tokens=['base','panel','soft','accent','ink','subtle','inner'].filter(k=>theme.getPropertyValue('--'+k)).map(k=>'--ss-'+k+':'+theme.getPropertyValue('--'+k)).join(';')
  css.textContent+=`
  @media screen{
   :root{${tokens}}
   html body{--ink:var(--ss-ink,#edf1ff);--muted:var(--ss-subtle,#adbbd4);--code:var(--ss-inner,var(--ss-panel));--accent:var(--ss-accent);--line:color-mix(in srgb,var(--ss-accent) 20%,var(--ss-base));scrollbar-color:var(--ss-soft) var(--ss-base)}
   html{scrollbar-color:var(--ss-soft) var(--ss-base)}
   body :is(.sidebar,aside,nav,details,.attempt,.example,.card,.quiz,.whyPanel){border-color:var(--line)}
   body :is(.sidebar,aside.sidebar,details:not([class]),.attempt,.example,.card,.quiz){background-color:var(--ss-panel)}
   body :is(.sidebar input,.sidebar select,pre,th){background-color:var(--ss-inner,var(--ss-soft));color:var(--ink)}
   body .pipFace>circle:first-child{fill:var(--ss-soft)}
   html body{--bg:var(--ss-base)!important;--panel:var(--ss-panel)!important;--paper:var(--ss-panel)!important;background:var(--ss-base)!important;color:var(--ss-ink,#f2f3ff)!important}
   body :is(.sidebar,.studybox,.mcq,.wxLesson,.learnStep,.quick18,.whyPanel,.mastery){background:var(--ss-panel)!important;color:var(--ss-ink,#f2f3ff)}
   body :is(header.hero,main>header){background:linear-gradient(115deg,color-mix(in srgb,var(--subject64) 14%,var(--ss-base)),var(--ss-base))!important}
   body :is(.sidebar a.active,button:not(.good,.bad,.right,.wrong,.choice,.keyword,.term,.learn65,.pip53,[data-term])):not(:disabled){border-color:color-mix(in srgb,var(--ss-accent) 30%,transparent)}
   #print,#theme,#font,#size,#answers,.rail64 button:not(.learn65),button[onclick*="print("]{display:none!important}
  }`
  css.textContent+=`
   .passed67{background:color-mix(in srgb,var(--subject64) 16%,transparent)!important}
   .passed67::after{content:' ✓';color:var(--subject64)}
   body button.learn65{margin:12px 0;padding:10px 15px;border-radius:12px;color:var(--subject64);background:var(--ss-soft);cursor:pointer}
   body .attempt>strong.whyQ{display:block!important;border:0!important;background:none!important;padding:0!important;margin:.4em 0!important}
   body .attempt>strong.whyQ:before{display:none!important}
   body details[open]>summary{margin-bottom:.45em!important}
   body details .whyPanel{margin:.5em 0!important;padding:1em!important}
   body .whyPanel>.step64{margin:0 0 .65em!important}
   body .whyPanel>.whyLine{margin:.65em 0!important;padding-block:.25em!important}
   body .whyPanel .whyResult+ .whyStep,body .whyPanel .whyPrompt+ .whyResult{border-top:none!important}
   body .whyPanel .answer{margin:.35em 0!important;padding-block:.25em!important}
  `
  function weeks67(){
   for(const a of d.querySelectorAll('a[href*="Week_"]')){
    if(!/^\d+$/.test(clean(a)))continue
    const w=+clean(a),done=!!profile.done[x.m+'-'+(w-(x.m===1?0:1))]
    a.classList.toggle('passed67',done)
    a.setAttribute('aria-label','Week '+w+(done?', complete':''))
   }
  }
  weeks67()
  d.defaultView.addEventListener('change',()=>setTimeout(weeks67,500))
  const summary=revisionData.summaries[x.m]?.[x.r]
  if(summary&&!x.bonus){
   for(const badges of d.querySelectorAll('header .badges,.hero .badges,header .pills')){
    badges.replaceWith(make('p','overview67',summary[1]+' '+summary[2]))
   }
  }
  d.head.append(css)
  // The same whole-module paper was embedded in every introductory section.
  // Keep one copy at the end of the module's calculation practice book.
  for(const summary of d.querySelectorAll('details>summary')){
   if(!/^Exam practice · worked answers and marks/.test(clean(summary)))continue
   const paper=summary.parentElement
   if(x.id==='practice-'+x.m+'-0'){
    summary.textContent='Mixed exam practice · after completing the module'
    const target=d.getElementById('sheet')||d.querySelector('main')||d.body
    target.append(paper)
   }else paper.remove()
  }
  const ticks=[...d.querySelectorAll('input[data-complete],input[data-section],input.master-tick[data-save]')]
  const sections=[...new Set(ticks.map(t=>t.closest('section,article')).filter(Boolean))]
  if(!sections.length)sections.push(...d.querySelectorAll('main article,main>section'))
  if(!sections.length&&d.querySelector('main'))sections.push(d.querySelector('main'))
  const pairs=[]
  const save=(section,quote='')=>{
   const title=clean(section.querySelector('h2,h3'))||x.title
   const text=quote||title
   put('bookmark/'+x.url+'/'+section.id+'/'+text.slice(0,72),{url:x.url,section:section.id,text,anchor:quote.slice(0,70)})
   notify('Saved to My notebook')
   reconcile()
  }
  sections.forEach((section,i)=>{
   const heading=section.querySelector('h1,h2,h3')
   if(!heading)return
   if(!section.id)section.id='part64-'+i
   const tick=ticks.find(t=>section.contains(t))
   const rail=make('div','rail64',''),ring=make('span','ring64',''),label=make('span','',''),bookmark=make('button','','Bookmark')
   ring.append(make('span','',''))
   bookmark.onclick=()=>{save(section);bookmark.textContent='Saved ✓'}
   rail.append(ring,label,bookmark)
   if(window.practice65&&(x.bonus||x.id===x.m+'-'+x.r)){
    const learn=make('button','learn65','Learn by doing')
    learn.onclick=()=>teaching65.open(x,section)
    rail.append(learn)
   }
   heading.after(rail)
   const recall=make('div','recall64',''),action=make('button','','Try from memory')
   recall.append('Active recall · '+clean(heading),action)
   const end=tick?.closest('.mastery')||tick?.closest('label')||tick
   if(end)end.before(recall);else section.append(recall)
   action.onclick=()=>{
    const targets=[...section.querySelectorAll('[data-solution]')].filter(n=>!n.closest('.mcqitem,.question,.quiz-item,.q,.challenge'))
    const ref=targets[Number(action.dataset.turn||0)%targets.length]||[...section.querySelectorAll('p,.formula,.bridge68')].find(n=>!n.closest('details,.quiz-item,.mcqitem,.question,.q,.challenge,.attempt,.feedback')&&clean(n).length>40&&!clean(n).endsWith('?'))||heading
    action.dataset.turn=Number(action.dataset.turn||0)+1
    const q=ref, matrix=x.id==='0-1'&&section.id==='section-7'
    const challenge=matrix?'A has 2 rows and 3 columns. A friend proposes multiplying A by a 2-entry column vector. Why does that fail, and what would fix it?':ref.dataset.cue||'Explain '+clean(heading).replace(/^\d+\.\s*/, '')+' in your own words. Give one key idea and explain why it matters.'
    const box=panel('From memory','<em>'+esc(clean(heading))+'</em><h3>'+esc(challenge)+'</h3><details><summary>Reveal answer</summary><p>'+esc(matrix?'Each row needs three matching entries. Use a 3 × 1 column vector. The result is 2 × 1, one dot product per row.':ref.dataset.solution||clean(ref))+'</p></details><button id=compare64>View lesson</button>')
    pipHelp.matrices(box);$('compare64').onclick=()=>{box.close();ref.scrollIntoView({block:'center'});ref.classList.add('found64');setTimeout(()=>ref.classList.remove('found64'),2200)}
    const retry=document.createElement('button')
    retry.textContent='Save for review'
    retry.onclick=()=>{put('mistake/'+x.url+'/recall/'+section.id,{url:x.url,section:section.id,text:clean(q||heading),anchor:clean(q).slice(0,70)});retry.textContent='Saved ✓';reconcile()}
    box.append(' ',retry)
   }
   // Keep the original questions and handlers together after the lesson.
   if(tick){
    const intro=section.querySelector(':scope > .learnStep')
    if(intro){
     const more=intro.querySelector('.fold18')
     if(more?.getAttribute('aria-expanded')==='false')more.click()
     const context=[]
     for(let n=intro.nextElementSibling;n?.matches('p');n=n.nextElementSibling)context.push(n)
     intro.before(...context)
    }
    const exams=[...section.querySelectorAll('details')].filter(n=>/^Exam (practice|question)/i.test(clean(n.querySelector(':scope > summary')))&&!n.parentElement.closest('details'))
    const tasks=[...section.children].filter(n=>n.matches('.attempt,.try,.mcq,.studybox,.practice68')||n.querySelector(':scope > .studybox .question'))
    if(x.m===1)tasks.sort((a,b)=>Number(a.matches('.practice68'))-Number(b.matches('.practice68')))
    const anchor=[...section.children].find(el=>el.contains(tick))
    if(anchor&&!tasks.includes(anchor)&&!tasks.some(n=>n.contains(recall))){
     const group=d.createDocumentFragment()
     const nav=[...section.children].filter(n=>n.matches('.advance,.section-nav,.next,.row:has(.advance)')&&n!==anchor)
     const examHeading=[...section.children].find(n=>n.matches('h3')&&/^Exam practice/.test(clean(n)))
     if(examHeading&&section.querySelector(':scope > .questions')){
      const q=section.querySelector(':scope > .questions')
      if(q.previousElementSibling?.matches('h3'))examHeading.before(q.previousElementSibling,q)
     }
     const learn=rail.querySelector('.learn65')
     if(learn)learn.textContent='Guided practice'
     group.append(...(learn?[learn]:[]),...tasks,...exams,recall,anchor,...nav)
     section.append(group)
    }
   }
   if(!tick){
    for(const exam of section.querySelectorAll('.learnStep details')){
     if(/^Exam practice/i.test(clean(exam.querySelector('summary'))))recall.before(exam)
    }
   }
   pairs.push({section,ring,label,tick})
  })
  function refresh(){
   for(const {section,ring,label,tick} of pairs){
    const qs=section.querySelectorAll('.mcqitem,.studybox .question,.quiz-item,.q')
    const answered=[...qs].filter(a=>a.querySelector('.good,.bad,.choice.right,.feedback.right,.feedback.wrong,button.right,button.wrong')).length
    const pct=tick?.checked?100:Math.round(100*answered/(qs.length+(tick?1:0)||1))
    ring.style.setProperty('--amt',pct+'%')
    ring.firstChild.textContent=pct+'%'
    label.textContent=tick?.checked?'Section complete':qs.length?answered+' / '+qs.length+' answered'+(tick?' · 1 check-off':''):tick?'Section check-off':'Practice'
    if(!tick&&!qs.length)ring.style.display='none'
   }
  }
  const seen=new WeakSet()
  function steps(p){
   if(seen.has(p))return
   const parts=[...p.children].filter(n=>n.matches('.whyStep')||n.matches('p')&&/^Step \d/.test(clean(n)))
   if(!parts.length)return
   seen.add(p)
   if(parts.length===1){
    const label=parts[0].querySelector('b,strong')
    if(label)label.textContent=clean(label).replace(/^Step 1[: ·]+/i,'')
    if(/same pixel order/i.test(clean(p))){
     parts[0].replaceChildren(make('b','','Compare the same positions'),' — Imagine the same two pixels, black (0) on the left and white (255) on the right. Reading left to right gives [0, 255]. Reading the second copy backwards gives [255, 0]. Both entries now appear different even though the images are identical.')
     const check=p.querySelector('.whyResult:last-of-type')
     if(check&&/^Check/.test(clean(check)))check.textContent='Check — read both copies left to right. Subtract matching entries and both differences are zero.'
    }
    return
   }
   const check=p.querySelector(':scope>em')
   if(check&&check.nextSibling?.nodeType===3){
    const line=make('p','','')
    check.before(line);line.append(check,check.nextSibling)
   }
   const original=[...p.children],bar=make('div','step64',''),start=make('button','','Try step by step')
   bar.append(start);p.prepend(bar)
   const drafts=[]
   const before=make('div','think65','')
   before.textContent=['What is given? Which quantity or decision must your answer explain?','What is the input, what should change, and what should stay the same?','Which fact matters most? Who would be affected if it changed?'][x.m]
   start.onclick=()=>{
    let i=0
    const out=make('output','',''),field=make('textarea','',''),next=make('button','','Reveal step'),all=make('button','','Full solution')
    field.placeholder='Optional working · compare it with the next step'
    field.setAttribute('aria-label','Your working')
    bar.replaceChildren(before,out,field,next,all)
    const paint=()=>{
     const boundary=original.indexOf(parts[i])
     original.forEach((n,j)=>n.classList.toggle('hide64',j>=boundary||n.matches('.whyResult')||clean(n).startsWith('Model answer')))
     out.textContent='Step '+(i+1)+' of '+parts.length+' · '+(clean(parts[i].querySelector('b,strong')).replace(/^Step \d+[: ·]+/,'')||'What would you do next?')
     field.value=drafts[i]||''
    }
    all.onclick=()=>{original.forEach(n=>n.classList.remove('hide64'));bar.replaceChildren(start)}
    next.onclick=()=>{
     drafts[i]=field.value
     const line=parts[i]
     line.querySelector('.draft64')?.remove()
     if(field.value.trim())line.append(make('div','draft64','Your working · '+field.value))
     if(++i===parts.length){all.click();return}
     paint()
    }
    paint()
   }
  }
  d.querySelectorAll('.whyPanel').forEach(steps)
  const observer=new MutationObserver(records=>{
   for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1){
    if(n.matches('.whyPanel'))steps(n)
    n.querySelectorAll('.whyPanel').forEach(steps)
   }
  })
  observer.observe(d.body,{childList:true,subtree:true})
  d.defaultView.addEventListener('pagehide',()=>observer.disconnect(),{once:true})
  d.addEventListener('click',e=>{
   const btn=e.target.closest('button')
   if(!btn)return
   const selector='.mcqitem,.studybox .question,.quiz-item,.q'
   const card=btn.closest(selector)
   if(!card){setTimeout(refresh,80);return}
   const index=[...d.querySelectorAll(selector)].indexOf(card)
   const prompt=[clean(card.querySelector('legend,strong,:scope>p,:scope>b')),clean(card.querySelector('strong+p'))].filter(Boolean).join(' ')
   const section=card.closest('section,article')
   const choice=clean(card.querySelector('input:checked')?.closest('label')||btn)
   setTimeout(()=>{
    const graded=card.isConnected?card:d.querySelectorAll(selector)[index]
    if(!x.bonus&&prompt&&graded?.querySelector('.bad,.good,.choice.wrong,.choice.right,.feedback.right,.feedback.wrong,button.right,button.wrong')){
     learning66.log(x.m,x.r,x.id+'-'+prompt.slice(0,110)+'-'+index,!graded.querySelector('.bad,.choice.wrong,.feedback.wrong,button.wrong'),'Quiz')
    }
    if(prompt&&graded?.querySelector('.bad,.choice.wrong,.feedback.wrong,button.wrong')){
     const feedback=clean(graded.querySelector('output,.feedback,.fb,.good,.choice.right,button.right'))
     put('mistake/'+x.url+'/'+index+'/'+prompt.slice(0,90),{url:x.url,section:section?.id||'',anchor:clean(graded.querySelector('legend,strong,:scope>p,:scope>b')).slice(0,70),text:[prompt,'Your answer · '+choice,feedback].filter(Boolean).join(' — ')})
     reconcile()
    }
    refresh()
   },0)
  },true)
  d.addEventListener('change',()=>setTimeout(refresh,50))
  refresh()
  $('save64').onclick=()=>{
   const selection=d.getSelection()
   const section=selection?.toString().trim()&&selection.anchorNode?.parentElement?.closest('section,article')||sections.find(n=>n.getBoundingClientRect().bottom>0&&n.getBoundingClientRect().top<d.defaultView.innerHeight)||d.querySelector('main')||d.body
   save(section,selection?.toString().trim().slice(0,500))
   $('save64').textContent='Saved ✓'
   setTimeout(()=>$('save64').textContent='Bookmark',1300)
  }
  $('exam64').onclick=()=>window.exam64(x.m,x.bonus||x.id!==x.m+'-'+x.r?null:topic(x))
  if(pending?.url===x.url){jump(d,pending);pending=null}
 }
 return {attach,notebook}
})()

const learning66=(()=>{
 let arrived=false
 function wave(day,goal,earned){
  const pip=document.querySelector('#coach [data-pip]')
  if(!pip)return
  const h=new Date().getHours()
  pip.dataset.sky=h<6||h>=22?'night':h<12?'morning':'day'
  const win=goal>0&&earned>=goal&&ls.goal66!==day
  if(win)ls.goal66=day
  if(win||!arrived){
   arrived=true
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    pip.animate((win?[0,-12,9,-12,9,0]:[0,-6,5,0]).map((n,i)=>({transform:'rotate('+n+'deg) translateY('+(win&&i%2?-9:0)+'px)'})),{duration:win?1450:900})
    if(!win){pip.classList.add('pipHello');setTimeout(()=>pip.classList.remove('pipHello'),1600)}
   }
  }
 }
 function log(m,r,key,ok,type,help=false){
  const list=get('history66',[]),day=iso(new Date())
  list.push({m,r,key,ok,type,day,help})
  ls.history66=JSON.stringify(list.slice(-6000))
  setTimeout(reconcile,0)
 }
 function insights(box,m,rows){
  const list=get('history66',[]).filter(t=>t.m===m),first=new Map()
  const wrap=document.createElement('details')
  wrap.innerHTML='<summary>Progress graphs and Pip’s suggestions</summary><select aria-label="Period"><option value="7">7 days</option><option value="30" selected>30 days</option><option value="0">All time</option></select> <select aria-label="Graph">'+['Accuracy by day','Weekly topics','Study activity','First recorded attempts','Later-day retries','Misses by exercise'].map(t=>'<option>'+t+'</option>').join('')+'</select><div></div>'
  wrap.open=true;box.querySelector('header').after(wrap)
  const [period,chart]=wrap.querySelectorAll('select'),out=wrap.lastChild
  function draw(){
   first.clear()
   const mode=chart.selectedIndex,groups=new Map(),today=dayNo(iso(new Date()))
   const sample=list.filter(t=>{
    const old=first.get(t.key)
    if(!old)first.set(t.key,t)
    if(+period.value&&today-dayNo(t.day)>=+period.value)return false
    return mode===3?!old&&!t.help:mode===4?old&&old.day<t.day&&!t.help:true
   })
   for(const t of sample){
    const label=mode===5?t.type:mode===1?weekName(m,t.r):t.day
    if(!groups.has(label))groups.set(label,[])
    groups.get(label).push(t)
   }
   out.replaceChildren()
   const note=document.createElement('p')
   note.textContent=['Correct responses including retries','Recorded accuracy by week · select a bar to practise','Marked answers per active day','First recorded results excluding assisted attempts per question or practice topic','Unassisted repeats on later days, including new variants','Incorrect responses by exercise format'][mode]+'. Includes self-marked practice. History starts with this update.'
   out.append(note)
   if(!sample.length){out.append('No matching attempts yet.');return}
   const max=Math.max(...Array.from(groups.values(),g=>g.length))
   for(const [name,g] of groups){
    const right=g.filter(t=>t.ok).length,count=mode===2?g.length:mode===5?g.length-right:null
    const b=document.createElement('button')
    b.className='plot66'
    b.innerHTML=esc(name)+'<progress max="'+(count===null?g.length:max)+'" value="'+(count??right)+'"></progress>'+(count??(right+'/'+g.length))
    b.onclick=()=>{
     const miss=g.find(t=>!t.ok)||g[0]
     if(mode===1){box.close();practiceTopic(miss.key.startsWith('N')?miss.key:'W'+([0,10,21][m]+miss.r))}
     else note.textContent=name+' · '+right+' correct out of '+g.length+' across '+new Set(g.map(t=>t.r)).size+' weekly topics.'
    }
    out.append(b)
   }
   const weak=rows.map(({x})=>({x,g:sample.filter(t=>t.r===x.r)})).filter(a=>a.g.some(t=>!t.ok)).sort((a,b)=>b.g.filter(t=>!t.ok).length-a.g.filter(t=>!t.ok).length)[0]
   if(weak){
    const {x,g}=weak,last=g.at(-1),p=document.createElement('p')
    p.textContent='Pip · '+x.title+' — '+g.filter(t=>!t.ok).length+' missed out of '+g.length+'. '+(last.ok?'You got the latest attempt right. Try recalling it again later.':'Try one more example when you have time.')
    const b=document.createElement('button');b.textContent='Practise this week'
    b.onclick=()=>{box.close();practiceTopic((g.some(t=>!t.ok&&t.type==='Calculation')?'N':'W')+([0,10,21][m]+x.r))}
    out.append(p,b)
   }
  }
  period.onchange=chart.onchange=draw;draw()
 }
 return {wave,log,insights}
})()
