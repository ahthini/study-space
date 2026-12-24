/* Local-only learning and XP. Every new award has a stable idempotent sync key.
   No calls to a language model; historical progress and existing award amounts stay intact. */
const mastery2=(()=>{
 const prefix='@mastery2/award/',eventPrefix='@mastery2/event/',baseKey='@mastery2/legacy',rate={Foundation:5,Applied:10,Challenge:20}
 const valid=n=>Number.isFinite(Number(n))?Number(n):0
 const safe=s=>encodeURIComponent(String(s))
 const day=()=>iso(new Date())
 function base(){return get(baseKey,null)}
 function ensure(synced=false){
  if(!profile)return null
  let b=base()
  // Phone waits for desktop's migration in its usual state sync. Never freeze a stale phone snapshot.
  if(!b&&(localPC||synced)){b={version:2,earned:legacyXP(),completed:Object.keys(profile.done||{}),at:Date.now()};ls.setItem(baseKey,JSON.stringify(b));setTimeout(reconcile,0)}
  return b
 }
 function total(old){const b=base();return b?valid(b.earned)+Object.keys(ls).filter(k=>k.startsWith(prefix)).reduce((sum,k)=>sum+valid(get(k,0)?.xp),0):old}
 function award(kind,id,xp){
  try{
   ensure();if(!profile||!Number.isFinite(xp)||xp<0)return 0
   const k=prefix+kind+'/'+safe(id)
   if(ls.getItem(k)!==null)return 0
   ls.setItem(k,JSON.stringify({xp,kind,day:day()}));setTimeout(reconcile,0);return xp
  }catch(err){if(!studyBackup.isQuota(err))throw err;studyBackup.storageWarning(true);return 0}
 }
 function complete(id){
  const b=ensure()
  if(!b||b.completed.includes(id))return 0
  return award('session',id,10)
 }
 function metaFor(m,r,key,type,metadata={}){
  const direct=typeof examBank!=='undefined'&&examBank.rows.find(q=>q.key===key)
  const q=direct||{}
  const difficulty=metadata.difficulty||q.difficulty||(type==='Quiz'||type==='Recall'?'Foundation':'Applied')
  return {difficulty,canonical:metadata.canonical||key,family:metadata.family||q.family||key,source:metadata.source||type,
   ...(typeof metadata.objectiveId==='string'?{objectiveId:metadata.objectiveId.slice(0,200)}:{}),...(typeof metadata.objectiveLabel==='string'?{objectiveLabel:metadata.objectiveLabel.slice(0,300)}:{}),attempted:metadata.attempted!==false,verified:metadata.verified===true,selfMarked:!!metadata.selfMarked,mode:metadata.mode||'practice',seconds:Number.isFinite(metadata.seconds)?metadata.seconds:null,
   ...(metadata.source==='Workbook MCQ stable'&&typeof metadata.evidenceStem==='string'?{evidenceStem:metadata.evidenceStem.slice(0,700)}:{})}
 }
 function history(rows=get('history66',[])){
  const merged=new Map();const old=[]
  for(const h of rows){if(h.eventId)merged.set(h.eventId,h);else old.push(h)}
  for(const k of Object.keys(ls).filter(k=>k.startsWith(eventPrefix))){const h=get(k);if(h.eventId)merged.set(h.eventId,h)}
  return old.concat([...merged.values()]).sort((a,b)=>(a.day||'').localeCompare(b.day||'')||valid(a.at)-valid(b.at))
 }
 // Legacy workbook keys contained the displayed MCQ number and the shuffled DOM index.
 // Group evidence only, never mutate historical records or award keys.
 const unnumberStem=text=>String(text||'').replace(/^\s*\d+[.]\s*/,'').replace(/\s+/g,' ').trim()
 // Keep original activity and earned awards intact. Exclude only the documented
 // superseded, unanswerable/ambiguous CV question stems from readiness evidence.
 function validEvidence(h){
  if(!h||h.m!==1||![1,2].includes(h.r))return true
  const key=String(h.canonical||h.key||''),stable='workbook-mcq/1/'+h.r+'/case/0/field/3'
  const stem=unnumberStem(h.evidenceStem)
  const legacy=String(h.key||'').startsWith('1-'+h.r+'-')?unnumberStem(String(h.key).slice(('1-'+h.r+'-').length).replace(/-\d+$/,'')):''
  if(h.r===1){
   const old='A classifier scores well when images of the same patients appear in training and testing, but poorly on new patients.'
   if(key===stable&&stem.startsWith(old))return false
   if(h.source==='Workbook MCQ'&&legacy.length>=60&&(old.startsWith(legacy)||legacy.startsWith(old)))return false
  }
  if(h.r===2&&key===stable&&stem.startsWith('A classifier scores well on a random image split that shares patients across sets but fails on new patients.')&&stem.includes('What result would support this explanation?'))return false
  return true
 }

 function legacyWorkbookStem(h){
  const prefix=h.m+'-'+h.r+'-',key=String(h.key||'')
  if(h.source!=='Workbook MCQ'||!key.startsWith(prefix)||!/-\d+$/.test(key))return null
  const raw=key.slice(prefix.length).replace(/-\d+$/,'')
  const stem=unnumberStem(raw)
  return stem?{stem,truncated:raw.length>=109}:null
 }
 function evidenceFamilies(verified){
  const stable=new Map()
  for(const h of verified)if(h.source==='Workbook MCQ stable'&&h.evidenceStem){
   const key=h.family||h.canonical||h.key,stem=unnumberStem(h.evidenceStem)
   if(stem){if(!stable.has(stem))stable.set(stem,new Set());stable.get(stem).add(key)}
  }
  return h=>{
   const original=h.family||h.canonical||h.key,old=legacyWorkbookStem(h)
   if(!old)return original
   const candidates=new Set()
   for(const [stem,keys] of stable)if(stem===old.stem||old.truncated&&old.stem.length>=100&&stem.startsWith(old.stem))for(const key of keys)candidates.add(key)
   if(candidates.size===1)return candidates.values().next().value
   // If multiple different stable items share the prefix, or an old stem was
   // truncated without a unique match, there is insufficient evidence to merge.
   if(candidates.size>1||old.truncated)return original
   return 'legacy-workbook-stem/'+h.m+'/'+h.r+'/'+old.stem
  }
 }
 function evidence(m,r,rows=get('history66',[]),at=day(),alreadyMerged=false){
  const subset=(alreadyMerged?rows:history(rows)).filter(h=>h.m===m&&h.r===r&&validEvidence(h)),latest=new Map(),verified=subset.filter(h=>h.v2&&h.attempted)
  const family=evidenceFamilies(verified)
  for(const h of verified)latest.set(family(h),h)
  const correct=[...latest.values()].filter(h=>h.ok&&!h.help&&h.verified)
  const days=new Set(verified.filter(h=>h.ok&&!h.help&&h.verified).map(h=>h.day))
  const challenge=correct.some(h=>h.difficulty==='Challenge')
  const failed=[...latest.values()].some(h=>!h.ok)
  const readiness=correct.length>=2&&days.size>=2&&challenge&&!failed?'Exam-ready':correct.length>=2?'Independent':subset.length?'Practising':'Learning'
  const last=verified.at(-1),due=last?(!last.ok||last.help||dayNo(at)-dayNo(last.day)>=(readiness==='Exam-ready'?3:1)):true
  return {readiness,correct:correct.length,days:days.size,challenge,failed,due,attempts:verified.length,unassisted:verified.filter(h=>!h.help&&h.verified).length,unassistedRight:verified.filter(h=>!h.help&&h.verified&&h.ok).length}
 }
 function record(m,r,key,ok,type,help,metadata,prior){
  const x=metaFor(m,r,key,type,metadata)
  const at=Date.now(),eventId=at+'-'+Math.random().toString(36).slice(2)
  const item={m,r,key,ok:!!ok,type,day:day(),at,eventId,help:!!help,v2:true,...x}
  const writes=new Map(),committed=[]
  let earned=0
  const queueAward=(kind,id,xp)=>{
   if(!profile||!Number.isFinite(xp)||xp<0)return 0
   const k=prefix+kind+'/'+safe(id)
   if(ls.getItem(k)!==null||writes.has(k))return 0
   writes.set(k,JSON.stringify({xp,kind,day:day()}));return xp
  }
  try{
   ensure()
   prior=history(prior)
   const own=prior.filter(h=>(h.canonical||h.key)===x.canonical)
   // Plan every XP award before writing. One immutable attempt is the
   // canonical history; the older history66 array is retained only for legacy
   // entries. If any write fails, roll back only this attempt's new keys.
   if(ok&&!help&&x.attempted&&x.verified){
    const lastMiss=own.filter(h=>!h.ok&&h.attempted!==false&&validEvidence(h)).at(-1)
    const delayed=!!lastMiss&&lastMiss.day<day()&&!own.some(h=>h.ok&&!h.help&&h.day>lastMiss.day&&validEvidence(h))
    if(delayed){const priorAward=ls.getItem(prefix+'question/'+safe(x.canonical));if(priorAward!==null){earned+=queueAward('recovery',x.canonical,15)}else{earned+=queueAward('question',x.canonical,15);queueAward('recovery',x.canonical,0)}}
    else if(!own.some(h=>h.ok&&!h.help))earned+=queueAward('question',x.canonical,rate[x.difficulty]||5)
   }
   const after=evidence(m,r,prior.concat(item).sort((a,b)=>(a.day||'').localeCompare(b.day||'')||valid(a.at)-valid(b.at)),day(),true)
   if(after.readiness==='Exam-ready')earned+=queueAward('mastery',m+'-'+r,30)
   const event={...item,earned},eventKey=eventPrefix+eventId
   ls.setItem(eventKey,JSON.stringify(event));committed.push(eventKey)
   for(const [k,v] of writes){ls.setItem(k,v);committed.push(k)}
   setTimeout(reconcile,0);return event
  }catch(err){
   for(const k of committed)ls.removeItem(k)
   if(!studyBackup.isQuota(err))throw err
   studyBackup.storageWarning(true)
   return {...item,earned:0,unsaved:true}
  }
 }
 function criteriaCount(q){return Math.max(1,criteria(q).filter(Boolean).slice(0,8).length)}
 function mockSummary(items){
  const summary={attempted:0,total:items.length,blank:0,objectiveCorrect:0,objectiveTotal:0,objectiveAvailable:0,writtenPoints:0,writtenTotal:0,writtenAvailable:0,pending:0}
  const topics=new Map()
  for(const x of items){
   const attempted=!!x.pick?.trim()||!!x.paper,objective=x.opts.length>0,available=objective?1:criteriaCount(x)
   let earned=0,known=!attempted||objective||x.logged
   if(attempted)summary.attempted++;else summary.blank++
   if(objective){summary.objectiveAvailable++;if(attempted){summary.objectiveTotal++;if(x.pick===x.a){summary.objectiveCorrect++;earned=1}}}
   else{summary.writtenAvailable+=available;if(attempted&&x.logged){earned=Math.min(available,Math.max(0,valid(x.practicePoints)));summary.writtenPoints+=earned;summary.writtenTotal+=available}else if(attempted)summary.pending++}
   if(known){const key=x.m+'-'+x.r,t=topics.get(key)||{m:x.m,r:x.r,lost:0,available:0};t.lost+=available-earned;t.available+=available;topics.set(key,t)}
  }
  summary.weaknesses=[...topics.values()].filter(t=>t.lost>0).sort((a,b)=>b.lost-a.lost||b.lost/b.available-a.lost/a.available||a.m-b.m||a.r-b.r)
  return summary
 }
 function reviewMock(session){
  if(!session?.mock||!session.done)return {xp:0,message:'Complete the timed mock first.'}
  const items=session.items,attempted=items.filter(x=>x.pick?.trim()||x.paper)
  const mins=Number(session.minutes||0)
  const previous=get('@mastery2/mock/'+(session.id||session.end),null)
  const elapsedSeconds=Number.isFinite(session.elapsedSeconds)?Math.max(0,Math.min(Math.round(session.elapsedSeconds),Math.round(mins*60))):Number.isFinite(previous?.elapsedSeconds)?previous.elapsedSeconds:null
  if(attempted.some(x=>!x.opts.length&&!x.logged))return {xp:0,message:'Review the attempted written answers first.'}
  const modules=[...new Set(items.map(x=>x.m))].sort().join('-')
  const {pending,...metrics}=mockSummary(items)
  ls.setItem('@mastery2/mock/'+(session.id||session.end),JSON.stringify({day:day(),reviewedAt:Date.now(),minutes:mins,configuredMinutes:mins,elapsedSeconds,modules,...metrics}));setTimeout(reconcile,0)
  if(mins<20||items.length<10||attempted.length/items.length<.8)return {xp:0,message:'Review recorded. 50 XP is reserved for a mock of at least 10 questions, 20 configured minutes and 80% attempted.'}
  const xp=award('mock',day(),50)
  if(xp)return {xp,message:'Mock reviewed · +50 XP'}
  return {xp:0,message:'Mock review recorded. The qualifying mock bonus is already claimed today.'}
 }
 function rubric(host,criteria,attempted,save,options={}){
  const block=document.createElement('section');block.className='mark2';host.append(block)
  block.innerHTML='<h3>Mark your answer</h3><p>Suggested practice points, not official marks. Count equivalent valid reasoning. Award a point only if it was in your original attempt.</p>'
  const list=criteria.filter(Boolean).slice(0,8)
  if(!list.length)list.push('I used an appropriate method and explained my answer correctly.')
  list.forEach((c,i)=>{const l=document.createElement('label');l.className='mark2row';const cb=document.createElement('input');cb.type='checkbox';cb.checked=!!options.checks?.[i];l.append(cb,document.createTextNode(' '+c+' · 1 point'));block.append(l)})
  const checked=()=>[...block.querySelectorAll('input')].filter(x=>x.checked).length
  const result=document.createElement('p');result.setAttribute('role','status');result.textContent=checked()+' / '+list.length+(attempted?'':' · review only (no independent attempt)');block.append(result)
  for(const c of block.querySelectorAll('input'))c.onchange=()=>{result.textContent=checked()+' / '+list.length+' practice points';options.onChange?.([...block.querySelectorAll('input')].map(x=>x.checked))}
  const b=document.createElement('button');b.textContent='Save review';b.className='primary';block.append(b)
  b.onclick=()=>{b.disabled=true;block.querySelectorAll('input').forEach(c=>c.disabled=true);const score=checked();save(attempted&&score===list.length,score,list.length,attempted);result.textContent=score+' / '+list.length+(attempted?' · saved':' · review only, saved as assisted')}
  return block
 }
 function criteria(q){
  if(Array.isArray(q.steps)&&q.steps.length)return q.steps.map((s,i,a)=>(i===0?'Approach / first step':i===a.length-1?'Result / check':'Working / reasoning')+' — '+s)
  if(q.family?.startsWith('n')&&q.why){const i=q.why.indexOf('. ');return ['Method / correct relationship — '+(i<0?q.why:q.why.slice(0,i)), 'Result / answer — '+q.a, ...(i<0?[]:['Working / interpretation — '+q.why.slice(i+2)])]}
  return [q.a?'Decision / key point — '+q.a:'',q.why?'Reasoning / justification — '+q.why:''].filter(Boolean)
 }
 function dashboard(){
  const attemptsHistory=history().filter(validEvidence),topics=profile.modules.flatMap(m=>revisionData.summaries[m].map((_,r)=>({m,r,...evidence(m,r,attemptsHistory,day(),true)})))
  const counts=['Learning','Practising','Independent','Exam-ready'].map(level=>({level,n:topics.filter(x=>x.readiness===level).length}))
  const attempts=attemptsHistory.filter(x=>x.v2&&x.attempted&&x.verified&&!x.help)
  const objective=attempts.filter(x=>!x.selfMarked),written=attempts.filter(x=>x.selfMarked)
  const mocks=Object.keys(ls).filter(k=>k.startsWith('@mastery2/mock/')).map(k=>get(k)).sort((a,b)=>b.day.localeCompare(a.day)||(b.reviewedAt||0)-(a.reviewedAt||0));const mock=mocks.length,lastMock=mocks[0]
  const covered=topics.filter(t=>profile.done[t.m+'-'+t.r]).length
  const label=(g)=>g.length?Math.round(100*g.filter(x=>x.ok).length/g.length)+'% ('+g.filter(x=>x.ok).length+'/'+g.length+')':'Not yet measured'
  const box=panel('Exam readiness','<p>XP is motivation, not a predicted grade. Mastery is measured by distinct independent questions and delayed review.</p><div class="readiness2"><article><small>Workbook coverage</small><h3>'+covered+'/'+topics.length+'</h3><p>Marked complete</p></article><article><small>Independent objective accuracy</small><h3>'+esc(label(objective))+'</h3><p>New scored attempts</p></article><article><small>Independent self-marked practice</small><h3>'+esc(label(written))+'</h3><p>Separate from objective results</p></article><article><small>Reviewed timed mocks</small><h3>'+mock+'</h3><p>'+ (lastMock?esc(lastMock.day+' · '+(Number.isFinite(lastMock.elapsedSeconds)?Math.floor(lastMock.elapsedSeconds/60)+' min '+lastMock.elapsedSeconds%60+' sec used / '+(lastMock.configuredMinutes??lastMock.minutes)+' min allowed':lastMock.minutes+' min allowed · elapsed not recorded')+' · '+lastMock.attempted+'/'+lastMock.total+' attempted · MCQ '+lastMock.objectiveCorrect+'/'+(lastMock.objectiveAvailable??lastMock.objectiveTotal)+(lastMock.objectiveAvailable==null?' attempted (older record)':' available')+' · self-marked points '+lastMock.writtenPoints+'/'+(lastMock.writtenAvailable??lastMock.writtenTotal)+(lastMock.writtenAvailable==null?' attempted':' available')+(lastMock.blank==null?'':' · '+lastMock.blank+' blank')+(lastMock.weaknesses?.length?' · Revisit '+lastMock.weaknesses.slice(0,2).map(t=>names[t.m]+' '+weekName(t.m,t.r)).join(', '):'')):'Not yet measured')+'</p></article></div><div class="bar53">'+counts.map(c=>'<span class="badge2">'+c.level+' · '+c.n+'</span>').join('')+'</div><p>Exam-ready: independent success on at least two distinct families across two days, including a challenge, with no currently failed family. This is practice readiness, not official grading.</p><div id=ready2></div><button id=learnFromReady class=primary>Start recommended learning pathway</button>')
  const host=$('ready2')
  topics.sort((a,b)=>Number(b.failed)-Number(a.failed)||Number(b.due)-Number(a.due)||a.m-b.m||a.r-b.r).forEach(x=>{
   const b=document.createElement('button');b.className='topic62';b.textContent=names[x.m]+' · '+weekName(x.m,x.r)+' · '+x.readiness+(x.due?' · review due':'')+' · '+x.correct+' independent families';b.onclick=()=>learningPath2.open(x.m,x.r);host.append(b)
  })
  $('learnFromReady').onclick=()=>learningPath2.open()
 }
 return {base,ensure,total,award,complete,metaFor,record,evidence,history,validEvidence,reviewMock,rubric,criteria,criteriaCount,mockSummary,dashboard,rate}
})()

