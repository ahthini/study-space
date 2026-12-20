const thresholds31=[0, 50, 125, 225, 350, 500, 650, 825, 1050, 1300, 1600, 1950, 2350, 2800, 3300, 3850, 4450, 5100, 5800, 6550, 7350, 8200, 9100, 10000, 11000]
const ranks31='Curious Beginner|Keen Observer|Knowledge Explorer|Pattern Finder|Concept Collector|Problem Solver|Clue Detective|Method Maker|Dedicated Learner|Quick Thinker|Evidence Hunter|Critical Thinker|Case Analyst|Revision Specialist|Reasoning Pro|Theory Navigator|Practice Champion|Subject Expert|Insight Seeker|Exam Strategist|Knowledge Architect|Exam Champion|Academic Star|Academic Legend|Master of Knowledge'.split('|')
const pet=(xp=0,level=typeof profile!=='undefined'&&profile?growth.rank(xp):1)=>'<svg class="sprout pipFace" viewBox="0 0 80 80" role="img" aria-label="Pip, study companion"><circle cx="40" cy="40" r="39" fill="#494171"/><g class="head"><path class="pipArm" fill="#cdc1ff" stroke="#494171" stroke-width="1.5" d="M60 55Q70 55 70 42C70 33 79 34 79 42Q79 60 60 63Z"/><g class="sprig"><path d="M40 44V20" stroke="#77ebbb" stroke-width="4"/><path fill="#77ebbb" d="M40 31Q18 30 18 14Q39 12 40 31'+(level>=5?' M40 28Q57 29 62 9Q42 7 40 28':'')+'"/>'+growth.crown(level)+'</g><rect x="15" y="33" width="50" height="36" rx="17" fill="#cdc1ff"/><g fill="#ed91ba"><ellipse cx="23" cy="54" rx="4" ry="2"/><ellipse cx="57" cy="54" rx="4" ry="2"/></g><g fill="none" stroke="#292343" stroke-width="3.4" stroke-linecap="round"><g class="gaze"><path class="eyes" d="M29 46v3m22-3v3"/></g><path class="happy" d="M25 49q4-7 8 0M47 49q4-7 8 0"/><path d="M35 54q5 6 10 0"/></g></g><path class="love" fill="#ff8db4" d="M65 27L56 18C49 9 61 5 65 12C69 5 81 9 74 18Z"/></svg>'
function befriendPip(root){
 let frame=0
 function eyes(x,y){
  for(const svg of root.querySelectorAll('.pipFace')){
   const b=svg.getBoundingClientRect()
   if(!b.width||b.bottom<0||b.top>innerHeight)continue
   const dx=x-b.left-b.width*.5,dy=y-b.top-b.height*.6,k=Math.max(85,Math.hypot(dx,dy))
   svg.style.setProperty('--px',x==null?'0px':3.8*dx/k+'px')
   svg.style.setProperty('--py',x==null?'0px':2.5*dy/k+'px')
  }
 }
 document.addEventListener('pointermove',e=>{
  if(frame||e.pointerType==='touch'||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return
  frame=requestAnimationFrame(()=>{frame=0;eyes(e.clientX,e.clientY)})
 },{passive:true})
 document.addEventListener('pointerleave',()=>eyes(null,null))
 // The dashboard recreates Pip when the timetable or progress changes.
 const timers=new WeakMap()
 root.addEventListener('click',e=>{
  const svg=e.target.closest?.('[data-pip]')?.querySelector('.pipFace')
  if(!svg)return
  clearTimeout(timers.get(svg))
  svg.classList.remove('cheer')
  svg.getBoundingClientRect()
  svg.classList.add('cheer')
  timers.set(svg,setTimeout(()=>{
   svg.classList.remove('cheer')
   timers.delete(svg)
  },1100))
 })
}
