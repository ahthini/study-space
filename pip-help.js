// Local, untrusted model output. Only KaTeX can create markup.
const pipHelp=(()=>{
 const pixel=/same pixel order|pixel order.*(?:image|vector)|image vectors.*order/i
 function matrices(root){
  const doc=root.ownerDocument,walker=doc.createTreeWalker(root,4)
  const pattern=/\[\s*\[[A-Za-zθ−+.,\d\s-]+\](?:\s*,\s*\[[A-Za-zθ−+.,\d\s-]+\])+\s*\]/g
  const nodes=[]
  while(walker.nextNode()){
   const node=walker.currentNode
   if(node.data.includes('[')&&!node.parentElement.closest('script,style,code,pre,textarea,button,select,math,.katex,svg,[contenteditable]'))nodes.push(node)
  }
  for(const node of nodes){
   const frag=doc.createDocumentFragment()
   let pos=0
   for(const hit of node.data.matchAll(pattern)){
    const rows=hit[0].slice(1,-1).match(/\[[^\]]+\]/g).map(r=>r.slice(1,-1).split(',').map(v=>v.trim()))
    if(rows.some(r=>r.length!==rows[0].length||r.some(v=>!v||!/^(?:(?:−|-)?(?:[A-Za-zθ]|(?:sin|cos)\s*θ))$/.test(v)&&!Number.isFinite(Number(v.replace('−','-'))))))continue
    const span=doc.createElement('span')
    const src='\\begin{bmatrix}'+rows.map(r=>r.join('&')).join('\\\\')+'\\end{bmatrix}'
    katex.render(src,span,{output:'mathml',trust:false})
    span.style.cssText='display:inline-block;vertical-align:middle;max-width:100%;overflow-x:auto;padding:.25em'
    frag.append(node.data.slice(pos,hit.index),span)
    pos=hit.index+hit[0].length
   }
   if(pos){frag.append(node.data.slice(pos));node.replaceWith(frag)}
  }
 }
 function render(root,raw){
  const doc=root.ownerDocument
  const make=(name,text)=>{const el=doc.createElement(name);el.textContent=text;return el}
  root.replaceChildren()
  const text=String(raw).replace(/\*\*|^#{1,5}\s+|^```(?:latex|math)?/gm,'').trim()
  const lines=text.split('\n')
  const cells=s=>s.trim().replace(/^\||\|$/g,'').split(/(\\\(.*?\\\)|\$[^$]+\$|\\\|)/g).reduce((a,v,i)=>{
   if(i%2)a[a.length-1]+=v
   else{const [first,...rest]=v.split('|');a[a.length-1]+=first;a.push(...rest)}
   return a
  },['']).map(v=>v.trim())
  const divider=i=>i>0&&lines[i].includes('|')&&cells(lines[i]).every(c=>/^:?-{2,}:?$/.test(c))&&lines[i-1].includes('|')
  const start=lines.findIndex((_,i)=>divider(i))
  if(start>=1){
   const block=s=>{if(s.trim()){const part=make('div','');root.append(part);render(part,s)}}
   block(lines.slice(0,start-1).join('\n'))
   const wrap=make('div',''),table=doc.createElement('table')
   wrap.className='pipTable';wrap.append(table);root.append(wrap)
   function row(line,tag){
    const tr=table.insertRow()
    for(const value of cells(line)){const cell=doc.createElement(tag);tr.append(cell);render(cell,value)}
   }
   row(lines[start-1],'th')
   let end=start+1
   while(end<lines.length&&lines[end].includes('|'))row(lines[end++],'td')
   block(lines.slice(end).join('\n'));return
  }
  const math=/\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)|\$\$([\s\S]*?)\$\$|\$([^\n$]+)\$|(\\begin\{[bpvV]?matrix\}[\s\S]*?\\end\{[bpvV]?matrix\})/g
  let line
  function prose(s){
   s.split(/(\n+)/).forEach(part=>{
    if(part.startsWith('\n')){line=null;return}
    if(!part.trim())return
    if(!line){line=make('div','');line.style.marginBlock='.52em';root.append(line)}
    const heading=part.match(/^(?:Step \d+\b[^—:]{0,52}[—:]|\d+[.)] |Goal|Given|Check|Result|Answer|Method|Worked example)\s*:?\s*/i)
    if(heading){line.append(make('strong',heading[0]));part=part.slice(heading[0].length)}
    line.append(part)
   })
  }
  let pos=0
  for(const m of text.matchAll(math)){
   prose(text.slice(pos,m.index));pos=m.index+m[0].length
   const block=m[1]!=null||m[3]!=null||m[5]!=null
   const eq=make(block?'div':'span','')
   eq.style.cssText='max-width:100%;overflow-x:auto;padding:.13em 0;white-space:normal'
   const src=m.slice(1).find(x=>x!=null)
   try{katex.render(src,eq,{displayMode:block,output:'mathml',trust:false,maxExpand:300,maxSize:8,strict:'ignore'})}
   catch{eq.textContent=src.replace(/\\(?:begin|end)\{\w+\}/g,'').replace(/\\\\/g,'\n').replace(/&/g,'  ').replace(/_\{([^}]+)\}/g,'($1)');eq.style.whiteSpace='pre-wrap'}
   ;(block?root:line||root).append(eq)
   if(block)line=null
  }
  prose(text.slice(pos));matrices(root)
  root.style.overflowWrap='anywhere'
 }
 function pixels(root){
  render(root,String.raw`Compare the same pixel in both pictures.
Take two identical greyscale images. Each number is a brightness.
\[\begin{bmatrix}10&20\\30&40\end{bmatrix}\]
1. Read both top rows first. Both vectors are \((10,20,30,40)\). The first entries compare the two top-left pixels. Their difference is zero.
2. Read only the second image bottom row first. Its vector becomes \((30,40,10,20)\). Now the first comparison is \(10-30=-20\), even though the pictures are identical.
Check — Either order works if both images use it. Each position must refer to the same location and colour channel.`)
 }
 // Add spatial working to matching examples, including answers inside closed details.
 function paperLayout(doc){
  const css=doc.createElement('style')
  css.textContent=`
  .paper110{display:block;margin:.85em 0;padding:.25em 0 .25em .9em;border-left:2px solid var(--subject64,var(--teal));overflow-x:auto}
  .paper110 table{width:auto;min-width:0;margin:0;border:0;background:none;font-variant-numeric:tabular-nums}
  .paper110 :is(td,th){padding:.28em .7em .28em 0;background:none;border:0;text-align:left;vertical-align:middle;color:inherit}
  .paper110 th{color:var(--subject64,var(--teal));font-size:.9em}
  .paper110 svg{display:block;width:min(100%,360px);height:auto;margin:.4em 0}
  .paper110 .ratio110{height:6px;width:100%;border-radius:4px;background:color-mix(in srgb,currentColor 13%,transparent);overflow:hidden}
  .ratio110 span{display:block;height:100%;background:var(--subject64,var(--teal))}
  .work110{display:block;margin:.35em 0;padding-left:.75em;line-height:1.7;font-variant-numeric:tabular-nums}
  .working114{font-variant-numeric:tabular-nums;overflow-wrap:anywhere}.steps114{font-variant-numeric:tabular-nums}.steps114 td:last-child{font-weight:700;color:var(--subject64,currentColor)}
  .trace112{display:block;height:.32em}.continuation112{height:.12em}
  .work110 .line110{display:block;padding-left:1em}
  :is(.formula,.equation,.cvEq){font-variant-numeric:tabular-nums;line-height:1.8}
  :is(.formula,.equation,.cvEq) math[display=block]{max-width:100%;overflow-x:auto;padding-block:.25em}
  `
  doc.head.append(css)
  const diagrams=[
   ['Updated position = 10 + 0.25',[['Prediction','10'],['Gap to measurement','14 − 10 = 4'],['Move one quarter','0.25 × 4 = 1'],['Updated estimate','10 + 1 = 11']],'<path stroke="currentColor" d="M30 70H310M30 60v20M100 60v20M170 60v20M240 60v20M310 60v20"/><path stroke="var(--subject64,currentColor)" stroke-width="3" fill="none" d="M30 45H100l-8 -7M100 45l-8 7"/><text x="20" y="100">10</text><text x="90" y="100">11</text><text x="300" y="100">14</text><text x="30" y="29">Correction +1</text>'],
   ['There are 100 cases. Accuracy = 78%',[['Actual positives','24 detected + 16 missed = 40'],['Actual negatives','6 false alarms + 54 rejected = 60'],['Precision','24 / (24 + 6) = 80%',80],['Recall','24 / (24 + 16) = 60%',60],['False positive rate','6 / (6 + 54) = 10%',10]]],
   ['Residual degrees of freedom = 12−2−1',[['Start','12 observations'],['Fit','2 slopes + 1 intercept'],['Degrees of freedom','12 − 3 = 9'],['Residual variance','36 / 9 = 4'],['Residual standard error','√4 = 2']]],
   ['floor((31+2−3)/2)+1',[['Padded width','31 + 1 + 1 = 33'],['Travel after first placement','33 − 3 = 30'],['Stride of two','30 / 2 = 15 moves'],['Include the first window','1 + 15 = 16 positions']]],
   ['Gini=1−(0.25+0.0625+0.0625)',[['Class shares','½, ¼, ¼'],['Square each share','¼, ¹⁄₁₆, ¹⁄₁₆'],['Same class','0.25 + 0.0625 + 0.0625 = 0.375',37.5],['Different classes','1 − 0.375 = 0.625',62.5]]],

   ['The rise is 7', [['Rise Δy','7 − 3 = 4'],['Run Δx','3 − 1 = 2'],['Slope','Δy / Δx = 4 / 2 = 2']],'<path d="M38 100H218V20Z" fill="none" stroke="currentColor" stroke-width="2"/><text x="100" y="120">Run 2</text><text x="230" y="65">Rise 4</text><text x="6" y="93">(1,3)</text><text x="170" y="17">(3,7)</text>'],
   ['single-predictor default model',[['Given','balance = $1,000'],['Linear score','z = −10.6513 + 0.0055 × 1,000'],['','  = −10.6513 + 5.5 = −5.1513'],['Probability','1 / (1 + exp(5.1513)) ≈ 0.00576'],['As a percentage','0.00576 × 100 ≈ 0.58%']]],
   ['Weight each child by its share',[['6 of 10','0.6 × 0 = 0'],['4 of 10','0.4 × 0.5 = 0.2'],['Weighted impurity','0 + 0.2 = 0.2']]],
   ['Input 2×3×32×32',[['Input','2 images · 3 channels · 32 × 32'],['Positions per axis','(32 − 5) / 1 + 1 = 28'],['Output','2 images · 6 filters · 28 × 28']]],
   ['147 patches are hidden',[['Per edge','224 / 16 = 14'],['Total patches','14 × 14 = 196'],['Visible','196 − 147 = 49',25]]],
   ['residual is 5 − 7',[['Actual − predicted','5 − 7 = −2'],['Squared residual','(−2) × (−2) = 4']]],
   ['Right adds 2 to x',[['Across','x′ = 1 + 2 = 3'],['Up the image','y′ = 2 − 1 = 1']],'<path d="M30 25H270M30 65H270M30 105H270M70 10V118M150 10V118M230 10V118" stroke="currentColor" opacity=".3"/><path d="M70 105H230V65l-6 8m6-8 6 8" fill="none" stroke="currentColor" stroke-width="2"/><text x="15" y="98">(1, 2)</text><text x="236" y="59">(3, 1)</text>'],
   ['An isolated bright speck',[['Sort','20 ≤ 22 ≤ 250'],['Median','Middle value = 22'],['Mean','292 / 3 ≈ 97.3']], [20,250,22].map((v,i)=>'<rect x="'+(i*85+15)+'" y="15" width="76" height="76" fill="rgb('+v+','+v+','+v+')" stroke="currentColor"/><text x="'+(i*85+53)+'" y="114" text-anchor="middle">'+v+'</text>').join('')],
   ['the top-left entry of AB is 1×5',[['Row 1 · column 1','1 × 5 + 2 × 7 = 19'],['Row 1 · column 2','1 × 6 + 2 × 8 = 22'],['Row 2 · column 1','3 × 5 + 4 × 7 = 43'],['Row 2 · column 2','3 × 6 + 4 × 8 = 50']]],
   ['Take T = [1,2,3]',[['P − T','(3 − 1, 5 − 2, 7 − 3)'],['Differences','(2, 3, 4)'],['Sum of squares','4 + 9 + 16 = 29']]],
   ['With focal length 200 pixels',[['Image height','focal length × height / depth'],['Near','200 × 1 / 2 = 100 px'],['Far','200 × 2 / 4 = 100 px']],'<path d="M20 104H316M20 104L300 16M160 104V60M300 104V16" stroke="currentColor" fill="none" stroke-width="2"/><text x="12" y="124">Camera</text><text x="112" y="124">2 m away</text><text x="245" y="124">4 m away</text><text x="164" y="84">1 m</text><text x="306" y="60">2 m</text>'],
   ['7 − 3 + 1 = 5 valid starts',[['Per axis','7 − 3 + 1 = 5'],['Output grid','5 rows × 5 columns = 25']],Array.from({length:49},(_,i)=>'<rect x="'+(10+16*(i%7))+'" y="'+(6+16*Math.floor(i/7))+'" width="14" height="14" opacity="'+(i%7<3&&i<21?1:.25)+'"/>').join('')+'<text x="140" y="60">First 3 × 3 window</text>'],
   ['8 false alarms occur',[['All actual negatives','8 / 100 = 8%',8],['All alerts','8 / 20 = 40%',40]]],
   ['10 transactions were flagged',[['Precision · of alerts','8 / 10 = 80%',80],['Recall · of frauds','8 / 40 = 20%',20]]],
   ['The stages are sequential. Original',[['Before','8 + 6 = 14 days',100],['After','2 + 6 = 8 days',800/14],['Time saved','6 / 14 ≈ 42.9%']]],
   ['6 ÷ 30 × 100',[['Group A','6 / 30 = 20%',20],['Group B','4 / 80 = 5%',5],['Gap','20 − 5 = 15 percentage points']]],
   ['mistakes cost 2 × £50',[['Missed cases','2 × £50 = £100'],['False alarms','4 × £5 = £20'],['Total cost','£100 + £20 = £120']]],
   ['900/3,000 = 30%',[['Younger','900 / 3,000 = 30%',30],['Older','96 / 800 = 12%',12],['Shortlisting gap','30 − 12 = 18 percentage points']]]
  ]
  const blocks=[...doc.querySelectorAll('p,li,.answer,.whyStep,.whyResult,.formula,.equation')].filter(n=>!n.closest('nav,button,script,style,svg,.mcqitem,.question,.challenge,.quiz-item,.rail64,.recall64'))
  for(const [needle,rows,svg] of diagrams){
   const node=blocks.find(n=>n.textContent.includes(needle)&&!n.querySelector('p,li,summary'))
   if(!node)continue
   const fig=doc.createElement('div')
   fig.className='paper110'
   if(svg)fig.innerHTML='<svg aria-hidden="true" viewBox="0 0 360 130" fill="currentColor" font-size="14">'+svg+'</svg>'
   const table=doc.createElement('table')
   for(const [label,calc,rate] of rows){
    const tr=table.insertRow(),th=doc.createElement('th')
    th.scope='row';th.textContent=label;tr.append(th)
    const td=tr.insertCell();td.textContent=calc
    if(rate!=null)td.insertAdjacentHTML('beforeend','<div class="ratio110"><span style="width:'+rate+'%"></span></div>')
   }
   fig.append(table);node.after(fig)
  }
  for(const node of blocks){
   if(node.closest('.paper110, .pairs109, .matrix107')||node.nextElementSibling?.matches('.paper110'))continue
   if(node.querySelector('p,li,br,details,button,input,table,svg'))continue
   for(const part of [...node.childNodes]){
    if(part.nodeType!==3||!/[=≈×÷]/.test(part.data))continue
    const frag=doc.createDocumentFragment()
    let changed=false
    for(const sentence of part.data.split(/(?<=[.!?;])\s+(?=[A-Z0-9ΔΣ])/)){
     const numeric=/\d/.test(sentence)&&/[=≈×÷]/.test(sentence)
     if(!numeric||sentence.length>320||sentence.trim().length<9||!/[=≈]/.test(sentence)){
      frag.append(sentence+' ');continue
     }
     const span=doc.createElement('span')
     span.className='work110'
     const chain=sentence.split(/(?=[=≈])/)
     if(chain.length>2&&chain.slice(1).every(t=>!/[a-zA-Z]{5,}|[,;] /.test(t))){
      span.textContent=chain.shift()+chain.shift()
      for(const step of chain){const next=doc.createElement('span');next.className='line110';next.textContent=step;span.append(next)}
     }else span.textContent=sentence
     frag.append(span);changed=true
    }
    if(changed&&(!part.nextSibling||/[.!?]$/.test(part.data.trim()))&&(!part.previousSibling||/^[A-Z0-9]/.test(part.data.trim())))part.replaceWith(frag)
   }
  }
 }
 // Keep the original nodes, including MathML fractions and interactive terms.
 function nestedLayout(doc,root){
  const selector='p,.work110,.wxLine,.equation,.formula,details li,details .formula,.answer,.whyResult,.whyStep,.worked p,.solution,.studybox p,details .work110'
  const blocks=[...root.querySelectorAll(selector)]
  if(root.matches(selector))blocks.unshift(root)
  for(const el of blocks){
   const dense=(el.textContent.match(/\d+(?:\.\d+)?/g)||[]).length>=5
   if(!dense&&!el.closest('details,.worked,.solution,.whyStep,.whyResult,.answer,.studybox'))continue
   if(el.closest('nav,.question,.steps114,summary,button,label,table,svg,math,.paper110,.whyPrompt,.whyQ,.mcqitem,.quiz-item,.pairs109')||
      el.querySelector('p,li,details,button,input,table,svg,.answer,.trace112')||!(dense&&/mean|total|sum|difference|percent|average|deviation|pixels|cost|ratio|probability/i.test(el.textContent)||/[=≈×÷√%]/.test(el.textContent)))continue
   let equals=0
   for(const t of [...el.childNodes]){
    if(t.nodeType!==3){
     if(t.matches?.('br,.work110,.line110'))equals=0
     continue
    }
    const frag=doc.createDocumentFragment()
    let start=0
    for(const m of t.data.matchAll(/[.;!?]\s+|[=≈]/g)){
     const op=/^[=≈]/.test(m[0])
     if(op){
      if(!equals++||!/[\d²³)√]/.test(t.data.slice(start,m.index))||/[,;]|\b[a-z]{3,}\b/i.test(t.data.slice(start,m.index)))continue
     }else equals=0
     const end=m.index+(op?0:m[0].length)
     if(!op&&((end===t.length&&!t.nextSibling)||/(e\.g|i\.e|d\.p)\.$/i.test(t.data.slice(0,end).trim())))continue
     el.classList.add('working114')
     frag.append(t.data.slice(start,end))
     const gap=doc.createElement('span')
     gap.className='trace112'+(op?' continuation112':'')
     gap.setAttribute('aria-hidden','true')
     frag.append(gap)
     start=end
    }
    if(start){frag.append(t.data.slice(start));t.replaceWith(frag)}
   }
  }
 }
 function attach(doc,x){
  matrices(doc.body)
  paperLayout(doc)
  const local=a=>{
   const target=new URL(a.href,doc.baseURI).pathname.match(/^\/([012])\//)
   if(!target||Number(target[1])===Number(x.m))return
   const prev=a.previousSibling
   if(prev?.nodeType===3)prev.textContent=prev.textContent.replace(/\s*(Review|Previous lesson ·)\s*$/,'')
   a.remove()
  }
  const scan=node=>{
   if(node.nodeType!==1)return
   if(!node.matches('.trace112'))nestedLayout(doc,node)
   if(node.matches('a[href]'))local(node)
   node.querySelectorAll('a[href]').forEach(local)
   const hide=p=>{
    const d=p.closest('details')
    if(!d||!/^Question\b/.test(p.textContent.trim()))return
    const clean=t=>t.toLowerCase().replace(/[^a-z0-9]/g,'')
    const q=clean(p.textContent.replace(/^\s*Question\s*[—:]?\s*/,''))
    if(!q)return
    const range=doc.createRange()
    range.setStart(d.closest('section,article')||doc.body,0);range.setEndBefore(d)
    const header=d.querySelector('summary')?.textContent||''
    if((/^(practice|extra check|check yourself|question)\b/i.test(header)&&header.length>20&&q.startsWith(clean(header).slice(0,14)))||clean(range.toString()).includes(q)||clean(d.querySelector('summary')?.textContent||'').includes(q))p.style.setProperty('display','none','important')
    const panel=p.closest('.whyPanel')
    if(!panel)return
    const model=panel.querySelector('.model24,.whyResult')
    if(!model)return
    const norm=n=>n.textContent.replace(/\s/g,'')
    const answer=norm(model)
    for(const original of d.querySelectorAll(':scope > ol,:scope > ul,:scope > p,:scope > blockquote')){
     if(original.querySelector('button,input,svg,math,a,details'))continue
     const t=norm(original)
     if(t.length>8&&answer.includes(t))original.style.setProperty('display','none','important')
    }
   }
   if(node.matches('.whyPrompt'))hide(node)
   node.querySelectorAll('.whyPrompt').forEach(hide)
  }
  scan(doc.body)
  const ob=new MutationObserver(rs=>rs.forEach(r=>{if(r.type==='attributes')scan(r.target);else r.addedNodes.forEach(scan)}))
  ob.observe(doc.body,{subtree:true,childList:true,attributes:true,attributeFilter:['href']})
  doc.defaultView.addEventListener('pagehide',()=>ob.disconnect(),{once:true})
 }
 return {render,pixels,pixel,attach,matrices}
})()
