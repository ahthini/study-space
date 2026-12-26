/* Versioned local backups: validate fully before replacing any browser data. */
const studyBackup=(()=>{
 const storageKey='studySpace.v1',syncMarker='@spaceSync2',rollbackKey='@studyRestoreRollback'
 const material=/^materials\/[A-Za-z0-9][A-Za-z0-9._ -]{0,119}\.pdf$/
 const internal=/^(?:[012]\/[^/\\]+\.html)$/
 const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
 function fail(msg){throw Error(msg)}
 function date(v){return typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v}
 const time=v=>typeof v==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v)
 const mins=v=>Number(v.slice(0,2))*60+Number(v.slice(3))
 const times=v=>Array.isArray(v)&&v.length<=2&&v.every(time)&&(v.length<2||mins(v[1])-mins(v[0])>=60)
 const validId=v=>typeof v==='string'&&v.length>0&&v.length<4000&&!Array.from(v).some(c=>c.charCodeAt(0)<32||['"',"'","<",">"].includes(c))
 function validateProfile(p){
  if(!object(p)||typeof p.name!=='string'||!p.name.trim()||p.name.length>150)fail('The backup is missing a valid learner name.')
  if(!Array.isArray(p.modules)||p.modules.length<1||p.modules.length>3||new Set(p.modules).size!==p.modules.length||!p.modules.every(m=>[0,1,2].includes(m)))fail('Invalid module selection.')
  if(!Array.isArray(p.dates)||p.dates.length!==3||!p.modules.every(m=>date(p.dates[m]))||p.dates.some(v=>v!==''&&v!=null&&!date(v)))fail('Missing or invalid exam dates.')
  if(!Array.isArray(p.times)||p.times.length!==7||!p.times.every(times))fail('Invalid weekly availability.')
  if(!Array.isArray(p.off)||!p.off.every(date))fail('Invalid days off.')
  if(!object(p.done)||!Object.entries(p.done).every(([id,v])=>validId(id)&&typeof v==='string'&&date(v.slice(0,10))&&(v.length===10||v[10]===' '&&(time(v.slice(11))||v.slice(11)==='extra'))))fail('Invalid completed-session records.')
  if(p.examTimes!=null&&(!Array.isArray(p.examTimes)||p.examTimes.length!==3||p.examTimes.some(v=>v!==''&&v!=null&&!time(v))))fail('Invalid exam times.')
  if(p.startsOn!=null&&!date(p.startsOn))fail('Invalid plan start date.')
  if(p.startMinute!=null&&(!Number.isFinite(p.startMinute)||p.startMinute<0||p.startMinute>1439))fail('Invalid plan start time.')
  if(p.carryXP!=null&&(!Number.isFinite(p.carryXP)||p.carryXP<0))fail('Invalid XP balance.')
  if(p.overrides!=null&&(!object(p.overrides)||!Object.entries(p.overrides).every(([k,v])=>date(k)&&times(v))))fail('Invalid date overrides.')
  if(p.original!=null&&(!Array.isArray(p.original)||!p.original.every(v=>object(v)&&validId(v.id)&&date(v.date)&&time(v.time))))fail('Invalid original timetable.')
  if(p.excluded!=null&&(!Array.isArray(p.excluded)||!p.excluded.every(v=>typeof v==='string')))fail('Invalid excluded sessions.')
  if(p.labels!=null&&(!object(p.labels)||!Object.values(p.labels).every(v=>typeof v==='string')))fail('Invalid session labels.')
  if(p.extra!=null&&(!Array.isArray(p.extra)||!p.extra.every(v=>object(v)&&validId(v.id)&&typeof v.title==='string'&&[0,1,2].includes(v.m)&&Number.isInteger(v.r)&&typeof v.url==='string'&&(internal.test(v.url)||material.test(v.url)))))fail('Invalid additional session or PDF.')
  return p
 }
 // Storage records used by the dashboard, quizzes and embedded workbooks.
 // Unknown legacy keys remain round-trippable; known families must be safe to consume.
 const localOnly=k=>k==='@focus2/timer-local'
 const immutable=k=>/^(?:@mastery2\/(?:event|award)\/|@focus2\/session\/)/.test(k)
 const immutablePresent='@immutable-present-v1'
 function sameRecord(a,b){
  const order=v=>Array.isArray(v)?v.map(order):object(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,order(v[k])])):v
  try{return JSON.stringify(order(typeof a==='string'?JSON.parse(a):a))===JSON.stringify(order(typeof b==='string'?JSON.parse(b):b))}catch{return false}
 }
 function compactBaseline(input){
  const result=Object.create(null)
  for(const [k,v] of Object.entries(input)){
   if(localOnly(k)||k===syncMarker)continue
   result[k]=immutable(k)?immutablePresent:v
  }
  // Remove duplicate event payloads from the old baseline only where the
  // corresponding immutable key was already known to the server.
  if(typeof input.history66==='string')try{
   const rows=JSON.parse(input.history66)
   if(Array.isArray(rows))result.history66=JSON.stringify(rows.filter(h=>{
    const id=h?.eventId,key='@mastery2/event/'+id
    return !id||!Object.hasOwn(input,key)||!sameRecord(input[key],h)
   }))
  }catch{}
  return result
 }
 function legacyUnion(a,b){
  // Preserve repeats in genuinely old history; exact ID-less rows can occur
  // several times in a day. Merge multiplicities without inventing new attempts.
  const signature=v=>JSON.stringify(Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])))
  const seen=new Map(),have=new Map(),out=a.slice()
  for(const v of a){const k=signature(v);have.set(k,(have.get(k)||0)+1)}
  for(const v of b){const k=signature(v),n=(seen.get(k)||0)+1;seen.set(k,n);if(n>(have.get(k)||0))out.push(v)}
  return out
 }
 function canonicalizeValues(values){
  if(!Object.hasOwn(values,'history66'))return values
  try{
   validateRecord('history66',values.history66)
   const rows=JSON.parse(values.history66),keep=[]
   for(const h of rows){
    if(!h.eventId){keep.push(h);continue}
    const k='@mastery2/event/'+h.eventId,raw=JSON.stringify(h)
    if(Object.hasOwn(values,k)){if(!sameRecord(values[k],h))keep.push(h);continue}
    try{validateRecord(k,raw);values[k]=raw}catch{keep.push(h)}
   }
   values.history66=JSON.stringify(keep)
  }catch{}
  return values
 }
 function migrateProgress(){
  // Compact the huge old baseline before adding any event keys. Every change is
  // monotonic (shrink duplicates or add a durable copy). Interruption is safe:
  // history is removed only after matching canonical event storage exists.
  try{
   const raw=localStorage.getItem(syncMarker)
   if(raw){validateBaseline(raw);const packed=JSON.stringify(compactBaseline(JSON.parse(raw)));if(raw!==packed)localStorage.setItem(syncMarker,packed)}
   const original=localStorage.getItem('history66')
   if(!original)return
   validateRecord('history66',original)
   let rows=JSON.parse(original)
   const unique=h=>!h.eventId||!sameRecord(localStorage.getItem('@mastery2/event/'+h.eventId),h)
   let kept=rows.filter(unique)
   if(kept.length!==rows.length){localStorage.setItem('history66',JSON.stringify(kept));rows=kept}
   // Legacy modern entries can exist without an immutable copy. Add at most
   // 64 before shrinking history again to avoid an unnecessary quota spike.
   const missing=rows.filter(h=>h.eventId&&localStorage.getItem('@mastery2/event/'+h.eventId)===null)
   for(let i=0;i<missing.length;i+=64){
    for(const h of missing.slice(i,i+64)){
     if(!h.eventId)continue
     const k='@mastery2/event/'+h.eventId
     if(localStorage.getItem(k)!==null)continue
     const raw=JSON.stringify(h)
     try{validateRecord(k,raw);localStorage.setItem(k,raw)}catch(err){if(isQuota(err)){storageWarning(true);break}}
    }
    kept=JSON.parse(localStorage.getItem('history66')).filter(unique)
    const current=localStorage.getItem('history66')
    const next=JSON.stringify(kept)
    if(next!==current)localStorage.setItem('history66',next)
   }
  }catch(err){if(isQuota(err))storageWarning(true)}
 }
 function isQuota(err){return err?.name==='QuotaExceededError'||err?.code===22||/quota|storage is full/i.test(err?.message||'')}
 function storageWarning(full=false){
  // Local backup is independent of the Mac and requires no model/API.
  if(typeof document==='undefined')return
  let n=0
  if(!full){try{for(const k of Object.keys(localStorage))n+=k.length+localStorage.getItem(k).length}catch{return}if(n<3500000)return}
  let panel=document.getElementById('storageRecoveryWarning')
  if(!panel){panel=document.createElement('section');panel.id='storageRecoveryWarning';panel.setAttribute('role','alert');panel.style.cssText='margin:12px auto;padding:12px;border:2px solid #bf8032;border-radius:10px;max-width:850px';const msg=document.createElement('p'),btn=document.createElement('button');btn.type='button';btn.textContent='Export progress backup';btn.onclick=()=>download(rawBackup(),'study-space-progress-recovery.json');panel.append(msg,btn);(document.getElementById('status')?.parentElement||document.body).append(panel)}
  panel.firstElementChild.textContent=full?'Device storage is full or a progress write could not finish. Previously saved progress is retained. Export a backup now and reconnect to the Mac before another attempt.':'This device is getting close to its browser storage limit. Export a progress backup before intensive revision.'
 }

 const text=v=>typeof v==='string'
 const bool=v=>typeof v==='boolean'
 const number=v=>typeof v==='number'&&Number.isFinite(v)
 const count=v=>number(v)&&v>=0&&Number.isInteger(v)
 const strings=v=>Array.isArray(v)&&v.every(text)
 const map=(v,fn)=>object(v)&&Object.entries(v).every(([k,x])=>safeKey(k)&&fn(x,k))
 const optional=(v,fn)=>v==null||fn(v)
 const safeKey=k=>text(k)&&k.length>0&&k.length<=4000&&!['__proto__','prototype','constructor','length','clear','getItem','setItem','removeItem','key'].includes(k)
 const integers=(v,limit)=>Array.isArray(v)&&v.every(n=>count(n)&&n<limit)
 const permutation=(v,limit)=>integers(v,limit)&&v.length===limit&&new Set(v).size===limit
 const cvCases=[11,7,8,9,9,11,16,14,14,13,14],ethCases=[0,14,16,16,18,15,15,15,16,16]
 const fmlTopics=[0,10,12,14,15,14,16,16,20,29,31],fmlReviews=[0,3,4,4,4,3,4,3,4,5,4]
 const event=(v,modern=false)=>object(v)&&[0,1,2].includes(v.m)&&count(v.r)&&text(v.key)&&bool(v.ok)&&bool(v.help)&&text(v.type)&&date(v.day)&&optional(v.at,count)&&optional(v.eventId,text)&&optional(v.canonical,text)&&optional(v.family,text)&&(!modern||text(v.eventId)&&number(v.at))&&['v2','verified','attempted','selfMarked'].every(k=>optional(v[k],bool))&&['difficulty','source','mode','evidenceStem'].every(k=>optional(v[k],text))&&optional(v.earned,count)&&optional(v.seconds,number)&&optional(v.objectiveId,x=>text(x)&&x.length<=200)&&optional(v.objectiveLabel,x=>text(x)&&x.length<=300)
 function validCV(v,k){
  if(!object(v))return false
  const name=k.slice('cv-study-3:'.length),m=name.match(/^([0-9]+)-([0-9]+)(?:-|$)/)
  const coverage=/^(\d+)-(\d+)(?:-pixels)?-coverage-v1$/.exec(name)
  if(coverage&&(+coverage[1]>=cvCases.length||+coverage[2]>=cvCases[+coverage[1]]||!Array.isArray(v.order)||v.order.length<3||v.order.length>24))return false
  let n=coverage?v.order.length:m?5:Infinity
  const tuple=t=>Array.isArray(t)&&t.length===3&&integers(t,1000)&&t[0]<cvCases.length&&t[1]<cvCases[t[0]]&&t[2]<8
  if(v.bank!=null&&(!Array.isArray(v.bank)||!v.bank.every(tuple)||name==='exam'&&v.bank.length<21))return false
  if(name==='exam'&&v.bank)n=v.bank.length
  if(name.startsWith('drill'))n=name.slice(5).split('_').length
  if(v.order!=null&&(!integers(v.order,n)||new Set(v.order).size!==v.order.length||Number.isFinite(n)&&v.order.length!==n))return false
  const grade=(q,id)=>/^\d+$/.test(id)&&Number(id)<n&&object(q)&&count(q.idx)&&q.idx<4&&permutation(q.order,4)&&bool(q.ok)&&optional(q.first,bool)&&optional(q.qualityVersion,count)&&optional(q.contentVersion,count)
  if(!optional(v.q,x=>map(x,grade))||!optional(v.supersededQuestions,x=>map(x,(a,id)=>object(a)&&grade(a.answer,id)&&optional(a.history,bool)&&text(a.reason))))return false
  if(!optional(v.history,x=>map(x,bool)))return false
  return Object.entries(v).every(([f,x])=>/^[arp]\d+$/.test(f)||['working','numeric'].includes(f)?optional(x,text):['done','flag','checked'].includes(f)?optional(x,bool):['left','end'].includes(f)?optional(x,count):true)
 }
 function validEthics(v,k){
  const w=Number(k.slice('surrey-ethics-workbook-3:'.length)),limit=ethCases[w]||100
  if(!object(v))return false
  if(!optional(v.q,x=>map(x,(q,id)=>{const c=/^C(\d+)_(\d+)$/.exec(id);if(c)return +c[1]<limit&&+c[2]<24&&object(q)&&count(q.j)&&q.j<3&&bool(q.ok)&&permutation(q.order,3)&&q.coverageVersion===1;return object(q)&&count(q.j)&&q.j<limit&&bool(q.ok)&&integers(q.order,limit)&&q.order.length===4&&new Set(q.order).size===4&&q.order.includes(q.j)&&optional(q.calibrationVersion,count)&&optional(q.calibrationPool,a=>integers(a,limit)&&a.length===3)})))return false
  if(!optional(v.first,x=>map(x,bool)))return false
  return Object.entries(v).every(([f,x])=>/^(?:text|rate)\d/.test(f)?optional(x,text):/^flag\d/.test(f)?optional(x,bool):true)
 }
 function validateRecord(k,raw){
  if(!safeKey(k)||!text(raw))fail('Invalid storage entry.')
  if(localOnly(k)||k===syncMarker)return
  if(k===storageKey){try{validateProfile(JSON.parse(raw));return}catch(e){throw e}}
  // Literal storage values intentionally are not required to be JSON.
  if(/^@xp30\//.test(k)||['level','duration66'].includes(k)){if(raw.trim()===''||!Number.isFinite(Number(raw))||Number(raw)<0)fail('Invalid numeric record: '+k.slice(0,45));return}
  if(k==='light53'||/^eth-final-/.test(k)){if(!['yes','no'].includes(raw))fail('Invalid choice record: '+k.slice(0,45));return}
  if(k==='goal66'){if(!date(raw))fail('Invalid goal date.');return}
  if(k==='skin'||k.startsWith('study-draft-'))return
  let check
  if(k==='full')check=v=>map(v,bool)
  else if(k==='baseline')check=v=>object(v)&&date(v.day)&&number(v.value)
  else if(k==='focus')check=v=>map(v,(x,d)=>date(d)&&count(x))
  else if(k.startsWith('@focus2/session/'))check=v=>object(v)&&date(v.day)&&count(v.minutes)&&v.minutes>=1&&v.minutes<=120&&count(v.at)
  else if(k==='energy')check=v=>map(v,(x,d)=>date(d)&&text(x))
  else if(k==='later54')check=v=>map(v,(a,d)=>date(d)&&strings(a))
  else if(k==='pipNotes')check=v=>map(v,text)
  else if(k==='history66')check=v=>Array.isArray(v)&&v.every(x=>event(x))
  else if(k.startsWith('@mastery2/event/'))check=v=>event(v,true)&&v.eventId===k.slice('@mastery2/event/'.length)
  else if(k.startsWith('@mastery2/award/'))check=v=>object(v)&&count(v.xp)&&text(v.kind)&&date(v.day)
  else if(k==='@mastery2/legacy')check=v=>object(v)&&v.version===2&&count(v.earned)&&strings(v.completed)&&count(v.at)
  else if(k.startsWith('@mastery2/mock/'))check=v=>object(v)&&date(v.day)&&number(v.minutes)&&v.minutes>0&&text(v.modules)&&['attempted','total','objectiveCorrect','objectiveTotal','writtenPoints','writtenTotal'].every(x=>count(v[x]))&&optional(v.configuredMinutes,number)&&optional(v.elapsedSeconds,count)&&optional(v.reviewedAt,count)&&v.attempted<=v.total&&v.objectiveCorrect<=v.objectiveTotal&&v.writtenPoints<=v.writtenTotal&&['objectiveAvailable','writtenAvailable','blank'].every(x=>optional(v[x],count))&&optional(v.weaknesses,a=>Array.isArray(a)&&a.every(w=>object(w)&&[0,1,2].includes(w.m)&&count(w.r)&&count(w.lost)&&count(w.available)&&w.lost<=w.available))
  else if(k.startsWith('@mastery2/issue/'))check=v=>object(v)&&text(v.issue)&&date(v.day)
  else if(k.startsWith('@result'))check=v=>object(v)&&['done','total','right','attempts','firstRight','firstAttempts','assisted','legacyUnknown','legacyKnown'].every(x=>optional(v[x],count))&&optional(v.opened,bool)
  else if(k.startsWith('@lab44/'))check=v=>object(v)&&optional(v.stage,x=>count(x)&&x<=4)&&['n','tries','last','due','marks'].every(x=>optional(v[x],number))&&optional(v.miss,bool)
  else if(k.startsWith('@bite/')||k.startsWith('recall53/'))check=v=>object(v)&&count(v.id)&&count(v.at)&&bool(v.ok)&&optional(v.day,count)
  else if(k.startsWith('quickRotation/'))check=v=>integers(v,640)
  else if(k==='quickLast')check=v=>Number.isInteger(v)&&v>=-1&&v<640
  else if(k==='study.sound36')check=v=>object(v)&&optional(v.scene,text)&&optional(v.level,number)
  else if(k.startsWith('study64/dictionary-v1/'))check=v=>object(v)&&optional(v.stats,x=>map(x,s=>object(s)&&bool(s.right)&&count(s.attempts)))&&optional(v.directional,x=>map(x,(terms,d)=>['term','definition'].includes(d)&&map(terms,s=>object(s)&&bool(s.right)&&count(s.attempts)&&count(s.at))))&&optional(v.queue,strings)&&optional(v.options,strings)&&optional(v.i,count)&&optional(v.mode,x=>['term','definition'].includes(x))&&optional(v.pick,text)
  else if(k.startsWith('study64/bookmark/')||k.startsWith('study64/mistake/'))check=v=>object(v)&&text(v.text)&&text(v.url)&&optional(v.section,text)&&optional(v.anchor,text)&&count(v.at)
  else if(k.startsWith('learn-v1-'))check=v=>Array.isArray(v)&&v.every(bool)
  else if(k.startsWith('fml-guide-v1-week-')||k.startsWith('cv-revision-v1-week-'))check=v=>map(v,x=>bool(x)||text(x))
  else if(k.startsWith('ethics-study-v1-week-')||k.endsWith('-fml-maths-v1'))check=v=>map(v,x=>bool(x)||text(x)||number(x))
  else if(k.startsWith('cv-maths-v1-'))check=v=>Array.isArray(v)&&v.length===3&&text(v[0])&&text(v[1])&&bool(v[2])
  else if(k.startsWith('cv-study-3:'))check=v=>validCV(v,k)
  else if(k.startsWith('surrey-ethics-workbook-3:'))check=v=>validEthics(v,k)
  else if(k.startsWith('fml-mcq-1-')){
   const week=Number(k.slice('fml-mcq-1-'.length)),topics=fmlTopics[week]||100,reviews=fmlReviews[week]||100
   check=v=>map(v,state=>object(state)&&Array.isArray(state.items)&&state.items.every(item=>object(item)&&count(item.j)&&item.j<(state.exam26?reviews:topics)&&count(item.correct)&&item.correct<3&&permutation(item.order,3)&&optional(item.pick,x=>count(x)&&x<3)&&optional(item.reverse,bool)&&optional(item.slot30,count)&&optional(item.coverage,bool)&&(!item.coverage||!state.exam26&&item.correct===0))&&optional(state.passed,bool)&&optional(state.exam26,bool))
  }
  if(!check)return
  let v
  try{v=JSON.parse(raw)}catch{fail('Invalid JSON record: '+k.slice(0,45))}
  if(!check(v))fail('Invalid nested record: '+k.slice(0,45))
 }
 function validateBaseline(raw){
  let v;try{v=JSON.parse(raw)}catch{fail('Invalid sync baseline.')}
  if(!map(v,text))fail('Invalid sync baseline.')
 }
 function damagedKeys(input){
  return Object.keys(input).filter(k=>{
   if(localOnly(k))return false
   try{k===syncMarker?validateBaseline(input[k]):validateRecord(k,input[k]);return false}catch{return true}
  })
 }
 function validateValues(input){
  if(!object(input)||!Object.hasOwn(input,storageKey)||!Object.entries(input).every(([k,v])=>safeKey(k)&&text(v)))fail('Invalid data in the backup.')
  if(new TextEncoder().encode(JSON.stringify(input)).length>12000000)fail('The browser data exceeds the backup size limit.')
  let profile
  try{profile=JSON.parse(input[storageKey])}catch{fail('The study plan is not readable.')}
  validateProfile(profile)
  const values=Object.create(null)
  for(const [k,v] of Object.entries(input)){
   if(k===syncMarker||localOnly(k))continue
   validateRecord(k,v)
   values[k]=v
  }
  return {values,profile}
 }
  function validateBundle(raw){
  if(!object(raw)||!['study-space-1','study-space-2'].includes(raw.format))fail('This is not a Study Space backup.')
  const {values,profile}=validateValues(raw.values)
  const refs=new Set((profile.extra||[]).filter(x=>material.test(x.url)).map(x=>x.url))
  const materials=raw.format==='study-space-2'?raw.materials||{}:{}
  if(!object(materials))fail('Invalid PDF bundle.')
  let total=0
  for(const [url,blob] of Object.entries(materials)){
   if(!refs.has(url)||typeof blob!=='string'||blob.length>10666676||!/^JVBERi0/.test(blob)||!/^[A-Za-z0-9+/]*={0,2}$/.test(blob))fail('Invalid or unexpected PDF in backup.')
   total+=Math.floor(blob.length*3/4)
   if(total>32000000)fail('The attached PDF bundle is too large.')
  }
  return {format:raw.format,values,profile,materials,missing:[...refs].filter(url=>!Object.hasOwn(materials,url))}
 }
 function download(value,name){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(value)],{type:'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 function rawBackup(){const v={...localStorage};delete v[syncMarker];for(const k of Object.keys(v))if(localOnly(k))delete v[k];return {format:'study-space-1',values:v}}
 function recoveryCopy(){download({...rawBackup(),format:'study-space-recovery-1'},'study-space-recovery.json')}
 function snapshotBefore(){
  const old={...localStorage}
  // Separate session storage means this safety copy does not sync or become
  // part of the exported learner data. Best effort; browser quotas differ.
  try{sessionStorage.setItem(rollbackKey,JSON.stringify(old));return true}catch{return false}
 }
 function replaceBrowser(values){
  values=validateValues(values).values // Never mutate browser storage until every record is checked.
  migrateProgress()
  const old={...localStorage}
  for(const [k,v] of Object.entries(old))if(immutable(k)||k==='@mastery2/legacy'){
   try{validateRecord(k,v);values[k]=v}catch{}
  }
  try{
   const prior=JSON.parse(old.history66||'[]'),incoming=JSON.parse(values.history66||'[]')
   validateRecord('history66',JSON.stringify(prior))
   values.history66=JSON.stringify(legacyUnion(prior,incoming).filter(h=>!h.eventId||!sameRecord(values['@mastery2/event/'+h.eventId],h)))
  }catch{}
  canonicalizeValues(values)
  validateValues(values)
  snapshotBefore()
  try{
   localStorage.clear();if(old[syncMarker]){try{validateBaseline(old[syncMarker]);localStorage.setItem(syncMarker,JSON.stringify(compactBaseline(JSON.parse(old[syncMarker]))))}catch{}};for(const [k,v] of Object.entries(old))if(localOnly(k))localStorage.setItem(k,v)
   for(const [k,v] of Object.entries(values))localStorage.setItem(k,v)
   migrateProgress()
  }catch(err){
   localStorage.clear()
   for(const [k,v] of Object.entries(old))localStorage.setItem(k,v)
   throw err
  }
 }
 // Older standalone module exports share the same origin and record schema.
 // Restrict replacement to that module; validate all fields and retain a
 // rollback snapshot before making even the first deletion.
 function validateSubset(values,allowed){
  if(!map(values,(v,k)=>allowed(k)&&!localOnly(k)&&k!==syncMarker&&k!==storageKey&&text(v)))fail('Invalid module backup.')
  if(new TextEncoder().encode(JSON.stringify(values)).length>12000000)fail('Module backup is too large.')
  for(const [k,v] of Object.entries(values))validateRecord(k,v)
  return values
 }
 function replaceSubset(values,allowed){
  validateSubset(values,allowed);snapshotBefore()
  const old=Object.entries({...localStorage}).filter(([k])=>allowed(k))
  try{
   for(const [k] of old)localStorage.removeItem(k)
   for(const [k,v] of Object.entries(values))localStorage.setItem(k,v)
  }catch(err){
   for(const k of Object.keys(values))localStorage.removeItem(k)
   for(const [k,v] of old)localStorage.setItem(k,v)
   throw err
  }
 }
 async function exportBackup(button){
  const old=button?.textContent
  if(button){button.disabled=true;button.textContent='Preparing backup…'}
  try{
   const progress=rawBackup()
   try{
    const bundle=await api('/backup',{values:progress.values})
    if(bundle.format!=='study-space-2')fail('Unexpected response.')
    download(bundle,'study-space-backup.json')
    if(bundle.missingMaterials?.length)alert('Backup saved, but '+bundle.missingMaterials.length+' imported PDF(s) were unavailable. Back up their originals separately.')
   }catch{
    download(progress,'study-space-progress-only.json')
    alert('Progress-only backup saved. The computer could not include imported PDFs; keep the originals separately.')
   }
  }finally{if(button){button.disabled=false;button.textContent=old}}
 }
 async function restoreFile(file){
  if(!file)return
  try{
   if(file.size>60000000)fail('Backup exceeds the supported size.')
   let raw;try{raw=JSON.parse(await file.text())}catch{fail('The selected file is not readable JSON.')}
   const b=validateBundle(raw)
   const missing=b.missing.length
   const warning=missing?' '+missing+' PDF reference(s) are not in this file; they may need re-importing on another computer.':''
   if(!confirm('Restore this validated Study Space backup? This restores the study plan and editable progress, retaining already earned XP and recorded attempts, then syncs with your computer.'+warning+' A recovery copy of the current browser data will be retained where storage permits.'))return
   // Restore PDFs before changing browser state; never overwrite a conflicting file.
   if(b.format==='study-space-2'&&Object.keys(b.materials).length){
    try{await api('/restore-materials',{format:b.format,values:b.values,materials:b.materials})}
    catch{fail('Unable to restore the attached PDFs. No browser progress was replaced. Reopen the updated local app and try again.')}
   }
   replaceBrowser(b.values);location.reload()
  }catch(err){alert('Backup not restored. '+(err?.message||'Unknown error.')+' Existing study progress was left unchanged.')}
 }
 function recoverPrevious(){
  try{
   const previous=JSON.parse(sessionStorage.getItem(rollbackKey)||'null')
   if(!previous)return false
   const {values}=validateValues(previous)
   replaceBrowser(values);location.reload();return true
  }catch{return false}
 }
 function removeDamaged(){
  snapshotBefore();for(const k of damagedKeys({...localStorage}))localStorage.removeItem(k)
 }
 return {localOnly,immutable,immutablePresent,compactBaseline,canonicalizeValues,migrateProgress,isQuota,storageWarning,validateProfile,validateValues,validateRecord,validateBaseline,damagedKeys,removeDamaged,validateSubset,replaceSubset,validateBundle,replaceBrowser,exportBackup,restoreFile,recoveryCopy,recoverPrevious}
})()
