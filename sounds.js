(()=>{let sound
const scene36=$('scene36'),level36=$('volume36'),toggle36=$('sound36')
const prefs36='study.sound36'
let engine36=null,close36,media36=null,playEpoch=0
const appleMobile=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
const mediaCache=new Map()
function soundError(message){$('error36').textContent=message;const label=$('play37');label.title=message||'Study ambience';label.setAttribute('aria-label',message?label.textContent+'. '+message:label.textContent)}
try{
 const prefs=JSON.parse(sessionStorage.getItem(prefs36)||localStorage.getItem(prefs36)||'{}')
 if([...scene36.options].some(o=>o.value===prefs.scene))scene36.value=prefs.scene
 if(Number.isFinite(prefs.level))level36.value=prefs.level
}catch{}
let offset37=0,paused37=''
const illustrations={
 rain:'<path d="M17 24Q7 23 10 15Q12 10 19 11C21-1 40 0 41 12Q55 11 53 20Q52 24 46 24Z" fill="currentColor" opacity=".75"/><path class="move62" d="M18 28l-4 7m14-7-6 11m15-11-4 7m14-7-6 11"/>',
 fire:'<path d="M12 39 50 33M12 33 50 39"/><path class="move62" fill="currentColor" d="M29 31C7 30 22 14 23 12L25 18Q32 12 29 3C43 11 47 29 33 31Q39 26 31 18Q23 27 29 31Z"/>',
 sea:'<path d="M23 22a9 9 0 0 1 18 0" fill="#ffcf85" stroke="none"/><path class="move62" d="M6 24q6-5 12 0t12 0t12 0t12 0M10 30q6-5 12 0t12 0t12 0t12 0M6 36q6-5 12 0t12 0t12 0t12 0"/>',
 cafe:'<path d="M14 17H44Q44 35 31 35H27Q14 35 14 17ZM44 19C57 15 55 29 42 28M11 39H49"/><path class="move62" d="M21 13c4-5-5-6 0-10m8 10c4-5-5-6 0-10m8 10c4-5-5-6 0-10"/>'
}
const scenes=document.createElement('div')
scenes.id='scenes62'
scene36.before(scenes)
scene36.hidden=true
for(const option of scene36.options){
 const b=document.createElement('button')
 b.dataset.scene=option.value
 b.innerHTML='<svg viewBox="0 0 64 44" aria-hidden="true">'+illustrations[option.value]+'</svg>'+option.textContent+'<small></small>'
 b.onclick=()=>{scene36.value=option.value;scene36.onchange();show36()}
 scenes.append(b)
}
function show36(){
 for(const b of scenes.children){
  const selected=b.dataset.scene===scene36.value
  b.setAttribute('aria-pressed',String(selected))
  b.classList.toggle('playing62',selected&&!!sound)
  b.querySelector('small').textContent=selected?(sound?'♫ Playing':'✓ Selected'):''
 }
 document.body.classList.toggle('music40',!!sound&&Number(level36.value)>0)

 const title=scene36.options[scene36.selectedIndex].textContent
 $('play37').textContent=(sound?'Ⅱ Pause ':paused37===scene36.value?'▶ Resume ':'▶ Play ')+title
 $('level37').value=level36.value
 $('value37').textContent=level36.value+'%'
 $('level37').setAttribute('aria-valuetext',level36.value+' percent')

 $('value36').textContent=level36.value+'%'
 level36.setAttribute('aria-valuetext',level36.value+' percent')
 toggle36.textContent=sound?'Stop sound':'Play sound'
 toggle36.setAttribute('aria-pressed',String(!!sound))
}
function remember36(){
 show36()
 try{localStorage.setItem(prefs36,JSON.stringify({scene:scene36.value,level:+level36.value}))}catch{}
}
function buffer36(ctx,kind){
 const rate=24000,len=rate*24,blend=rate/2,buf=ctx.createBuffer(2,len,rate)
 const pi=Math.PI,rand=Math.random
 for(let ch=0;ch<2;ch++){
 const a=new Float32Array(len+blend)
 let soft=0,deep=0,air=0
 for(let j=0;j<a.length;j++){
 const noise=2*rand()-1,t=j/rate
 soft+=.13*(noise-soft);deep+=.025*(noise-deep);air+=.36*(noise-air)
 if(kind==='rain')a[j]=soft*(.64+.07*Math.sin(.83*t+ch))
 if(kind==='sea'){
 const swell=.5+.5*Math.sin(.79*t+.42*Math.sin(.48*t)+ch*.11)
 a[j]=deep*(.35+2.15*swell*swell)+(.015+.32*swell**4)*soft
 }
 if(kind==='fire')a[j]=deep*.79+soft*.025
 if(kind==='cafe')a[j]=deep*.4+soft*.06
 }
 if(kind==='fire'){
 for(let j=0;j<a.length;j+=Math.floor(rate*(.025+rand()**2*.55))){
 const decay=.004+.023*rand(),amp=.12+rand()*.48
 for(let k=0;k<rate*decay*6&&j+k<a.length;k++)a[j+k]+=amp*(2*rand()-1)*Math.exp(-k/(rate*decay))*Math.min(1,k/18)
 }
 }
 if(kind==='cafe'){
 // Distant overlapping syllables and occasional ceramic clinks.
 for(let voice=0;voice<6;voice++){
 const base=105+rand()*116
 for(let j=0;j<a.length;){
 const n=Math.floor(rate*(.105+rand()*.21)),hz=base*(.86+.3*rand()),amp=.021+.028*rand()
 let phase=0
 for(let k=0;k<n&&j+k<a.length;k++){
 phase+=2*pi*hz/rate*(1+.05*Math.sin(5*k/n))
 a[j+k]+=amp*Math.sin(pi*k/n)**2*(Math.sin(phase)+.6*Math.sin(2*phase)+.28*Math.sin(4*phase))
 }
 j+=n+Math.floor(rate*(rand()<.22?rand()*1.6:rand()*.055))
 }}
 for(let j=rate;j<a.length;j+=Math.floor(rate*(2+rand()*6))){
 const f=850+rand()*700
 for(let k=0;k<rate*.55&&j+k<a.length;k++){
 const t=k/rate
 a[j+k]+=.052*Math.min(1,k/90)*Math.exp(-12*t)*(Math.sin(2*pi*f*t)+.35*Math.sin(3.3*pi*f*t))
 }}
 }
 // Short, rounded transients over the underlying ambience.
 function tone(at,duration,hz,end,amp,decay=0){
 const first=Math.floor(at*rate),size=Math.floor(duration*rate)
 let phase=0
 for(let k=0;k<size&&first+k<a.length;k++){
 const f=k/size
 phase+=2*pi*(hz+(end-hz)*f)/rate
 a[first+k]+=amp*Math.sin(phase)*Math.min(1,k/85)*Math.sin(pi*f)**(decay?.32:1.5)*Math.exp(-decay*f)
 }}
 if(kind==='rain'){
 for(let at=0;at<24.5;at+=.055+.32*rand()){
 const pitch=420+rand()*850
 tone(at,.06+rand()*.14,pitch,pitch*1.28,.03+.07*rand(),4)
 }
 }
 if(kind==='sea'){
 for(let at=1;at<24;at+=6+rand()*3){
 const width=2.4+rand()
 for(let j=0;j<width*rate&&j+at*rate<a.length-1;j++)
 a[Math.floor(at*rate)+j]+=.085*Math.sin(pi*j/(width*rate))**2*(rand()-.5)
 }}
 if(kind==='fire'){
 for(let at=.5;at<24;at+=.7+rand()*2.8){
 const pitch=100+rand()*130
 tone(at,.15,pitch,pitch*.58,.17,6)
 tone(at+.06,.08,pitch*2,pitch,.09,5)
 }}
 if(kind==='cafe'){
 for(const at of [3,14.6,21]){
 const f=665+rand()*140
 tone(at,.53,f,f,.054,5);tone(at+.14,.4,f*1.38,f*1.38,.042,6)
 }
 }
 if(kind==='rain'||kind==='sea'){
 for(const at of kind==='rain'?[5.6,19.1]:[10.2,21.5]){
 const f=kind==='rain'?1610:960
 const pan=ch===Number(at>12)?.031:.017
 tone(at,.17,f,f*1.36,pan)
 tone(at+.21,.22,f*1.31,f*.91,pan*.82)
 if(at<12)tone(at+.6,.16,f,f*1.19,pan*.68)
 }}
 const out=buf.getChannelData(ch)
 for(let j=0;j<len;j++){
 const fade=Math.min(1,j/blend)
 out[j]=j<blend?a[j]*Math.sqrt(fade)+a[len+j]*Math.sqrt(1-fade):a[j]
 }
 }
 return buf
}
// PCM WAV is generated locally from the existing ambience, using no network.
function mediaURL(kind){
 if(mediaCache.has(kind))return mediaCache.get(kind)
 const buffer=buffer36({createBuffer(ch,len,rate){const a=Array.from({length:ch},()=>new Float32Array(len));return {length:len,sampleRate:rate,getChannelData:i=>a[i]}}},kind)
 const n=buffer.length,rate=buffer.sampleRate,bytes=new ArrayBuffer(44+n*4),v=new DataView(bytes)
 const tag=(at,t)=>{for(let i=0;i<t.length;i++)v.setUint8(at+i,t.charCodeAt(i))}
 tag(0,'RIFF');v.setUint32(4,36+n*4,true);tag(8,'WAVE');tag(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,rate,true);v.setUint32(28,rate*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);tag(36,'data');v.setUint32(40,n*4,true)
 const channels=[buffer.getChannelData(0),buffer.getChannelData(1)]
 for(let j=0;j<n;j++)for(let ch=0;ch<2;ch++)v.setInt16(44+j*4+ch*2,Math.round(Math.max(-1,Math.min(1,channels[ch][j]*.2))*32767),true)
 const url=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));mediaCache.set(kind,url);return url
}
function playMedia36(){
 const epoch=++playEpoch,kind=scene36.value
 stop36()
 if(!media36){
  media36=new Audio();media36.loop=true;media36.preload='auto'
  media36.addEventListener('pause',()=>{if(sound?.media===media36&&media36.paused){paused37=sound.kind;offset37=media36.currentTime||0;sound=null;show36();soundError('Sound paused. Tap Play to resume.')}})
  media36.addEventListener('error',()=>{if(sound?.media===media36){sound=null;show36();soundError('Audio could not start. Tap Play to retry.')}})
 }
 const media=media36,url=mediaURL(kind)
 if(media.src!==url)media.src=url
 media.volume=Math.min(1,+level36.value/100);media.muted=+level36.value===0
 const offset=paused37===kind?offset37:0
 try{media.currentTime=offset}catch{}
 // Keep play() in the actual tap handler; do not await buffer loading first.
 const promise=media.play();sound={media,kind};show36()
 Promise.resolve(promise).then(()=>{
  if(epoch!==playEpoch||sound?.media!==media)return
  soundError(appleMobile?'Playing via iPhone audio. Use the device volume buttons if needed.':'')
 }).catch(()=>{
  if(epoch!==playEpoch||sound?.media!==media)return
  sound=null;show36();soundError('Tap Play to retry; check device volume and audio output.')
 })
}
function stop36(){
 if(!sound)return
 if(sound.media){
  const {media,kind}=sound;paused37=kind;offset37=media.currentTime||0;sound=null;media.pause();return
 }
 const {ctx,gain,src,start,kind,offset}=sound,t=ctx.currentTime
 paused37=kind;offset37=(offset+t-start)%src.buffer.duration
 sound=null
 gain.gain.cancelScheduledValues(t)
 gain.gain.setValueAtTime(Math.min(1,Math.max(0,(t-start)/4)),t)
 gain.gain.linearRampToValueAtTime(0,t+1.8)
 src.stop(t+1.85)
}
function silence(){
 playEpoch++;stop36();show36();soundError('')
 const old=engine36
 clearTimeout(close36)
 if(old)close36=setTimeout(()=>{if(!sound&&engine36===old){engine36=null;old.ctx.close().catch(()=>{})}},2100)
}
function play36(){
 clearTimeout(close36)
 soundError('')
 try{
 // Modern iOS supports the media-playback audio session; older iOS uses
 // the HTML media element path below. Do not autoplay on load or foreground.
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
 if(appleMobile){playMedia36();return}
 if(!engine36){
 const ctx=new (window.AudioContext||window.webkitAudioContext)(),master=ctx.createGain()
 master.gain.value=+level36.value*.0015;master.connect(ctx.destination)
 engine36={ctx,master,cache:new Map()}
 }
 const {ctx,master,cache}=engine36,kind=scene36.value
 const waking=ctx.resume()
 if(!cache.has(kind))cache.set(kind,buffer36(ctx,kind))
 const src=ctx.createBufferSource(),gain=ctx.createGain(),high=ctx.createBiquadFilter(),low=ctx.createBiquadFilter()
 high.type='highpass';high.frequency.value=kind==='rain'?140:75;high.Q.value=.5
 low.type='lowpass';low.frequency.value=({rain:2250,sea:1350,fire:1050,cafe:1800})[kind];low.Q.value=.55
 src.buffer=cache.get(kind);src.loop=true
 src.connect(high);high.connect(low);low.connect(gain);gain.connect(master)
 stop36()
 const start=ctx.currentTime
 gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(1,start+4)
 const offset=paused37===kind?offset37:0
 src.start(start,offset);sound={ctx,src,gain,start,kind,offset};show36()
 const failed=()=>{if(sound?.src===src){silence();soundError('Sound could not start. Tap Play sound to retry.')}}
 waking.catch(failed)
 setTimeout(()=>{if(sound?.src===src&&ctx.state!=='running')failed()},1800)
 ctx.onstatechange=()=>{if(sound?.src===src&&['interrupted','suspended'].includes(ctx.state)){silence();soundError('Sound interrupted. Tap Play to resume.')}}
 }catch{silence();soundError('Audio could not start. Try reopening Study Room.')}
}
level36.oninput=()=>{
 if(media36){media36.volume=Math.min(1,+level36.value/100);media36.muted=+level36.value===0}
 if(engine36)engine36.master.gain.setTargetAtTime(+level36.value*.0015,engine36.ctx.currentTime,.045)
 remember36()
}
scene36.onchange=()=>{remember36();if(sound)play36()}
toggle36.onclick=()=>{
 if(sound){silence();paused37='';offset37=0;show36()}else play36()
}
// Release generated object URLs when the page really closes; keep the cache through bfcache.
window.addEventListener('pagehide',event=>{if(!event.persisted){if(media36)media36.pause();for(const url of mediaCache.values())URL.revokeObjectURL(url);mediaCache.clear()}})
show36()
$('play37').onclick=()=>sound?silence():play36()
$('level37').oninput=()=>{level36.value=$('level37').value;level36.oninput()}

})()