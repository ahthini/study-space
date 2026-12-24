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
 const event=(v,modern=false)=>object(v)&&[0,1,2].includes(v.m)&&count(v.r)&&text(v.key)&&bool(v.ok)&&bool(v.help)&&text(v.type)&&date(v.day)&&optional(v.at,count)&&optional(v.eventId,text)&&optional(v.canonical,text)&&optional(v.family,text)&&(!modern||text(v.eventId)&&number(v.at))&&['v2','verified','attempted','selfMarked'].every(k=>optional(v[k],bool))&&['difficulty','source','mode','evidenceStem'].every(k=>optional(v[k],text))&&optional(v.earned,count)&&optional(v.seconds,number)
 function validCV(v,k){
  if(!object(v))return false
  const name=k.slice('cv-study-3:'.length),m=name.match(/^([0-9]+)-([0-9]+)(?:-|$)/)
  let n=m?5:Infinity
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
  if(!optional(v.q,x=>map(x,q=>object(q)&&count(q.j)&&q.j<limit&&bool(q.ok)&&integers(q.order,limit)&&q.order.length===4&&new Set(q.order).size===4&&q.order.includes(q.j)&&optional(q.calibrationVersion,count)&&optional(q.calibrationPool,a=>integers(a,limit)&&a.length===3))))return false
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
  else if(k.startsWith('@mastery2/mock/'))check=v=>object(v)&&date(v.day)&&number(v.minutes)&&v.minutes>0&&text(v.modules)&&['attempted','total','objectiveCorrect','objectiveTotal','writtenPoints','writtenTotal'].every(x=>count(v[x]))&&optional(v.configuredMinutes,number)&&optional(v.elapsedSeconds,count)&&v.attempted<=v.total&&v.objectiveCorrect<=v.objectiveTotal&&v.writtenPoints<=v.writtenTotal
  else if(k.startsWith('@mastery2/issue/'))check=v=>object(v)&&text(v.issue)&&date(v.day)
  else if(k.startsWith('@result'))check=v=>object(v)&&['done','total','right','attempts'].every(x=>optional(v[x],count))
  else if(k.startsWith('@lab44/'))check=v=>object(v)&&optional(v.stage,x=>count(x)&&x<=4)&&['n','tries','last','due','marks'].every(x=>optional(v[x],number))&&optional(v.miss,bool)
  else if(k.startsWith('@bite/')||k.startsWith('recall53/'))check=v=>object(v)&&count(v.id)&&count(v.at)&&bool(v.ok)&&optional(v.day,count)
  else if(k.startsWith('quickRotation/'))check=v=>integers(v,640)
  else if(k==='quickLast')check=v=>Number.isInteger(v)&&v>=-1&&v<640
  else if(k==='study.sound36')check=v=>object(v)&&optional(v.scene,text)&&optional(v.level,number)
  else if(k.startsWith('study64/dictionary-v1/'))check=v=>object(v)&&optional(v.stats,x=>map(x,s=>object(s)&&bool(s.right)&&count(s.attempts)))&&optional(v.queue,strings)&&optional(v.options,strings)&&optional(v.i,count)&&optional(v.mode,x=>['term','definition'].includes(x))&&optional(v.pick,text)
  else if(k.startsWith('study64/bookmark/')||k.startsWith('study64/mistake/'))check=v=>object(v)&&text(v.text)&&text(v.url)&&optional(v.section,text)&&optional(v.anchor,text)&&count(v.at)
  else if(k.startsWith('learn-v1-'))check=v=>Array.isArray(v)&&v.every(bool)
  else if(k.startsWith('fml-guide-v1-week-')||k.startsWith('cv-revision-v1-week-'))check=v=>map(v,x=>bool(x)||text(x))
  else if(k.startsWith('ethics-study-v1-week-')||k.endsWith('-fml-maths-v1'))check=v=>map(v,x=>bool(x)||text(x)||number(x))
  else if(k.startsWith('cv-maths-v1-'))check=v=>Array.isArray(v)&&v.length===3&&text(v[0])&&text(v[1])&&bool(v[2])
  else if(k.startsWith('cv-study-3:'))check=v=>validCV(v,k)
  else if(k.startsWith('surrey-ethics-workbook-3:'))check=v=>validEthics(v,k)
  else if(k.startsWith('fml-mcq-1-')){
   const week=Number(k.slice('fml-mcq-1-'.length)),topics=fmlTopics[week]||100,reviews=fmlReviews[week]||100
   check=v=>map(v,state=>object(state)&&Array.isArray(state.items)&&state.items.every(item=>object(item)&&count(item.j)&&item.j<(state.exam26?reviews:topics)&&count(item.correct)&&item.correct<3&&permutation(item.order,3)&&optional(item.pick,x=>count(x)&&x<3)&&optional(item.reverse,bool)&&optional(item.slot30,count))&&optional(state.passed,bool)&&optional(state.exam26,bool))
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
  const old={...localStorage}
  snapshotBefore()
  try{
   localStorage.clear();if(old[syncMarker]){try{validateBaseline(old[syncMarker]);localStorage.setItem(syncMarker,old[syncMarker])}catch{}};for(const [k,v] of Object.entries(old))if(localOnly(k))localStorage.setItem(k,v)
   for(const [k,v] of Object.entries(values))localStorage.setItem(k,v)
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
   if(!confirm('Restore this validated Study Space backup? This replaces the browser’s progress and syncs it with your computer.'+warning+' A recovery copy of the current browser data will be retained where storage permits.'))return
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
 return {localOnly,validateProfile,validateValues,validateRecord,validateBaseline,damagedKeys,removeDamaged,validateSubset,replaceSubset,validateBundle,replaceBrowser,exportBackup,restoreFile,recoveryCopy,recoverPrevious}
})()
