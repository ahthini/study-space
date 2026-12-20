// Local, untrusted model output. Only KaTeX can create markup.
const pipHelp=(()=>{
 const pixel=/same pixel order|pixel order.*(?:image|vector)|image vectors.*order/i
 function render(root,raw){
  const doc=root.ownerDocument
  const make=(name,text)=>{const el=doc.createElement(name);el.textContent=text;return el}
  root.replaceChildren()
  const text=String(raw).replace(/\*\*|^#{1,5}\s+|^```(?:latex|math)?/gm,'').trim()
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
  prose(text.slice(pos))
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
 function attach(doc,x){
  const local=a=>{
   const target=new URL(a.href,doc.baseURI).pathname.match(/^\/([012])\//)
   if(!target||Number(target[1])===Number(x.m))return
   const prev=a.previousSibling
   if(prev?.nodeType===3)prev.textContent=prev.textContent.replace(/\s*(Review|Previous lesson ·)\s*$/,'')
   a.remove()
  }
  const scan=node=>{
   if(node.nodeType!==1)return
   if(node.matches('a[href]'))local(node)
   node.querySelectorAll('a[href]').forEach(local)
   const hide=p=>{
    const d=p.closest('details')
    if(!d||!/^Question\b/.test(p.textContent.trim()))return
    const clean=t=>t.replace(/\s+/g,' ').trim()
    const q=clean(p.textContent.replace(/^\s*Question\s*[—:]?\s*/,''))
    if(!q)return
    const range=doc.createRange()
    range.setStart(d.closest('section,article')||doc.body,0);range.setEndBefore(d)
    if(clean(range.toString()).includes(q)||clean(d.querySelector('summary')?.textContent||'').includes(q))p.style.display='none'
   }
   if(node.matches('.whyPrompt'))hide(node)
   node.querySelectorAll('.whyPrompt').forEach(hide)
  }
  scan(doc.body)
  const ob=new MutationObserver(rs=>rs.forEach(r=>{if(r.type==='attributes')scan(r.target);else r.addedNodes.forEach(scan)}))
  ob.observe(doc.body,{subtree:true,childList:true,attributes:true,attributeFilter:['href']})
  doc.defaultView.addEventListener('pagehide',()=>ob.disconnect(),{once:true})
 }
 return {render,pixels,pixel,attach}
})()
