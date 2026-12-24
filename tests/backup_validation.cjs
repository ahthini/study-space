/* Run locally: node tests/backup_validation.cjs (no packages or network). */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const c={TextEncoder};vm.createContext(c)
vm.runInContext(fs.readFileSync(path.join(__dirname,'../study-backup.js'),'utf8')+'\nthis.backup=studyBackup',c)
const b=c.backup,day='2026-12-24',at=1798070400000,plan={'studySpace.v1':JSON.stringify({name:'Test',modules:[0,1,2],dates:['2027-01-11','2027-01-15','2027-01-26'],times:Array.from({length:7},()=>['10:00','16:00']),off:[],done:{},carryXP:15})}
const grade={idx:1,ok:false,first:false,order:[1,0,2,3],qualityVersion:2}
const event={m:1,r:0,key:'test',day,at,eventId:'test',ok:true,type:'MCQ',help:false,v2:true,attempted:true,verified:true,selfMarked:false,difficulty:'Applied',earned:10,seconds:5}
const good={...plan,full:'{}',history66:JSON.stringify([event]),'@mastery2/event/test':JSON.stringify(event),'@mastery2/legacy':JSON.stringify({version:2,earned:15,completed:[],at}),'@mastery2/award/question/test':JSON.stringify({xp:10,kind:'question',day}),'@mastery2/mock/test':JSON.stringify({day,minutes:20,configuredMinutes:20,elapsedSeconds:2,modules:'0',attempted:10,total:10,objectiveCorrect:10,objectiveTotal:10,writtenPoints:0,writtenTotal:0}),'cv-study-3:1-0':JSON.stringify({order:[3,2,1,0,4],q:{3:{...grade,contentVersion:3}},supersededQuestions:{3:{answer:grade,history:false,reason:'Corrected question'}}}),'fml-mcq-1-1':JSON.stringify({first:{items:[{j:1,correct:1,order:[1,2,0],pick:0}]}}),'study64/dictionary-v1/0/0':JSON.stringify({stats:{x:{right:false,attempts:1}},queue:['x'],options:['x','y'],i:0,pick:null,mode:'term'}),'@focus2/session/test':JSON.stringify({day,minutes:25,at}),'@focus2/timer-local':'not-synced','old-unknown-key':'retained'}
const restored=b.validateBundle({format:'study-space-1',values:good}).values
assert.equal(restored['@focus2/timer-local'],undefined)
assert.equal(restored['old-unknown-key'],'retained')
assert.deepEqual([...Object.keys(good)].filter(k=>!Object.hasOwn(restored,k)),['@focus2/timer-local'])
const bad=[
 ['full','not-json'],['history66','[null]'],['@mastery2/legacy','{"version":2,"earned":10}'],['@mastery2/mock/test','null'],
 ['history66',JSON.stringify([{...event,day:42}])],['@mastery2/event/test',JSON.stringify({...event,eventId:'other'})],
 ['cv-study-3:0-0-pixels',JSON.stringify({order:[0,1,2,3,999]})],
 ['cv-study-3:1-0',JSON.stringify({supersededQuestions:{3:{answer:null,reason:'Bad archive'}}})],
 ['surrey-ethics-workbook-3:1',JSON.stringify({q:{'0_0':{...grade,j:15}}})],
 ['fml-mcq-1-1',JSON.stringify({first:{items:[{j:999,correct:1,order:[1,2,0]}]}})],
 ['study64/dictionary-v1/0/0','{"stats":{"x":null}}'],['later54','{"2026-12-24":{}}'],
 ['@focus2/session/test','{"day":"2026-12-24","minutes":121,"at":2}'],['cv-maths-v1-0','{}']
]
for(const [key,value] of bad){assert.throws(()=>b.validateBundle({format:'study-space-1',values:{...good,[key]:value}}),undefined,key);assert.deepEqual(Array.from(b.damagedKeys({...good,[key]:value})),[key])}
const migrated=b.canonicalizeValues({...good,history66:JSON.stringify([event,event,{...event,eventId:'missing'}])})
assert.equal(migrated.history66,'[]')
assert.equal(JSON.parse(migrated['@mastery2/event/missing']).eventId,'missing')
const compact=b.compactBaseline(migrated)
assert.equal(compact['@mastery2/event/test'],b.immutablePresent)
assert.equal(compact['@mastery2/event/missing'],b.immutablePresent)
console.log('Backup validation passes',bad.length,'malformed cases; valid legacy/current records and corrected CV archive preserved; device-local timer excluded.')
