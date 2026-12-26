/* No dependencies or API calls: validates section quiz inventory and backup shapes. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8')
const ctx={window:{},TextEncoder};vm.createContext(ctx)
vm.runInContext(read('section-quiz-content.js'),ctx)
vm.runInContext(read('study-backup.js')+'\nthis.backup=studyBackup',ctx)
vm.runInContext(read('revision-data.js')+'\nthis.data=revisionData',ctx)
const data=ctx.window.sectionQuizContent,groups=ctx.data.groups,b=ctx.backup
const CV=[11,7,8,9,9,11,16,14,14,13,14],ETH=[14,16,16,18,15,15,15,16,16],FML=[10,12,14,15,14,16,16,20,29,31]
let cv=0,eth=0,fml=0,late=0
const seen=new Set(),normal=x=>x.toLowerCase().replace(/−/g,'-').replace(/\s+/g,' ').trim()
function check(k,options,min,max){
 const rows=data[k];assert(rows&&rows.length>=min&&rows.length<=max,k)
 for(const row of rows){assert.equal(row.length,options+2,k);assert(row.every(x=>typeof x==='string'&&x.trim().length>0),k)
  assert.equal(new Set(row.slice(1,-1).map(normal)).size,options,k)
  const q=k+'/'+normal(row[0]);assert(!seen.has(q),'duplicate stem within a section: '+q);seen.add(q)
 }
 return rows.length
}
for(let w=0;w<CV.length;w++)for(let j=0;j<CV[w];j++){
 const n=check(w+'/'+j,4,3,12);cv+=n;
 const key='cv/'+w+'-'+j+(w===0&&j===0?'-pixels':'')+'-coverage-v1';assert.equal(groups['1/'+w].find(g=>g[0]===key)?.[1],n)
 const state={order:Array.from({length:n},(_,i)=>i),q:{0:{idx:0,ok:true,first:true,order:[1,0,3,2],qualityVersion:2}}}
 const storage='cv-study-3:'+key.slice(3);assert.equal(b.damagedKeys({[storage]:JSON.stringify(state)}).length,0,storage)
 state.order[0]=999;assert.equal(b.damagedKeys({[storage]:JSON.stringify(state)}).length,1)
}
for(let w=1;w<=ETH.length;w++)for(let j=0;j<ETH[w-1];j++){
 const n=check('eth/'+w+'/'+j,3,2,4);eth+=n;assert.equal(groups['2/'+(w-1)].find(g=>g[0]==='eth/'+w+'/C'+j)?.[1],n+1)
 const state={q:{['C'+j+'_0']:{j:0,ok:true,order:[2,0,1],coverageVersion:1}},first:{['C'+j+'_0']:true}}
 const key='surrey-ethics-workbook-3:'+w;assert.equal(b.damagedKeys({[key]:JSON.stringify(state)}).length,0,key)
 state.q['C'+j+'_0'].order=[1,1,0];assert.equal(b.damagedKeys({[key]:JSON.stringify(state)}).length,1,key)
}
for(let w=1;w<=FML.length;w++)for(let j=0;j<FML[w-1];j++){
 fml+=check('fml/'+w+'/'+j,3,1,1)
 assert.equal(groups['0/'+(w-1)][j+1][1],4)
 const key='fml-mcq-1-'+w,state={s:{items:[{j,correct:0,coverage:true,order:[2,1,0],slot30:3,pick:0}]}}
 assert.equal(b.damagedKeys({[key]:JSON.stringify(state)}).length,0,key)
 state.s.items[0].correct=2;assert.equal(b.damagedKeys({[key]:JSON.stringify(state)}).length,1,key)
}
for(let w of [10,11]){
 const src=read('2/Week_'+w+'_Revision_Guide.html'),c=vm.createContext({})
 const start=src.indexOf('const unit='),end=src.indexOf('</script>',start);
 vm.runInContext(src.slice(start,end)+';this.unit=unit;',c)
 for(let [j,l] of c.unit.lessons.entries()){assert(l.quiz.length>=3);assert.equal(groups['2/'+(w-1)][j][1],l.quiz.length);late+=2}
}
assert.equal(cv,460);assert.equal(eth,288);assert.equal(fml,177);assert.equal(late,24)
console.log('Section quiz bank: 949 new questions; CV 126, Ethics 141 + 12, FML 177 sections; valid state accepted and malformed state rejected.')