/* Compact subject-specific teaching bridges. Reuse the reviewed summaries and paper solutions;
   the comparison table gives a contrasting concept and a decision rule, not a new syllabus. */
const learningPath2=(()=>{
 const bridges=[
 [
 ['Supervised vs unsupervised vs self-supervised','What is the target? Labelled examples supply it; clustering has no target label; masking constructs one from the example.','Separate training, validation and test before training. If patients repeat, split by patient.','Use held-out performance rather than training accuracy to decide whether a model generalises.'],
 ['Sum vs average vs squared error','Σ means perform the addition for every indexed value. For [2,4,9], Σxᵢ=15 and mean=15/3=5.','Dot product multiplies matching entries and adds; distance subtracts coordinates, squares, adds and takes a root.','Units survive averaging, while squared errors have squared units.'],
 ['Residual vs squared error vs R²','A residual is observed minus predicted. Squaring removes its sign, so a negative residual still adds positive error.','Slope is change in prediction per input unit; intercept is prediction at zero. R² measures fit relative to predicting the mean.','A strong fit or significant coefficient is not automatically causal.'],
 ['Precision vs recall vs specificity','First identify actual positives, then predicted positives. Precision divides by predicted positives; recall divides by actual positives.','For TP=8, FP=2, FN=4, precision=8/10 but recall=8/12. Specificity divides true negatives by actual negatives.','Match the metric to the cost of errors; prevalence changes predictive value.'],
 ['KNN vs SVM','KNN votes using nearby training examples; an SVM learns a separating score and margin.','Standardise distances using training statistics. A kernel compares patterns in a feature space; C changes the cost of margin violations.','Do not interpret a raw classifier score as a calibrated probability without calibration.'],
 ['Bagging vs random forest vs boosting','A tree partitions feature space into regions; a leaf predicts a class or mean.','Bagging trains learners separately on resamples; random forests also sample features; boosting adds learners sequentially.','Weight impurity by child size, not an unweighted average unless children are equal.'],
 ['Logit vs probability vs loss','A weighted sum plus bias is a pre-activation. A nonlinearity lets networks represent nonlinear boundaries.','Softmax normalises mutually exclusive class logits; separate sigmoids allow co-occurring labels.','Backprop computes gradients; gradient descent updates the weights in the direction reducing loss locally.'],
 ['Training vs inference','An epoch processes the training set once; a batch gives one gradient update.','Dropout is usually disabled at inference; batch normalisation ordinarily uses running statistics.','Compare checkpoints on validation, then test once.'],
 ['Pooling vs convolution vs retrieval','A convolution changes feature channels with shared weights; pooling aggregates spatial positions.','IoU divides overlap by union; Dice divides twice overlap by total mask sizes. Precision@k counts relevant hits among k.','The correct denominator depends on the quantity being measured.'],
 ['Clustering vs contrastive learning vs CLIP','K-means assigns points to centroids then updates means. An embedding is a vector representation.','Contrastive learning pulls matching representations closer and separates negatives; CLIP aligns image and text representations.','Cluster identity is not a medical diagnosis: validate against independent labels.']
 ],
 [
 ['Position vs displacement vs direction','A position is an address; a displacement is endpoint minus starting point. Moving the coordinate origin alters positions but not shared displacements.','For range r at bearing θ from forward, forward=r cosθ and signed sideways=r sinθ.','Matrices for column vectors act right to left; do not swap multiplication order.'],
 ['Convolution vs correlation','Correlation applies the mask as printed; strict convolution flips it. Symmetric masks are unchanged.','Gradient is normal to an edge; its orientation is not the edge orientation. Median resists isolated spikes, mean spreads them.','Check padding, mask sign, coordinate convention and DC response.'],
 ['PCA vs LDA vs KNN','PCA identifies directions of variation without labels; LDA models separation of labelled classes.','A retained eigenvector is a direction; its eigenvalue measures variance. KNN votes by distance rather than fitting an explicit boundary.','Low-variance directions may still discriminate classes; validate retained information.'],
 ['Descriptor similarity vs geometry','A descriptor is a feature vector. Retrieval ranks images, but matching requires spatial consistency too.','A ratio test reduces ambiguous neighbours; RANSAC checks consistent geometry. AP rewards early relevant results.','Formula choice depends on whether distance (small is best) or similarity (large is best) is used.'],
 ['Shape vs size; opening vs closing','Area changes by s² and perimeter by s; circularity uses A/P² to cancel uniform scaling.','Opening erodes then dilates; closing dilates then erodes. Connected-component area filtering can preserve genuine holes and thin attachments.','Use interior or texture features when outer contour alone misses the defect.'],
 ['Detection vs tracking; prediction vs correction','Detection obtains measurement at one frame; tracking links evidence over time.','Kalman prediction propagates state and uncertainty; update uses measurement weighted by gain. One straight edge constrains only normal motion.','State coordinate and uncertainty assumptions explicitly.'],
 ['CNN shape vs parameter count','Stride and padding set where a filter can fit. Channels set how many numbers each filter spans.','Output spatial width follows floor((W+2P−K)/S)+1 for unit dilation; parameter count is (KₕKᵥCᵢₙ+1)Cₒᵤₜ with biases.','Pooling changes spatial size but usually adds no learned weights.'],
 ['Affine vs projective vs deformable','An affine transform preserves parallelism, while a homography maps planar points projectively.','RANSAC estimates a hypothesis from a minimal nondegenerate sample; snakes trade image attraction with smoothness.','Always check degeneracy, consensus and residuals rather than assuming a good fit.'],
 ['Semantic vs instance segmentation vs detection','Semantic gives a class at each pixel, instance distinguishes objects, detection predicts regions/boxes.','IoU is intersection over union. NMS suppresses lower-scored overlapping boxes under a specified threshold.','Accuracy can hide missed tiny foreground objects; check foreground overlap and errors.'],
 ['World vs camera vs image coordinates','R and t map world coordinates to camera coordinates, then K maps normalised projection to pixels.','u=fₓX/Z+cₓ (zero skew). Move the camera and the same world point gets new camera coordinates.','Positive depth, coordinate ordering and reprojection error are essential checks.'],
 ['Fundamental vs essential vs disparity','F constrains matching pixel coordinates, E constrains normalised calibrated coordinates, disparity is a rectified horizontal coordinate gap.','Z=fB/d for rectified cameras. Halving disparity doubles depth; small disparity makes uncertainty larger.','Use cheirality, rank constraints and reprojection checks.']
 ],
 [
 ['AI output vs agentic action and responsibility','A model making a suggestion differs from an integrated system authorised to change a record.','Capability, authority and who controls a precaution are distinct. Consequentialist and duty-based analysis ask different questions.','In a scenario trace the design choice, who can act and a feasible safeguard.'],
 ['Equality of outcomes vs equality of opportunity','A group rate has a denominator. Selection parity counts all eligible people; equal opportunity conditions on actual eligibility.','A proxy may reproduce disadvantage even without a sensitive field. A gap does not itself prove intent.','Define the measure, apply it to facts and propose evidence before assigning a cause.'],
 ['Transparency vs explanation vs contestability','Disclosure tells people the tool exists; explanation says why a decision occurred; contestability allows correction or challenge.','A plausible explanation may not be faithful to the decision trace. Accountability requires scrutiny and response.','Connect the remedy to the actual decision and a person able to reverse it.'],
 ['Pseudonymisation vs anonymity','Removing a name does not guarantee anonymity. Keys and distinctive combinations can reidentify an individual.','Check purpose, recipients, retention and realistic linkage; data minimisation is not the same as security.','Use the rule supplied in the question and map the whole information journey.'],
 ['Training copies vs output expression','Permission to use material for training and whether the output reproduces protected expression are separate questions.','Style resemblance alone is not proof of copying; examine the actual work, access, contribution and permissions.','State the relevant jurisdiction and missing facts instead of assuming one universal legal rule.'],
 ['Provider vs deployer; intended use','The intended purpose and actual deployment context determine applicable roles and risks.','A supplier may control training and evidence; deployers control use, inputs and operational review.','Apply the supplied regulatory conditions and exceptions to the specific facts, not just the product name.'],
 ['Data quality vs governance','A correctly formatted field can still be wrong, stale or linked to a different entity.','Lineage traces where records came from; governance assigns access, retention, remediation and accountability.','Name the failure, its downstream effect, who fixes it and how to check the remedy.'],
 ['Aspirational policy vs enforceable control','“Be responsible” is a goal, not a test. A control says who does what, when, for which data/use and how compliance is recorded.','An approved use does not authorise unrelated uses. Review must have time, authority and evidence.','Critique clauses separately and propose operational replacements.'],
 ['Accuracy vs competing error costs','A false fraud alert and a missed fraud have different consequences; denominators and group effects matter.','Past approval decisions select which borrowers have observed repayments; rejected applicants are not observed negatives.','Compare costs, affordability, subgroup outcomes, meaningful appeals and missing evidence.'],
 ['Objective vs reward proxy vs capability','A proxy can improve while the intended goal deteriorates. A capable agent may acquire resources to achieve a target without malicious intent.','Distinguish narrow task capability, authority, incentive design and systemic risk.','Require bounded permissions, monitoring, independent stop/override and validation.'],
 ['Policy approval vs actual case evaluation','Approved task, model version and data class must match actual use; the supplied rule governs the evaluation.','A policy strength, gap, mechanism, affected person and operational rewrite earn different practice points.','Use the 700-word critique cap and 150-word answer limits; give concrete targeted controls rather than generic principles.']
 ]]
 function pool(m,r){
  const w=r+(m===1?0:1),paper=paper98.rows.filter(x=>x.m===m&&x.w===w).map(x=>({m,r,key:'paper98/'+m+'/'+x.key,canonical:'paper98/'+m+'/'+x.key,family:'paper/'+x.key,q:x.q,a:x.choices[x.answer]||x.steps.join(' '),why:x.steps.join(' '),steps:x.steps,opts:x.choices,difficulty:x.difficulty,title:x.title}))
  const bank=examBank.rows.filter(x=>x.m===m&&x.r===r&&x.place!=='mock').map(x=>({...x,canonical:x.key,title:x.title,opts:x.opts.slice()}))
  const id=[0,10,21][m]+r,[mq,ma,mb,mc,mwhy]=study97.bank[id],[title,idea,rule,detail,q,a]=revisionData.summaries[m][r]
  const short=[{m,r,key:'study97/'+id,canonical:'study97/'+id,family:'legacyMCQ/'+id,q:mq,a:ma,why:mwhy,opts:[ma,mb,mc],difficulty:study97.examDifficulty[id],title},
   {m,r,key:'tools99/'+id+'/written',canonical:'tools99/'+id+'/written',family:'summary/'+id,q,a,why:detail,opts:[],difficulty:'Foundation',title}]
  return paper.concat(bank,short)
 }
 const rank={Foundation:0,Applied:1,Challenge:2}
 let s=null
 function chooseDefault(){
  const history=mastery2.history().filter(mastery2.validEvidence),today=iso(new Date())
  const all=profile.modules.flatMap(m=>revisionData.summaries[m].map((_,r)=>({m,r,...mastery2.evidence(m,r,history,today,true)})))
  return all.sort((a,b)=>Number(b.failed)-Number(a.failed)||Number(b.due)-Number(a.due)||Number(!!profile.done[b.m+'-'+b.r])-Number(!!profile.done[a.m+'-'+a.r])||['Learning','Practising','Independent','Exam-ready'].indexOf(a.readiness)-['Learning','Practising','Independent','Exam-ready'].indexOf(b.readiness)||a.m-b.m||a.r-b.r)[0]
 }
 function open(m,r){
  const fallback=chooseDefault()
  if(!profile.modules.includes(m)){m=fallback.m;r=fallback.r}
  if(r==null||!revisionData.summaries[m][r])r=0
  const items=pool(m,r),history=mastery2.history().filter(mastery2.validEvidence)
  const latest=new Map(history.filter(h=>h.m===m&&h.r===r).map(h=>[h.canonical||h.key,h]))
  const unused=items.slice().sort((a,b)=>Number(latest.has(a.canonical))-Number(latest.has(b.canonical))||rank[a.difficulty]-rank[b.difficulty])
  // Reserve one challenge first so the exam is not accidentally consumed by the guided stages.
  const exam=unused.find(x=>x.difficulty==='Challenge')
  const rest=unused.filter(x=>x.canonical!==exam?.canonical)
  const prefer=rest.filter(x=>x.family!==exam?.family).concat(rest.filter(x=>x.family===exam?.family))
  const worked=prefer.find(x=>x.steps&&x.difficulty!=='Foundation')||prefer.find(x=>x.difficulty==='Applied')||prefer[0]
  const practice=prefer.find(x=>x.canonical!==worked?.canonical&&x.family!==worked?.family&&x.difficulty==='Applied')||prefer.find(x=>x.canonical!==worked?.canonical)
  const diagnose=prefer.find(x=>x.canonical!==practice?.canonical&&x.canonical!==worked?.canonical&&x.family!==practice?.family&&x.difficulty==='Applied')||prefer.find(x=>x.canonical!==practice?.canonical&&x.canonical!==worked?.canonical)
  const retry=prefer.find(x=>x.canonical!==diagnose?.canonical&&x.canonical!==practice?.canonical&&x.canonical!==worked?.canonical&&x.family===diagnose?.family)||prefer.find(x=>![diagnose?.canonical,practice?.canonical,worked?.canonical].includes(x.canonical))
  s={m,r,worked,practice,diagnose,retry,exam,stage:0,done:new Set()}
  show()
 }
 const stages=['Learn','Practise','Diagnose','Retry','Exam']
 function bridge(m,r){return bridges[m][r]}
 function show(){
  const {m,r,stage}=s,[title,idea,rule,detail]=revisionData.summaries[m][r],b=bridge(m,r),e=mastery2.evidence(m,r)
  let menus='<div class="bar53 pathFilters2"><label>Module <select id=pathMod aria-label="Learning module">'+profile.modules.map(v=>'<option value="'+v+'" '+(v===m?'selected':'')+'>'+esc(names[v])+'</option>').join('')+'</select></label><label>Topic <select id=pathTopic aria-label="Learning topic">'+revisionData.summaries[m].map((x,i)=>'<option value="'+i+'" '+(i===r?'selected':'')+'>'+weekName(m,i)+' · '+esc(x[0])+'</option>').join('')+'</select></label></div>'
  const box=panel('Learning pathway · '+weekName(m,r),menus+'<p><b>'+esc(e.readiness)+'</b> · '+e.correct+' independent question families · '+(e.due?'review due':'recent practice')+'</p><nav class="pathsteps2" aria-label="Learning stages">'+stages.map((v,i)=>'<button data-step2="'+i+'" '+(stage===i?'aria-current="step"':'')+'>'+v+(s.done.has(i)?' ✓':'')+'</button>').join('')+'</nav><article id=pathBody></article>')
  $('pathMod').onchange=()=>open(+$('pathMod').value,0)
  $('pathTopic').onchange=()=>open(m,+$('pathTopic').value)
  box.querySelectorAll('[data-step2]').forEach(x=>x.onclick=()=>{s.stage=+x.dataset.step2;show()})
  const host=$('pathBody'),next=()=>{s.done.add(stage);if(stage<4){s.stage++;show()}else mastery2.dashboard()}
  if(stage===0){
   const q=s.worked
   const tables=typeof conceptTables2==='undefined'?[]:conceptTables2.filter(t=>t.module===m&&t.week===r)
   const priorIssue=get('@mastery2/issue/'+m+'-'+r,null)
   const formulas=typeof topicFormulaKeys2==='function'?topicFormulaKeys2(m,r):[]
   const formulaHTML=formulas.length?'<details class=conceptCompare2><summary>Notation & formula key ('+formulas.length+')</summary>'+formulas.map(v=>'<article><h4>'+esc(v[1])+'</h4><p><b>'+esc(v[2])+'</b></p><p>'+esc(v[3])+'</p></article>').join('')+'</details>':''
   const ethicsHTML=m===2?'<article><h4>How to earn higher marks in a written answer</h4><ol><li>Identify the issue and the supplied principle or rule.</li><li>Connect that principle to specific facts and affected people.</li><li>Explain the mechanism of harm or benefit, not simply a label.</li><li>Propose a testable, proportionate response with a clear owner and evidence.</li><li>Evaluate a limitation or competing consideration when the question calls for it.</li></ol><small>Suggested writing structure, not official marks. Observe the word limit.</small></article>':''
   const comparisonHTML=tables.map(t=>'<details open class=conceptCompare2><summary>'+esc(t.title)+'</summary><div class=tableScroll2 tabindex=0 role=region aria-label="Concept comparison"><table role=table><caption class=tableCaption2>'+esc(t.title)+'</caption><thead role=rowgroup><tr role=row>'+t.headers.map(h=>'<th scope=col role=columnheader>'+esc(h)+'</th>').join('')+'</tr></thead><tbody role=rowgroup>'+t.rows.map(row=>'<tr role=row>'+row.map((v,i)=>i===0?'<th scope=row role=rowheader>'+esc(v)+'</th>':'<td role=cell><span class=tableCellLabel2 aria-hidden=true>'+esc(t.headers[i])+'</span>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><p><b>Exam trap:</b> '+esc(t.examTrap)+'</p><small>'+esc(t.source)+'</small></details>').join('')
   host.innerHTML='<h3>'+esc(title)+'</h3>'+(priorIssue?'<p><b>Your last sticking point:</b> '+esc(priorIssue.issue)+' · revisit this before retrying.</p>':'')+'<p><b>Goal & intuition</b> · '+esc(idea)+'</p><details '+(priorIssue?.issue==='Notation / prerequisite'?'open':'')+'><summary>Stuck on the basics? Prerequisite in plain words</summary><p>'+esc(b[1])+'</p></details><h4>Rule / notation</h4><p>'+esc(rule)+'</p>'+formulaHTML+'<h4>Why it matters</h4><p>'+esc(detail)+'</p><div class="compare2"><article><h4>Compare: '+esc(b[0])+'</h4><p>'+esc(b[1])+'</p></article><article><h4>Which approach, and why?</h4><p>'+esc(b[2])+'</p></article></div>'+comparisonHTML+ethicsHTML+'<p><b>Interpret the result</b> · '+esc(b[3])+'</p>'+(q?'<h4>Worked example</h4><p>'+esc(q.q)+'</p><ol>'+mastery2.criteria(q).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>':'')+'<div class=bar53><button id=openFull2>Open full lesson</button><button id=pathNext class=primary>Try with partial guidance →</button></div>'
   $('openFull2').onclick=()=>{box.close();const btn=document.querySelector('#library55 [data-open="'+m+'-'+r+'"]');btn?.click()}
   $('pathNext').onclick=next;return
  }
  const q=[null,s.practice,s.diagnose,s.retry,s.exam][stage]
  if(!q){host.textContent='No separate question is available at this stage for this topic.';const b=document.createElement('button');b.textContent='Continue';b.onclick=next;host.append(b);return}
  const assisted=stage===1,exam=stage===4,started=Date.now(),criteria=mastery2.criteria(q)
  host.innerHTML='<small>'+esc(q.difficulty)+' · '+(assisted?'Partial guidance · practice only':exam?'Exam practice · no hints':'Independent answer before reveal')+'</small><h3>'+esc(q.q)+'</h3>'+(assisted?'<p><b>Starting clue</b> · '+esc(q.steps?.[0]||(q.family?.startsWith('n')?q.why.split('. ')[0]:b[1]))+'</p>':'')+(exam?'<p><b>Suggested time:</b> '+(q.difficulty==='Challenge'?'6–10 minutes':'3–5 minutes')+'. Choose your own method.</p>':'')+'<div id=pathAttempt></div><div id=pathFeedback></div>'
  const attempt=$('pathAttempt'),feedback=$('pathFeedback')
  let help=assisted,logged=false
  const record=(ok,attempted,selfMarked)=>{if(logged)return;logged=true;const n=learning66.log(m,r,q.key,ok,q.opts.length?'MCQ':'Written',help||!attempted,{difficulty:q.difficulty,canonical:q.canonical||q.key,family:q.family,source:'Learning pathway',attempted,verified:true,selfMarked,mode:exam?'exam':'path',seconds:Math.round((Date.now()-started)/1000)});feedback.insertAdjacentHTML('beforeend','<p role=status>'+ (n?'+'+n+' XP · ':'')+'Saved · '+esc(mastery2.evidence(m,r).readiness)+(exam?' · '+Math.round((Date.now()-started)/1000)+' seconds elapsed':'')+'</p>');const go=document.createElement('button');go.className='primary';go.textContent=stage===4?'See exam readiness':'Continue →';go.onclick=next;feedback.append(go)}
  const reveal=()=>{feedback.innerHTML='<h4>Model reasoning</h4><ol>'+criteria.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol>'}
  const diagnose=()=>{const d=document.createElement('details');d.open=true;d.innerHTML='<summary>What made this difficult?</summary><label>Choose the main obstacle <select id=issue2><option>Method selection</option><option>Notation / prerequisite</option><option>Calculation or working</option><option>Interpretation or evidence</option></select></label><p id=repair2></p>';feedback.append(d);function draw(){const i=$('issue2').selectedIndex;$('repair2').textContent=[b[2],b[1],rule,b[3]][i];ls.setItem('@mastery2/issue/'+m+'-'+r,JSON.stringify({issue:$('issue2').value,day:iso(new Date())}));setTimeout(reconcile,0)}$('issue2').onchange=draw;draw()}
  if(q.opts.length){const options=q.opts.slice();for(let i=options.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]]}for(const opt of options){const button=document.createElement('button');button.className='choice53';button.textContent=opt;attempt.append(button);button.onclick=()=>{const ok=opt===q.a;markChoices(attempt.querySelectorAll('button'),opt,q.a);reveal();if(!ok)diagnose();record(ok,true,false)}}}
  else{
   attempt.innerHTML='<label>Your reasoning<textarea id=pathWrite rows=5 placeholder="Write your working, or work on paper."></textarea></label><label><input type=checkbox id=pathPaper> I attempted this on paper before revealing the answer</label><button id=pathReveal class=primary>Reveal & self-mark</button>'
   $('pathReveal').onclick=()=>{const attempted=!!$('pathWrite').value.trim()||$('pathPaper').checked;$('pathWrite').readOnly=true;$('pathPaper').disabled=true;$('pathReveal').remove();reveal();mastery2.rubric(feedback,criteria,attempted,(ok,score,total)=>{if(!ok)diagnose();record(ok,attempted,true)})}
  }
 }
 function install(){const parent=$('coach');if(!parent||$('pathLaunch2'))return;const row=document.createElement('div');row.className='bar53';row.innerHTML='<button id=pathLaunch2 class=primary>Learn → Practise → Exam</button><button id=readyLaunch2>Exam readiness</button>';parent.append(row);$('pathLaunch2').onclick=()=>open();$('readyLaunch2').onclick=mastery2.dashboard}
 return {open,install,pool,bridge}
})()
