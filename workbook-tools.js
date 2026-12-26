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
  if(!box.querySelector('article'))box.insertAdjacentHTML('beforeend','<p>'+(tab==='mistake'?'No mistakes saved yet. Missed quiz answers and practice retries will appear here.':'In a guide, open More → Bookmark to save the current section or a highlighted passage.')+'</p>')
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
   const match=rec.anchor&&[...target.querySelectorAll('p,h1,h2,h3,li,legend,strong,b,summary')].find(n=>clean(n).includes(rec.anchor))
   for(let p=match?.parentElement;p;p=p.parentElement)if(p.matches('details'))p.open=true
   const node=match||target
   node.scrollIntoView({block:match?'center':'start'})
   node.classList.add('found64');setTimeout(()=>node.classList.remove('found64'),2200)
  },200)
 }
 // Scoped section-quiz keyword hints and an independent weekly dictionary quiz.
 function attachKeywords(d,x,make){
  const eligible=!x.bonus&&/Week_\d+_Revision_Guide\.html$/i.test(x.url)
  if(!eligible)return {helped:()=>false}
  const cleanText=n=>(n?.textContent||'').replace(/\s+/g,' ').trim()
  const normalize=s=>String(s||'').toLocaleLowerCase().replace(/\s+/g,' ').trim()
  const local=new Map(),all=new Map()
  const add=(map,word,def)=>{
   word=String(word||'').trim();def=String(def||'').trim()
   if(word.length>=2&&def.length>8&&!map.has(normalize(word)))map.set(normalize(word),{word,def})
  }
  const dictionary=d.querySelector('#dictionary,[data-title="Dictionary"]')||[...d.querySelectorAll('section')].find(n=>/^Dictionary\b/i.test(cleanText(n.querySelector('h2'))))
  if(dictionary){
   for(const table of dictionary.querySelectorAll('table')){
    if(!/^Word$|^Term$|^Keyword$/i.test(cleanText(table.querySelector('thead th'))))continue
    for(const row of table.querySelectorAll('tbody tr')){
     const cells=row.querySelectorAll(':scope>td,:scope>th')
     if(cells.length>=2)add(local,cleanText(cells[0]),cleanText(cells[1]))
    }
   }
   for(const entry of dictionary.querySelectorAll('.glossary-entry'))add(local,cleanText(entry.querySelector('dt')),cleanText(entry.querySelector('dd')))
  }
  // The last two Ethics guides store the week's words in their own local unit.
  const late=d.querySelector('dialog#dict')
  if(late)for(const script of d.scripts){
   const data=script.textContent.match(/const unit\s*=\s*(\{[\s\S]*\})\s*;\s*$/)
   if(data)try{for(const [word,def] of Object.entries(JSON.parse(data[1]).words||{}))add(local,word,def)}catch{}
  }
  // Shared dictionary: current module meanings first; current-week glossary wins.
  for(const script of d.scripts){
   const match=script.textContent.match(/^const terms=(\[.*\]),mod=/m)
   if(match)try{for(const row of JSON.parse(match[1]))if(Number(row[2])===x.m)add(all,row[0],row[1])}catch{}
  }
  for(const [key,row] of local)all.set(key,row)
  const keys=[...all.keys()].sort((a,b)=>b.length-a.length)
  const pattern=keys.length?new RegExp('(?<![\\p{L}\\p{N}_])(?:'+keys.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?![\\p{L}\\p{N}_])','giu'):null
  const css=make('style','',`
   .quizKeywordSS{cursor:pointer;text-decoration:underline dotted;text-underline-offset:.2em;color:inherit;border-radius:3px}
   .quizKeywordSS:focus-visible,.quizKeywordSS[aria-expanded=true]{outline:2px solid var(--subject64,#79bdff);outline-offset:2px}
   .quizKeywordDisabledSS{pointer-events:none!important;text-decoration:none!important;cursor:inherit!important}
   .quizKeywordTipSS{position:fixed;z-index:2147483646;max-width:min(350px,calc(100vw - 20px));max-height:45vh;overflow:auto;background:var(--ss-panel,#232741);color:var(--ss-ink,#f2f3ff);padding:13px 15px;border:1px solid var(--subject64,#79bdff);border-radius:12px;box-shadow:0 8px 26px #0006;font:15px/1.5 system-ui}
   .quizKeywordTipSS[hidden],.dictionaryQuizSS [hidden]{display:none!important}
   .quizKeywordTipSS button{display:block;margin-top:8px;padding:6px 10px}
   .dictionaryQuizSS{border:1px solid var(--line,#59617e);border-radius:14px;padding:14px;margin:12px 0;background:var(--ss-panel,#20253a);color:var(--ss-ink,#eef3ff);line-height:1.55}
   .dictionaryQuizSS h3,.dictionaryQuizSS p{margin:6px 0 10px}
   .dictionaryQuizSS .dictActionsSS{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
   .dictionaryQuizSS .dictChoicesSS{display:grid;gap:8px}
   .dictionaryQuizSS button{font:inherit;min-height:42px;white-space:normal;text-align:left;padding:9px 12px;border-radius:10px;border:1px solid var(--line,#59617e);background:transparent;color:inherit}
   .dictionaryQuizSS button:not(:disabled){cursor:pointer}
   .dictionaryQuizSS button.dictCorrectSS{border-color:#62d9a5;background:#234e43;color:#f4fff8}
   .dictionaryQuizSS button.dictWrongSS{border-color:#ff998f;background:#513637;color:#fff4f3}
   .dictionaryQuizSS progress{width:100%;accent-color:var(--subject64,#79bdff)}
   @media print{.dictionaryQuizSS,.quizKeywordTipSS{display:none!important}.quizKeywordSS{text-decoration:none}}
  `);d.head.append(css)
  const selector='.mcqitem,.studybox .question,.quiz-item,.q,.livequiz .challenge'
  const scope=card=>{
   if(card.matches('.livequiz .challenge')){
    const heading=cleanText(card.closest('.livequiz')?.previousElementSibling)
    return heading==='Check your judgement'&&/^qC?\d+_\d+$/.test(card.id)&&card.closest('section')?.id!=='quiz'
   }
   if(card.matches('.mcqitem')){
    const host=card.closest('.mcq')
    return cleanText(host?.querySelector(':scope>.eyebrow'))==='Section quiz'
   }
   if(card.matches('.studybox .question')){
    const h=cleanText(card.closest('.studybox')?.querySelector(':scope>h3'))
    return /^Check your understanding\b/i.test(h)&&/^lesson-\d+$/.test(card.closest('section')?.id||'')
   }
   if(card.matches('.q')){
    const h=cleanText(card.closest('.questions')?.previousElementSibling)
    return /^Check your understanding$/i.test(h)&&/^lesson\d+$/.test(card.closest('section')?.id||'')
   }
   // Ethics' separate retrieval quiz is cumulative, deliberately excluded.
   return false
  }
  const stemNodes=card=>[...card.querySelectorAll(card.matches('.mcqitem')?':scope>strong,:scope>p':card.matches('.studybox .question')?':scope>b':card.matches('.q')?':scope>p':card.matches('.livequiz .challenge')?':scope>h4':':scope>fieldset>legend')]
  const assisted=new Set(),cue=card=>card?.dataset.cue||stemNodes(card).map(cleanText).join(' ')
  let anchor=null
  const tip=make('div','quizKeywordTipSS','');tip.hidden=true;tip.setAttribute('role','dialog');tip.setAttribute('aria-label','Keyword definition');d.body.append(tip)
  const dismiss=()=>{tip.hidden=true;anchor?.setAttribute('aria-expanded','false');anchor=null}
  function show(hit){
   const card=hit.closest(selector);if(!card||!scope(card))return
   const term=all.get(hit.dataset.quizTerm);if(!term)return
   assisted.add(cue(card));const same=hit===anchor&&!tip.hidden;dismiss();if(same)return
   anchor=hit;anchor.setAttribute('aria-expanded','true')
   const close=make('button','','Close definition');close.onclick=()=>{dismiss();hit.focus({preventScroll:true})}
   tip.replaceChildren(make('strong','',term.word),make('p','',term.def),close);tip.hidden=false
   const box=hit.getBoundingClientRect(),win=d.defaultView
   tip.style.left=Math.max(6,Math.min(win.innerWidth-tip.offsetWidth-6,box.left))+'px'
   tip.style.top=Math.max(6,box.bottom+tip.offsetHeight+12<win.innerHeight?box.bottom+6:box.top-tip.offsetHeight-6)+'px'
  }
  function decorate(){
   for(const hit of d.querySelectorAll('.dictionaryQuizSS [data-why-term]')){
    hit.classList.add('quizKeywordDisabledSS');hit.tabIndex=-1;hit.removeAttribute('role');hit.removeAttribute('aria-label');hit.removeAttribute('aria-expanded')
   }
   for(const card of d.querySelectorAll(selector)){
    const allowed=scope(card),stems=stemNodes(card)
    // Existing native decorators must not reveal definitions in choices or cumulative quiz stems.
    for(const hit of card.querySelectorAll('[data-why-term]')){
     if(allowed&&stems.some(n=>n.contains(hit))){
      const term=all.get(normalize(hit.dataset.whyTerm))
      if(term){
       hit.removeAttribute('data-why-term');hit.dataset.quizTerm=normalize(term.word);hit.classList.add('quizKeywordSS');hit.classList.remove('quizKeywordDisabledSS')
       hit.tabIndex=0;hit.setAttribute('role','button');hit.setAttribute('aria-label','Define '+hit.textContent);hit.setAttribute('aria-expanded','false')
      }
      continue
     }
     hit.classList.add('quizKeywordDisabledSS');hit.tabIndex=-1;hit.removeAttribute('role');hit.removeAttribute('aria-label');hit.removeAttribute('aria-expanded')
    }
    if(!allowed||!pattern)continue
    for(const stem of stems){
     if(stem.dataset.keywordScannedSS)continue
     stem.dataset.keywordScannedSS='yes'
     const walker=d.createTreeWalker(stem,d.defaultView.NodeFilter.SHOW_TEXT),nodes=[],used=new Set()
     while(walker.nextNode())if(!walker.currentNode.parentElement.closest('button,label,input,output,.feedback,math,svg,[data-why-term],[data-quiz-term]'))nodes.push(walker.currentNode)
     for(const node of nodes){
      let i=0,frag
      for(const match of node.data.matchAll(pattern)){
       const term=all.get(normalize(match[0]))
       if(!term||used.has(normalize(term.word))||(/^[A-Z]{2,5}$/.test(term.word)&&match[0]!==term.word))continue
       used.add(normalize(term.word));frag??=d.createDocumentFragment()
       const span=make('span','quizKeywordSS',match[0]);span.dataset.quizTerm=normalize(term.word)
       span.tabIndex=0;span.setAttribute('role','button');span.setAttribute('aria-label','Define '+match[0]);span.setAttribute('aria-expanded','false')
       frag.append(node.data.slice(i,match.index),span);i=match.index+match[0].length
      }
      if(frag){frag.append(node.data.slice(i));node.replaceWith(frag)}
     }
    }
   }
  }
  d.addEventListener('click',e=>{
   const hit=e.target.closest('.quizKeywordSS')
   if(hit){e.preventDefault();e.stopPropagation();show(hit)}
   else {const native=e.target.closest('[data-why-term]'),card=native?.closest(selector);if(card&&scope(card)&&stemNodes(card).some(n=>n.contains(native)))assisted.add(cue(card));if(!tip.contains(e.target))dismiss()}
  },true)
  d.addEventListener('keydown',e=>{
   const hit=e.target.closest?.('.quizKeywordSS')
   if(hit&&['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();show(hit)}
   else if(['Enter',' '].includes(e.key)){const native=e.target.closest?.('[data-why-term]'),card=native?.closest(selector);if(card&&scope(card)&&stemNodes(card).some(n=>n.contains(native)))assisted.add(cue(card))}
   else if(e.key==='Escape'&&anchor){e.preventDefault();anchor.focus({preventScroll:true});dismiss()}
  },true)
  d.defaultView.addEventListener('scroll',dismiss,{passive:true})
  let timer
  const observer=new MutationObserver(list=>{if(list.some(r=>[...r.addedNodes].some(n=>n.nodeType===1))){clearTimeout(timer);timer=setTimeout(decorate,50)}})
  observer.observe(d.body,{childList:true,subtree:true});decorate()
  // Separate practice progress, not exam readiness or independently earned XP.
  const rows=[...local.values()]
  const host=dictionary||late
  if(host&&rows.length>=2){
   const key='study64/dictionary-v1/'+x.m+'/'+x.r
   let state={}
   try{state=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
   if(!state.stats||typeof state.stats!=='object')state={stats:{},queue:[],i:0,mode:'term'}
   // Earlier rounds did not record which direction was attempted. Preserve that
   // legacy history without pretending it establishes either new direction.
   if(!state.directional||typeof state.directional!=='object')state.directional={}
   for(const mode of ['term','definition']){
    if(!state.directional[mode]||typeof state.directional[mode]!=='object')state.directional[mode]={}
   }
   const byKey=new Map(rows.map(r=>[normalize(r.word),r]))
   const direction=mode=>state.directional[mode==='definition'?'definition':'term']
   const statsFor=mode=>direction(mode)
   const countRight=mode=>rows.filter(row=>statsFor(mode)[normalize(row.word)]?.right===true).length
   const countTried=mode=>rows.filter(row=>Object.hasOwn(statsFor(mode),normalize(row.word))).length
   const countMissed=mode=>rows.filter(row=>statsFor(mode)[normalize(row.word)]?.right===false).length
   state.queue=Array.isArray(state.queue)?state.queue.filter(k=>byKey.has(k)):[]
   state.i=Math.max(0,Math.min(Number(state.i)||0,state.queue.length))
   const save=()=>localStorage.setItem(key,JSON.stringify(state))
   const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
   const panel=make('div','dictionaryQuizSS','');panel.dataset.dictionaryWeek=x.m+'-'+x.r
   const title=make('h3','','Keyword quiz · this week')
   const note=make('p','',''),meter=make('progress','','');meter.max=rows.length;meter.setAttribute('aria-label','Dictionary terms recalled')
   const actions=make('div','dictActionsSS',''),content=make('div','dictQuestionSS','');panel.append(title,note,meter,actions,content)
   const button=(holder,label,fn)=>{const b=make('button','',label);b.onclick=fn;holder.append(b);return b}
   const start=(mode,missed=false)=>{
    const allKeys=[...byKey.keys()],stats=statsFor(mode)
    const pool=missed?allKeys.filter(k=>stats[k]&&stats[k].right===false):allKeys
    state.mode=mode
    state.queue=shuffle(pool).sort((a,b)=>Number(!!stats[a]?.right)-Number(!!stats[b]?.right)||Number(!!stats[a])-Number(!!stats[b])).slice(0,10)
    state.i=0;state.pick=null;state.options=null;save();render()
   }
   function render(){
    const mastered=rows.filter(row=>{const k=normalize(row.word);return statsFor('term')[k]?.right===true&&statsFor('definition')[k]?.right===true}).length
    const legacy=rows.filter(row=>Object.hasOwn(state.stats,normalize(row.word))).length
    note.textContent='Definition → keyword: '+countRight('term')+'/'+rows.length+' correct ('+countTried('term')+' tried). Keyword → definition: '+countRight('definition')+'/'+rows.length+' correct ('+countTried('definition')+' tried). Both directions: '+mastered+'/'+rows.length+'. '+(legacy?'Earlier attempts: '+legacy+' terms (direction not recorded). ':'')+'Latest attempts only; no exam score or XP change.'
    meter.setAttribute('aria-label','Dictionary terms recalled in both directions')
    meter.value=mastered
    actions.replaceChildren();content.replaceChildren()
    if(state.i>=state.queue.length){
     button(actions,'Definition → keyword',()=>start('term'))
     button(actions,'Keyword → definition',()=>start('definition'))
     for(const mode of ['term','definition']){
      const missed=countMissed(mode)
      if(missed)button(actions,'Retry '+missed+' missed · '+(mode==='term'?'definition → keyword':'keyword → definition'),()=>start(mode,true))
     }
     if(state.queue.length)content.append(make('p','','Round complete. Start another round to cover remaining terms.'))
     return
    }
    const k=state.queue[state.i],target=byKey.get(k),mode=state.mode==='definition'?'definition':'term'
    if(!target){state.i=state.queue.length;state.pick=null;save();return render()}
    content.append(make('small','','Question '+(state.i+1)+' of '+state.queue.length),make('p','',mode==='term'?'Which keyword matches this definition?':'Which definition matches this keyword?'),make('strong','',mode==='term'?target.def:target.word))
    const choices=make('div','dictChoicesSS','');content.append(choices)
    const promptVal=r=>mode==='term'?r.word:r.def
    if(!Array.isArray(state.options)||!state.options.includes(k)){
     const used=new Set([normalize(promptVal(target))]),distractors=[]
     for(const r of shuffle(rows)){if(used.has(normalize(promptVal(r))))continue;used.add(normalize(promptVal(r)));distractors.push(normalize(r.word));if(distractors.length===3)break}
     state.options=shuffle([k,...distractors]);save()
    }
    for(const option of state.options.filter(v=>byKey.has(v))){
     const r=byKey.get(option),b=button(choices,promptVal(r),()=>{
      if(state.pick!=null)return
      state.pick=option;const stats=statsFor(mode);stats[k]={right:option===k,attempts:(stats[k]?.attempts||0)+1,at:Date.now()};save();render()
     })
     if(state.pick!=null){b.disabled=true;if(option===k)b.classList.add('dictCorrectSS');else if(option===state.pick)b.classList.add('dictWrongSS')}
    }
    if(state.pick!=null){
     const feedback=make('p','', (state.pick===k?'Correct. ':'Review: ')+target.word+' — '+target.def);feedback.setAttribute('role','status');content.append(feedback)
     button(actions,state.i+1===state.queue.length?'Finish round':'Next keyword',()=>{state.i++;state.pick=null;state.options=null;save();render()})
    }
    button(actions,'Back to modes',()=>{state.queue=[];state.i=0;state.pick=null;state.options=null;save();render()})
   }
   render()
   const heading=host.querySelector('h2');if(heading)heading.after(panel);else host.prepend(panel)
   const lex=d.querySelector('.whyLex')
   if(lex&&dictionary){
    const launch=make('button','','Quiz this week’s keywords');launch.onclick=()=>{lex.close();if(dictionary.id)d.defaultView.location.hash=dictionary.id;setTimeout(()=>panel.scrollIntoView({block:'start'}),100)}
    lex.insertBefore(launch,lex.querySelector('input')||lex.firstChild)
   }
  }
  d.defaultView.addEventListener('pagehide',()=>{observer.disconnect();clearTimeout(timer);dismiss()},{once:true})
  return {helped:card=>assisted.has(cue(card)),consumeHelp:card=>assisted.delete(cue(card))}
 }
 function attach(d,x){
  const usable=d.body&&d.contentType.includes('html')&&!x.url.endsWith('.pdf')
  $('save64').hidden=$('exam64').hidden=!usable
  $('learnGuide2').hidden=!usable||!!x.bonus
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
  const isLight=document.body.classList.contains('light53')
  d.documentElement.toggleAttribute('data-ss-light',isLight)
  if(isLight){
   for(const cell of d.querySelectorAll('.pixelrow span[style]')){
    const match=cell.style.backgroundColor.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/)
    if(!match)continue
    const lum=match.slice(1).map(Number).map(v=>{const u=v/255;return u<=.04045?u/12.92:((u+.055)/1.055)**2.4}).reduce((v,x,i)=>v+x*[.2126,.7152,.0722][i],0)
    cell.style.color=lum>.179?'#000':'#fff'
   }
  }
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
  @media screen{
   html[data-ss-light]{color-scheme:light}
   html[data-ss-light] body{
    color-scheme:light!important;
    --subject64:${['#08675b','#17568d','#864308'][x.m]}!important;
    --ink:#252442!important;--muted:#4d526a!important;--teal:var(--subject64)!important;--gold:#805000!important;
    --accent:var(--subject64)!important;--soft:#e6eaff!important;--code:#e6eaff!important;--line:#8491b0!important;
   }
   html[data-ss-light] body :is(.learnStep,.wxLesson,.whyPanel,.quick18,.studybox,.mcq,.mastery){color:var(--ink)!important}
   html[data-ss-light] body :is(.learnStep,.wxLesson,.whyPanel,.quick18) :is(p,li,strong,b,span,label,output,h1,h2,h3,h4,small,summary,figcaption,caption,a):not(svg *):not(.pixelrow *){
    color:var(--ink)!important
   }
   html[data-ss-light] body :is(.learnStep,.wxLesson,.whyPanel,.quick18) :is(small,figcaption){color:var(--muted)!important}
   html[data-ss-light] body :is(.learnStep,.wxLesson,.whyPanel,.quick18) :is(a,summary,.wxLabel){color:var(--subject64)!important}
   html[data-ss-light] body :is(.learnStep,.wxLesson,.whyPanel,.quick18) :is(details,.trace span,.fork span,.wxFlow>div,th,td){background:var(--soft)!important;color:var(--ink)!important;border-color:var(--line)!important}
   html[data-ss-light] body :is(button,input:not([type=checkbox],[type=radio],[type=range]),textarea,select){background:var(--panel)!important;color:var(--ink)!important;border-color:var(--line)!important}
   html[data-ss-light] body :is(button.primary,button.advance,button[aria-pressed=true]){background:var(--subject64)!important;color:#fff!important}
   html[data-ss-light] body :is(button.good,button.right,.choice.correct,.choice.right,.feedback.right){background:#d7f0df!important;color:#146132!important;border-color:#237449!important}
   html[data-ss-light] body :is(button.bad,button.wrong,.choice.wrong,.feedback.wrong){background:#fbe4e4!important;color:#8b2227!important;border-color:#ad3336!important}
   html[data-ss-light] body :is(.kicker,.eyebrow,.section-label,.section-number,.learningObjectivesSS>strong){color:var(--subject64)!important}
   html[data-ss-light] body .ring64 span{background:var(--panel)!important;color:var(--subject64)!important}
   html[data-ss-light] body .wxLesson .wxFig figcaption{color:#e1eef4!important}
   ${x.url.endsWith('FML_Maths_Workbook.html')?`
   html[data-ss-light] body :is(article,footer){background:var(--panel)!important;color:var(--ink)!important;border-color:var(--line)!important}
   html[data-ss-light] body :is(a,summary,small,label,nav a){color:var(--subject64)!important}
   html[data-ss-light] body nav a.active{background:var(--soft)!important}
   html[data-ss-light] body :is(strong,output){color:var(--gold)!important}
   html[data-ss-light] body :is(.muted){color:var(--muted)!important}
   html[data-ss-light] body :is(.formula,.equation){background:var(--code)!important;color:var(--ink)!important}
   `:''}
  }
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

   /* Compact answer cards, including unloaded/hidden help results. */
   body details:has(>.whyPanel){padding:12px 14px!important}
   body details[open]:has(>.whyPanel)>summary{margin:0 0 8px!important}
   body details .whyPanel{margin:8px 0 0!important;padding:12px 14px!important}
   body .whyPanel>.whyLine,body .whyPanel>section,body .whyPanel>details,body .whyPanel .whyWork>li{margin:0 0 8px!important;padding:0!important;line-height:1.55!important}
   body .whyPanel>.whyLine.whyPrompt{padding-bottom:8px!important;margin-bottom:8px!important}
   body .whyPanel>.whyLine.whyResult{border-top:none!important;padding-top:0!important}
   body .whyPanel>.whyLine.model24{margin:0 0 8px!important}
   body .whyPanel .whyWork{margin:6px 0 0!important;padding:0!important}
   body .whyPanel>.step64{margin:0 0 8px!important}
   body .whyPanel>.pip53{margin:4px 0 0!important;padding:9px 13px!important;white-space:normal!important;min-height:40px}
   body .whyPanel>.pipReply53:not([hidden]){margin:10px 0 0!important;padding:8px 0 0!important;border-top:1px solid var(--line,#415871);white-space:pre-wrap;line-height:1.6}
   body .whyPanel>.pipReply53[hidden],body .whyPanel>.pipReply53:empty{display:none!important;margin:0!important;padding:0!important}
   @media(max-width:560px){body details:has(>.whyPanel){padding:10px!important}body details .whyPanel{padding:11px 12px!important}}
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
  const keywordSupport=attachKeywords(d,x,make)
  const explicitWorkbookGrade=!x.bonus&&(x.m===0||x.m===1||x.m===2&&x.r>=9)
  if(explicitWorkbookGrade)d.addEventListener('study-space-workbook-graded',event=>{
   const card=event.target,g=event.detail||{},week=Number(g.week)
   const validCard=x.m===0?card.matches?.('.mcqitem'):x.m===1?card.matches?.('.studybox .question'):card.matches?.('.q')
   const validIdentity=x.m===0?/^(?:review\/\d+|topic\/\d+\/entry\/\d+\/(?:definition|keyword)|coverage\/\d+\/item\/\d+)$/:x.m===1?/^(?:case\/\d+\/field\/\d+|coverage\/\d+\/item\/\d+)$/:/^lesson\/\d+\/item\/\d+$/
   if(!validCard||g.module!==x.m||!validIdentity.test(g.identity)||typeof g.ok!=='boolean'||!Number.isInteger(week))return
   const r=x.m===1?week:week-1
   if(r<0||r>=(x.m===0?10:11)||x.m!==1&&r!==x.r)return
   const canonical='workbook-mcq/'+x.m+'/'+week+'/'+g.identity
   const help=!!keywordSupport.consumeHelp?.(card);g.helped=help
   const prompt=[clean(card.querySelector('legend,strong,:scope>p,:scope>b')),clean(card.querySelector('strong+p'))].filter(Boolean).join(' ')
   const stem=text=>String(text||'').replace(/^\s*\d+[.]\s*/,'').replace(/\s+/g,' ').trim()
   const current=stem(prompt),prefix=x.id+'-'
   const history=mastery2.history()
   // Old records included both shuffled question position and global DOM index. Preserve
   // those events and XP verbatim; suppress only a second first-correct award where
   // a matching prior independent answer can be identified from the historical stem.
   const oldCredited=history.some(h=>{
    if(h.m!==x.m||h.r!==x.r||!h.ok||h.help||h.source!=='Workbook MCQ'||!String(h.key).startsWith(prefix))return false
    const raw=String(h.key).slice(prefix.length).replace(/-\d+$/,'')
    const prior=stem(raw)
    return !!prior&&(prior===current||raw.length>=109&&prior.length>=100&&current.startsWith(prior))
   })
   if(!history.some(h=>(h.canonical||h.key)===canonical)&&(oldCredited||g.legacyCorrect))mastery2.award('question',canonical,0)
   learning66.log(x.m,r,canonical,g.ok,'Quiz',help,{difficulty:'Foundation',verified:true,canonical,family:canonical,source:'Workbook MCQ stable',evidenceStem:current,...(typeof workbookFeedback!=='undefined'?workbookFeedback.context(card):{})})
   if(!g.ok){
    const section=card.closest('section,article'),answer=card.dataset.solution||''
    put('mistake/'+x.url+'/'+canonical,{url:x.url,section:section?.id||'',anchor:prompt.slice(0,70),text:[prompt,'Your answer · '+String(g.choice||''),answer?'Model answer · '+answer:''].filter(Boolean).join(' — ')})
   }
   setTimeout(refresh,80)
  })
  // Older Ethics uses a dedicated grader. Only its actual answer submission emits this event.
  // Stable case/field identities survive shuffled choices, redraws and equivalent cumulative variants.
  if(x.m===2&&!x.bonus&&x.r>=0&&x.r<9)d.addEventListener('study-space-ethics-graded',event=>{
   const card=event.target,detail=event.detail||{},week=Number(detail.week),id=String(detail.key||'')
   const match=/^([FC]?)(\d+)_(\d+)$/.exec(id)
   if(week!==x.r+1||!match||typeof detail.ok!=='boolean'||!card.matches?.('.livequiz .challenge')||card.id!=='q'+id)return
   const canonical='ethics-workbook/'+week+(match[1]==='C'?'/coverage/'+Number(match[2])+'/item/':'/case/'+Number(match[2])+'/field/')+Number(match[3]),help=!!keywordSupport.consumeHelp?.(card)
   detail.helped=help
   // Existing first-correct legacy awards are already in the preserved XP baseline. Seed a
   // zero award only for an old item without any new mastery history, never for a fresh/assisted retry.
   if(detail.legacyCorrect&&!mastery2.history().some(h=>(h.canonical||h.key)===canonical))mastery2.award('question',canonical,0)
   learning66.log(x.m,x.r,canonical,detail.ok,'Quiz',help,{difficulty:'Foundation',verified:true,canonical,family:canonical,source:id.startsWith('F')?'Ethics workbook cumulative MCQ':'Ethics workbook section MCQ',...(!id.startsWith('F')&&typeof workbookFeedback!=='undefined'?workbookFeedback.context(card):{})})
  })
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
   put('bookmark/'+x.url+'/'+section.id+'/'+text.slice(0,72),{url:x.url,section:section.id,text,anchor:quote.replace(/\s+/g,' ').slice(0,70)})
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
   for(const control of section.querySelectorAll(':scope > .cvFinish,:scope > .cvNav,:scope > .section-actions,:scope > button.next'))section.append(control)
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
  function compactWalkthrough(p,calculation){
   const norm=n=>(n?.textContent||'').replace(/\s+/g,' ').trim()
   const model=p.querySelector(':scope>.model24')
   const genericCheck='Compare the result with the question. Substitute it back where possible and check the units, sign and rounding.'
   const genericCase='Change one fact in the scenario. Which part of the conclusion still follows, and which depends on that fact?'
   // Only replace the generated closing fallback. Use the actual question, not
   // unrelated neighbouring content or a model-generated guess.
   const question=norm(p.querySelector(':scope>.whyPrompt'))||norm(p.querySelector(':scope>.whyLine.whyPrompt'))
   const q=question.replace(/^(?:Question|Worked example|Practice exam question[^—]*)\s*[—·:]\s*/i,'')
   const choose=rules=>rules.find(([id,pattern])=>(id!=='feature-target'||x.m===0)&&pattern.test(q))
   const numerical=[
    ['vector-length',/\b(?:vector.*length|normalise [a-z]\s*=|normalize [a-z]\s*=|unit vector|length of (?:the )?vector)\b/i,'Check the norm from squared components; after normalising, length should be one and a nonzero vector keeps its direction.'],
    ['vector-products',/\b(?:elementwise product|element.wise product|xᵀy|dot product)\b/i,'Which output is requested: one scalar sum of matching products, or a vector of separate componentwise products?'],
    ['residual-measures',/\b(?:error measures|mean absolute error|root mean squared error|mean squared error|two errors|sum of errors|residuals.*differ)\b/i,'Check whether errors are signed, absolute or squared before aggregating; opposite signs must not cancel in absolute or squared loss.'],
    ['neighbour-vote',/\b(?:nearest labels|equal votes|distances paired|predict the class for K|K\s*=\s*\d+.*neighbou?r)\b/i,'Keep the distance and class label paired while sorting; choose K neighbours, then count votes under the specified voting rule.'],
    ['colour-coordinates',/\b(?:turn the ball blue|still ball|crop.*ball|dot moves from|journey)\b/i,'Check that colour values and coordinate positions are separate; for movement, subtract the start position from the end.'],
    ['edge-difference',/\b(?:strongest change|edge strength|row reads|adjacent differences)\b/i,'Compare neighbouring intensity differences, retaining the direction if signed response is requested.'],
    ['rotation',/\b(?:rotate|anticlockwise|quarter.turn|translation order|rotate and translate|rotation matrix)\b/i,'Check the pivot, coordinate convention and order; apply the inverse transform to recover the original point.'],
    ['equal-logits',/\b(?:equal logits|logits.*equal|equal scores)\b/i,'If the scores are identical, do their exponentials match and do the resulting probabilities sum to one?'],
    ['reprojection-error',/\breprojection error\b/i,'Compare measured and projected image coordinates in the same units; use the requested distance between them.'],
    ['affine-matches',/\b(?:point matches|correspondences)\b.*\b(?:affine|homography|transformation)\b/i,'Count independent unknowns and constraints per correspondence; check that point configurations are non-degenerate.'],
    ['pooling',/\b(?:max pooling|average pooling|pool the block|pool each map)\b/i,'Which values lie inside one pooling window? Apply the stated max or mean, then use stride and padding to count outputs.'],
    ['frame-noise',/\b(?:independent frame noise|aligned frames.*reduce|reduce.*\bnoise)\b/i,'Check that independent-frame averaging reduces noise standard deviation by the square root of the number of frames.'],
    ['tree-average',/\b(?:trees predict|ensemble predicts|tree predictions)\b/i,'Use the stated ensemble weighting; for equal-weight regression trees, average their individual predictions.'],
    ['boosting',/\b(?:boosting|residual.tree|weak classifier)\b/i,'Check whether the next stage changes example weights or adds a scaled correction to the current prediction.'],
    ['retained-variance',/\b(?:eigenvalues?|components?)\b.*\b(?:retain|variance|explained)\b/i,'Add the largest retained eigenvalues and divide by total variance; is the percentage threshold reached?'],
    ['dropout',/\b(?:dropout|retention probability|retained unit)\b/i,'Is the unit retained or dropped? For inverted dropout, verify the retained activation is scaled by the keep probability.'],
    ['masked-loss',/\b(?:masked.only|masked patches?.*loss|MAE loss|loss.*masked patches?)\b/i,'Check the loss includes only the specified masked targets; visible patches must not enter a masked-only mean.'],
    ['patch-count',/\b(?:patches|patch tokens|patch count|patch values)\b/i,'Count patches along both image axes, then distinguish total, visible and masked tokens and any extra class token.'],
    ['f1',/\bF1\b|harmonic mean/i,'Check that F1 lies between the two positive precision and recall values; it should be nearer the smaller one.'],
    ['average-precision',/\b(?:mAP|AP)\b|\b[Aa]verage precision\b/,'Have you used precision at each relevant rank and the intended averaging rule, rather than averaging raw ranks?'],
    ['retrieval-rank',/\b(?:rank|returned results|retrieved items)\b.*\b(?:relevant|hits|recall|precision)\b|\b(?:relevant|hits)\b.*\b(?:rank|cutoff|returned|retrieved)\b/i,'At the requested cutoff, count relevant results returned; distinguish precision of returned results from recall of all relevant items.'],
    ['iou-dice',/\b(?:IoU|Jaccard|Dice|intersection over union|overlap coefficient)\b/i,'Check the overlap and denominator separately; shared pixels must not be counted twice in the union.'],
    ['gap-ratio',/\b(?:selection gap|rate gap|percentage points|rate ratio|ratio of rates|relative rate|referral rate|approval rates|selection rates|false.positive rates)\b/i,'Use each group’s own population. Is the requested comparison a percentage-point difference or a ratio?'],
    ['false-rate',/\b(?:false[- ]positive|false[- ]negative|FPR|FNR|specificity|sensitivity|recall|precision|confusion matrix|TP\s*[=:]|FP\s*[=:]|TN\s*[=:]|FN\s*[=:])\b/i,'Name the reference population before dividing: actual positives, actual negatives, or predicted positives? Do the counts match that population?'],
    ['accuracy',/\b(?:accuracy|decisions were right|misclassified|correct decisions|correct predictions|correct classifications)\b/i,'Count the correct cases and all assessed cases separately. Would the result hide an important minority class?'],
    ['regression-residual',/\b(?:residual degrees of freedom|RSE)\b/i,'Check how many fitted coefficients consume degrees of freedom, then verify the residual variance and its square root.'],
    ['regression-error',/\b(?:residual|observed minus predicted|predicted too high|predicted too low|how far off|prediction error|squared error)\b/i,'Recompute the prediction from the given input. Is observed minus predicted signed correctly, and squared only if requested?'],
    ['regression',/\b(?:regression|least squares|fitted (?:line|rule)|intercept|prediction rule|delivery costs|predicted rent|staff sandwich|rule predict|passers.by|predicted.*observed)\b|ŷ\s*=/i,'Substitute the given input into the fitted rule; check the units of the slope and whether the intercept is added once.'],
    ['bayes',/\b(?:Bayes|posterior|prior probability|conditional probability|likelihood ratio)\b/i,'Check which event is conditioned on; the denominator must include all routes to the observed evidence.'],
    ['odds',/\b(?:odds|logit|sigmoid|logistic|BCE|binary cross.entropy)\b/i,'Check whether you need odds, a logit or a probability; a probability must lie between zero and one.'],
    ['softmax',/\b(?:softmax|cross.entropy|negative log loss)\b/i,'For class probabilities, check the total is one; the loss uses the probability assigned to the correct target.'],
    ['svm',/\b(?:SVM|margin|hyperplane|decision boundary|support vector)\b/i,'Check whether the question asks for the score, predicted side or perpendicular distance to the boundary; they are not interchangeable.'],
    ['attention',/\b(?:attention|query key|attention weights|transformer)\b/i,'Check which token supplies the query and which tokens supply keys and values; attention weights should normalise over the allowed keys.'],
    ['kmeans',/\b(?:K.means|cluster centre|cluster centers|cluster centre|dendrogram|grouping.*centre|cluster.*SSE|clusters? .*centre|centre.*SSE|joins cluster)\b/i,'Keep the old centres fixed while assigning points, then recompute each centre from its assigned members.'],
    ['centroid',/\b(?:centroid|first (?:horizontal|vertical) moment|shape moment)\b/i,'Check the coordinate weighting and divide by the total area or mass, not by an unrelated image dimension.'],
    ['stereo',/\b(?:stereo|disparity|pixel gap|depth from|two aligned cameras)\b|\bcamera.*baseline\b/i,'Check disparity in the stated left/right convention; with fixed focal length and baseline, larger disparity means nearer depth.'],
    ['projection',/\b(?:focal length|pinhole|projected|projection|perspective|homogeneous division|image plane)\b/i,'Substitute the depth into the projection relationship; for fixed focal length, should a farther object appear smaller?'],
    ['motion',/\b(?:velocity|speed|frame intervals?|frames per second|pixels per frame|elapsed time)\b/i,'Check whether the denominator is time or frame intervals; keep the displacement direction separate from speed magnitude.'],
    ['pixel-storage',/\b(?:bytes|bits per channel|grey levels|gray levels|storage|uncompressed image)\b/i,'Check whether the question asks for bits or bytes; multiply pixels by channels and bits per channel before converting.'],
    ['time-windows',/\b(?:time points|time series|complete windows|previous \d+ to predict)\b/i,'Count only complete input–target windows; check whether the next target still fits inside the available sequence.'],
    ['convolution',/\b(?:convolution|cross.correlation|kernel|stride|padding|filter response|filter outputs?|filter window|filter weights|pixel window)\b/i,'Trace one window: which input positions and weights contribute? Check stride, padding and whether the kernel is flipped.'],
    ['shape',/\b(?:tensor|shape|dimensions|channels?|parameter count|head parameters|features per image|concatenate|count learned weights)\b/i,'List each axis in order and check which dimensions change; for parameters, count weights and any stated biases separately.'],
    ['dot-product',/\b(?:dot product|weighted sum|linear combination|inner product)\b/i,'Multiply matching inputs and weights before adding; include the bias exactly once if the rule has one.'],
    ['variance',/\b(?:variance|standard deviation|covariance|correlation)\b/i,'Check that you use the intended measure of spread or co-movement, and its stated normalisation.'],
    ['summation',/\b(?:sum of|mean of|average of|calculate.*mean|find.*mean|compute.*mean|summation)\b|[∑Σ]/i,'Check that each intended entry is included once, then divide by the correct number of entries if taking a mean.'],
    ['distance',/\b(?:Euclidean|Manhattan|distance|nearest neighbou?r|norm|direct path)\b/i,'Check that you compare matching coordinates and apply the requested distance rule, not a different norm.'],
    ['coordinates',/\b(?:coordinate|address|origin|translation|rotation|transformation|passive change|active change|move right|move left|displacement)\b/i,'Which frame and sign convention are used? Apply the inverse change if possible and verify the original point.'],
    ['gradient',/\b(?:gradient|learning rate|SGD|weight update|gradient descent|backpropagation)\b/i,'Check the sign of the gradient and learning-rate step; an update for minimisation moves against the gradient.'],
    ['activation',/\b(?:ReLU|activation|neuron|weighted input)\b/i,'Compute the weighted sum first, then apply the stated activation; only the activation output goes onward.'],
    ['tree',/\b(?:trees?|leaf|leaves|pruning|impurity|Gini|parent mean|child predictions)\b/i,'Check which samples follow each branch; the split score or leaf prediction must use those samples, not the parent by default.'],
    ['epoch',/\b(?:epoch|batch size|updates per epoch|complete batches)\b/i,'Count examples per batch and batches per epoch; check whether the final incomplete batch is included.'],
    ['numeric-threshold',/\b(?:cut.off|threshold|flagged|flagging)\b/i,'Apply the stated cutoff to each score; check equality at the threshold and whether a higher or lower score is flagged.'],
    ['cost',/\b(?:cost|break.even|threshold|saving)\b/i,'Separate each error or cost component. Apply its own weight and check the requested total, difference or break-even condition.']
   ]
   const concepts=[
    ['residual-measures',/\b(?:residuals?|observed minus predicted|two errors|error measures|square residuals|εᵢ|eᵢ)\b/i,'Distinguish observed-minus-predicted residuals from unobserved population errors; do signed, absolute or squared errors answer this question?'],
    ['learning-v-rule',/\b(?:stores every training email|door opens.*sensor|does it learn|learner get its target|predicts the original missing pixels|only .* named|only .* names)\b/i,'Are the predictions fitted from examples or fixed by a hand-written rule? If fitted, where does the training target come from?'],
    ['probability-task',/\b(?:probability prediction|belongs to .*class|real score.*probability|confidently wrong|logits.*equal|equal logits)\b/i,'Does the output represent a score, a probability or a hard class? Check whether probabilities are valid and how confidence affects loss.'],
    ['bootstrap',/\b(?:bootstrap(?:ping)?|OOB|out.of.bag|observation be left out.*sample|sample of the same size)\b/i,'Check which samples a learner saw during fitting; out-of-bag evidence must come from examples not used by that learner.'],
    ['linear-stack',/\b(?:every layer just draws a line|hidden layer.*affine|only affine operations|five linear layers)\b/i,'Would composing only affine maps still give one affine map? Identify where a nonlinearity changes expressive power.'],
    ['batch-pipeline',/\b(?:minibatches|packs a batch|fetches a sample|normalisation statistics|normalization statistics)\b/i,'Separate sample loading, batch assembly and fitting preprocessing; which data may supply the fitted statistics?'],
    ['pixel-colour-motion',/\b(?:turn the ball blue|colour.*without moving|cropping.*still ball|why did only one number change)\b/i,'Which changed: the colour value, the physical position, or its reported coordinate?'],
    ['smoothing-edge',/\b(?:smoothing before edge|edge detection|strongest change|edge strength)\b/i,'Which local intensity change marks the edge? Would excessive smoothing remove or weaken that evidence?'],
    ['geometric-matching',/\b(?:homography|point matches|correspondences?|tolerance of .*pixels|rotated book cover|corner easier to match|geometric verification)\b/i,'Can the proposed matches satisfy one geometrically consistent transformation? Check residuals and independent correspondences.'],
    ['histogram',/\b(?:normalised histogram|normalized histogram|identical descriptors|same descriptors|different flags)\b/i,'Does the representation keep spatial arrangement or only counts? Could different images produce the same descriptor?'],
    ['morphology',/\b(?:foreground speckles|isolated speck|morpholog|erosion|dilation|opening|closing)\b/i,'Which foreground structures shrink, grow or disappear under the stated operation? Verify it preserves the needed object.'],
    ['hough',/\b(?:Hough space|Hough transform|pixels vote for a line|separate pixels vote)\b/i,'In image space, what is one point? In parameter space, what does its vote represent, and where do votes intersect?'],
    ['ncc',/\b(?:NCC|normalised cross.correlation|normalized cross.correlation|patch gets brighter everywhere)\b/i,'What brightness changes does normalisation remove, and which geometric changes still disrupt the match?'],
    ['rotation-order',/\b(?:rotate and translate|rotation.*opposite order|R−1=R|R\^.?-1|transformation.*swapped|which direction does a transformation)\b/i,'Which direction does the transformation map, and which operation is applied first? Check by tracing one point or applying the inverse.'],
    ['epipolar',/\b(?:epipolar|search along a line|viewing rays.*camera separation|x2TFx1|x₂.*F.*x₁)\b/i,'Which image point maps to which epipolar line? Check the matrix direction and whether the corresponding point lies on that line.'],
    ['variational-encoder',/\b(?:variational encoder|VAE|autoencoder)\b/i,'What is encoded, what is reconstructed, and why might the latent representation include a distribution rather than one point?'],
    ['snake-weights',/\b(?:snake weights|active contour|snake energy)\b/i,'Which term favours smoothness and which term attracts the contour to image evidence? What happens if one dominates?'],
    ['nonlinearity',/\b(?:why add a step after the weighted sum|more flexible than a weighted sum|linear layers without nonlinear)\b/i,'Could a stack of purely linear operations express a new nonlinear relationship without an activation?'],
    ['active-passive',/\b(?:active (?:change|transformation)|passive|reference frame|change of origin|reporting origin|stationary ball|fixed point)\b/i,'Did the physical point move, or did only its numerical coordinates change? State which frame is fixed.'],
    ['dropout',/\b(?:dropout|batch normalisation|batch normalization)\b/i,'Distinguish training from evaluation behaviour; which randomness or stored statistics should be used at each stage?'],
    ['pca',/\b(?:PCA|principal component|LDA|linear discriminant|dimensionality reduction|eigenvector)\b/i,'Identify what the method optimises and whether it needs labels; check whether fitting uses training data only.'],
    ['leakage',/\b(?:leak|training and test|train and test|held.out|test set|cross.validation|validation set|randomly splitting|split.*patient|entire dataset)\b/i,'Which data were available when fitting or choosing settings? Keep the genuinely unseen evaluation data outside every fitting step.'],
    ['generalisation',/\b(?:generalisation|generalization|learnt|learned anything|memorise|memoriz|overfit|unseen examples|new patients)\b/i,'What result on genuinely unseen examples would distinguish learning a reusable pattern from memorising training cases?'],
    ['learning-types',/\b(?:supervised|unsupervised|self.supervised|semi.supervised|reinforcement learning|manual labels|learning target|clustering|category labels)\b/i,'Where does the training target come from: supplied labels, the data itself, environmental reward, or no target?'],
    ['precision-recall',/\b(?:precision|recall|false positives?|false negatives?|FPR|FNR|confusion|sensitivity|specificity|AUC|ROC)\b/i,'State the denominator of the metric, and the kind of mistake it reveals. Would a different decision threshold alter it?'],
    ['image-threshold',/\b(?:threshold|cut.off)\b.*\b(?:text|image|pixel|lighting|illumination)\b/i,'Check whether the lighting varies spatially; would the same global cutoff separate foreground and background everywhere?'],
    ['threshold',/\b(?:threshold|cut.off|decision from|probability from a decision|flagged|flagging)\b/i,'Keep scores and the decision rule separate: which decisions change if the cutoff moves while scores stay fixed?'],
    ['causality',/\b(?:causality|causal|intervention|correlation|caused|confounding)\b/i,'Does the evidence show an association or an intervention effect? Name a plausible alternative cause.'],
    ['nearest-neighbour',/\b(?:KNN|nearest.neighbou?r|neighbours?|distance metric)\b/i,'Which neighbours are selected under the stated scale and distance? Is the conclusion a vote or an average?'],
    ['svm-kernel',/\b(?:SVM|margin|support vector|RBF|kernel trick|hyperplane)\b/i,'Distinguish the decision boundary, margin and kernel-induced similarity; which one would the proposed change affect?'],
    ['signed-score',/\b(?:negative for .*positive for|positive for .*negative for|signed score|decision boundary)\b/i,'Check the stated sign convention; a score’s sign gives the class decision, not a calibrated probability.'],
    ['tree-average',/\b(?:trees predict|ensemble predicts|tree predictions)\b/i,'Check whether the ensemble combines class votes or numeric predictions; use the aggregation rule stated.'],
    ['tree-ensemble',/\b(?:trees?|forest|bagging|boosting|leaf|split|pruning|impurity)\b/i,'Identify what is learned in one tree versus how multiple trees combine or correct their predictions.'],
    ['regression-error',/\b(?:residual|prediction error|squared error)\b/i,'Is the prediction too high or too low? Check the sign under the observed-minus-predicted convention.'],
    ['parameters',/\b(?:count learned weights|parameter count|how many parameters|number of parameters|count.*parameters|trainable parameters)\b/i,'Check the number of input-to-output connections and whether each output has a bias.'],
    ['summation-vector',/\b(?:dot product|matrix multiplication|vector multiplication)\b/i,'Check which entries correspond before combining them; preserve the stated order and dimensions.'],
    ['neural-activation',/\b(?:activation|neuron|linear layers|nonlinear|weighted sum|ReLU)\b/i,'Could stacking the same operations without a nonlinear activation still express a new nonlinear relationship?'],
    ['gradient-training',/\b(?:gradient|backpropagation|SGD|learning rate|training update|training.*weights|weights.*training|weight update)\b/i,'Which quantities are learned, and which settings are fixed by the experiment? Trace the update to the stated objective.'],
    ['cnn-filter',/\b(?:CNN|convolution|image filter|learned filter|filter weights|kernel|SIFT|feature map|pooling)\b/i,'Which operation creates the response, and which weights are learned rather than hand-designed?'],
    ['attention',/\b(?:attention|transformer|token|patch attends|query.*key)\b/i,'Which positions contribute information to this token, and how are those contributions weighted?'],
    ['augmentation',/\b(?:augmentation|flipped|horizontal flip|crop.*label)\b/i,'Does the proposed transformation preserve the target label for this task, or can it change the correct answer?'],
    ['segmentation',/\b(?:semantic segmentation|instance segmentation|segmentation|pixel.*class|mask|filled region|outline)\b/i,'What output is required: a class per pixel, a separate object identity, or merely an outline?'],
    ['retrieval',/\b(?:retrieval|rank|search return|geometric verification|visual vocabulary|descriptor)\b/i,'Does the output identify a category or rank specific matching instances? What evidence tests the correspondence?'],
    ['tracking',/\b(?:tracking|tracker|tracked|frame|identity continuity|detector briefly fails)\b/i,'Can the same object identity be followed across frames, rather than detecting a new object independently each time?'],
    ['stereo',/\b(?:stereo|disparity|epipolar|fundamental matrix|weak calibration|multi.view)\b|\bcamera.*baseline\b/i,'Which relation is constrained by the camera geometry, and what extra information is needed to recover metric depth?'],
    ['projection',/\b(?:projection|perspective|homogeneous|focal length|image plane)\b/i,'Which quantities are 3D coordinates, and which are image coordinates? Where does depth enter the mapping?'],
    ['representation',/\b(?:image vector|pixel order|pixel|RGB|colour|image storage|row.*column)\b/i,'Keep the pixel positions and channel values distinct; would changing the order change the interpretation?'],
    ['shape',/\b(?:shape descriptor|region.based|silhouette|invariance|outline|filled region)\b/i,'Which property should remain unchanged under the transformation, and which evidence would show the descriptor failed?'],
    ['gan',/\b(?:GAN|generator|discriminator|adversarial)\b/i,'Which network is being updated, what signal reaches it, and what stays fixed during that update?'],
    ['contrastive',/\b(?:CLIP|contrastive|positive pair|negative pair|positive sample.*negative|negative sample.*positive)\b/i,'Which pairs should become closer or farther apart, and is the objective aligned with that distinction?'],
    ['feature-target',/\b(?:feature.*target|target.*feature|one observation|input.*output|goes in.*comes out|what is a feature|what is a target|which quantities are inputs)\b/i,'Identify one complete observation, its input features and the target (if the task uses one).'],
    ['classification-regression',/\b(?:classification|regression|classify|categorical target|continuous target)\b/i,'What type of output is required: a category, probability or continuous number? Does the chosen model match it?']
   ]
   const cases=[
    ['agent-permission',/\b(?:planner.*execute|agentic action|cannot execute|execute its own code|initiate transfers|live write)\b/i,'What action is newly possible, which permission enables it, and which person can stop or reverse it?'],
    ['historical-label',/\b(?:past hires|sole examples of merit|more training data.*universal|historical labels|measurement and feedback)\b/i,'Who or what supplied the labels? Could previous decisions influence what is treated as success, even with more examples?'],
    ['intelligibility',/\b(?:readable rule|bizarre correlation|non.intuitiveness|intelligibility|intuitive explanation)\b/i,'Can someone read the rule and still find its reasoning unjustified? Check the evidence for the decisive relationship.'],
    ['data-flow',/\b(?:final answer from a hosted assistant|client notes.*external chat|data.flow review|integration integrity|semantic consistency|field passes validation)\b/i,'Trace data from collection through transfer, processing and output. Which controls or source checks are missing along that path?'],
    ['copyright-intermediate',/\b(?:deletes its corpus|model is just numbers|intermediate copying|corpus after fitting)\b/i,'Separate what was copied during training from what remains in the model or output; which stage needs its own evidence?'],
    ['frozen-inference',/\b(?:frozen trained predictor|freezes a trained model|claim about inference|runs only when clicked)\b/i,'Does the model infer a result from new input even if its learned parameters are frozen and a human initiates the run?'],
    ['policy-change',/\b(?:material change|contractor coverage|organisational fit|operational critique)\b/i,'Which users, tasks and changes fall within the approval? Name a trigger for review and proof the rule actually applies.'],
    ['benefit-validation',/\b(?:benefit validation|high adoption percentage|adoption rates)\b/i,'What outcome, baseline and comparison would establish benefit rather than simply widespread use?'],
    ['hindsight',/\b(?:hindsight bias|information discovered later|judg.*later information)\b/i,'What evidence was actually available at the time of the decision, rather than only afterwards?'],
    ['accountability',/\b(?:accountability|appeals?|reviewers?|review.*result|contest|challenge refusals?|reverse|override|refused applicant|human oversight|deployer oversight|human review)\b/i,'Can the responsible reviewer see the decision evidence and actually change or reverse the outcome?'],
    ['causality',/\b(?:causal inference|causal claim|cause of|caused the gap|proves.*caused|confounding)\b/i,'What would distinguish the claimed cause from an alternative explanation? Identify the comparison or evidence needed.'],
    ['proportionality',/\b(?:proportionate|legitimate aim|less intrusive|need.*fairness|alternative design|benefits.*harms)\b/i,'Name the aim and a plausible less intrusive alternative; what evidence shows whether the extra burden is justified?'],
    ['disparity',/\b(?:fairness|disparity|disadvantages?|COMPAS|equal offers|different cutoffs?|group.*gap|protected characteristic|selection bias|subgroup|bias against|certificate caused|cutoffs?.*sex)\b/i,'Which groups and comparison populations are relevant? Does the evidence establish a gap, or also establish its cause?'],
    ['privacy-identifiability',/\b(?:re.identif|anonymous|anonym|rare job|identif|pseudonym|linked records|lookup key|grouping enough|obscure records)\b/i,'Could a realistic recipient link the data back to someone using other information? Name the linkage evidence.'],
    ['copyright',/\b(?:copyright|training copies|training practice|training question|29A|Getty|opt.out|licen[cs]|output.*own|own.*output|human design|authorship|substantial paragraph|copied passage)\b/i,'Separate permission to copy for training, rights in the generated output, and whether publication infringes an identifiable work.'],
    ['privacy-purpose',/\b(?:lawful basis|special.category|consent|purpose|retention|privacy|personal data|health data|illness|public posts|information journey|collecting chats|reusing.*training)\b/i,'Identify the actual data, purpose and recipients; what evidence establishes that the proposed processing is justified and bounded?'],
    ['ai-act',/\b(?:AI Act|classification sequence|listed use|high.risk|provider obligation|provider duties|deployer|intended purpose|limited.task|definition.*system|Clearview sanctions|fixed cut.off.*inference|where is the inference)\b/i,'Identify the actual use, role and applicable classification condition before assigning obligations; what evidence supports each?'],
    ['data-quality',/\b(?:data quality|stale|yesterday.s data|gross.*net|identity key|incorrect record|corrected centrally|join |warehouse|masking|raw records|tax year|citation)\b/i,'Trace the value back to its source, then check whether the correction reaches the actual decision or released output.'],
    ['transparency',/\b(?:transparency|explanation|code.*public|decision trace|convincing reason|discloses?|invent.*reason|reasoning trace|black box|audit log|cannot explain|decline.*reason)\b/i,'Could the explanation be checked against the actual decision trace, rather than merely sounding plausible?'],
    ['governance',/\b(?:governance|policy|approval|approved tool|approved.*assistant|annual review|annual training|inventory|staff guidance|supplier settings|release condition|disclosure threshold)\b/i,'Does the control name an accountable owner, a trigger, an action and evidence that it happens before the harm?'],
    ['authority',/\b(?:agency|agent|authoris|authority|system boundaries|automated run|permission|live records|booking|employer.*cut.off|blames a model|model.*authorised)\b/i,'Who authorised the action, who could prevent it, and what decision log or permission record would establish that?'],
    ['finance-risk',/\b(?:financial authority|prudential|investment signal|orders? exceed limits|fraud|default rates|bank|credit|loan|affordability|financial)\b/i,'Separate the benefit or risk score from authority to act; what controls and outcome evidence protect the affected customer?'],
    ['liability',/\b(?:liability|negligence|overlapping regulation|court challenge|legal duty|breach of duty)\b/i,'Identify the specific duty or legal basis, the relevant conduct and evidence linking it to the alleged harm.'],
    ['evaluation',/\b(?:adoption rates|better service|effectiveness|success|evidence of benefit|average score|limits of security controls)\b/i,'What measurable outcome would show real benefit or harm, beyond activity counts or a single average?'],
    ['responsibility',/\b(?:responsibility|actor|stakeholder|responsible|ethical reasoning|moral|duty.based|consequential)\b/i,'Link one named actor’s actual capacity to act to a concrete precaution; explain who would still bear the remaining risk.']
   ]
   const plain=q.replace(/^\d+[.]\s*/,'')
   const quantitative=calculation||/\b(?:calculate|compute|find|how many|how far|give the (?:value|result|shape|prediction)|what is the (?:value|result|distance|depth|cost|probability|prediction))\b/i.test(plain)&&/[0-9]/.test(plain)
   const selected=(quantitative?choose(numerical):null)||(x.m===2?choose(cases):choose(concepts))
   const genericMarks='Use the marks printed in the question. The numbered steps explain the method. Only an explicit marking scheme assigns points to individual parts.'
   const genericSum='The symbol ∑ means repeat the expression to its right for each indicated item and add the results. A repeated index picks entries from the same item. Complete each sum before dividing.'
   for(const line of [...p.querySelectorAll(':scope>.whyLine')]){
    const title=line.querySelector(':scope>b,:scope>strong')
    if(!title)continue
    const label=norm(title)
    // Target only repetitive generated text, preserving links and authored explanations.
    for(const node of [...line.childNodes])if(node.nodeType===3){
     const originalText=node.textContent
     if(selected&&/^(?:Check|Check yourself)$/i.test(label)&&(originalText.includes(genericCheck)||originalText.includes(genericCase))){node.textContent=originalText.replace(genericCheck,selected[2]).replace(genericCase,selected[2]);line.dataset.checkFocusSS=selected[0]}
     node.textContent=node.textContent.replace(genericCheck,calculation?'Substitute back if possible; check units, sign and rounding.':'Can you explain why this answer fits the question?').replace(genericMarks,'Use the question’s stated marks. Only a marking scheme confirms the point-by-point allocation.').replace(genericSum,'Σ: repeat the expression for each indicated item, then add. A repeated index refers to the same item. Complete the sum before dividing.')
    }
    if(calculation||!line.matches('.whyStep'))continue
    const body=norm(line).slice(label.length).replace(/^\s*[—·:–-]\s*/,'')
    if(/Read the evidence|Draw the conclusion|Interpret the result/i.test(label)&&body.length>12&&!line.querySelector('a,math,svg,table,button,input')){
     const intro=p.closest('details')?.parentElement.querySelector(':scope>p')
     if(norm(model).includes(body)||(intro?.getClientRects().length&&norm(intro)===body)){line.remove();continue}
    }
    if(/^Step \d+:/i.test(label))title.textContent=label.replace(/^Step \d+:\s*/i,'')
   }
  }
  function steps(p){
   if(seen.has(p))return
   seen.add(p)
   const calculation=pipStepAnswer53(p)
   compactWalkthrough(p,calculation)
   // This long, repeated worked regression example now has a compact exam route.
   // Preserve the original derivation, notation and student-by-student tables as optional depth.
   const question=p.querySelector(':scope>.whyPrompt')
   const model=[...p.querySelectorAll(':scope>.whyResult')].find(n=>/^Model answer/.test(clean(n)))
   if(question&&model&&/Fit a straight line by least squares to the following pairs of study hours and scores/.test(clean(question))&&clean(model).includes('41.5')){
    const original=[...p.children].filter(n=>n!==question&&n!==model&&!n.matches('.pip53,.pipReply53')&&!/^(Mark guidance|Check)/.test(clean(n)))
    const fold=make('details','regressionDepthSS','')
    fold.append(make('summary','','Why this works · full derivation and table'))
    original.forEach(n=>fold.append(n))
    const routes=[
     ['Find both means','x̄ = (1 + 2 + 3 + 4 + 5)/5 = 3; ȳ = (50 + 55 + 65 + 70 + 80)/5 = 64. The fitted line passes through the means.'],
     ['Calculate gaps','uᵢ = xᵢ − 3; vᵢ = yᵢ − 64. Hour gaps: −2, −1, 0, 1, 2. Score gaps: −14, −9, 1, 6, 16. Centre the observations to measure changes around the mean.'],
     ['Sum the products','Σuᵢvᵢ = 28 + 9 + 0 + 6 + 32 = 75. Pair each student’s hour and score gaps to measure how the two quantities move together.'],
     ['Calculate slope','Σuᵢ² = 4 + 1 + 0 + 1 + 4 = 10. m = Σuᵢvᵢ/Σuᵢ² = 75/10 = 7.5 points/hour. Divide by the spread in hours to obtain the least-squares slope.'],
     ['Calculate intercept','b = ȳ − mx̄ = 64 − 7.5 × 3 = 41.5. This makes the prediction equal to the mean score at the mean hours.']
    ]
    const goal=make('div','whyLine whyGoal','');goal.append(make('b','','Goal'),' — Fit the least-squares line ŷ = mx + b (m = slope, b = intercept).');model.before(goal)
    routes.forEach(([label,body],i)=>{const line=make('div','whyLine whyStep','');line.append(make('b','','Step '+(i+1)+': '+label),' — '+body);model.before(line)})
    model.after(fold)
   }
   const parts=[...p.children].filter(n=>n.matches('.whyStep')||n.matches('p')&&/^Step \d/.test(clean(n)))
   if(!parts.length)return
   if(!calculation){return}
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
   if(explicitWorkbookGrade){setTimeout(refresh,80);return}
   const index=[...d.querySelectorAll(selector)].indexOf(card)
   const prompt=[clean(card.querySelector('legend,strong,:scope>p,:scope>b')),clean(card.querySelector('strong+p'))].filter(Boolean).join(' ')
   const section=card.closest('section,article')
   const choice=clean(card.querySelector('input:checked')?.closest('label')||btn)
   setTimeout(()=>{
    const graded=card.isConnected?card:d.querySelectorAll(selector)[index]
    if(!x.bonus&&prompt&&graded?.querySelector('.bad,.good,.choice.wrong,.choice.right,.feedback.right,.feedback.wrong,button.right,button.wrong')){
     learning66.log(x.m,x.r,x.id+'-'+prompt.slice(0,110)+'-'+index,!graded.querySelector('.bad,.choice.wrong,.feedback.wrong,button.wrong'),'Quiz',keywordSupport.helped(card),{difficulty:'Foundation',verified:true,source:'Workbook MCQ',...(typeof workbookFeedback!=='undefined'?workbookFeedback.context(graded):{})})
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
  let lastQuote='',lastSection=null
  const rememberSelection=()=>{
   const selection=d.getSelection(),quote=selection?.toString().trim()
   if(quote){lastQuote=quote.slice(0,500);lastSection=sections.find(n=>n.contains(selection.anchorNode))||selection.anchorNode?.parentElement?.closest('section[id],article[id]')}
  }
  d.addEventListener('selectionchange',rememberSelection)
  d.addEventListener('pointerdown',()=>{lastQuote='';lastSection=null},true)
  $('save64').onclick=()=>{
   rememberSelection()
   const selection=d.getSelection()
   const section=lastQuote&&lastSection||selection?.toString().trim()&&selection.anchorNode?.parentElement?.closest('section,article')||sections.find(n=>n.getBoundingClientRect().bottom>0&&n.getBoundingClientRect().top<d.defaultView.innerHeight)||d.querySelector('main')||d.body
   save(section,lastQuote||selection?.toString().trim().slice(0,500));lastQuote='';lastSection=null
   $('save64').textContent='Saved ✓'
   setTimeout(()=>$('save64').textContent='Bookmark',1300)
  }
  $('exam64').onclick=()=>window.exam64(x.m,x.bonus||x.id!==x.m+'-'+x.r?null:topic(x))
  $('learnGuide2').hidden=!!x.bonus
  $('learnGuide2').onclick=()=>learningPath2.open(x.m,x.r)
  if(pending?.url===x.url){jump(d,pending);pending=null;return true}
  return false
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
 function log(m,r,key,ok,type,help=false,meta={}){
  const event=mastery2.record(m,r,key,ok,type,help,meta)
  // mastery2.record owns the single immutable attempt store. Never mirror
  // modern entries into history66, which is now a legacy-only migration source.
  return event.earned
 }
 function insights(box,m,rows){
  const list=mastery2.history().filter(t=>t.m===m&&mastery2.validEvidence(t)),first=new Map()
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
