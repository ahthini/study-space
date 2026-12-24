// Each contrast pair changes one decision. Last field points to prerequisite week index.
const teaching65=(()=>{
const pairs=`Prediction|A café wants tomorrow’s sales count|A café wants a sold-out yes/no flag|Regression|Classification|A count measures how many. Even if yes and no are stored as 1 and 0, they name categories.|-
Distance|Find the length of a direct diagonal path|Count steps when you can only move across or up|Euclidean|Manhattan|A 3 by 4 triangle has a diagonal of 5. Walking along its edges costs 7 because no diagonal move is allowed.|0
Straight lines|How much does the prediction change for one more hour?|What does the line predict at zero hours?|Slope|Intercept|In ŷ = 7.5x + 41.5, increasing x by one adds 7.5. Setting x to zero removes the entire 7.5x term, leaving 41.5.|1
Screening|Of the sick patients, how many did we detect as a proportion?|Of those flagged, what proportion were sick?|Recall|Precision|Both count true positives on top. The word “of” identifies the group on the bottom. Missed patients belong to the sick group but were never flagged.|0
Class boundaries|Vote using the nearest stored examples|Choose a separating plane with the widest margin on separable data|K-nearest neighbours|Hard-margin SVM|A vote depends on local labels. A margin depends on distances to a boundary, so the nearest point to the query need not define it.|3
Tree ensembles|Fit independent trees on bootstrap samples and average|Fit the next tree to correct earlier errors|Bagging|Boosting|Independent fits can run in parallel. Correcting earlier predictions requires their errors first.|3
Network training|Compute the loss from the inputs|Trace how each weight affected that loss|Forward pass|Backpropagation|A forward pass produces a prediction and loss. Backpropagation applies the chain rule to obtain gradients. The optimiser then updates weights.|2
Evaluation|Choose between two learning rates|Estimate final performance after freezing all choices|Validation set|Held-out test set|Repeatedly choosing the best test result leaks test information into the design, even when no test image enters training.|0
Output layer|Each image must receive exactly one of several mutually exclusive labels|Several diseases may occur together|Softmax|Separate sigmoids|Softmax shares one unit of probability across alternatives. Independent sigmoid outputs can both be high.|6
Learning signals|Group customers using similarity alone|Hide words and learn to predict them from context|Clustering|Self-supervision|A hidden word supplies its own training target. Clustering instead assigns group membership from the geometry of the data.|0
Coordinates|The origin shifts three units right. Track a fixed point’s new x|The point moves three units right in a fixed frame. Track its new x|Subtract three|Add three|Coordinates measure position relative to the origin. A landmark at 8 becomes 5 when the origin moves to 3, but 11 when the landmark itself moves right.|-
Filtering|Suppress an isolated bright spike among dark neighbours|Compute the equally weighted local average|Median filter|Mean filter|For 10, 10, 250 the middle sorted value stays 10. The mean rises to 90 because the extreme value contributes to the sum.|10
Eigenmodels|Find the direction of greatest variance|Find how much variance lies along that direction|Leading eigenvector|Largest eigenvalue|The vector supplies an axis. Its paired scalar measures spread along that axis. Keeping a direction and measuring its importance are different tasks.|10
Image retrieval|How many returned images are relevant as a fraction of results?|What fraction of all relevant images did search retrieve?|Precision|Recall|Four relevant hits among five results give 4/5 precision. If ten relevant images exist, the same hits give 4/10 recall.|12
Scaling|Double every length. What happens to perimeter?|Double every length. What happens to area?|Doubles|Quadruples|A border follows one dimension at a time. Area multiplies width by height, so the scale factor enters twice.|10
Tracking|The runner disappears behind a pillar|The runner reappears with a reliable measurement|Predict motion|Correct the estimate|A hidden runner provides no new position measurement. Prediction carries the track forward with uncertainty. A reliable observation lets us reduce that uncertainty.|10
Convolution|Keep every pixel around the border available as a filter centre with a 3 × 3 kernel and stride one|Use only windows fully inside the original image|Pad by one|No padding|A centred 3 × 3 window reaches one pixel in every direction. Without padding the outermost centres are lost and each dimension shrinks by two.|11
Matching|Grossly wrong matches contaminate a geometric fit|Only verified inliers remain and you want the smallest sum of squared residuals|RANSAC consensus|Least-squares refit|Large errors dominate a squared loss. Sampling candidate fits and counting agreement can isolate inliers before refining the fit.|13
Masks|Give every pixel a class label|Give each touching car its own mask|Semantic segmentation|Instance segmentation|Two neighbouring cars share the class “car”. A class map alone need not tell you where one car ends and the other begins.|16
Perspective|Double object height at fixed depth|Double depth at fixed object height|Image height doubles|Image height halves|In a pinhole camera image height is focal length times real height divided by depth. Moving away changes the denominator.|10
Stereo|Double disparity with baseline and focal length fixed|Double baseline at the same measured disparity and focal length|Estimated depth halves|Estimated depth doubles|Depth is focal length times baseline divided by disparity. A small disparity error matters most when disparity is already small.|19
Agency|An assistant only drafts a withdrawal email|An assistant can execute the withdrawal without review|Review the draft|Restrict action permissions|A text error can be caught before sending. Direct execution changes the student’s record, so an approval gate must precede the action.|-
Fairness|Compare approval rates across all applicants in each group|Compare approval rates among qualified applicants in each group|Demographic parity test|Equal opportunity test|Changing the denominator changes the fairness question. Equal overall rates can hide unequal treatment of qualified people.|21
Accountability|An applicant wants to know which evidence influenced rejection|An applicant wants an incorrect rejection reversed|Explain the decision|Provide a review route|Reasons help identify an error. Correcting it also needs a reviewer with authority to change the outcome.|21
Identifiability|Names are removed but a key still links records to people|Only a coarse summary remains and individuals cannot reasonably be identified|Treat as linkable|Treat as anonymous in this context|Removing names leaves indirect clues. Assess whether someone could realistically reconnect the data to a person using other information.|21
Creative work|The only evidence is a similar mood and palette|The output repeats a distinctive composition in detail|Seek more evidence|Investigate specific copying|A shared aesthetic alone tells you little about which expressive details were taken. Compare specific features and consider permissions before drawing conclusions.|24
Oversight|A reviewer sees an alert but cannot stop execution|The reviewer understands the alert and can intervene in time|Nominal review|Meaningful intervention possible|A person’s presence alone gives no control. Look for information, time and power to override. Check the supplied rule separately.|23
Data governance|The tool is approved only for public material and the input is confidential|The same task uses authorised public material within the approved scope|Pause and escalate|Proceed under controls|Tool approval has a defined scope. Check the data category and purpose as well as the product name.|24
Policy quality|Staff should use good judgement with sensitive files|The data owner must approve restricted uploads and log each decision|Vague aspiration|Auditable control|A reviewer needs a trigger, a named decision maker and evidence that the action happened. A good intention supplies none of these by itself.|27
Fraud|A legitimate payment is blocked as fraud|A fraudulent payment passes undetected|False positive|False negative|Define fraud as positive. A block predicts fraud, while a pass predicts no fraud. Compare that prediction with what actually happened.|22
Agent control|An agent can reason better but still has read-only access|The same agent receives permission to spend money|Capability changes|Authority changes|Better reasoning affects the plans it can make. Credentials determine which actions it can execute, so test capability and limit permissions separately.|21
Policy critique|Testing covered public leaflets and deployment covers public leaflets under the same conditions|Testing covered public leaflets but deployment now includes private case files|Evidence is relevant|New assessment needed|A change in data sensitivity introduces risks the original test did not measure. Narrow the scope until new safeguards are tested.|28`.split('\n').map(s=>s.split('|'))
const offset=[0,10,21]
function open(x,section,id=offset[x.m]+(x.bonus?0:x.r)){
 const [title,a,b,left,right,why,prior]=pairs[id]
 const r=id-offset[x.m],s=revisionData.summaries[x.m][r]
 const box=panel('Learn by doing','<div id="teach65"></div>'),root=box.querySelector('#teach65')
 root.style.setProperty('--accent65',['#50e4c4','#79bdff','#ffbf78'][x.m])
 const pick=q=>root.querySelector(q)
 const weeks=guides(profile).filter(t=>t.m===x.m&&t.id===t.m+'-'+t.r)
 const stages=['See it','With help','On my own','Exam']
 const memories={}
 const prose=[...(section?.querySelectorAll('p')||[])].filter(el=>!el.closest('details,.whyPanel,.mcqitem,.quiz-item,.question,.q,nav,.recall64,.feedback,aside,footer')&&el.textContent.length>55&&el.textContent.length<390&&!/\b(choose one answer|retry missed|fresh round|quiz|transcripts?|decks?|slides?|workbooks?|source files?|lecture notes|PDFs?|quizzes|click|tap|progress|XP|mark scheme|revision guide)\b/i.test(el.textContent))
 const key=prose.flatMap(el=>[...el.querySelectorAll('strong,b')]).find(n=>/^[A-Za-z][A-Za-z -]{2,31}$/.test(n.textContent.trim())&&!/^(example|answer|step|check|question|why|note|hint|tip|try|remember|model answer|solution|given|practice|exam)/i.test(n.textContent.trim()))
 const passage=key?.closest('p')||prose[0]
 const term=key?.textContent.trim()
 const sentence=passage?.textContent.trim().replace(/\s+/g,' ')
 const localTitle=section?.querySelector('h2,h3')?.textContent.trim()
 
 function draw(stage){
  root.innerHTML='<select aria-label="Choose week">'+weeks.map(t=>'<option value="'+(offset[t.m]+t.r)+'" '+(t.r===r?'selected':'')+'>'+esc(t.title)+'</option>').join('')+'</select><nav>'+stages.map((t,i)=>'<button aria-pressed="'+(stage===i)+'">'+t+'</button>').join('')+'</nav><div class="lesson65"></div>'
  pick('select').onchange=e=>open(x,null,+e.target.value)
  root.querySelectorAll('nav button').forEach((el,i)=>el.onclick=()=>draw(i))
  const body=pick('.lesson65')
  function add(tag,text){
   const el=document.createElement(tag);el.textContent=text;body.append(el);return el
  }
  function button(label,fn){const el=add('button',label);el.onclick=fn;return el}
  function link(){
   if(prior==='-')return
   const t=weeks.find(w=>w.r===+prior-offset[x.m])
   if(t)button('Revisit · '+t.title,()=>{
    const target=$('library55').querySelector('[data-open="'+t.id+'"]')
    if(target){box.close();target.click()}
   })
  }
  function written(prompt,answer,hint){
   add('h3',prompt)
   if(hint)add('p',hint)
   const field=add('textarea','')
   field.placeholder='Try aloud or sketch your answer here'
   field.setAttribute('aria-label','Your practice answer')
   field.value=memories[stage]||''
   field.oninput=()=>memories[stage]=field.value
   button('Compare with the model answer',e=>{
    e.target.remove();add('h4','Model answer');pipHelp.matrices(add('p',answer))
    add('small','Self-check · Did you use a detail from the question to justify your conclusion?')
   })
  }
  if(id===1&&x.m===0&&section?.id==='section-7'){
   const A=[[[0,2,-1],[-2,1,1]],[[2,-1,3],[0,4,-2]],[[1,3],[-2,4]],[[2,-1,0],[3,2,1]]][stage]
   const B=[[[2],[1],[-1]],[[3],[2],[-1]],[[2,1],[0,-1]],[[1,2],[3,-1],[2,0]]][stage]
   const matrix=M=>String.raw`\begin{bmatrix}${M.map(row=>row.join('&')).join('\\\\')}\end{bmatrix}`
   function eq(src){const node=add('div','');node.style.overflowX='auto';katex.render(src,node,{output:'mathml',displayMode:true})}
   add('h3','Find '+(stage<2?'Ax':'AB'))
   eq(matrix(A)+'\\times'+matrix(B))
   add('p','Match each row on the left with each column on the right. Multiply corresponding entries and add. Enter the result one row at a time.')
   const steps=[],result=A.map((row,i)=>B[0].map((_,j)=>{
    const products=row.map((v,k)=>v*B[k][j]),ans=products.reduce((a,b)=>a+b,0)
    const right=stage<2?'x':'column '+(j+1)+' of B'
    const fmt=v=>v<0?'(−'+Math.abs(v)+')':String(v)
    steps.push('Output row '+(i+1)+', column '+(j+1)+' · Read across row '+(i+1)+' of A. Start at the top of '+right+'.')
    row.forEach((v,k)=>steps.push('Pair '+(k+1)+' · Take '+v+' from column '+(k+1)+' of this row and '+B[k][j]+' from position '+(k+1)+' down '+right+'. '+fmt(v)+' × '+fmt(B[k][j])+' = '+products[k]))
    steps.push('Add the products for this entry → '+products.map(fmt).join(' + ')+' = '+ans)
    return ans
   }))
   if(!stage){steps.forEach(t=>add('p',t));eq(matrix(result))}
   else{
    const grid=add('div','');grid.style.cssText='display:grid;gap:6px;grid-template-columns:repeat('+B[0].length+',minmax(0,1fr));max-width:260px'
    const fields=result.flat().map((v,i)=>{
     const el=document.createElement('input');el.placeholder='Row '+(Math.floor(i/B[0].length)+1)+' · Col '+(i%B[0].length+1);el.setAttribute('aria-label',el.placeholder);grid.append(el);return el
    })
    const feedback=add('p','')
    button('Check matrix',()=>{const i=fields.findIndex((f,k)=>!f.value.trim()||Number(f.value.replace(/−/g,'-'))!==result.flat()[k]);feedback.textContent=i<0?'Correct. Each entry matches its row and column.':'Check '+fields[i].placeholder})
    button(stage===1?'Reveal next step':'Show working',e=>{
     do{add('p',steps.shift())}while(stage!==1&&steps.length)
     if(!steps.length){eq(matrix(result));e.target.remove()}else body.append(e.target)
    })
   }
   if(stage<3)button('Next · '+stages[stage+1],()=>draw(stage+1))
   return
  }
  const matches=[/accuracy|test (set|error)|judge/,/euclidean|distances/,/least squares|complete numerical/,/logistic/,/svm decision/,/weighted impurity|regression tree/,/gradient descent|stochastic gradient/,/batches|dataset and data/,/recall|precision|confusion/,/k-means/,/points, vectors|coordinates/,/filtering/,/nearest neigh/,/precision|measuring/,/shape descriptors|scaling/,/kalman|constant velocity/,/output size|output shape/,/ransac/,/evaluating seg/,/stereo/,/disparity|stereo/,null,/disparit|equal opportunity/]
  matches[29]=/fraud/;matches[30]=/speed.?up/;matches[31]=/rates/
  const relevant=!x.bonus&&matches[id]?.test(localTitle?.toLowerCase())
  if(section&&localTitle&&!(relevant&&stage<3)){
   const clean=n=>n?.textContent.replace(/\s+/g,' ').trim()
   const examples=[...section.querySelectorAll('details')].filter(d=>!d.closest('.quiz-item,.mcqitem,.challenge,.question,.q,.recall64')&&d.querySelector('summary')&&d.textContent.length<1800)
   const pairsHere=examples.map(d=>{
    const summary=clean(d.querySelector('summary'))
    const task=summary.replace(/^(?:Check yourself|Practice|Question|Extra check)\s*[:·]\s*/i,'')
    return [task,clean(d).slice(summary.length).trim()]
   }).filter(([q,a])=>q.length>16&&q.includes('?')&&a.length>20)
   const ideas=prose.map(clean).filter(t=>!t.endsWith('?'))
   const fact=ideas[0]||clean(section.querySelector('ul li:not(.question)'))||pairsHere[0]?.[1]||clean(section.querySelector('.formula,.bridge68,.whyResult,.whyLine,li,td,details:not(.quiz-item)'))||clean(section.querySelector('h3+div,h2+div:not(.rail64)'))
   if(fact){
    add('h3',localTitle)
    const pair=pairsHere[stage===2?1:0]||pairsHere[0]
    if(stage===0){
     add('p',fact)
     if(pair&&pair[1]!==fact){add('h4',pair[0]);add('p',pair[1])}
     else if(ideas[1])add('p',ideas[1])
    }else if(stage===1){
     if(/key things to remember/i.test(localTitle)&&x.id==='0-1'){
      add('h4','Why can swapping two inputs change a prediction?')
      add('p','A model weights temperature by 2 and humidity by 0.5. Compare the score for [20, 60] with the score after swapping the inputs. Keep the weights fixed.')
      const parts=['Match each input to the weight in its position. Temperature contributes 20 × 2 = 40 and humidity contributes 60 × 0.5 = 30. Total = 70.', 'Now use [60, 20]. The score becomes 60 × 2 + 20 × 0.5 = 130.', 'The score rose by 60 because the larger value now receives the larger weight. Keep the feature order used in training.']
      button('Reveal next step',e=>{add('p',parts.shift());if(parts.length)body.append(e.target);else e.target.remove()})
     }else if(pair){
      add('h4',pair[0])
      const steps=pair[1].split(/(?<=[.!?])\s+(?=[A-Z0-9])/)
      button(steps.length>1?'Reveal next step':'Reveal reasoning',e=>{
       const line=add('p',steps.shift());pipHelp.matrices(line)
       if(!steps.length)e.target.remove();else body.append(e.target)
      })
     }else{
      const cue=section.querySelector('[data-cue][data-solution]')
      const points=[...new Set([fact,ideas[1],cue?.dataset.solution].filter(Boolean))]
      add('h4',cue?.dataset.cue||'How would you explain '+localTitle+' to a classmate?')
      add('p','Start with the rule below. Try to predict the answer before revealing the reasoning.')
      add('p',points.shift())
      if(points.length)button('Reveal next point',e=>{pipHelp.matrices(add('p',points.shift()));if(points.length)body.append(e.target);else e.target.remove()})
      else button('Try from memory',()=>draw(2))
     }
    }else if(stage===2&&pair&&pairsHere.length>1)written(...pair)
    else if(stage===2)written('Explain the main idea without looking back. What detail matters when applying it?',ideas[1]||fact)
    else{
     const application=[...section.querySelectorAll('button.learn65')].find(b=>b.textContent.startsWith('Exam application'))
     if(application&&application.textContent.startsWith('Exam application'))button('Open section exam questions',()=>application.click())
     else written('Explain this topic to a classmate. Use the key rule and support it with a relevant detail.',[fact,ideas[1]].filter(Boolean).join(' '))
    }
    if(stage<3)button('Next · '+stages[stage+1],()=>draw(stage+1)).className='primary'
    button('Switch to full week practice',()=>open(x,null,id))
    pipHelp.matrices(body);box.scrollTop=0;return
   }
  }
  if(section&&!relevant){
   add('h3',localTitle)
   const source=section.cloneNode(true)
   source.querySelectorAll('script,style,button,nav,.rail64,.recall64,select').forEach(el=>el.remove())
   written('Reconstruct the method from memory. Which step determines the result?',source.textContent.trim().slice(0,650))
   button('Switch to full week practice',()=>open(x,null,id));return
  }
  const example=window.practice65.numeric(id,stage===2?5:stage===1?2:0)
  if(sentence&&stage===0&&localTitle&&!/start here|weekly review|practice exam/i.test(localTitle)){
   add('h4','From this section · '+localTitle)
   add('p',sentence)
  }

  if(stage===0&&!section){
   add('h3','This week · '+title);add('p',s[1])
   add('h4','Spot the clue')
   const path=add('div','');path.className='path65'
   let state=0
   function paint(){
    path.replaceChildren()
    for(const text of [state?b:a,'↓',state?right:left]){
     const node=document.createElement('strong');node.textContent=text;path.append(node)
    }
   }
   paint()
   button('Change one detail',()=>{state=1-state;paint()})
   add('p',why)
   if([0,2,11,21,26,30].includes(id)){
    const slope=id===2||id===0,filter=id===11
    const label=add('label',slope?'Change the slope · points per hour':filter?'Change the middle pixel':'Change the assistant’s permissions')
    const slider=add('input','');slider.type='range';slider.min=filter?10:0;slider.max=slope?10:filter?250:2;slider.step=slope?0.5:1;slider.value=slope?7.5:filter?130:0
    label.htmlFor=slider.id='var65'
    const diagram=add('div',''),out=add('p','')
    slider.oninput=()=>{
     const v=+slider.value
     if(slope){
      diagram.innerHTML='<svg viewBox="0 0 280 105" aria-label="Predicted score against study hours" role="img"><path d="M20 4V85H265" fill="none" stroke="currentColor"/><path d="M20 80L250 '+(80-7*v)+'" stroke="var(--accent65)" stroke-width="3"/><circle cx="158" cy="'+(80-4.2*v)+'" r="4" fill="currentColor"/><text x="16" y="101" fill="currentColor" font-size="11">0 h</text><text x="149" y="101" fill="currentColor" font-size="11">3 h</text><text x="238" y="101" fill="currentColor" font-size="11">5 h</text></svg>'
      out.textContent='At 3 hours, ŷ = 41.5 + '+v+' × 3 = '+(41.5+v*3)+' points. The starting score stays fixed. Only the tilt changes.'
     }else if(filter){
      diagram.innerHTML=[10,v,10].map(n=>'<span style="background:rgb('+[n,n,n].join(',')+');color:'+(n>125?'black':'white')+'">'+n+'</span>').join('')
      out.textContent='Mean = (10 + '+v+' + 10) ÷ 3 ≈ '+((20+v)/3).toFixed(2)+'. The median stays 10 because two pixels still have that value.'
     }else{
      diagram.textContent=['Draft → human decides','Proposal → approval gate → action','Proposal → immediate action'][v]
      out.textContent=['Review the content before anyone sends it.','Check who can reject the proposal and whether they have enough time.','A mistake can now take effect before review. Limit permissions and plan how to reverse harm.'][v]
     }
    };slider.oninput()
   }
   link()
  }
  if(stage===1&&!section){
   add('h4','Choose the method · '+title);add('h3',b)
   const feedback=add('p','Which answer fits?')
   for(const option of (id%2?[left,right]:[right,left]))button(option,()=>{
    feedback.textContent=option===right?'Correct. '+why:left+' fits “'+a+'”. Here the clue has changed. '+why
   })
  }
  if(example&&stage<3){
   const [problem,steps]=example
   add('h4',stage===0?'Worked calculation':'New numbers · round only at the end')
   add('p',problem)
   const outputs=[10,12,14,16].includes(id)?[0,steps.length-1]:[steps.length-1]
   const render=([name,reason,eq,n],i)=>{
    add('b','Step '+(i+1)+' · '+name)
    add('p',reason+' '+eq+(n===+n.toFixed(2)?' = ':' ≈ ')+(+n.toFixed(2)))
   }
   if(stage===0)steps.forEach(render)
   else{
    const fields=outputs.map(i=>{
     const [name,,,answer]=steps[i]
     const label=add('label','Final answer · '+name)
     const input=document.createElement('input')
     input.inputMode='decimal'
     input.placeholder='Round to 2 decimal places if needed'
     label.append(input)
     return {input,answer,name}
    })
    const note=add('p','')
    note.setAttribute('role','status')
    const check=button('Check final answer'+(fields.length>1?'s':''),()=>{
     for(const {input,answer,name} of fields){
      const value=input.value.trim().replace('−','-').replace(',','.')
      if(!value||!Number.isFinite(+value)){
       note.textContent='Enter a number for '+name+'.'
       input.focus();return
      }
      if(Math.abs(+value-answer)>.00500001){
       note.textContent='Check '+name.toLowerCase()+'. Try again or reveal the working.'
       input.focus();return
      }
     }
     note.textContent='Correct. You can review the working below.'
    })
    for(const {input} of fields){
     input.oninput=()=>note.textContent=''
     input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();check.click()}}
    }
    let shown=0
    const reveal=button('Reveal step 1 of '+steps.length,()=>{
     if(shown>=steps.length)return
     render(steps[shown],shown)
     shown++
     if(shown===steps.length)reveal.remove()
     else{
      reveal.textContent='Reveal step '+(shown+1)+' of '+steps.length
      body.append(reveal)
     }
    })
    reveal.style.display='block'
    reveal.style.marginBlock='.65rem'
   }
  }else if(stage===1)written('Why does changing the facts from “'+a+'” to “'+b+'” change your assessment?',why,'Identify the changed fact, explain the consequence and suggest a check.')
  else if(stage===2)written(...independent[id-21])
  if(stage===3){
   add('p',['Identify what is being predicted. Support each claim with a detail from the data and explain what it lets you conclude.','Describe the visual evidence, explain how the method uses it and say where the method could fail.','Name the affected person, apply the relevant principle to a fact and justify a practical response.'][x.m])
   const [question,...points]=window.practice65.paper(id)
   add('small','3 practice marks · suggested criteria')
   written(question,points.join(' '))
   const rubric=add('details','')
   rubric.innerHTML='<summary>Mark your response</summary>'+points.map((t,i)=>'<p><b>1 mark</b> · '+esc(t)+'</p>').join('')+'<small>For a longer answer, explain a limitation and how it changes your recommendation. These marks are illustrative.</small>'
  }
  if(stage===0&&!section){
   if(!example){add('h4','Worked case');add('b',s[4]);add('p',s[5])}
   add('h4','Remember');add('p',s[2])
  }
  if(stage<3)button('Next · '+stages[stage+1],()=>draw(stage+1)).className='primary'
  box.scrollTop=0
 }
 draw(0)
}
const independent=[
 ['A bot cancels an appointment on a misunderstood message. Who should prevent a repeat and how?','The service owner controls the booking workflow. Require explicit confirmation before cancellation and offer a rapid way to restore the booking.'],
 null,
 ['A tenant receives a rejection with a detailed explanation but no contact route. What is still missing?','Reasons help the tenant spot an error. A named reviewer who can correct the record and reconsider the decision makes the explanation actionable.'],
 ['A school publishes scores by postcode, age and subject. One row describes just one pupil. Why is this risky?','Someone who knows the pupil could link that combination to the score. Combine small groups or suppress the row, then check whether other tables still reveal it.'],
 ['A generated poster reproduces an unusual arrangement of figures. What would you investigate before concluding infringement?','Compare the particular expressive details, investigate possible access and copying, then check the applicable rights, permissions and exceptions. Similarity alone cannot settle these questions.'],
 ['A hypothetical rule requires effective human override. A reviewer receives a report the day after the action. Assess the control.','A later report can support an audit but cannot stop the original action. Provide timely alerts, authority to pause and a tested intervention process.'],
 ['A vendor changes how long it retains customer prompts. Can the old approval be relied on without review?','Recheck the approval assumptions against the new retention period. Pause affected uploads until the owner verifies purpose, deletion and access controls.'],
 ['Rewrite “be careful with automated decisions” as a control that can be tested.','Before issuing a refusal, the case officer must inspect the evidence, record reasons and sign off. Audit a sample of refusal logs against source records.']
]
return {open}
})()
