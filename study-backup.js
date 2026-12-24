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
 function validateProfile(p){
  if(!object(p)||typeof p.name!=='string'||!p.name.trim()||p.name.length>150)fail('The backup is missing a valid learner name.')
  if(!Array.isArray(p.modules)||p.modules.length<1||p.modules.length>3||new Set(p.modules).size!==p.modules.length||!p.modules.every(m=>[0,1,2].includes(m)))fail('Invalid module selection.')
  if(!Array.isArray(p.dates)||p.dates.length!==3||!p.modules.every(m=>date(p.dates[m])))fail('Missing or invalid exam dates.')
  if(!Array.isArray(p.times)||p.times.length!==7||!p.times.every(times))fail('Invalid weekly availability.')
  if(!Array.isArray(p.off)||!p.off.every(date))fail('Invalid days off.')
  if(!object(p.done)||!Object.entries(p.done).every(([id,v])=>id.length>0&&typeof v==='string'&&date(v.slice(0,10))&&(v.length===10||v[10]===' '&&(time(v.slice(11))||v.slice(11)==='extra'))))fail('Invalid completed-session records.')
  if(p.examTimes!=null&&(!Array.isArray(p.examTimes)||p.examTimes.length!==3||p.examTimes.some(v=>v!==''&&v!=null&&!time(v))))fail('Invalid exam times.')
  if(p.startsOn!=null&&!date(p.startsOn))fail('Invalid plan start date.')
  if(p.startMinute!=null&&(!Number.isFinite(p.startMinute)||p.startMinute<0||p.startMinute>1439))fail('Invalid plan start time.')
  if(p.carryXP!=null&&!Number.isFinite(Number(p.carryXP)))fail('Invalid XP balance.')
  if(p.overrides!=null&&(!object(p.overrides)||!Object.entries(p.overrides).every(([k,v])=>date(k)&&times(v))))fail('Invalid date overrides.')
  if(p.original!=null&&(!Array.isArray(p.original)||!p.original.every(v=>object(v)&&typeof v.id==='string'&&date(v.date)&&time(v.time))))fail('Invalid original timetable.')
  if(p.excluded!=null&&(!Array.isArray(p.excluded)||!p.excluded.every(v=>typeof v==='string')))fail('Invalid excluded sessions.')
  if(p.labels!=null&&(!object(p.labels)||!Object.values(p.labels).every(v=>typeof v==='string')))fail('Invalid session labels.')
  if(p.extra!=null&&(!Array.isArray(p.extra)||!p.extra.every(v=>object(v)&&typeof v.id==='string'&&typeof v.title==='string'&&[0,1,2].includes(v.m)&&Number.isInteger(v.r)&&typeof v.url==='string'&&(internal.test(v.url)||material.test(v.url)))))fail('Invalid additional session or PDF.')
  return p
 }
 function validateValues(input){
  if(!object(input)||!Object.hasOwn(input,storageKey)||!Object.entries(input).every(([k,v])=>k.length>0&&k.length<=4000&&typeof v==='string'&&!['__proto__','prototype','constructor'].includes(k)))fail('Invalid data in the backup.')
  if(new TextEncoder().encode(JSON.stringify(input)).length>12000000)fail('The browser data exceeds the backup size limit.')
  let profile
  try{profile=JSON.parse(input[storageKey])}catch{fail('The study plan is not readable.')}
  validateProfile(profile)
  const values=Object.create(null)
  for(const [k,v] of Object.entries(input)){
   if(k===syncMarker)continue
   if(k==='history66'){
    try{if(!Array.isArray(JSON.parse(v)))fail('Invalid mastery history.')}catch{fail('Invalid mastery history.')}
   }else if(/^(?:fml-mcq-1-|fml-guide-v1-week-|cv-study-3:|surrey-ethics-workbook-3:|ethics-study-v1-week-|study64\/dictionary-v1\/|@mastery2\/(?:award\/|event\/|legacy$)|@result|@lab44\/)/.test(k)){
    try{const z=JSON.parse(v);if(!object(z))fail('Invalid progress record.')}catch{fail('Invalid progress record: '+k.slice(0,45))}
   }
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
 function rawBackup(){const v={...localStorage};delete v[syncMarker];return {format:'study-space-1',values:v}}
 function recoveryCopy(){download({...rawBackup(),format:'study-space-recovery-1'},'study-space-recovery.json')}
 function snapshotBefore(){
  const old={...localStorage}
  // Separate session storage means this safety copy does not sync or become
  // part of the exported learner data. Best effort; browser quotas differ.
  try{sessionStorage.setItem(rollbackKey,JSON.stringify(old));return true}catch{return false}
 }
 function replaceBrowser(values){
  const old={...localStorage}
  snapshotBefore()
  try{
   localStorage.clear();if(old[syncMarker])localStorage.setItem(syncMarker,old[syncMarker])
   for(const [k,v] of Object.entries(values))localStorage.setItem(k,v)
  }catch(err){
   localStorage.clear()
   for(const [k,v] of Object.entries(old))localStorage.setItem(k,v)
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
 return {validateProfile,validateValues,validateBundle,replaceBrowser,exportBackup,restoreFile,recoveryCopy,recoverPrevious}
})()
