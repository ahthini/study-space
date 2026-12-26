// Non-destructive reader-only focus layout. No changes to content, answers, marks or storage.
const workbookFocus=(()=>{
 function shell(doc){
  const bar=document.querySelector('#reader>.tools')
  if(!bar)return
  let more=bar.querySelector('#readerMoreSS')
  if(!more){
   const style=document.createElement('style')
   style.id='readerFocusSS';style.textContent=`
   #reader>.tools{display:flex!important;flex-wrap:wrap!important;justify-content:flex-start;align-items:center;padding:5px 8px!important;gap:5px!important;max-height:none!important;overflow:visible!important;position:relative;z-index:15}
   #reader>.tools>button,#readerMoreSS>summary{white-space:normal;overflow-wrap:anywhere;width:auto!important;flex:0 0 auto!important;margin:0!important;font-size:13px!important;min-height:36px!important;padding:6px 10px!important}
   #readerMoreSS{position:relative;margin:0!important;padding:0!important;background:none!important;border:0!important;border-radius:0}
   #readerMoreSS>summary{display:flex;align-items:center;justify-content:center;list-style:none;border:1px solid var(--rim,#53547b);border-radius:10px;background:var(--inner,#303153);cursor:pointer}
   #readerMoreSS>summary::-webkit-details-marker{display:none}
   #readerMoreSS>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;position:absolute;top:calc(100% + 6px);right:0;box-sizing:border-box;width:min(330px,calc(100vw - 24px));max-height:65dvh;overflow:auto;padding:10px;border-radius:12px;background:var(--panel,#20213b);border:1px solid var(--rim,#53547b);box-shadow:0 8px 24px #0006}
   #readerMoreSS>div>button[hidden]{display:none!important}
   #readerMoreSS>div>button{min-height:44px!important;width:100%!important;margin:0!important;font-size:13px!important}
   #reader>.tools>#back{order:0}
   #reader>.tools>[data-room]{order:1}
   #reader>.tools>.calc97{order:2}
   #reader>.tools>#side53{order:3}
   #reader>.tools>#finish{order:4}
   #reader>.tools>#ask{order:5}
   #readerMoreSS{order:6}
   @media(max-width:850px){#readerMoreSS{position:static}#readerMoreSS>div{right:6px;top:calc(100% + 3px)}}
   @media(max-width:650px){
    #reader>.tools{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:4px!important;padding:5px!important}
    #reader>.tools>button,#readerMoreSS>summary{width:100%!important;min-width:0!important;font-size:11.5px!important;line-height:1.24!important;padding:5px 3px!important;min-height:36px!important}
    #reader>.tools>[data-room]{grid-column:span 2;white-space:nowrap;overflow-wrap:normal;font-variant-numeric:tabular-nums}
   }
   @media(max-width:340px){#reader>.tools{grid-template-columns:repeat(3,minmax(0,1fr))!important}#reader>.tools>[data-room]{grid-column:span 2}}
   `;document.head.append(style)
   more=document.createElement('details');more.id='readerMoreSS';const summary=document.createElement('summary');summary.textContent='More ▾';summary.setAttribute('aria-label','More workbook tools');more.append(summary)
   const holder=document.createElement('div');holder.setAttribute('role','group');holder.setAttribute('aria-label','Additional workbook tools');more.append(holder)
   // Secondary study tools belong in More. Legacy disabled tools stay hidden.
   for(const id of ['notes64','learnGuide2','save64']){const b=bar.querySelector('#'+id);if(b)holder.append(b)}
   // DOM focus sequence follows the visible primary toolbar order.
   for(const selector of ['#back','[data-room]','.calc97','#side53','#finish','#ask']){
    const b=bar.querySelector(selector);if(b)bar.append(b)
   }
   bar.append(more)
   const dictionary=document.createElement('button');dictionary.id='readerDictionarySS';dictionary.type='button';dictionary.textContent='Dictionary';holder.append(dictionary)
   holder.addEventListener('click',e=>{if(e.target.closest('button'))more.open=false})
   document.addEventListener('pointerdown',e=>{if(more.open&&!more.contains(e.target))more.open=false})
   const closeEscape=e=>{if(e.key==='Escape'&&more.open){e.preventDefault();e.stopPropagation();more.open=false;summary.focus()}}
   document.querySelector('#reader').addEventListener('keydown',closeEscape,true)
   document.querySelector('#reader').addEventListener('cancel',e=>{if(more.open){e.preventDefault();more.open=false;summary.focus()}})
  }
  more.open=false
  if(doc&&!doc.__ssMoreDismiss){
   doc.__ssMoreDismiss=true
   doc.addEventListener('pointerdown',()=>{if(more.open)more.open=false},true)
   doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&more.open){e.preventDefault();e.stopPropagation();more.open=false;more.querySelector('summary').focus()}},true)
  }
  const dictionary=bar.querySelector('#readerDictionarySS')
  const dock=doc?.querySelector('#whyDock,#words')
  dictionary.hidden=!dock
  dictionary.onclick=()=>{dock?.click()}
  if(dock?.id==='whyDock')dock.classList.add('focusDockSS')
 }
 function attach(doc,x){
  if(!doc?.body||!doc.contentType.includes('html')||x.url?.endsWith('.pdf')){shell(null);return}
  shell(doc)
  if(doc.getElementById('workbookFocusSS')){if(typeof workbookFeedback!=='undefined'){workbookFeedback.scrollTables(doc);workbookFeedback.attach(doc,x)}return}
  const s=doc.createElement('style');s.id='workbookFocusSS';s.textContent=`
  @media screen{
   body .focusDockSS{display:none!important}
   body .readerNavLabelSS{display:block;color:var(--teal,var(--accent,currentColor));font-size:.92rem;font-weight:750;letter-spacing:.015em;line-height:1.35;margin:14px 0 5px;padding:0}
   body .readerNavLabelSS+nav{margin-top:0!important}
   html body .content>.hero,html body header.hero,html body .hero{margin-block:8px 10px!important;padding:14px clamp(12px,3vw,22px)!important;min-height:0!important}
   body .hero-inner{padding:0!important;margin:0!important}
   html body .hero h1{font-size:clamp(24px,3.8vw,33px)!important;line-height:1.18!important;margin:7px 0 9px!important;letter-spacing:-.015em}
   body .hero .eyebrow{margin:0!important;font-size:12px!important;line-height:1.35!important}
   body .hero .lead{margin:6px 0 8px!important;font-size:1rem!important;line-height:1.5!important}
   body .hero>.toolbar,body .hero .tools,body .hero-inner>.toolbar{margin:7px 0!important;gap:6px!important}
   body .hero :is(.tools,.toolbar)>button{padding:6px 10px!important;min-height:36px!important}
   body .focusAboutSS{padding:8px 12px!important;margin:6px 0!important;border-radius:10px!important;background:color-mix(in srgb,currentColor 4%,transparent)!important}
   html body .focusAboutSS>summary{padding:2px 0!important;min-height:0!important;font-size:.9rem!important;cursor:pointer;font-weight:650}
   body .focusAboutSS p{font-size:.96rem!important;line-height:1.55!important;margin:8px 0!important}
   body .learningObjectivesSS{margin:8px 0 12px!important}
   body .learningObjectivesSS>strong{font-size:.9em!important}
   body main>section,body .content>section{padding-top:14px!important}
   body .workbar{padding:9px 12px!important;margin:8px 0!important;border-radius:10px!important;font-size:.9em!important}body .workbar progress{margin:3px 0!important;height:6px!important}body .quizmeter{margin:6px 0!important;font-size:.88rem!important}
   body .rail64{margin-block:8px!important;gap:7px!important}
   body .rail64 .ring64{width:36px;height:36px}
   body .rail64 .ring64>span{width:30px;height:30px;font-size:10px}
   body .focusTopSS{margin:8px 0 12px!important}
   @media(max-width:650px){
    body main,body .content{padding-top:8px!important}
    html body .hero h1{font-size:24px!important}
    body .hero{padding:12px!important}
    body .hero .lead{font-size:.98rem!important}
    body section.study-section{padding:14px 16px!important}
    body .readerNav{margin-bottom:8px!important}
    body #topic{font-size:26px!important;line-height:1.18!important;margin:6px 0!important}
    body #goal{font-size:.98rem!important;margin:6px 0!important}
   }
  }
  @media print{body .focusAboutSS>summary{display:none!important}body .focusAboutSS{display:block!important}body .focusAboutSS>*{display:block!important}}
  `;doc.head.append(s)
  // Clearly distinguish the week selector from the sections of the current workbook.
  if(!x.bonus&&/^\d\/Week_\d+_Revision_Guide\.html$/i.test(x.url)){
   const sidebar=doc.querySelector('aside.sidebar'),weeks=sidebar?.querySelector('.weeks,.weeklinks,.weeknav'),sections=sidebar?.querySelector('nav')
   const label=(node,value)=>{
    if(!node||node.previousElementSibling?.classList.contains('readerNavLabelSS'))return
    const l=doc.createElement('div');l.className='readerNavLabelSS';l.textContent=value;node.before(l)
   }
   label(weeks,'Weeks');if(weeks){weeks.setAttribute('aria-label','Workbook weeks');weeks.setAttribute('role','group')}
   label(sections,'Sections in this workbook');if(sections)sections.setAttribute('aria-label','Sections in this workbook')
  }
  // Intro overview and study usage are optional to open; keep title, exam links, navigation, and actual lessons unchanged.
  for(const hero of doc.querySelectorAll('header.hero')){
   const inner=hero.querySelector('.hero-inner')||hero
   const nodes=[...inner.children].filter(n=>n.matches('p.overview67,p.small')&&!n.querySelector('a,button,input,textarea,select'))
   if(!nodes.length)continue
   const disclosure=doc.createElement('details');disclosure.className='focusAboutSS'
   const summary=doc.createElement('summary');summary.textContent='About this workbook · overview and study instructions';disclosure.append(summary)
   nodes[0].before(disclosure);nodes.forEach(n=>disclosure.append(n))
  }
  // Final-week guides retain their topic/goal plus existing links and all sections.
  // Dictionary dock only suppressed when equivalent reader toolbar access has been installed.
  if(typeof workbookFeedback!=='undefined'){workbookFeedback.scrollTables(doc);workbookFeedback.attach(doc,x)}
 }
 return {attach}
})()
