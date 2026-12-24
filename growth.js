// Derive every milestone from the existing XP ledger and module selection.
const growth=(()=>{
const stages=['Little sprout','Second leaf','Flower bud','Blossom','Golden blossom','Graduation cap']
const milestones=[1,5,10,15,20,25]
function limits(){
 const scale=profile.modules.reduce((sum,m)=>sum+[.16,.39,.45][m],0)
 return thresholds31.map(v=>Math.round(v*scale))
}
const rank=total=>limits().filter(t=>total>=t).length
function crown(level){
 if(level<10)return ''
 if(level===25)return '<path fill="#2c2449" stroke="#ac9aff" d="M24 18h32v12Q40 36 24 30Z M13 17 40 7 67 17 40 26Z"/><path d="M40 17 63 19V32" stroke="#ffd073" stroke-width="2" fill="none"/><circle cx="63" cy="33" r="3" fill="#ffd073"/>'
 if(level<15)return '<path d="M40 24Q29 18 40 7Q51 18 40 24" fill="#ffb1d1"/>'
 return '<g fill="'+(level<20?'#ffabd4':'#ffcf68')+'">'+Array.from({length:5},(_,i)=>'<ellipse transform="rotate('+72*i+' 40 16)" cx="40" cy="9" rx="5" ry="7"/>').join('')+'<circle cx="40" cy="16" r="5" fill="#fff0ae"/></g>'
}
function path(){
 const level=rank(xp()),steps=limits()
 const box=panel('Your level path','<div class="path62">'+steps.map((v,i)=>{
 const n=i+1,j=milestones.indexOf(n),current=n===level
 return '<div class="level62" '+(current?'aria-current="step"':'')+'><b>'+n+'</b><div>'+ranks31[i]+(j<0?'':'<small>'+palette[j][0]+' · Pip’s '+stages[j].toLowerCase()+'</small>')+'</div><span>'+v.toLocaleString('en-GB')+' XP</span>'+(current?'You’re here':n<level?'✓':'<svg aria-label="Locked" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>')+'</div>'
 }).join('')+'</div>')
 const here=box.querySelector('[aria-current]')
 box.scrollTop=Math.max(0,here.offsetTop-box.clientHeight*.42)
}
const labels=['Confident','Needs practice','Revisit','Not attempted']
function evidence(x,history=null){
 const stats=workbookResultStats(x.m,x.r,get('@result'+x.id),history),i=[0,10,21][x.m]+x.r
 const labs=['W','N'].map(k=>({...get('@lab44/'+k+i),key:k+i}))
 const n=stats.attempts||0,r=stats.right||0,miss=labs.find(a=>a.miss)
 const category=miss||n>=3&&r/n<.5?2:n>=3&&r/n>=.8||!n&&labs.some(a=>a.stage>=2)?0:n||stats.assisted||stats.legacyUnknown||labs.some(a=>a.tries)?1:3
 return {x,category,key:miss?.key||'W'+i,n,r,miss,firstRight:stats.firstRight||0,firstAttempts:stats.firstAttempts||0,assisted:stats.assisted||0,legacyUnknown:stats.legacyUnknown||0,legacyKnown:stats.legacyKnown||0}
}
function insights(m){
 const history=m===2?mastery2.history():null
 const rows=guides(profile).filter(x=>!x.bonus&&x.m===m).map(x=>evidence(x,history))
 const box=panel(names[m]+' · Revision insights','<p>Choose a week to practise.</p><details><summary>How your results are grouped</summary><p>Confident means at least 80% across three or more marked answers, or two successful practice stages with no quiz data. Below 50% across three or more answers or an outstanding Practice Room mistake means revisit. Ethics uses the latest independent answers per stable question, with older recorded results labelled; first recorded answers and assisted attempts are shown separately.</p></details>'+[2,1,0,3].map(k=>{
 const set=rows.filter(row=>row.category===k)
 return set.length?'<h3 class="status62 s'+k+'">'+labels[k]+' · '+set.length+'</h3>'+set.map(row=>'<button class="topic62" data-drill="'+row.key+'">'+esc(row.x.title)+'<small>'+(row.n?row.r+' / '+row.n+' correct'+(m===2?' latest recorded':'')+' · ':'')+(m===2&&row.firstAttempts?row.firstRight+' / '+row.firstAttempts+' first recorded · ':'')+(m===2&&row.assisted?row.assisted+' assisted · ':'')+(m===2&&row.legacyKnown?row.legacyKnown+' older recorded · ':'')+(m===2&&row.legacyUnknown?row.legacyUnknown+' older unclassified · ':'')+(row.miss?'Review missed practice':row.key[0]==='N'?'Calculation':'Written practice')+' →</small></button>').join(''):''
 }).join(''))
 learning66.insights(box,m,rows)
 const filter=document.createElement('select')
 filter.setAttribute('aria-label','Insights module')
 for(const id of profile.modules)filter.add(new Option(names[id],id,false,id===m))
 filter.onchange=()=>insights(+filter.value)
 box.querySelector('header').after(filter)
 box.querySelectorAll('[data-drill]').forEach(b=>b.onclick=()=>{box.close();window.practiceTopic(b.dataset.drill)})
}
const prior=new Map()
function decorate(all,assigned){
 const level=rank(xp()),next=milestones.findIndex(n=>n>level)
 const em=$('coach').querySelector('.grow em'),button=document.createElement('button')
 button.className='rank62';button.textContent=em.textContent+'  ›';button.onclick=path;em.replaceWith(button)
 $('studio').querySelector('[data-pip]').innerHTML=pet(xp())
 const stage=document.createElement('button')
 stage.className='stage62';stage.onclick=path
 stage.innerHTML=pet(xp(),next<0?25:milestones[next])+'<span>'+ (next<0?'Graduation cap unlocked':'Pip at level '+milestones[next]+' · '+stages[next])+'</span><span>View levels →</span>'
 $('themes61').append(stage)
 profile.modules.forEach(m=>{
 const card=$('stat57-'+m).closest('section'),ring=card.querySelector('strong')
 const pct=parseFloat(ring.style.getPropertyValue('--pct'))
 if(prior.has(m)&&pct>prior.get(m))ring.classList.add('advance62')
 prior.set(m,pct)
 const first=assigned.find(x=>x.m===m&&!x.bonus)||all.find(x=>x.m===m&&!x.bonus&&!profile.done[x.id])
 const link=card.querySelector('.start57')
 if(first){link.dataset.open=first.id;link.textContent='Next · '+weekName(m,first.r)+' → '+timesFor(first)+' min';link.title=first.title}
 else link.textContent='Review from the start →'

 })
 for(const row of document.querySelectorAll('#agenda45 .item45')){
 const x=all.find(g=>g.id===row.querySelector('[data-open]').dataset.open)
 const done=!!profile.done[x.id]
 row.dataset.m=x.m
 const small=row.querySelector('small')
 small.textContent+=' · '+(done?'Completed':'~'+potential(x)+' XP from completion & fresh foundation questions')
 }
}
function potential(x){
 const used=Object.keys(ls).filter(k=>k.startsWith('@xp30/quiz/')&&!k.endsWith('/bonus'))
 const left=x.bonus?0:(revisionData.groups[x.m+'/'+x.r]||[]).reduce((a,[id,n])=>a+Math.max(0,n-used.filter(k=>k.slice(11,k.lastIndexOf('/'))===id).length),0)
 return 10+5*left
}
let session=null
function begin(x){
 if(!x||x.bonus)return
 session={id:x.id,at:Date.now(),base:xp()}
}
function celebrate(id,before){
 const x=guides(profile).find(t=>t.id===id)
 if(!x||x.bonus)return
 const active=$('reader').open&&session?.id===id?session:null
 const errors=[]
 if(active){
  const doc=$('book').contentDocument
  for(const choice of doc.querySelectorAll('.mcqitem button.bad,.question .choice.wrong,.quiz-item .feedback.wrong,.q button.wrong')){
   const card=choice.closest('.mcqitem,.question,.quiz-item,.q')
   const prompt=card.querySelector('legend,strong,b,p')
   const answer=card.querySelector('output,.feedback,.fb')
   if(prompt&&answer)errors.push('<details><summary>'+esc(prompt.textContent)+'</summary><p>'+esc(answer.textContent)+'</p></details>')
  }
 }
 const elapsed=active?Math.floor((Date.now()-active.at)/60000):0
 const points=xp(),earned=points-(active?.base??before),level=rank(points)
 const {n,r,miss}=evidence(x)
 const next=scheduled.find(t=>t.date===iso(new Date())&&!t.bonus)
 const box=panel('Workbook complete','<div class="party62">'+pet(points)+'<h3>'+names[x.m]+' · '+esc(x.title)+'</h3><strong>+'+earned+' XP</strong><p>'+(n?Math.round(100*r/n)+'% correct · '+r+'/'+n:'No marked answers yet')+(active?' · '+(elapsed?elapsed+' min':'Under 1 min')+' open':'')+'</p><p>'+(level===25?'Level 25 reached!':(limits()[level]-points)+' XP to level '+(level+1))+'</p><div class="bar53"><button id="review62">'+(errors.length?'Review mistakes ('+errors.length+')':miss?'Retry missed practice':'Practise this week')+'</button><button id="home62">Dashboard</button>'+(next?'<button class="primary" id="continue62">Continue · '+names[next.m]+' '+weekName(next.m,next.r)+'</button>':'')+'</div></div>')
 box.querySelector('.pipFace').classList.add('cheer')
 setTimeout(()=>box.querySelector('.party62 .pipFace')?.classList.remove('cheer'),1100)
 const leave=()=>{box.close();if($('reader').open)$('reader').close()}
 $('home62').onclick=leave
 if(!next)finishChoices(box.querySelector('.party62'),leave)
 $('review62').onclick=()=>{
 if(errors.length){
   const review=panel('Review mistakes',errors.join('')+'<button id="finishReview62">Dashboard</button>')
   review.querySelector('details').open=true
   $('finishReview62').onclick=leave
   return
  }
 leave();window.practiceTopic(miss?.key||'W'+([0,10,21][x.m]+x.r))
 }
 if(next)$('continue62').onclick=()=>{leave();setTimeout(()=>$('library55').querySelector('[data-open="'+next.id+'"]')?.click(),60)}
}
return {insights,rank,crown,decorate,begin,celebrate}
})()
