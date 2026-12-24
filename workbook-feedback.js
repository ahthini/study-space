// Local presentation of verified learning evidence, plus accessible wide-table scrolling.
// No new marks, XP, model calls or personal data. Historical unmapped attempts remain topic-level.
const workbookFeedback=(()=>{
 const text=n=>String(n?.textContent||'').replace(/\s+/g,' ').trim()
 const clean=s=>String(s||'').replace(/\s+/g,' ').trim()
 const short=(s,n=180)=>clean(s).slice(0,n)
 const heading=el=>text(el.querySelector(':scope > h2,:scope > header > h2,:scope > h1,:scope > header > h1,:scope > h3,:scope > header > h3'))||clean(el.dataset?.title)
 const cardOf=el=>el.querySelector(':scope > .learningObjectivesSS')
 const idOf=el=>'section/'+(el.id||'title/'+encodeURIComponent(short(heading(el),100)))
 function context(card){
  if(!card?.ownerDocument)return {}
  for(let el=card;el&&el!==card.ownerDocument.body;el=el.parentElement){
   if(!el.matches('section,article,.learnStep')||!heading(el))continue
   // Only associate graded data with an explicitly displayed objective section.
   if(cardOf(el))return {objectiveId:idOf(el),objectiveLabel:short(heading(el))}
   const local=[...el.children].find(n=>n.matches('h2,h3,h4,strong,b')&&/^(?:your learning targets|learning objectives|learning targets|learning outcomes|objectives|what you should be able to do|by the end of (?:this|the) (?:section|lesson|week)|after this (?:section|lesson)|outcomes for this (?:section|lesson))[:.]?$/i.test(text(n)))
   if(local)return {objectiveId:idOf(el),objectiveLabel:short(heading(el))}
  }
  return {}
 }
 function summaries(m,r,rows,at=typeof iso==='function'?iso(new Date()):new Date().toISOString().slice(0,10)){
  const groups=new Map()
  for(const e of rows||[]){
   if(e?.m!==m||e.r!==r||!e.objectiveId||e.v2!==true||e.verified!==true||e.help||e.attempted===false)continue
   if(typeof mastery2!=='undefined'&&!mastery2.validEvidence(e))continue
   const g=groups.get(e.objectiveId)||{id:e.objectiveId,label:e.objectiveLabel||'Section objectives',families:new Map()}
   const k=e.family||e.canonical||e.key
   if(!k)continue
   const old=g.families.get(k)
   const compare=(a,b)=>(Number(a.at)||0)-(Number(b.at)||0)||String(a.day||'').localeCompare(String(b.day||''))
   g.families.set(k,{first:!old||compare(e,old.first)<0?e:old.first,last:!old||compare(e,old.last)>=0?e:old.last})
   groups.set(e.objectiveId,g)
  }
  return [...groups.values()].map(g=>{
   const states=[...g.families.values()],first=states.filter(s=>s.first.ok).length,latest=states.filter(s=>s.last.ok).length
   const missed=states.filter(s=>!s.last.ok),recovered=states.filter(s=>!s.first.ok&&s.last.ok).length
   const due=missed.filter(s=>s.last.day&&s.last.day<at).length
   return {id:g.id,label:g.label,first,latest,total:states.length,missed:missed.length,due,recovered}
  }).sort((a,b)=>b.missed-a.missed||b.due-a.due||a.label.localeCompare(b.label))
 }
 const sty=(d)=>{
  if(d.getElementById('workbookFeedbackStyleSS'))return
  const s=d.createElement('style');s.id='workbookFeedbackStyleSS';s.textContent=`
    .ssScrollHint{display:flex;align-items:center;gap:.45rem;font:600 .8rem/1.5 system-ui;text-align:left;margin:3px 0 5px;padding:4px 8px;color:var(--ss-ink,var(--ink,inherit));border-inline-start:3px solid var(--subject64,var(--accent,currentColor));background:color-mix(in srgb,var(--subject64,var(--accent,currentColor)) 7%,transparent);box-sizing:border-box;max-width:100%;overflow-wrap:anywhere}
    .ssScrollHint[hidden]{display:none!important}
    .ssScrollableTable:focus-visible{outline:2px solid var(--subject64,var(--accent,currentColor));outline-offset:2px}
    .objectiveProgressSS{border-top:1px solid var(--line,var(--rim,#81818b));padding-top:7px;margin:8px 0 0;font-size:.86rem;line-height:1.5;color:inherit}
    .objectiveProgressSS p{margin:4px 0}
    .objectiveProgressSS button{font:inherit;min-height:38px;max-width:100%;white-space:normal;overflow-wrap:anywhere}
    .objectiveSummarySS{margin:10px 0;padding:8px 12px;border:1px solid var(--line,var(--rim,#81818b));border-radius:10px;font-size:.88rem;color:inherit}
    .objectiveSummarySS>summary{font-weight:650;cursor:pointer}
    .objectiveSummarySS>div{margin-top:7px}
    @media print{.ssScrollHint,.objectiveProgressSS,.objectiveSummarySS{display:none!important}}
  `;d.head.append(s)
 }
 function scrollTables(d){
  if(!d?.body||d.__ssTableAccessibility)return
  d.__ssTableAccessibility=true;sty(d)
  const win=d.defaultView,areas=new Map(),observed=new WeakSet();let timer,number=0
  const schedule=()=>{clearTimeout(timer);timer=setTimeout(refresh,90)}
  const sizeObserver=typeof win.ResizeObserver==='function'?new win.ResizeObserver(schedule):null
  const restore=(node,entries)=>{for(const [key,val] of Object.entries(entries)){if(val===null)node.removeAttribute(key);else node.setAttribute(key,val)}}
  function setup(w,table){
   const hint=d.createElement('div');hint.className='ssScrollHint';hint.id='ssWideTableHint-'+(++number);hint.hidden=true
   w.before(hint)
   const original=Object.fromEntries(['tabindex','role','aria-label','aria-describedby'].map(a=>[a,w.getAttribute(a)]))
   const label=short(text(table.caption)||heading(table.closest('section,article')||table.parentElement)||'Scrollable table',100)
   const rec={hint,original,label,active:false}
   const arrow=e=>{
    if(e.target!==w||!rec.active||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
    e.preventDefault()
    const amount=Math.max(64,Math.round(w.clientWidth*.6))
    if(e.key==='Home')w.scrollLeft=0
    else if(e.key==='End')w.scrollLeft=w.scrollWidth-w.clientWidth
    else w.scrollLeft+=e.key==='ArrowLeft'?-amount:amount
   }
   const update=()=>{
    if(!rec.active)return
    const max=w.scrollWidth-w.clientWidth
    const wording=w.scrollLeft>=max-2?'← Scroll back to earlier columns · arrow keys when focused':w.scrollLeft>2?'↔ Scroll to see more columns · arrow keys when focused':'↔ Swipe or scroll to see all columns · arrow keys when focused'
    if(hint.textContent!==wording)hint.textContent=wording
   }
   w.addEventListener('keydown',arrow);w.addEventListener('scroll',update,{passive:true})
   rec.update=update;areas.set(w,rec);sizeObserver?.observe(w);sizeObserver?.observe(table)
   return rec
  }
  function refresh(){
   const detected=new Map()
   for(const table of d.querySelectorAll('table')){
    const box=table.getBoundingClientRect()
    if(box.width<=0||box.height<=0||win.getComputedStyle(table).visibility==='hidden'||table.closest('[hidden],[aria-hidden=true]'))continue
    for(let w=table.parentElement;w&&!w.matches('body,html,dialog');w=w.parentElement){
     const overflow=win.getComputedStyle(w).overflowX
     if(!['auto','scroll'].includes(overflow))continue
     if(sizeObserver&&!observed.has(w)){observed.add(w);sizeObserver.observe(w)}
     if(sizeObserver&&!observed.has(table)){observed.add(table);sizeObserver.observe(table)}
     if(w.clientWidth>0&&w.scrollWidth>w.clientWidth+2&&box.width>w.clientWidth+2)detected.set(w,table)
     break
    }
   }
   for(const [w,table] of detected){
    const rec=areas.get(w)||setup(w,table)
    if(!rec.active){
     rec.active=true;rec.hint.hidden=false;w.classList.add('ssScrollableTable')
     w.setAttribute('tabindex','0');if(!rec.original.role)w.setAttribute('role','region')
     if(!rec.original['aria-label'])w.setAttribute('aria-label',rec.label+' · horizontally scrollable')
     w.setAttribute('aria-describedby',[rec.original['aria-describedby'],rec.hint.id].filter(Boolean).join(' '))
    }
    rec.update()
   }
   for(const [w,rec] of areas){
    if(!w.isConnected||!rec.hint.isConnected){sizeObserver?.unobserve(w);rec.hint.remove();areas.delete(w);continue}
    if(rec.active&&!detected.has(w)){rec.active=false;rec.hint.hidden=true;w.classList.remove('ssScrollableTable');restore(w,rec.original)}
   }
  }
  const observer=new win.MutationObserver(records=>{
   if(records.some(r=>!r.target.closest?.('.ssScrollHint')&&(r.type==='attributes'||r.target.closest?.('table')||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches?.('table,details,dialog')||n.querySelector?.('table'))))))schedule()
  })
  observer.observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','hidden']})
  win.addEventListener('resize',schedule,{passive:true});d.addEventListener('toggle',schedule,true)
  win.addEventListener('pagehide',()=>{observer.disconnect();sizeObserver?.disconnect();clearTimeout(timer)},{once:true})
  refresh()
 }
 function attach(d,x){
  if(!d?.body||d.__ssWorkbookFeedback||x?.bonus)return
  d.__ssWorkbookFeedback=true;sty(d)
  const win=d.defaultView;let timer
  const schedule=()=>{clearTimeout(timer);timer=setTimeout(refresh,140)}
  function refresh(){
   if(typeof mastery2==='undefined'||!mastery2.history)return
   const groups=summaries(x.m,x.r,mastery2.history()),byId=new Map(groups.map(g=>[g.id,g]))
   const parts=d.querySelectorAll('.learningObjectivesSS')
   for(const obj of parts){
    const parent=obj.parentElement,id=idOf(parent),g=byId.get(id)
    let info=obj.querySelector('.objectiveProgressSS')
    if(!g){info?.remove();continue}
    if(!info){info=d.createElement('div');info.className='objectiveProgressSS';obj.append(info)}
    const label='Section practice · '+g.latest+'/'+g.total+' independent question families correct (first attempts: '+g.first+'/'+g.total+'). '+(g.missed?g.missed+' to revisit. ':'')+(g.recovered?g.recovered+' recovered. ':'')+(g.due?'Delayed related-topic retry due.':'')
    if(info.dataset.value!==label){info.dataset.value=label;info.replaceChildren();const note=d.createElement('p');note.textContent=label;info.append(note)}
   }
   let box=d.querySelector('.objectiveSummarySS')
   const deficits=groups.filter(g=>g.missed>0)
   if(!groups.length){box?.remove();return}
   if(!box){
    box=d.createElement('details');box.className='objectiveSummarySS';const summary=d.createElement('summary'),body=d.createElement('div');summary.textContent='Learning objective practice feedback';box.append(summary,body)
    const hero=d.querySelector('.hero')||d.querySelector('main>header');if(hero)hero.after(box);else(d.querySelector('main')||d.body).prepend(box)
   }
   const summary=box.querySelector('summary'),body=box.querySelector(':scope > div')
   const label=deficits.length?'Learning objective practice · '+deficits.length+' section'+(deficits.length===1?'':'s')+' to revisit':'Learning objective practice · '+groups.length+' sections attempted'
   if(summary.textContent!==label)summary.textContent=label
   const signature=JSON.stringify(groups);if(box.dataset.value===signature)return
   box.dataset.value=signature;body.replaceChildren()
   const note=d.createElement('p');note.textContent='Based on scored, independent questions linked to section objectives. Earlier unmapped attempts remain topic-level; this is practice feedback, not exam marks. Related-topic practice prioritises a different question when a genuine matching family is available.';body.append(note)
   for(const g of groups.slice(0,6)){
    const row=d.createElement('p');row.textContent=g.label+' · '+g.latest+'/'+g.total+' correct · first attempts '+g.first+'/'+g.total+(g.recovered?' · '+g.recovered+' recovered':'')+(g.due?' · '+g.due+' delayed retry due':'');body.append(row)
    if(g.due){const b=d.createElement('button');b.type='button';b.textContent='Retry related topic';b.onclick=()=>{
      if(typeof tools99!=='undefined'&&typeof tools99.objectiveRetry==='function')tools99.objectiveRetry(x.m,x.r,g.id)
      else if(typeof learningPath2!=='undefined')learningPath2.open(x.m,x.r)
     };body.append(b)}
   }
  }
  const observer=new win.MutationObserver(records=>{if(records.some(r=>!r.target.closest?.('.objectiveProgressSS,.objectiveSummarySS')&&[...r.addedNodes].some(n=>n.nodeType===1&&!n.matches?.('.objectiveProgressSS,.objectiveSummarySS'))))schedule()})
  observer.observe(d.body,{childList:true,subtree:true});d.addEventListener('click',schedule,true)
  d.addEventListener('study-space-workbook-graded',schedule,true);d.addEventListener('study-space-ethics-graded',schedule,true)
  win.addEventListener('pagehide',()=>{observer.disconnect();clearTimeout(timer)},{once:true})
  refresh()
 }
 document.addEventListener('DOMContentLoaded',()=>scrollTables(document),{once:true})
 return {attach,context,summaries,scrollTables}
})()
