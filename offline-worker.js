/* Study Space offline static assets, never API responses or private PDF files. */
const PREFIX='studyspace-offline-v1-', META=PREFIX+'meta', KEY='/__study_space_offline_ready__'
const manifestPath='/offline-manifest'
const ALLOWED=/^\/(?:[012]\/[A-Za-z0-9_. -]+\.(?:html|js|css)|[A-Za-z0-9_.-]+\.(?:html|js|css)|vendor\/katex\/katex\.min\.js|manifest\.webmanifest|pip-(?:icon|touch)\.png)$/
let running=null
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
async function ready(){
 try{const r=await (await caches.open(META)).match(KEY);return r?await r.json():null}catch{return null}
}
async function clearOffline(){
 for(const k of await caches.keys())if(k.startsWith(PREFIX))await caches.delete(k)
}
async function verifiedStatus(){
 const state=await ready()
 if(!state)return {ready:false}
 const cache=await caches.open(PREFIX+state.version)
 const names=new Set((await cache.keys()).map(r=>new URL(r.url).pathname))
 if(state.paths.some(p=>!names.has(p)))return {ready:false,missing:state.paths.filter(p=>!names.has(p)).length}
 return {ready:true,version:state.version,bytes:state.bytes,count:state.paths.length,downloadedAt:state.downloadedAt}
}
async function checkedFetch(path,signal){
 return fetch(path,{credentials:'same-origin',cache:'no-store',redirect:'error',signal})
}
async function getManifest(){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),5000)
 let r
 try{r=await checkedFetch(manifestPath,controller.signal)}finally{clearTimeout(timer)}
 if(!r.ok)throw Error(r.status===403?'Pair again before downloading.':'Cannot reach the Mac.')
 const m=await r.json()
 if(!/^[a-f0-9]{24}$/.test(m.version)||!Array.isArray(m.assets)||m.assets.length>200||!Number.isFinite(m.bytes)||m.bytes<0||m.bytes>100_000_000)throw Error('Invalid offline manifest.')
 const seen=new Set()
 for(const a of m.assets){
  if(!ALLOWED.test(a.path)||a.path.includes('..')||seen.has(a.path)||!/^[a-f0-9]{64}$/.test(a.sha256)||!Number.isInteger(a.bytes)||a.bytes<0)throw Error('Invalid cached resource.')
  seen.add(a.path)
 }
 if(!seen.has('/index.html'))throw Error('App shell was not found.')
 return m
}
const hex=bytes=>[...new Uint8Array(bytes)].map(b=>b.toString(16).padStart(2,'0')).join('')
async function downloadOffline(progress){
 const m=await getManifest(),old=await verifiedStatus()
 if(old.ready&&old.version===m.version)return {...old,unchanged:true}
 const key=PREFIX+m.version,cache=await caches.open(key)
 let complete=0,totalBytes=0
 const fetchOne=async a=>{
  const r=await checkedFetch(a.path)
  if(!r.ok||r.redirected)throw Error('Download interrupted at '+a.path+'. Keep the Mac connected.')
  const body=await r.clone().arrayBuffer()
  if(body.byteLength!==a.bytes||hex(await crypto.subtle.digest('SHA-256',body))!==a.sha256)throw Error('The app changed during download. Retry to obtain a consistent copy.')
  await cache.put(a.path,r)
  complete++;totalBytes+=body.byteLength;progress({type:'progress',complete,total:m.assets.length,bytes:totalBytes,totalBytes:m.bytes})
 }
 try{
  for(let i=0;i<m.assets.length;i+=4)await Promise.all(m.assets.slice(i,i+4).map(fetchOne))
  const state={version:m.version,bytes:m.bytes,paths:m.assets.map(a=>a.path),downloadedAt:Date.now()}
  const names=new Set((await cache.keys()).map(r=>new URL(r.url).pathname))
  if(state.paths.some(p=>!names.has(p)))throw Error('The download is incomplete. Retry while connected.')
  await (await caches.open(META)).put(KEY,new Response(JSON.stringify(state),{headers:{'Content-Type':'application/json'}}))
  // A successful metadata switch is the commit point. Old-cache cleanup is best
  // effort; do not invalidate the committed version if cleanup fails.
  try{for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==key&&k!==META)await caches.delete(k)}catch{}
  return {ready:true,version:state.version,bytes:state.bytes,count:state.paths.length,downloadedAt:state.downloadedAt,updated:old.ready}
 }catch(e){
  // Keep the previous complete version intact. A partial new cache is never active.
  if(!old.ready||old.version!==m.version)await caches.delete(key)
  throw e
 }
}
self.addEventListener('message',e=>{
 const port=e.ports?.[0],msg=e.data||{}
 if(!port)return
 e.waitUntil((async()=>{
  try{
   let result
   if(msg.type==='status')result=await verifiedStatus()
   else if(msg.type==='download'){
    if(running)throw Error('A download is already in progress.')
    running=downloadOffline(x=>port.postMessage(x))
    try{result=await running}finally{running=null}
   }else if(msg.type==='check'){
    const m=await getManifest(),old=await verifiedStatus();result={version:m.version,bytes:m.bytes,update:old.ready&&old.version!==m.version,...{downloaded:old}}
   }else if(msg.type==='clear'){if(running)throw Error('Wait for the current download to finish.');await clearOffline();result={ready:false}}
   else throw Error('Unknown offline action.')
   port.postMessage({type:'done',result})
  }catch(e){port.postMessage({type:'error',message:String(e.message||e)})}
 })())
})
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==self.location.origin)return
 const path=url.pathname==='/'?'/index.html':url.pathname
 if(!ALLOWED.test(path)||path.includes('..')||path==='/offline-pair.html')return
 e.respondWith((async()=>{
  const state=await ready()
  if(!state||!state.paths.includes(path))return fetch(req)
  const cache=await caches.open(PREFIX+state.version),cached=await cache.match(path)
  if(!cached)return fetch(req)
  // Verify ongoing authorisation on app launch if the Mac is reachable; a
  // sleeping Mac times out and the previously authorised cache still works.
  if(path==='/index.html'&&req.mode==='navigate'){
   try{
    const c=new AbortController(),timer=setTimeout(()=>c.abort(),1800)
    let r
    try{r=await fetch(req,{cache:'no-store',signal:c.signal})}finally{clearTimeout(timer)}
    if(r.status===401||r.status===403){await clearOffline();return r}
   }catch{}
  }
  return cached
 })())
})
