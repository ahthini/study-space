/* Installable private offline revision. Study data remains in browser storage. */
const offlineStudy=(()=>{
 let status={ready:false},busy=false,registration=null,opened=false,macReachable=null
 const capable=()=>window.isSecureContext&&'serviceWorker' in navigator&&'caches' in window
 const phone=()=>location.protocol==='https:'&&!localPC
 const fmt=n=>(n/1048576).toFixed(1)+' MB'
 async function worker(){
  if(!capable())throw Error('Open the secure private phone address first.')
  if(!registration)registration=await navigator.serviceWorker.getRegistration('/')||await navigator.serviceWorker.register('/offline-worker.js',{scope:'/'})
  let w=registration.active||registration.waiting
  if(!w||w.state!=='activated')w=await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('Offline setup was not ready. Reopen Study Space.')),12000)
   const check=()=>{const a=registration.active;if(a&&a.state==='activated'){clearTimeout(timer);resolve(a)}else setTimeout(check,100)}
   check()
  })
  return w
 }
 async function request(type,onProgress){
  const w=await worker()
  return new Promise((resolve,reject)=>{
   const channel=new MessageChannel();let timeout
   const arm=()=>{clearTimeout(timeout);timeout=setTimeout(()=>{channel.port1.close();reject(Error('Offline setup timed out. Keep the app open and retry.'))},type==='download'?90000:15000)}
   arm()
   channel.port1.onmessage=e=>{const data=e.data||{};if(data.type==='progress'){arm();onProgress?.(data);return}clearTimeout(timeout);channel.port1.close();if(data.type==='done')resolve(data.result);else reject(Error(data.message||'Offline action failed.'))}
   w.postMessage({type},[channel.port2])
  })
 }
 function display(){
  const label=document.getElementById('offlineStatus'),hint=document.getElementById('offlineHint')
  if(!label||!hint)return
  label.textContent=status.ready?'Downloaded · '+status.count+' files · '+fmt(status.bytes):'Not downloaded on this device'
  hint.textContent=status.ready?'Revision works even when your Mac is off. Keep this browser/Home Screen app installed. Sync automatically resumes when the Mac is reachable and the app is open.':'Pair and sync while your Mac is on, then download once. Keep this screen open until it finishes.'
  const download=document.getElementById('offlineDownload');if(download){download.textContent=status.ready?'Update downloaded workbooks':'Download workbooks for offline study';download.disabled=busy||!capable()}
  const clear=document.getElementById('offlineClear');if(clear)clear.disabled=busy||!status.ready
  const badge=document.getElementById('offlineBadge');if(badge)badge.textContent=status.ready?'Offline ready':'Offline setup'
 }
 async function check(){
  if(!capable())return
  try{status=await request('status');display()}catch{}
 }
 function open(){
  const dialog=document.getElementById('offlineDialog');if(!dialog)return
  if(!dialog.open)dialog.showModal();display();check()
 }
 async function download(){
  if(busy)return
  if(!capable()){document.getElementById('offlineProgress').textContent='This address cannot store offline workbooks. On your Mac, use Set up offline phone to obtain the private HTTPS address.';return}
  if(!profile||!localStorage.getItem('@spaceSync2')||!mastery2.base()){document.getElementById('offlineProgress').textContent='Connect to the Mac and let your study progress sync before downloading.';return}
  busy=true;display();const note=document.getElementById('offlineProgress'),meter=document.getElementById('offlineMeter')
  note.textContent='Preparing the download…';meter.hidden=false;meter.value=0
  try{
   if(navigator.storage?.persist)try{await navigator.storage.persist()}catch{}
   status=await request('download',p=>{meter.max=p.total||1;meter.value=p.complete;note.textContent='Downloading '+p.complete+' / '+p.total+' files · '+fmt(p.bytes)+' of '+fmt(p.totalBytes)})
   meter.value=meter.max
   note.textContent=status.updated?'Updated. Refresh or reopen Study Space to use the new copy.':'Ready. You can now study without the Mac. Pip and new PDF uploads still need the Mac. Existing imported private PDFs are not downloaded.'
  }catch(e){note.textContent=e.message||'Download did not finish. Try again when connected.';await check()}
  finally{busy=false;display()}
 }
 async function clear(){
  if(busy||!confirm('Remove downloaded workbooks from this device? Your study progress will stay.'))return
  try{status=await request('clear');display();document.getElementById('offlineProgress').textContent='Offline copy removed. Your progress has not been deleted.'}catch(e){document.getElementById('offlineProgress').textContent=e.message}
 }
 async function revoked(){
  if(!capable())return
  try{status=await request('clear');display()}catch{}
 }
 function init(){
  if(opened)return;opened=true
  const section=document.createElement('section');section.id='offlineGuide'
  section.innerHTML='<h2>Offline revision</h2><p>Pair through the private HTTPS phone address while the Mac is on. In iPhone Safari, use Share → Add to Home Screen. Open Study Space from the new Home Screen icon while online, pair again if prompted and select Download workbooks. Keep the screen open until the download finishes.</p><details><summary>One-time private HTTPS setup on the Mac</summary><p>If your Mac does not already have Study Space on its private Tailscale HTTPS address, a Mac administrator can run the following command in Terminal. Do not enable Funnel or public sharing.</p><code style="overflow-wrap:anywhere;display:block;user-select:all">/Applications/Tailscale.app/Contents/MacOS/Tailscale serve --bg --https=443 http://127.0.0.1:8515</code><p>Then return to Connect a phone and select Set up offline phone.</p></details><button id="offlineGuideOpen" type="button">Manage offline study</button>'
  document.getElementById('guide').insertBefore(section,document.getElementById('pairing'))
  document.getElementById('offlineGuideOpen').onclick=open
  const dialog=document.createElement('dialog');dialog.id='offlineDialog';dialog.setAttribute('aria-label','Offline study')
  dialog.innerHTML='<header><h2>Offline study</h2><button type="button" data-close>Close</button></header><p id="offlineStatus" role="status"></p><p id="offlineHint"></p><progress id="offlineMeter" hidden aria-label="Offline download"></progress><p id="offlineProgress" role="status"></p><div class="bar53"><button id="offlineDownload" type="button" class="primary">Download workbooks for offline study</button><button id="offlineClear" type="button">Remove offline copy</button></div><details><summary>What works offline?</summary><p>All built-in workbooks, revision quizzes, calculator, diary, progress and XP. Answer explanations already written in the app are available. Live Pip, new PDF imports, sync and updates require the Mac. Imported private PDFs are not part of the default download. On iPhone the browser can remove offline storage if space is low; keep backups and check this screen before travelling. A disconnected phone retains its offline copy until you remove it or reconnect after access is revoked.</p></details>'
  document.body.append(dialog)
  document.getElementById('offlineDownload').onclick=download
  document.getElementById('offlineClear').onclick=clear
  if(!capable()){
   document.getElementById('offlineStatus').textContent='Private HTTPS required'
   document.getElementById('offlineProgress').textContent='Use the secure offline-phone pairing link from your Mac; this HTTP address cannot install an offline app.'
  }
  if(phone()){
   const badge=document.createElement('button');badge.type='button';badge.id='offlineBadge';badge.textContent='Offline setup';badge.onclick=open
   document.getElementById('status').after(badge)
  }
  display();if(capable())check()
  // Check readiness again when reopening the installed app.
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&capable())check()})
 }
 return {init,open,ready:()=>status.ready,revoked,connection:ok=>{macReachable=!!ok},canConnect:()=>navigator.onLine&&macReachable!==false}
})()
