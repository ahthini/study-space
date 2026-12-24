// Rows are grouped by module, then by use. Examples include their assumptions.
const tools99=(()=>{
const library=`0|Euclidean distance|d = √Σ(xᵢ − yᵢ)²|Pair matching coordinates, square their differences and take the root. For gaps 3 and 4, d = √25 = 5. Use comparable scales.
0|Cosine similarity and distance|s = (x·y)/(‖x‖ ‖y‖), d = 1 − s|For nonzero vectors, divide the dot product by the product of lengths. Perpendicular vectors have s = 0 and d = 1.
0|Simple least squares|m = Σ(uᵢvᵢ)/Σuᵢ², b = ȳ − mx̄|u and v are signed gaps from the input and output means. Inputs must vary. With sums 75 and 10, m = 7.5. At means 3 and 64, b = 41.5.
0|Mean squared error|MSE = Σ(yᵢ − ŷᵢ)²/n|Subtract predictions from observations. Residuals −1 and 3 give (1 + 9)/2 = 5 squared units.
0|Sigmoid and log odds|p = 1/(1 + exp(−z))|z is the log odds of class 1. At z = 0 both classes have probability 0.5.
0|Binary cross-entropy|L = −[y ln p + (1 − y) ln(1 − p)]|For one binary label y and predicted probability p in (0,1). If y = 0 and p = 0.2, loss = −ln 0.8 ≈ 0.223.
0|SVM hinge loss|L = max(0, 1 − yf)|Use label ±1 and decision score f. For y = −1 and f = −0.6, loss = 0.4.
0|Gini impurity|G = 1 − Σpᵢ²|pᵢ is the class fraction in a node. A 3 to 1 split gives 1 − 0.75² − 0.25² = 0.375. Weight child impurities by size.
0|Gradient descent|w′ = w − η ∂L/∂w|Subtract learning rate times loss gradient. Starting at 2 with rate 0.1 and gradient −3 gives 2.3.
0|Softmax|pᵢ = exp(zᵢ)/Σ exp(zⱼ)|Normalise exponentiated class scores. Two equal scores give 0.5 each. Subtract the largest score first for stability.
0|Scaled dot-product attention|softmax(QKᵀ/√dₖ)V|Q, K and V are queries, keys and values. Divide scores by the square root of key dimension and normalise each row. For dₖ = 4 divide by 2.
0|K-means objective|J = Σᵢ ‖xᵢ − μ assigned to i‖²|Sum squared gaps to assigned centres. For points 1 and 3 assigned to 2, J = 1 + 1 = 2.
1|Image storage|bytes = W × H × C × b / 8|Width, height, channels and bits per channel. For densely packed 8-bit RGB at 100 × 50, storage is 15,000 bytes before headers or row padding.
1|Gradient and edge orientation|G = √(Gₓ² + Gᵧ²), θ = atan2(Gᵧ,Gₓ)|The gradient is normal to the edge. With (40,0), magnitude is 40 and the edge is vertical. Zero gradient has no direction.
1|PCA retained variance|R = Σ retained λ / Σ all λ|Sort covariance eigenvalues largest first. For 9, 4, 2, 1 the first two retain 13/16 = 81.25%. Total variance must be positive.
1|Harris response|R = det M − k(trace M)²|M sums weighted gradient outer products. Eigenvalues 4 and 4 with k = 0.04 give 16 − 0.04 × 64 = 13.44. Compare against a threshold.
1|Circularity|C = 4πA/P²|A is area and P is nonzero perimeter. A continuous circle has C = 1. Scaling both axes equally preserves C.
1|Optical flow|Iₓu + Iᵧv + Iₜ = 0|Assume small motion and constant brightness. With derivatives 2, 0, −6, horizontal velocity u = 3. Vertical velocity v remains unknown.
1|RANSAC trials|N = ⌈ln(1 − p)/ln(1 − wˢ)⌉|p is target success probability, w the inlier fraction and s the sample size. Independent trials with p = 0.99, w = 0.5, s = 4 need 72 trials, assuming nondegenerate samples.
1|Pinhole projection|u = fₓX/Z + cₓ|For zero skew, X and positive Z are camera coordinates. Focal length 600 px, X = −1, Z = 4 and principal column 320 give u = 170 px.
1|Stereo depth|Z = fB/d|Rectified pair with aligned principal points. Focal length 800 px, baseline 0.12 m and disparity 24 px give 4 m. Tiny disparities amplify error.
01|Convolution output width|W′ = ⌊(W + 2P − K)/S⌋ + 1|Unit dilation, symmetric padding P, kernel size K and stride S. For W = 224, P = 0, K = 11 and S = 4, floor 53.25 then add one to get 54.
01|Convolution parameters|(Kₕ × Kᵥ × Cᵢₙ + 1) × Cₒᵤₜ|Each standard filter spans every input channel and has one bias. Eight 3 × 3 filters on RGB need (27 + 1) × 8 = 224 parameters.
01|IoU and Dice|IoU = I/(A + B − I), Dice = 2I/(A + B)|A and B are mask sizes, I is overlap. For 12, 8 and 5, IoU = 5/15 and Dice = 10/20. Two empty masks need an explicit convention.
012|Accuracy and error rate|Accuracy = (TP + TN)/N|TP and TN count correct positive and negative decisions. N counts all cases. 95 correct in 100 gives 95% accuracy but may hide minority errors.
012|Precision and recall|Precision = TP/(TP + FP), recall = TP/(TP + FN)|FP means false alarms and FN means misses. With 45 hits, 90 alerts and 60 actual positives, precision is 50% and recall is 75%. Check denominators before dividing.
012|F1 score|F1 = 2TP/(2TP + FP + FN)|For 180 hits, 20 false alarms and 30 misses, F1 = 360/410 ≈ 87.8%. It ignores true negatives.
2|False-positive and false-negative rates|FPR = FP/(FP + TN), FNR = FN/(FN + TP)|Among 80 actual negatives, 8 false alarms give FPR = 10%. Among 50 actual positives, 5 misses give FNR = 10%. Define the positive event first.
2|Selection rate and demographic parity|Rate = selected / eligible group size|A selects 40/100 and B selects 60/200. Rates are 40% and 30%. Equal selection rates alone cannot establish overall fairness.
2|Rate difference and ratio|Gap = 100(b − a) percentage points, ratio = b/a|a is the nonzero reference rate. Moving from 40% to 30% gives −10 percentage points and a ratio of 0.75, a relative fall of 25%.
2|Equal opportunity and equalised odds|TPR = TP/(TP + FN)|For a beneficial positive outcome, compare true-positive rates among eligible positives. If both groups reach 80% TPR but FPR differs, equal opportunity can hold while equalised odds fails.
2|Error costs and break-even|Cost = FN × cost per miss + FP × cost per false alarm|If option A costs 2c + 8 × 5 and B costs 16 × 5, solve 2c + 40 = 80. They tie at c = 20. Monetary cost cannot capture all harms.
2|Calibration within groups|Observed rate = positives in score band / cases in band|If 70 of 100 cases scored 0.7 are positive, that band matches its prediction. Check other bands and groups before making a general claim.`.split('\n').map(s=>s.split('|'))
const topicFormulaNames=[
 [[],['Euclidean distance','Cosine similarity and distance'],['Simple least squares','Mean squared error'],['Sigmoid and log odds','Binary cross-entropy','Precision and recall','F1 score'],['Euclidean distance','SVM hinge loss'],['Gini impurity'],['Gradient descent','Softmax'],['Convolution output width','Convolution parameters'],['Scaled dot-product attention','IoU and Dice'],['K-means objective','Cosine similarity and distance']],
 [['Image storage','Euclidean distance'],['Gradient and edge orientation'],['PCA retained variance','Accuracy and error rate'],['Harris response','Cosine similarity and distance'],['Circularity'],['Optical flow'],['Convolution output width','Convolution parameters','Softmax'],['RANSAC trials'],['IoU and Dice','Precision and recall'],['Pinhole projection'],['Stereo depth','Pinhole projection']],
 [[],['Selection rate and demographic parity','Equal opportunity and equalised odds','Rate difference and ratio','False-positive and false-negative rates'],[],[],[],[],[],[],['Error costs and break-even','Accuracy and error rate','Precision and recall','Calibration within groups'],[],[]]
]
globalThis.topicFormulaKeys2=(m,r)=>{const wanted=topicFormulaNames[m]?.[r]||[];return library.filter(x=>wanted.includes(x[1]))}

function home(){
 const box=panel('Revision tools',`<div class="bar53"><button id=mock99>Timed mock exam</button><button id=adapt99>Adaptive revision</button><button id=form99>Formula library</button><button id=feed53>Revision feed</button></div><p>Independent question success and a qualifying reviewed mock may earn XP. The timetable is unchanged.</p>`)
 $('mock99').onclick=()=>setup(true)
 $('adapt99').onclick=()=>setup(false)
 $('form99').onclick=formulas
 $('feed53').onclick=()=>feed({Low:3,Normal:5,Motivated:12}[$('energy').value]||5)
}
function modules(){return '<select aria-label="Module" id=mod99><option value="-1">All my modules</option>'+profile.modules.map(m=>'<option value="'+m+'">'+names[m]+'</option>').join('')+'</select>'}
function formulas(){
 panel('Formula library',modules()+' <input type=search id=term99 placeholder="Search formulas or symbols" aria-label="Search formulas"><div id=list99></div>')
 function draw(){
 const m=+$('mod99').value,s=$('term99').value.trim().toLowerCase()
 const rows=library.filter(([ids,...row])=>profile.modules.some(v=>(m<0||m===v)&&ids.includes(String(v)))&&row.join(' ').toLowerCase().includes(s))
 $('list99').innerHTML=rows.map(([,name,f,note])=>'<article><em>'+esc(name)+'</em><h3>'+esc(f)+'</h3><p>'+esc(note)+'</p></article>').join('')||'<p>No matching formulas.</p>'
 }
 $('mod99').onchange=$('term99').oninput=draw;draw()
}
function pool(m,mock=false){
 const attempted=new Set(mastery2.history().filter(mastery2.validEvidence).filter(h=>h.attempted!==false).map(t=>t.canonical||t.key))
 const rows=[]
 for(const mod of profile.modules){
 if(m>=0&&mod!==m)continue
 revisionData.summaries[mod].forEach(([title,idea,rule,detail,q,a],r)=>{
 const id=[0,10,21][mod]+r
 const add=(key,prompt,ans,why,opts=[],historyId=id,difficulty='Foundation',meta={})=>rows.push({m:mod,r,title,key:'tools99/'+historyId+'/'+key,q:prompt,a:ans,why,opts,week:mod+'-'+r,difficulty,...meta})
 const [p,b,c,d,w]=study97.bank[id]
 add('exam',p,b,w,[b,c,d],id,study97.examDifficulty[id],{canonical:'study97/'+id})
 add('written',q,a,detail)
 const [short,right,wrong,reason,third]=revisionData.cards[id]
 add('recall',short,right,reason,[right,wrong,...(third?[third]:[])],id,'Foundation',{canonical:'feed'+id})
 for(const item of paper98.rows.filter(x=>x.m===mod&&x.w===r+(mod===1?0:1))){
 const [first,...rest]=item.steps
 add('paper'+item.key,item.q,item.choices[item.answer]||first,item.choices.length?item.steps.join(' '):rest.join(' '),item.choices,item.historyWeek==null?id:[0,10,21][mod]+item.historyWeek-(mod===1?0:1),item.difficulty,{canonical:'paper98/'+mod+'/'+item.key,family:'paper/'+item.key,steps:item.steps})
 }
 })
 }
 return rows.concat(examBank.rows.filter(x=>profile.modules.includes(x.m)&&(m<0||x.m===m)&&(mock||x.place!=='mock'||attempted.has(x.key))).map(x=>({...x})))
}
function setup(mock,preset=null){
 const title=mock?'Timed mock exam':'Adaptive revision'
 panel(title,modules()+`<p>${mock?'A practice mix of multiple choice and written questions. Answers stay hidden until submission. The clock continues if you close the panel.':'Start with mistakes, older topics and approaching exams. Review each answer as you go.'}</p>
 ${mock?'<label>Minutes <input id=minutes99 type=number min=1 max=180 value=20></label>':'<label>Topics <select id=scope99></select></label>'}
 <label>Difficulty <select id=level99><option value="">All levels</option><option>Foundation</option><option>Applied</option><option>Challenge</option></select></label>
 <label>Questions <select id=count99>${[3,5,10,15,20].map(n=>'<option '+(n===(mock?10:5)?'selected':'')+'>'+n+'</option>').join('')}</select></label>
 <p id=hint99></p><button class=primary id=start99>Start session</button>`)
 function choices(){
 const all=pool(+$('mod99').value)
 if(!mock){
 const sel=$('scope99')
 sel.innerHTML='<option value="">Completed workbooks</option>'
 for(const [id,x] of new Map(all.map(x=>[x.week,x])))sel.add(new Option(names[x.m]+' · '+weekName(x.m,x.r)+' · '+x.title,id))
 sel.onchange=refresh
 }
 refresh()
 }
 function selected(){
 const scope=$('scope99')?.value
 const level=$('level99').value
 return pool(+$('mod99').value,mock).filter(x=>(!level||x.difficulty===level)&&(mock?!x.key.endsWith('/recall'):scope?scope===x.week:profile.done[x.week]))
 }
 function refresh(){
 const n=Math.min(selected().length,+$('count99').value)
 $('hint99').textContent=n?n+' questions in this session. Written answers are self-reviewed.':'No questions match. Select another difficulty, module or topic.'
 $('start99').disabled=!n
 }
 $('mod99').onchange=choices;$('count99').onchange=refresh;$('level99').onchange=refresh;if(preset)$('mod99').value=String(preset.m);choices();if(preset&&!mock){$('scope99').value=preset.m+'-'+preset.r;$('count99').value='3';refresh()}
 $('start99').onclick=()=>{
 if(mock&&!$('minutes99').reportValidity())return
 const mins=mock?Number($('minutes99').value):0
 if(mock&&!mins){$('hint99').textContent='Choose 1–180 minutes.';return}
 const available=selected(),n=Math.min(available.length,+$('count99').value)
 const today=dayNo(iso(new Date())),history=mastery2.history().filter(mastery2.validEvidence)
 for(const x of available){
 const wk=history.filter(h=>h.m===x.m&&h.r===x.r)
 const id=x.canonical||x.key,family=x.family||id
 const own=history.filter(h=>h.m===x.m&&(h.canonical||h.key)===id&&h.attempted!==false),last=own.at(-1)
 const relatives=history.filter(h=>h.m===x.m&&(h.family||h.canonical||h.key)===family&&(h.canonical||h.key)!==id&&h.attempted!==false)
 const missedRelative=relatives.at(-1),delayedAlternative=!last&&missedRelative&&!missedRelative.ok&&dayNo(missedRelative.day)<today
 const days=Math.max(0,today-dayNo(last?.day||wk.at(-1)?.day||iso(new Date())))
 const misses=wk.filter(h=>h.attempted!==false).slice(-6).filter(h=>!h.ok).length
 const due=dayNo(profile.dates[x.m])-today
 x.priority=Math.random()+(mock?(x.place==='mock'&&!last?3:last?-1:0):(delayedAlternative?46:last&&!last.ok?40:0)+(preset?.objectiveId&&[...own,...relatives].some(h=>h.objectiveId===preset.objectiveId)?5:0)+misses*2+Math.min(days,10)+(due>=0&&due<=7?3:0)-(last?.ok&&days<3?10:0))
 x.reason=last&&!last.ok?'Retry a missed question':delayedAlternative?'Delayed retry · a different question on the same skill':misses?'Recent mistakes in this week':days?'Spaced review':'Practise this week'
 }
 available.sort((a,b)=>b.priority-a.priority)
 const items=[]
 while(items.length<n){
 const idx=available.findIndex(x=>!items.some(y=>x.m===y.m&&(x.family||x.canonical||x.key)===(y.family||y.canonical||y.key))&&(!mock||!!x.opts.length===(items.length%3!==2))&&(!mock||x.week!==items.at(-1)?.week))
 const distinct=available.findIndex(x=>!items.some(y=>x.m===y.m&&(x.family||x.canonical||x.key)===(y.family||y.canonical||y.key)))
 const alt=available.findIndex(x=>!!x.opts.length===(items.length%3!==2))
 const [x]=available.splice(idx>=0?idx:distinct>=0?distinct:mock&&alt>=0?alt:0,1)
 x.opts=[...x.opts]
 for(let i=x.opts.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x.opts[i],x.opts[j]]=[x.opts[j],x.opts[i]]}
 items.push(x)
 }
 const startedAt=Date.now()
 session={items,mock,i:0,minutes:mins,id:startedAt+'-'+Math.random().toString(36).slice(2),startedAt,end:mock?startedAt+mins*60000:0}
 save();draw()
 }
}
const key='revisionSession99'
let session
function save(){sessionStorage.setItem(key,JSON.stringify(session))}
function record(x,ok,attempted=true,selfMarked=false){
 if(x.logged)return
 x.logged=true
 x.earned=learning66.log(x.m,x.r,x.key,ok,x.opts.length?'MCQ':'Written',!attempted,{difficulty:x.difficulty,canonical:x.canonical||x.key,family:x.family||x.canonical||x.key,verified:true,attempted,selfMarked,source:session.mock?'Timed mock':'Adaptive revision',mode:session.mock?'mock':'adaptive'})
}
function finish(){
 if(session.done)return
 session.done=true
 if(session.mock){
  const end=Number(session.end),start=Number(session.startedAt)||end-Number(session.minutes)*60000
  const finishedAt=Math.min(Date.now(),end)
  session.finishedAt=finishedAt
  session.elapsedSeconds=Number.isFinite(start)&&Number.isFinite(finishedAt)?Math.max(0,Math.round((finishedAt-start)/1000)):null
 }
 for(const x of session.items)if(x.opts.length&&x.pick!=null)record(x,x.pick===x.a)
 save()
}
function solution(x){
 return '<p><b>Model answer</b> · '+esc(x.a)+'</p><p>'+String(x.why||'').split('\n').map(esc).join('</p><p>')+'</p>'
}
function draw(){
 const s=session
 if(s.mock&&Date.now()>=s.end)finish()
 if(s.done)return results()
 const x=s.items[s.i],last=s.i===s.items.length-1
 const box=panel((s.mock?'Timed mock':'Adaptive revision')+' · '+(s.i+1)+' / '+s.items.length,
 '<em>'+names[x.m]+' · '+(s.mock?'<span id=clock99></span>':weekName(x.m,x.r)+' · '+(x.difficulty||'Unrated')+' · '+x.reason)+'</em><article><h3>'+esc(x.q)+'</h3>'+
 (x.opts.length?x.opts.map((a,i)=>'<button data-opt99="'+i+'" class="choice53" aria-pressed="'+(x.pick===a)+'">'+(x.pick===a?'● ':'')+esc(a)+'</button>').join(''):'<textarea id=write99 rows=6 maxlength=4500 style="width:100%" aria-label="Your written answer" placeholder="Write your reasoning here or work on paper.">'+esc(x.pick||'')+'</textarea>')+
 (x.opts.length?'':'<label><input type=checkbox id=paper99 '+(x.paper?'checked':'')+'> I attempted on paper</label>')+'</article><div id=feedback99></div><div class=bar53><button id=prev99>Previous</button><button id=next99 class=primary>Next →</button><button id=submit99>'+(s.mock?'Submit exam':'End session')+'</button></div>')
 function expired(){if(s.mock&&Date.now()>=s.end){finish();results();return true}}
 if(s.mock){
 const clock=$('clock99')
 const tick=()=>{
 if(!clock.isConnected||!box.open){clearInterval(timer);return}
 if(expired()){clearInterval(timer);return}
 const seconds=Math.ceil((s.end-Date.now())/1000)
 clock.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+' remaining'
 }
 const timer=setInterval(tick,500);tick();if(s.done)return
 }
 for(const b of box.querySelectorAll('[data-opt99]')){
 b.disabled=!!x.shown
 b.onclick=()=>{if(expired())return;x.pick=x.opts[b.dataset.opt99];save();draw()}
 }
 if(x.shown&&!s.mock&&x.opts.length)markChoices(box.querySelectorAll('[data-opt99]'),x.pick,x.a,b=>x.opts[b.dataset.opt99])
 if($('write99')){
 $('write99').readOnly=!!x.shown
 $('write99').oninput=e=>{if(!expired()){x.pick=e.target.value;save()}}
 $('paper99').disabled=!!x.shown;$('paper99').onchange=e=>{if(!expired()){x.paper=e.target.checked;save()}}
 }
 $('prev99').disabled=!s.i
 $('prev99').onclick=()=>{s.i--;save();draw()}
 const next=$('next99')
 if(!s.mock&&!x.shown){
 next.textContent=x.opts.length?'Check answer':'Reveal answer'
 next.disabled=x.opts.length>0&&x.pick==null
 next.onclick=()=>{x.shown=true;if(x.opts.length)record(x,x.pick===x.a);save();draw()}
 }else{
 if(x.shown){
 $('feedback99').innerHTML=solution(x)
 if(!x.opts.length)selfMark($('feedback99'),x)
 }
 next.hidden=last
 next.onclick=()=>{s.i++;save();draw()}
 }
 $('submit99').onclick=()=>{
 const missing=s.items.filter(t=>!t.pick?.trim()&&!t.paper).length
 if(s.mock&&missing&&!confirm('Submit with '+missing+' blank answers?'))return
 finish();results()
 }
}
function selfMark(parent,x,onSaved=()=>{}){
 if(x.logged){parent.insertAdjacentHTML('beforeend','<p>Self-review · '+(x.self?'Understood':'Revisit')+(Number.isInteger(x.practicePoints)?' · '+x.practicePoints+' / '+x.practiceTotal+' practice points':'')+(x.earned?' · +'+x.earned+' XP':'')+'</p>');return}
 const attempted=!!x.pick?.trim()||!!x.paper
 mastery2.rubric(parent,mastery2.criteria(x),attempted,(ok,score,total)=>{x.self=ok;x.practicePoints=score;x.practiceTotal=total;record(x,ok,attempted,true);save();parent.insertAdjacentHTML('beforeend','<p role=status>Saved'+(x.earned?' · +'+x.earned+' XP':'')+'</p>');onSaved()})
}
function results(){
 const {items,mock}=session
 const elapsed=mock?(Number.isFinite(session.elapsedSeconds)?'<p>Time used: '+Math.floor(session.elapsedSeconds/60)+' min '+session.elapsedSeconds%60+' sec / '+esc(session.minutes)+' min allowed.</p>':'<p>Time allowed: '+esc(session.minutes)+' min. Actual elapsed time was not recorded for this older session.</p>'):''
 const box=panel(mock?'Mock review':'Session review',elapsed+'<section id=scoreSummary99></section><button id=again99>New session</button>')
 function updateScore(){
 const s=mastery2.mockSummary(items)
 const topics=s.weaknesses.slice(0,3).map(t=>names[t.m]+' '+weekName(t.m,t.r)+' · '+t.lost+'/'+t.available+' practice points missed')
 $('scoreSummary99').innerHTML='<h3>'+s.objectiveCorrect+' / '+s.objectiveAvailable+' available MCQ points</h3><p>'+ (s.objectiveTotal?s.objectiveCorrect+' / '+s.objectiveTotal+' attempted MCQs correct':'No MCQs attempted')+' · '+s.blank+' blank</p><p><b>Written</b> · '+s.writtenPoints+' / '+s.writtenAvailable+' available self-marked practice points'+(s.pending?' · '+s.pending+' attempted answer(s) still need review':'')+'</p><p>Practice points only, not official exam marks.</p>'+(topics.length?'<p><b>Revisit'+(s.pending?' so far':'')+'</b> · '+esc(topics.join('; '))+'</p>':'')
 }
 updateScore()
 items.forEach((x,i)=>{
 const el=document.createElement('details')
 el.innerHTML='<summary>'+(i+1)+' · '+names[x.m]+' · '+weekName(x.m,x.r)+' · '+(x.difficulty||'Unrated')+' · '+(!x.pick?.trim()&&!x.paper?'Blank':!x.opts.length?'Self-review':x.pick===x.a?'Correct':'Revisit')+(x.earned?' · +'+x.earned+' XP':'')+'</summary><p>'+esc(x.q)+'</p><p style="white-space:pre-wrap">Your answer · '+esc(x.pick||(x.paper?'Worked on paper':'—'))+'</p>'+solution(x)
 if(!x.opts.length){if(!x.pick?.trim()&&!x.paper)el.insertAdjacentHTML('beforeend','<p>Blank answer · 0 of '+mastery2.criteriaCount(x)+' available practice points.</p>');else selfMark(el,x,updateScore)}
 box.append(el)
 })
 if(mock){const review=document.createElement('button');review.className='primary';review.textContent='Finish mock review · claim eligible XP';const note=document.createElement('p');note.setAttribute('role','status');review.onclick=()=>{const result=mastery2.reviewMock(session);note.textContent=result.message;save();if(result.xp)review.disabled=true};box.append(review,note)}
 $('again99').onclick=()=>{sessionStorage.removeItem(key);session=null;home()}
}
const launch=()=>{
 session=JSON.parse(sessionStorage.getItem(key)||'null')
 if(!session||session.items.some(x=>!profile.modules.includes(x.m)))return home()
 if(!session.done&&session.mock&&Date.now()>=session.end){finish();return results()}
 home()
 const b=document.createElement('button')
 b.textContent=session.done?'Last review':'Resume session'
 b.className='primary';b.onclick=draw
 $('revision').querySelector('header').after(b)
 if(!session.done){
 if(session.mock){$('form99').disabled=true;$('feed53').disabled=true}
 $('mock99').disabled=$('adapt99').disabled=true
 const end=document.createElement('button');end.textContent='Discard session'
 end.onclick=()=>{if(confirm('Discard this unfinished session?')){sessionStorage.removeItem(key);session=null;home()}}
 b.after(end)
 }
}
launch.objectiveRetry=(m,r,objectiveId)=>{
 if(!profile.modules.includes(m))return launch()
 session=JSON.parse(sessionStorage.getItem(key)||'null')
 if(session&&!session.done)return launch()
 setup(false,{m,r,objectiveId})
}
return launch
})()
