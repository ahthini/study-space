'use strict'
const $=id=>document.getElementById(id),w=unit.week,base='eth-final-'+w+'/'
const sections=unit.lessons.concat([unit.review])
const terms=Object.entries(unit.words)
function dictionary(name=''){
 const list=terms.filter(([k])=>k.toLowerCase().includes(name.toLowerCase()))
 $('terms').innerHTML=list.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')||'No matching term.'
}
function openWords(word=''){
 $('search').value=word;dictionary(word);$('dict').showModal()
}
function text(s){
 return s.replace(/\[([^\]]+)\]/g,(_,k)=>'<button class=key>'+k+'</button>')
}
function refresh(){
 const ticks=Array.from(document.querySelectorAll('.master-tick'))
 const n=ticks.filter(t=>t.checked).length
 $('progress').max=ticks.length;$('progress').value=n
 $('counter').textContent=n+' of '+ticks.length+' sections complete'
}
function home(){if(parent!==window)parent.postMessage('home',location.origin);else location.href='../index.html'}
function questions(holder,items,i){
 const prefix='@xp30/quiz/eth/'+w+'/'+i+'/',value=i===sections.length-1?50:20
 const score=document.createElement('small')
 holder.append(score)
 const update=()=>{
  const correct=items.filter((_,j)=>localStorage[prefix+j]==='10').length
  score.textContent=correct+' / '+items.length+' correct first time · independent foundation answers can earn 5 XP in Study Space'
  return correct===items.length
 }
 update()
 items.forEach(([prompt,a,b,why,third],j)=>{
  const row=document.createElement('div');row.className='q';row.dataset.cue=prompt;row.dataset.solution=a+' — '+why
  const key=prefix+j
  row.innerHTML='<p><b>'+(j+1)+'.</b> '+prompt+'</p>'
  const feedback=document.createElement('output')
  const answers=[a,b,...(third?[third]:[])]
  for(let k=answers.length-1;k>0;k--){const l=Math.floor(Math.random()*(k+1));[answers[k],answers[l]]=[answers[l],answers[k]]}
  for(const answer of answers){
   const btn=document.createElement('button')
   btn.textContent=answer
   btn.onclick=()=>{
    const ok=answer===a,fresh=localStorage.getItem(key)===null
    const grade={module:2,week:w,identity:'lesson/'+i+'/item/'+j,ok,helped:false,choice:answer,legacyCorrect:localStorage.getItem(key)==='10'}
    row.dispatchEvent(new CustomEvent('study-space-workbook-graded',{bubbles:true,detail:grade}))
    if(fresh)localStorage[key]=ok&&!grade.helped?'10':'0'
    let gain=fresh&&ok&&!grade.helped?10:0
    if(update()&&fresh&&!localStorage[prefix+'bonus']){localStorage[prefix+'bonus']=String(value);gain+=value}
    row.querySelectorAll('button').forEach(t=>t.className='')
    btn.className=ok?'right':'wrong'
    feedback.textContent=(ok?'Correct. ':'Try again. ')+why
   }
   row.append(btn)
  }
  row.append(feedback);holder.append(row)
 })
}
$('weeks').innerHTML=Array.from({length:11},(_,j)=>'<a href="Week_'+(j+1)+'_Revision_Guide.html" '+(j+1===w?'aria-current="page"':'')+'>'+(j+1)+'</a>').join('')
$('topic').textContent=unit.title
$('goal').textContent=unit.goal
$('links').innerHTML=unit.links.map(([n,t])=>'<a href="Week_'+n+'_Revision_Guide.html">Week '+n+' · '+t+'</a>').join(' · ')
$('theme').onclick=()=>document.documentElement.classList.toggle('light')
$('words').onclick=()=>openWords()
$('search').oninput=e=>dictionary(e.target.value)
$('close').onclick=()=>$('dict').close()
$('return').onclick=home
document.addEventListener('click',e=>{if(e.target.matches('.key'))openWords(e.target.textContent)})
sections.forEach((l,i)=>{
 const el=document.createElement('section')
 el.id='lesson'+i
 $('nav').insertAdjacentHTML('beforeend','<a href="#lesson'+i+'">'+(i+1)+' · '+l.title+'</a>')
 el.innerHTML=`<em>${l.time||'Independent practice'}</em><h2>${l.title}</h2><p>${text(l.def)}</p>
 ${l.flow?'<figure><div class=flow>'+l.flow.map(v=>'<span>'+v+'</span>').join('<i>→</i>')+'</div><figcaption>'+l.caption+'</figcaption></figure>':''}
 <h3>Example</h3><p>${text(l.example)}</p>
 <h3>${i===sections.length-1?'Weekly review':'Check your understanding'}</h3><div class=questions></div>
 <h3>Exam practice · ${l.points.length} suggested marks</h3><p>${l.ask}</p>
 <details><summary>Show model answer and suggested marks</summary><p>Give one mark for each distinct point supported by the case. Accept equivalent reasoning.</p><p>${l.model}</p><ol>${l.points.map(v=>'<li>'+v+' · 1 mark</li>').join('')}</ol></details>
 <details><summary>Walk me through it</summary><div class="whyPanel"><b>What must I find?</b> ${l.find}${l.steps.map(([head,body],n)=>'<p><strong>Step '+(n+1)+': '+head+'</strong> — '+text(body)+'</p>').join('')}<em>Check</em> — ${l.check}</div></details>
 <label class=check><input type=checkbox class=master-tick data-save="${i}"> I can explain this from memory</label>
 <button class=next>${i===sections.length-1?'Finish recap &amp; view progress':'Mark complete &amp; continue →'}</button>`
 $('lessons').append(el)
 questions(el.querySelector('.questions'),l.quiz,i)
 if(l.flow?.length>1){
 const extra=document.createElement('details')
 extra.dataset.cue='Reconstruct the steps for '+l.title+' in order, starting with '+l.flow[0]+'.'
 extra.dataset.solution=l.flow.join(' → ')+'. '+l.caption
 const title=document.createElement('summary');title.textContent='Extra check · '+extra.dataset.cue
 const body=document.createElement('p');body.textContent=extra.dataset.solution
 extra.append(title,body);el.querySelector('.questions').after(extra)
 }
 const tick=el.querySelector('input')
 tick.checked=localStorage[base+i]==='yes'
 tick.onchange=()=>{localStorage[base+i]=tick.checked?'yes':'no';refresh()}
 el.querySelector('.next').onclick=()=>{
  if(!tick.checked)tick.click()
  if(i+1<sections.length)$('lesson'+(i+1)).scrollIntoView()
  else setTimeout(home,200)
 }
})
refresh()
