// Deterministic and local. Does not alter attempts, marks, XP, progress or storage.
const workbookObjectives=(()=>{
 const clean=x=>String(x||'').replace(/[\u00ad\u200b]/g,'').replace(/\s+/g,' ').trim()
 const text=n=>clean(n?.textContent)
 const edit=x=>clean(x).replace(/^\s*(?:(?:Q(?:uestion)?\s*)?\d+[.):-]\s*|Retrieve\s*[:·]\s*|Extra check\s*[:·]\s*|Question\s*[:·—]\s*)+/i,'')
 const exclude=/^(?:dictionary|glossary|sources?(?: and coverage)?|references?|bibliography|navigation|index|notes? for|your answer|mark complete|progress|answer guide|model answer|worked answer|show|reveal|hint|step by step|walk me|feedback|self.assessment|ask pip|score|correct\b|test your understanding$)/i
 const long=(s,max=173)=>s.length<=max?s:s.slice(0,max-1).replace(/\s+\S*$/,'')+'…'
 const topic=s=>edit(s).replace(/^(?:Part|Topic|Week|Section)\s*\d+\s*[·:–—.-]\s*/i,'').replace(/^\d+\s*[·:–—.-]\s*/,'').replace(/^Start here\s*[·:–—.-]\s*/i,'').replace(/\?$/,'')
 const lower=s=>s.replace(/^([A-Z])(?=[a-z])/,(a)=>a.toLowerCase())
 const verbs=/^(?:calculate|compute|find|estimate|derive|solve|evaluate|justify|compare|distinguish|define|describe|identify|explain|interpret|select|state|determine|predict|trace|apply|assess|design|draw|sketch|rank|recommend|propose|outline|construct|classify|analyse|analyze|write|show|list|test|reconstruct|convert|use|choose|give|work out|verify|demonstrate|produce|measure)\b/i
 function phrase(q){
  q=edit(q).replace(/^\s*[A-D][.)]\s*/,'').replace(/\s*\(\d+\s*(?:practice\s+)?marks?\)\s*$/i,'')
  if(!q||exclude.test(q)||q.length<13)return ''
  // Preserve exact task statement. Do not turn a declarative case fragment into a fake question.
  if(verbs.test(q))return long(q,185).replace(/[.?!]+$/,'')+'.'
  const chunks=q.split(/(?<=[.!?])\s+/)
  const last=chunks.at(-1)||q
  if(chunks.length>1&&verbs.test(last)){const task=last.replace(/[.?!]+$/,'');if(task.length<=20)return task+' the case using two supplied facts and one limitation.';return long(task,170)+'.'}
  if(!/\?|\b(?:explain|calculate|identify|evaluate|assess|recommend|justify|distinguish|design|compare)\b/i.test(q))return ''
  // An interrogative stays an exact question after a measurable verb rather than "Explain how does...".
  if(q.length>210)return ''
  const kind=/\b(?:how many|how much|calculate|compute|rate|distance|value|probability|cost|numerical|percentage)\b/i.test(q)?'Work out':/\b(?:why|how|explain)\b/i.test(q)?'Explain the reasoning':'Answer from memory'
  return kind+': '+q.replace(/[.?!]+$/,'')+'?'
 }
 function skill(title,m){
  const t=topic(title)
  if(t.length<5||/^(?:recap|summary|key things to remember|week assessment|practice|assessment)/i.test(t))return ''
  if(/\?/.test(title))return phrase(title)
  const l=lower(t)
  if(/^read a formula aloud$/i.test(t))return 'Identify each symbol and substitute the given values before calculating.'
  if(/^split the data$/i.test(t))return 'Calculate the number of examples in each split and verify the total.'
  if(/^from your remnote set$/i.test(t))return 'Solve one retrieval question independently and explain your method.'
  if(/^Σ means add/i.test(t))return 'Use summation notation to add the given observations and compute their mean.'
  if(/where the marks come from/i.test(t))return 'Identify the required method marks and write out each calculation step.'
  if(/practise the four exam blocks/i.test(t))return 'Allocate time and word limits across the four question blocks and choose a matching answer structure.'
  if(/^\s*(?:group [AB].*|relative referral rate|break.even|error cost|mixed .*|precision|recall|accuracy).*(?:rate|precision|recall|accuracy|cost|percentage)/i.test(t))return 'Calculate '+long(l,120)+' using the correct denominator or cost and interpret the result.'
  if(/^(?:a |an |two |part of |repeated |outliers |changing |when |the )/i.test(t)&&t.length>85&&/recommend|justify|design|evaluate|assess|diagnostic/i.test(t))return 'Recommend an approach, justify it with a case fact and specify a diagnostic test.'
  if(verbs.test(t)||/^(?:read|split|fit|assess|test|revisit|put|follow)/i.test(t))return long(t,145).replace(/[.?!]+$/,'')+' and check the result.'
  if(/\b(?:versus|vs\.?|differences?|compare|contrast)\b/i.test(t))return 'Compare '+long(l,145)+' using one concrete example.'
  if(/\b(?:matrix multiplication|dot product|distance|root mean square|squares|fractions|variance|covariance|percentages|error rates|precision|recall|accuracy|rate|cost|confusion matrix|convolution|gradient|calculation|projection|depth|epipolar|IoU)\b/i.test(t))return 'Work through '+long(l,140)+' and check the result.'
  if(/\b(?:pipeline|workflow|process|journey|data flow|training loop|stages|architecture|how .*works)\b/i.test(t))return 'Trace '+long(l,140)+' in order and identify one failure point.'
  if(m===2&&/^Week\s*\d+\s*·/.test(title)){
   const num=+title.match(/Week\s*(\d+)/)[1]
   const specific=['','Allocate responsibility for the live write, weigh ethical lenses and propose an isolation test.','Calculate the group false-positive rates, interpret the disparity and identify missing causal evidence.','Compare the explanation with the decision record and design an empowered appeal.','Identify the lawful-purpose and health-data issues, then design meaningful review.','Separate training access and permission from output copying and publication rights.','Classify the recruitment system and allocate provider and deployer duties.','Trace raw data loading, diagnose the incorrect join and propose containment and correction.','Critique registration and review claims and write a practical approval rule.','Assess selection bias, appeal shortcomings and safe limits on autonomous fund release.']
   if(specific[num])return specific[num]
  }
  if(m===2)return 'Apply '+long(l,140)+' to a case and justify one decision using evidence.'
  return 'Explain '+long(l,140)+' with one example and one check.'
 }
 function directTitle(el){return text(el.querySelector(':scope > h2,:scope > header > h2,:scope > h1,:scope > header > h1,:scope > h3,:scope > header > h3'))||clean(el.getAttribute('data-title'))}
 function inPart(n,el){return !n.closest('.learningObjectivesSS,dialog,nav,aside,.source-note,.dictionary,.whyPanel,.pipReply53,.learnStep details,.lex25,.recall64,.step64,details.answer,details.solution') && el.contains(n)}
 function existing(el){
  return [...el.querySelectorAll('h2,h3,h4,strong,b')].find(h=>inPart(h,el)&&/^(?:your learning targets|learning objectives|learning targets|learning outcomes|objectives|what you should be able to do|by the end of (?:this|the) (?:section|lesson|week)|after this (?:section|lesson)|outcomes for this (?:section|lesson))$/i.test(text(h).replace(/[:.]$/,'')))
 }
 function candidates(el){
  const a=[],seen=new Set()
  const put=(q,rank)=>{
   q=edit(q);if(q.length<13||q.length>430||exclude.test(q)||seen.has(q.toLowerCase()))return
   if(/^(?:in your own words, what makes this issue important|what would you check before accepting a claim about)/i.test(q))rank+=9
   seen.add(q.toLowerCase());a.push({q,rank})
  }
  for(const n of el.querySelectorAll('[data-cue],[data-question],.whyQ,.question-text,.quiz-question,.quiz-item>p,.attempt>strong:first-child,form[data-a] label,form[data-a] p,form[data-a] legend,.q>p,.studybox h3,.calc>p,.write>p')){
   if(!inPart(n,el))continue
   const q=n.getAttribute('data-cue')||n.getAttribute('data-question')||text(n)
   put(q,0)
  }
  for(const n of el.querySelectorAll('h3,h4,legend,p,li,strong')){
   if(!inPart(n,el)||n.closest('details,.learnStep,.whyPanel,.examMeta,.mark2'))continue
   const q=text(n)
   if(/\?$/.test(q)&&q.length<360)put(q,2)
   else if(verbs.test(edit(q))&&q.length<280&&(/^(?:calculate|compute|derive|solve|find|justify|compare|distinguish|evaluate|assess|identify|design|recommend|classify|apply|trace|determine)\b/i.test(edit(q))))put(q,4)
  }
  return a.sort((x,y)=>x.rank-y.rank)
 }
 function plans(el,title,m){
  const picked=[]
  const lead=skill(title,m);if(lead)picked.push({text:lead,evidence:title,kind:'heading skill'})
  for(const {q,rank} of candidates(el)){
   const s=phrase(q)
   if(!s||picked.some(p=>p.text.toLowerCase()===s.toLowerCase()||p.text.includes(s)||s.includes(p.text)))continue
   picked.push({text:s,evidence:q,kind:'question'})
   if(picked.length===2)break
  }
  if(picked.length<2){
   const subs=[...el.querySelectorAll('h3,h4')].filter(n=>inPart(n,el)&&!n.closest('details,.learnStep')&&!exclude.test(topic(text(n)))&&topic(text(n)).length>=7&&!/^(?:example|quiz|practice|summary|check your understanding|worked example|exam practice|key idea)$/i.test(topic(text(n))))
   for(const sub of subs.slice(0,2-picked.length)){
    const t=topic(text(sub))
    if(t.toLowerCase()===title.toLowerCase())continue
    picked.push({text:'Explain '+long(lower(t),130)+' using one example and a check.',evidence:text(sub),kind:'subheading'})
   }
  }
  if(!picked.length){
   let t=topic(title)
   picked.push({text:'Summarise '+long(lower(t),135)+' in two points and give a supporting example.',evidence:title,kind:'heading'})
  }
  return picked
 }
 function sections(d){
  if(!d?.location||!d.defaultView||!d.body)return []
  const main=d.querySelector('main')||d.body
  if(!main)return []
  const file=d.location.pathname.split('/').at(-1)
  if(file==='Exam.html'){
   const cards=[...main.querySelectorAll('.studybox')].filter(el=>directTitle(el)&&!el.closest('details,dialog'))
   return [...main.querySelectorAll('.learnStep#ls0'),...cards]
  }
  if(file==='Exam_Practice.html'){
   return [...main.querySelectorAll('.learnStep#ls0,#view>.write')]
  }
  if(file==='Ethics_Maths_Workbook.html'){
   return [...main.querySelectorAll('.learnStep#ls0,#view>#formula,#view>.calc')]
  }
  let ss=[...main.querySelectorAll('section')].filter(el=>directTitle(el)&&!el.closest('dialog,details,.learnStep,.whyPanel,.learningObjectivesSS')&&!el.hidden&&el.getAttribute('aria-hidden')!=='true')
  // Static lesson pages may hide most sections intentionally via navigation: include all.
  ss=[...main.querySelectorAll('section')].filter(el=>directTitle(el)&&!el.closest('dialog,details,.learnStep,.whyPanel,.learningObjectivesSS'))
  // FML maths creates one shell section; its actual content sections are problem articles.
  if(/FML_Maths_Workbook\.html$/.test(d.location.pathname))ss=[...main.querySelectorAll('article')].filter(el=>directTitle(el)&&!el.closest('details,dialog'))
  // Other maths / exam guides have problem sections; use the first-level lesson group, not answer cards.
  if(!ss.length){
   ss=[...main.querySelectorAll('article')].filter(el=>directTitle(el)&&!el.closest('details,dialog,.learnStep,.whyPanel'))
  }
  if(!ss.length){
   const view=main.querySelector('#view')
   const groups=[...(view||main).querySelectorAll('.learnStep')].filter(el=>el.querySelector('h3,h4')&&!el.closest('details,dialog'))
   if(groups.length)ss=groups
   else if(view&&view.textContent.trim())ss=[view]
   else ss=[main]
  }
  return ss.filter(el=>!ss.some(other=>other!==el&&el.contains(other)&&!(/^chapter|^week|^lesson/i.test(el.id))))
 }
 function identify(el,i){return directTitle(el)||((el.classList.contains('write')&&el.previousElementSibling?.matches('h2'))?text(el.previousElementSibling):'')||text(el.querySelector('h2,h3,h4'))||text(el.closest('main')?.querySelector('h1'))||'Content section '+(i+1)}
 function attach(d,x={}){
  if(!d?.body||!d.contentType.includes('html')||x.url?.endsWith('.pdf'))return
  if(!d.head.querySelector('#learningObjectivesSSStyle')){
   const s=d.createElement('style');s.id='learningObjectivesSSStyle';s.textContent=`
   .learningObjectivesSS{box-sizing:border-box;margin:12px 0 18px;padding:12px 16px;border-inline-start:3px solid var(--subject64,var(--accent,#5ce1c7));border-radius:0 12px 12px 0;background:color-mix(in srgb,var(--subject64,var(--accent,#5ce1c7)) 8%,transparent);color:inherit;font:inherit;overflow-wrap:anywhere}
   .learningObjectivesSS>strong{display:block;font-weight:700;font-size:.94em;margin:0 0 4px;color:inherit}
   .learningObjectivesSS ul{padding-inline-start:1.25em;margin:0}
   .learningObjectivesSS li{margin:.35em 0;line-height:1.48}
   @media(max-width:560px){.learningObjectivesSS{padding:9px 12px;margin:10px 0 14px}.learningObjectivesSS li{font-size:.95em}}
   @media print{.learningObjectivesSS{break-inside:avoid;border-color:#888;background:transparent}}
   `;d.head.append(s)
  }
  function refresh(){
   if(!d?.location||!d.defaultView||!d.body)return []
   const items=[]
   sections(d).forEach((el,i)=>{
    const title=identify(el,i),key=el.id||'content-'+i
    if(exclude.test(topic(title)))return
    const old=existing(el)
    if(old){el.querySelector(':scope > .learningObjectivesSS')?.remove();items.push({section:key,title,existing:true,objectives:[]});return}
    const obj=plans(el,title,x.m??Number((x.url||'').split('/')[0]))
    const sig=title+'|'+obj.map(o=>o.text).join('|')
    let card=el.querySelector(':scope > .learningObjectivesSS')
    if(!card||card.dataset.sig!==sig){
     if(!card){card=d.createElement('div');card.className='learningObjectivesSS';card.setAttribute('role','group');card.setAttribute('aria-label','Learning objectives')
      const head=el.querySelector(':scope > h2,:scope > header,:scope > h1,:scope > h3')
      if(head)head.after(card);else el.prepend(card)
     }
     card.dataset.sig=sig;card.replaceChildren()
     const h=d.createElement('strong');h.textContent='By the end of this section, you should be able to:';card.append(h)
     const ul=d.createElement('ul')
     for(const o of obj){const li=d.createElement('li');li.textContent=o.text;ul.append(li)}
     card.append(ul)
    }
    items.push({section:key,title,existing:false,objectives:obj})
   })
   return items
  }
  if(d.__ssObjectiveObserver)d.__ssObjectiveObserver.disconnect()
  // Exclude our own mutations and debounce workbook hash/lesson changes.
  let timer
  const observer=new d.defaultView.MutationObserver(records=>{
   if(!records.some(r=>!r.target.closest?.('.learningObjectivesSS')&&[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&!n.matches?.('.learningObjectivesSS'))))return
   clearTimeout(timer);timer=setTimeout(refresh,120)
  })
  const items=refresh()
  observer.observe(d.body,{childList:true,subtree:true});d.__ssObjectiveObserver=observer
  d.defaultView.addEventListener('pagehide',()=>{clearTimeout(timer);observer.disconnect()},{once:true})
  d.__ssObjectiveSnapshot=refresh
  return items
 }
 return {attach,phrase,sections}
})()
