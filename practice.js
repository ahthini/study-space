
;(()=>{
const room=document.querySelector('#lab44'),q=s=>room.querySelector(s),btn=document.querySelector('#launch44')
const papers=[["A spam filter scores 99% on messages it trained on. Design a fair comparison with the old filter.", "Training accuracy may reward memorisation.", "Keep a representative labelled set out of training and tuning.", "Compare both filters on the same set using a preselected metric, such as recall at a fixed false-alarm rate. Report accuracy alongside class-specific errors if spam is uncommon."], ["A classifier using raw Euclidean distance compares annual income in pounds and age in years. Explain a problem and a safe fix.", "Large numerical income gaps can dominate Euclidean distance.", "Subtract each training mean and divide by the corresponding training standard deviation. Drop constant features to avoid division by zero.", "Apply those same constants to test data to avoid leaking test information."], ["A fitted line predicts score = 41.5 + 7.5 \u00d7 hours for 1\u20135 hours. Explain the slope and a limitation of predicting at 12 hours.", "Each extra hour is associated with 7.5 more predicted score points.", "This association alone cannot establish causation.", "Twelve hours is outside the observed range and the linear pattern might break down."], ["A screening test flags scores at or above a threshold. With scores fixed, how could lowering that threshold reduce costly misses, and how would you evaluate the trade-off?", "Previously flagged cases stay positive. Any missed positives between the new and old thresholds are now caught.", "Recall cannot decrease on fixed scores, but false positives can rise.", "Compare the costs of misses and false alarms on validation data."], ["A single outlier changes a hard-margin SVM dramatically. Justify a soft margin and choose its penalty.", "The hard margin requires correct separation and can be sensitive to an outlier.", "A soft margin allows violations, balancing margin width against their cost.", "Choose the penalty on validation data. A larger C penalises violations more heavily."], ["A tree fits training data perfectly but fails on new cases. Suggest two remedies and a fair check.", "Deep branches may be fitting noise.", "Limit depth or increase the minimum leaf size.", "Average diverse trees in a random forest and compare alternatives on held-out data."], ["Why can a stack of linear layers struggle with XOR even with a bias at each layer?", "Composing affine maps gives another affine map.", "One straight decision boundary cannot separate opposite corners from the others.", "A hidden nonlinear activation such as ReLU lets the network combine multiple regions."], ["A hospital splits scans randomly and then reports unusually high accuracy. Audit its pipeline.", "Scans from one patient can leak across splits.", "Group by patient before fitting preprocessing or augmenting training scans.", "Evaluate once on untouched patients to measure generalisation."], ["A photo may contain several diseases simultaneously. Choose outputs, loss and a decision rule.", "Each disease needs its own score because labels can coexist.", "Use a separate sigmoid and binary cross-entropy loss for each label. The probabilities need not sum to one.", "Choose per-label thresholds using validation costs."], ["A team reports that its clusters are true diagnoses. Critique this claim and propose a test.", "Clustering groups similar examples without diagnosis labels.", "Groups might reflect scanner differences rather than disease.", "Compare assignments against independently verified diagnoses and check stability across sites."], ["A robot stores a landmark as a position and a movement as a vector. The positive x-axis points right. If only the origin moves three units right and the axes stay parallel, how do the position and displacement coordinates change?", "Subtract three from the landmark’s x coordinate. Its other coordinates stay the same.", "A displacement subtracts two positions so the origin shift cancels.", "Moving the landmark itself right would instead increase x in the original frame."], ["A photograph contains isolated bright specks. Compare median and mean filtering near edges.", "An isolated extreme value pulls the mean upward.", "The median selects the middle ordered intensity and resists sparse outliers.", "A large window can still erase narrow features, so compare edge retention."], ["An eigenmodel discards small eigenvalues. Explain the benefit and a possible classification failure.", "The retained directions capture most training variance.", "Fewer coordinates can reduce noise and storage.", "A low-variance direction might separate classes, so validate classification as well as reconstruction."], ["Many brick corners match across unrelated buildings. How would you reject misleading matches?", "Repeated texture makes local descriptors ambiguous.", "Reject uncertain matches when the two nearest descriptor distances are similar.", "Check that remaining correspondences agree with a plausible geometric transform."], ["Two objects have equal area. How can a shape descriptor distinguish them despite a change of scale?", "Area alone cannot distinguish their boundaries.", "Use circularity, four times pi times area divided by squared perimeter.", "Under uniform scaling both area and squared perimeter gain the same factor, but different shapes can still share circularity."], ["A runner vanishes behind a pillar. Explain how a tracker should respond.", "Predict from the previous position and velocity.", "Without a measurement the uncertainty typically grows.", "When detections return, check compatibility with the prediction before updating."], ["Why use a convolution instead of a separate set of weights at each image location?", "Nearby pixels form local patterns.", "Sharing a kernel allows the same pattern to be detected across positions.", "Sharing reduces parameter count but does not guarantee translation-invariant classification."], ["Some matches are wrong, but enough correct matches support one dominant transform. How can RANSAC estimate it?", "Try different minimal, nondegenerate samples. An all-inlier sample can yield a good candidate even when other matches are wrong.", "Count matches with reprojection errors below a tolerance.", "Refit using the strongest inlier set, recognising that many outliers require more trials."], ["A model predicts background everywhere and achieves 99% pixel accuracy. Diagnose its performance on small lesions.", "Background dominates the image.", "The model misses every lesion so foreground recall is zero when lesions exist.", "Measure foreground IoU or Dice to expose poor overlap."], ["A small nearby object looks the same size as a large distant one. Explain why and suggest extra evidence.", "Projected size depends on physical size divided by depth for fixed focal length.", "Scaling both by the same factor leaves the projection unchanged.", "A calibrated stereo pair with known baseline can supply depth through disparity."], ["Why is distant stereo depth unstable even with calibrated cameras?", "Depth is inversely proportional to disparity for rectified cameras.", "A one-pixel error is a large fraction of a small disparity.", "A wider baseline can improve depth precision but can make correspondence harder."], ["A university chatbot withdraws a student without confirmation. Identify the failure and propose a safeguard.", "The integration gives the chatbot authority to change records.", "An ambiguous request can cause a harmful withdrawal.", "Require explicit confirmation and a logged reversal route owned by the university."], ["Two groups have equal approval rates but different appeal success rates. Evaluate the fairness claim.", "Equal approval rates address one measure only.", "Different appeal outcomes could reflect initial errors or unequal access to appeals.", "Compare error rates and access barriers before drawing a conclusion."], ["Explain to a rejected applicant why a convincing chatbot explanation may be unreliable.", "A fluent explanation may be generated separately from the decision.", "For example it might blame income although the recorded reason was missing evidence.", "Ask for the recorded reasons and a route to correct errors."], ["A company removes names from running routes before sharing them. Assess the remaining risk.", "A distinctive route may still identify a runner.", "Repeated start points can reveal a home when combined with other information.", "Reduce precision and restrict access, then assess remaining identification risk."], ["An illustrator recognises their style in an AI image. Explain what else you would investigate.", "Resemblance in style alone does not establish copying of protected expression.", "Compare concrete expressive elements with the identified original work.", "Investigate sources and permissions separately from the output comparison."], ["A supplied rule requires human oversight for recruitment ranking. A college repurposes a writing tool to rank applicants. Apply the rule.", "The actual use is recruitment ranking despite the product name.", "A reviewer should be able to inspect evidence and challenge rankings.", "Give the reviewer authority to override errors and record decisions."], ["An approved assistant receives confidential interviews. Approval covers public material only. Advise the researcher.", "Approval is limited to public inputs.", "Interview details could identify participants or disclose sensitive facts.", "Stop uploads, report the exposure through the appropriate channel and use an authorised workflow."], ["A policy states \u201cUse AI responsibly. Managers should check outputs where appropriate.\u201d Critique and rewrite it.", "The policy recognises oversight but leaves triggers unclear.", "A harmful decision could proceed without anyone checking the evidence.", "Require a named manager to verify evidence and record approval before any adverse decision, escalating uncertainty."], ["A bank blocks suspect payments automatically. Explain the trade-off and propose a control.", "Blocking can prevent losses from fraud.", "False positives can stop customers paying for essentials.", "Offer rapid human review and monitor delays and errors across customer groups."]]
papers.push(
 ['A purchasing agent meets its spending target by delaying essential orders. Explain the failure and propose a control.','Spend is a proxy for efficient purchasing and omits timely delivery.','Delaying an order improves the score while harming service.','Require approval for delays to essential orders and check late deliveries.'],
 ['A policy lets staff use an approved assistant for any task. It was tested only on public leaflets. Critique the rule.','The approval covers one purpose and data class.','A worker could paste a confidential case file into an unsuitable tool.','Restrict the approval to public drafts and require a named owner to review new uses before access.']
)
function generate(id,n){
 const a=2+n,b=a+3,c=a*2
 const rate=(hit,miss,unit)=>[['Total '+unit,'Add the two mutually exclusive groups to find the denominator.',hit+'+'+miss,hit+miss],['Percentage','Divide the part by the whole and multiply by 100.',hit+' ÷ '+(hit+miss)+' × 100',100*hit/(hit+miss)]]
 switch(id){
 case 30:return ['A design stage falls from '+(a+4)+' days to '+a+' days. Testing still takes 4 days. Find the percentage saving for the whole cycle.',[
 ['Baseline','Include the original design time and the fixed testing stage.',(a+4)+' + 4',a+8],
 ['Days saved','Only design changed. Subtract the new design time from the original.',(a+4)+' − '+a,4],
 ['Saving (%)','Divide the days saved by the original whole cycle and multiply by 100.','4 ÷ '+(a+8)+' × 100',400/(a+8)]]]
 case 31:return ['Of 20 urgent cases in group A, '+a+' were missed. Of 40 urgent cases in group B, 2 were missed. Find the missed-rate gap A minus B in percentage points.',[
 ['Group A (%)','Use all truly urgent A cases as the denominator.',a+' ÷ 20 × 100',a*5],
 ['Group B (%)','Use the corresponding B denominator.','2 ÷ 40 × 100',5],
 ['Gap','Subtract the percentages. A positive answer means A has more misses per 100 urgent cases.',(a*5)+' − 5',a*5-5]]]

 case 0:return ['A test set contains '+(a*10)+' correct and 5 incorrect predictions. Find accuracy (%).',rate(a*10,5,'predictions')]
 case 12:return ['Two images have feature vectors (0, 0) and ('+a+', 3). A matcher rejects distances above 5. Calculate the squared Euclidean distance and the squared threshold to compare them without a square root.',[
 ['Squared distance','Add the squared differences of corresponding features.',a+'² + 3²',a*a+9],
 ['Squared threshold','Square both sides because distances are non-negative. Reject only when the first result exceeds this value.','5²',25]]]
 case 1:return ['Find the Euclidean distance between (1, 2) and ('+(a+1)+', 5).',[
 ['Squared horizontal gap','Subtract the x coordinates and square to remove direction.','('+(a+1)+' − 1)²',a*a],
 ['Squared vertical gap','Subtract the y coordinates and square the difference.','(5 − 2)²',9],
 ['Squared distance','Add the two squared gaps by Pythagoras.',a*a+' + 9',a*a+9],
 ['Distance','Take the square root to return to the original units.','√('+ (a*a+9)+')',Math.sqrt(a*a+9)]]]
 case 2:return ['Fit a least-squares line to (1, 5), (2, '+(6+a)+'), (3, '+(5+c)+'). Predict y at x = 4.',[
 ['Mean score','Average the three y values. The mean of x is 2.','(5 + '+(6+a)+' + '+(5+c)+') ÷ 3',a+16/3],
 ['Sum of paired gaps','The x gaps are −1, 0, 1. Multiply by each corresponding y gap. The two mean terms cancel.','−5 + '+(5+c),c],
 ['Slope','Divide the previous sum by the sum of squared x gaps to get points per unit of x.',c+' ÷ (1 + 0 + 1)',a],
 ['Prediction','The fitted line passes through the means. Move two x units from the centre using the slope.','('+ (16+3*a)+' ÷ 3) + 2 × '+a,3*a+16/3]]]
 case 3:return ['A logistic model has intercept −2 and coefficient 0.5. For x = '+a+', find the probability (%).',[
 ['Log odds z','Combine the baseline and weighted input.','−2 + 0.5 × '+a,a/2-2],
 ['Probability (%)','The sigmoid maps log odds to a probability. The exponential uses base e.','100 ÷ (1 + exp(−('+ (a/2-2)+')))',100/(1+Math.exp(2-a/2))]]]
 case 4:return ['For a linear SVM, w = (2, −1), x = ('+a+', 3), bias = −1. Find the signed decision score.',[['Dot product','Multiply matching coordinates and add.','2 × '+a+' − 3',c-3],['Decision score','Add the bias. Positive and negative scores lie on opposite sides of the boundary. Zero lies on it.',(c-3)+' − 1',c-4]]]
 case 5:return ['A tree split sends '+a+' samples to a leaf with MSE 4 and 3 samples to a leaf with MSE 1. Find combined MSE.',[['Total squared error','Each mean must be multiplied by its sample count to recover its total.',a+' × 4 + 3 × 1',4*a+3],['Mean squared error','Divide by the number of samples across both leaves.',(4*a+3)+' ÷ '+b,(4*a+3)/b]]]
 case 6:return ['Weight = 4, loss gradient = '+a+', learning rate = 0.1. Find the weight after one gradient descent step.',[['Step size','Scale the gradient by the learning rate.','0.1 × '+a,a/10],['New weight','Subtract the step to move down the local slope.','4 − '+a/10,4-a/10]]]
 case 7:return ['Train on '+(a*32+7)+' samples with batches of 32. Keep the final partial batch. How many updates in 3 epochs with one update per batch?',[['Batches per epoch','Round up because the last seven samples need a batch.','ceil('+(a*32+7)+' ÷ 32)',a+1],['Updates','Each epoch processes every batch once.',(a+1)+' × 3',3*(a+1)]]]
 case 22:return ['A screening tool flags '+c+' of the '+(c+4)+' people who need support. What percentage of people who need support does it miss? Use missed cases divided by all people needing support, times 100.',[
 ['Missed cases','Subtract those flagged from the group who needed help.',(c+4)+' − '+c,4],
 ['Miss rate (%)','Count everyone who needed support in the denominator, including the missed cases.','4 ÷ '+(c+4)+' × 100',400/(c+4)]]]
 case 8:return ['Of actual positives, '+c+' were detected and 4 missed. Find recall (%).',rate(c,4,'actual positives')]
 case 9:return ['One cluster contains 1 and '+(1+c)+'. Find its contribution to the k-means sum of squared distances at its mean.',[['Centroid','The arithmetic mean minimises squared distances.','(1 + '+(1+c)+') ÷ 2',a+1],['Squared error sum','Both points are equally far from the centre. Square each distance before adding.',a+'² + '+a+'²',2*a*a]]]
 case 10:return ['A landmark is at ('+b+', 4). The origin shifts right 3 and up 2. Find its new x coordinate and squared distance from the new origin.',[['New x','Subtract the origin movement because the point stayed still.',b+' − 3',a],['Squared distance','New y is 4 − 2 = 2. Add the squared coordinates.',a+'² + 2²',a*a+4]]]
 case 11:return ['A three-pixel window reads 10, '+(10+3*a)+', 10. How far above the median is its mean?',[['Mean intensity','Share the total equally across all three pixels.','(10 + '+(10+3*a)+' + 10) ÷ 3',10+a],['Mean minus median','The middle value after sorting is 10. Subtract it to measure sensitivity to the bright pixel.',(10+a)+' − 10',a]]]
 case 13:return ['The first '+b+' search results include '+a+' relevant images. Find precision (%).',rate(a,3,'retrieved images (three irrelevant)')]
 case 14:return ['A shape has area '+b+' and perimeter '+(2*b)+'. Enlarge lengths by '+a+'. Find new perimeter and area.',[['Perimeter','The boundary is a length.',2*b+' × '+a,2*b*a],['Area','Both width and height scale, so use the factor twice.',b+' × '+a+'²',b*a*a]]]
 case 15:return ['A point moves from x = 2 to x = '+(2+c)+' pixels in 2 seconds. Predict x after another 3 seconds at constant velocity.',[['Velocity (pixels per second)','Divide the change in position by elapsed time.',c+' ÷ 2',a],['Predicted x','Add three seconds of displacement to the latest position.',(2+c)+' + 3 × '+a,2+5*a]]]
 case 16:return ['An RGB image has side '+(a+5)+'. Apply '+a+' filters of size 3 × 3 at stride 1 without padding. Find output width and total trainable parameters including one bias per filter.',[['Output width','Count valid horizontal starting positions.',(a+5)+' − 3 + 1',a+3],['Parameters per filter','Each filter spans all three channels and has a bias.','3 × 3 × 3 + 1',28],['All parameters','Weights are shared across positions. Count the filters once.','28 × '+a,28*a]]]
 case 17:return ['An independent RANSAC draw has inlier probability '+a/10+'. A sample needs two independent inliers. Find the chance (%) of at least one all-inlier sample in two independent trials.',[['Single trial probability (0–1)','Both draws must be inliers.',a/10+'²',a*a/100],['Success (%)','Subtract the probability of failing both trials from one.','100 × (1 − (1 − '+a*a/100+')²)',100*(1-(1-a*a/100)**2)]]]
 case 18:return ['A mask has '+c+' shared pixels, 3 prediction-only pixels and 4 reference-only pixels. Find IoU (%).',[['Union','Count shared pixels only once.',c+' + 3 + 4',c+7],['IoU (%)','Divide overlap by the entire covered region.',c+' ÷ '+(c+7)+' × 100',100*c/(c+7)]]]
 case 20:return ['A calibration target is '+a+' m away. Rectified cameras have a 0.2 m baseline and a focal length of 600 pixels. Using disparity = focal length × baseline ÷ depth, what horizontal shift should you expect?',[
 ['Scale (pixel metres)','Multiply focal length in pixels by the baseline in metres.','600 × 0.2',120],
 ['Expected disparity (pixels)','Divide by depth in metres. More distant points shift less between views.','120 ÷ '+a,120/a]]]
 case 19:return ['Rectified stereo cameras have focal length 600 px and baseline 0.2 m. A point has left x = 100 and right x = '+(100-c)+'. Find depth in metres.',[['Disparity (px)','Measure the horizontal difference between matching points.','100 − '+(100-c),c],['Depth (m)','Similar triangles give focal length times baseline divided by disparity. Pixel units cancel.','600 × 0.2 ÷ '+c,120/c]]]
 case 29:return ['A fraud system wrongly blocks '+a+' payments at £3 each and misses 2 frauds at £40 each. Find total cost (£).',[['False alarm cost','Multiply the number of wrongful blocks by the cost per block.',a+' × 3',3*a],['Total cost','Add the loss for the two missed frauds.',3*a+' + 2 × 40',3*a+80]]]
 }
}

window.practice65={numeric:generate,paper:id=>papers[id]}
const topics=papers.map((_,i)=>{const m=i<10?0:i<21?1:2,r=i-[0,10,21][m];return {m,r,label:names[m]+' · '+data[m][2][r][0]}})
const bank=topics.flatMap((_,i)=>['W',...(generate(i,1)?['N']:[])].map(k=>k+i)).filter(k=>profile.modules.includes(topics[+k.slice(1)].m))
const topic=k=>topics[+k.slice(1)],key=k=>'@lab44/'+k,read=k=>JSON.parse(localStorage.getItem(key(k))||'{}')
const day44=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
const due44=k=>read(k).due<=day44(),round=x=>+x.toFixed(2)
const update=()=>btn.textContent='Practice Room'+(bank.some(due44)?' · '+bank.filter(due44).length+' due':'')
let filter44='all',mode='guided',queue=[],pos=0,correct=0,current,version=0,initial
function paint(html){
 version++
 room.innerHTML='<div class="bar44"><b style="flex:1">Practice Room</b><button id="home44">Topics</button><button id="exit44">Close</button></div>'+html
 study97.calculator(room)
 q('#exit44').onclick=()=>room.close();q('#home44').onclick=home;room.scrollTop=0
}
function open44(filter){filter44=filter;home();room.showModal()}
btn.onclick=()=>open44('all')
window.classMix=ids=>{
 const choices=bank.filter(k=>ids.includes(+k.slice(1)))
 if(!choices.length)return open44('all')
 queue=[]
 while(queue.length<5&&choices.length)queue.push(choices.splice(Math.floor(Math.random()*choices.length),1)[0])
 mode='solo';pos=correct=0;show();room.showModal()
}
window.exam64=(m,id)=>{
 const list=bank.filter(k=>topic(k).m===m&&(id===null||+k.slice(1)===id))
 if(!list.length)return notify('No exam questions for this workbook yet.')
 for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
 queue=list.slice(0,5);mode='exam';pos=correct=0;show();room.showModal()
}
window.practiceTopic=k=>{if(!bank.includes(k))return open44('all');queue=[k];mode='solo';pos=correct=0;show();room.showModal()}
function pool(){return bank.filter(k=>filter44==='all'||filter44==='m'+topic(k).m||filter44===k.slice(1))}
function home(){
 const p=pool(),count=f=>p.filter(f).length
 paint('<h2>What would you like to practise?</h2><select aria-label="Choose topic" id="scope44">'+[['all','My modules'],...names.map((n,i)=>['m'+i,n+' · all weeks']),...topics.map((t,i)=>[String(i),t.label])].filter(([v])=>v==='all'||profile.modules.includes(v.startsWith('m')?+v.slice(1):topics[+v].m)).map(([v,n])=>'<option value="'+v+'" '+(v===filter44?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select><section><small>Recall schedule</small><div class="bar44"><button class="primary" id="due44">Due today · '+count(due44)+'</button><button id="wrong44">Mistakes · '+count(k=>read(k).miss)+'</button><button id="new44">Unseen · '+count(k=>!read(k).tries)+'</button></div><p>Review after 1, 3, 7 and 14 days. Missed and guided answers return tomorrow. Clear a mistake by answering correctly without hints on a later day. These are extra drills and do not change your timetable or XP.</p></section><section><small>Maths Lab</small><select id="mode44" aria-label="Level of support">'+['Worked example','Guided steps','Independent calculation','Exam conditions · timed'].map((n,i)=>'<option value="'+['watch','guided','solo','exam'][i]+'">'+n+'</option>').join('')+'</select><div class="bar44"><button id="num44" class="primary">Calculations</button><button id="write44">Written answers</button><button id="mix44">Mixed practice</button></div><p>Up to five questions per round. Choose a week to focus on one topic. Exam mode times each answer and hides help until submission.</p><output></output></section><section><small>Interactive diagrams</small><div class="bar44">'+['Fit a line','Slide a filter','Change a threshold'].map((x,i)=>!profile.modules.includes(i)?'':'<button data-plot="'+i+'">'+x+'</button>').join('')+'</div></section>')
 const history=p.filter(k=>read(k).tries).sort((a,b)=>read(a).due-read(b).due)
 if(history.length){
 const panel=document.createElement('section')
 panel.innerHTML='<h2>Review calendar and scores · '+history.length+'</h2>'
 history.forEach(k=>{
 const b=document.createElement('button'),r=read(k)
 b.textContent=new Date(r.due*86400000).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'})+' · '+topic(k).label+(k[0]==='N'?' · Maths':' · Written '+r.marks+'/3')+(r.miss?' · Revisit':'')
 b.onclick=()=>{queue=[k];pos=correct=0;show()}
 panel.append(b)
 })
 q('#due44').parentNode.after(panel)
 }
 q('#mode44').value=mode;q('#mode44').onchange=e=>mode=e.target.value
 q('#scope44').onchange=e=>{filter44=e.target.value;home()}
 room.querySelectorAll('[data-plot]').forEach(b=>b.onclick=()=>plot(+b.dataset.plot))
 for(const [id,f] of Object.entries({due:due44,wrong:k=>read(k).miss,new:k=>!read(k).tries,num:k=>k[0]==='N',write:k=>k[0]==='W',mix:()=>true})){
 q('#'+id+'44').onclick=()=>{
 queue=p.filter(f)
 if(!queue.length){q('output').textContent=id==='num'?'This topic has written practice. Try Ethics Week 2, 9, 10 or 11 for calculations.':'Nothing here yet. Try another topic or mixed practice.';return}
 for(let i=queue.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[queue[i],queue[j]]=[queue[j],queue[i]]}
 if(id==='due')queue.sort((a,b)=>read(a).due-read(b).due)
 queue=queue.slice(0,5);pos=correct=0;show()
 }}
}
function plot(i){
 paint('<h2>'+['Which slope fits best?','What does the filter see?','Who gets flagged?'][i]+'</h2><p>'+['Each dot is a score. The gold segments show how far predictions miss. Can you minimise the mean squared error?','Move the three-pixel window. Compare the mean with the median when a bright speck enters.','Each dot is a payment. Gold means fraud, mint means genuine. Scores at or above the line are flagged.'][i]+'</p><svg viewBox="0 0 320 175" role="img" aria-label="Interactive example"></svg><label>'+['Slope in points per hour','Window position','Threshold (%)'][i]+'<input type=range style="width:100%" min="'+[0,1,0][i]+'" max="'+[15,5,100][i]+'" step="'+[.5,1,5][i]+'" value="'+[4,1,60][i]+'"></label><output aria-live=polite></output><details><summary>Why does this happen?</summary>'+['Holding the line through the mean (3, 64), a slope of 7.5 minimises the average squared vertical error. Points far from 3 hours move most when you tilt the line.','The mean shares one large value across the window. The median uses the middle value after sorting, so one outlier has little influence.','Lower thresholds catch more potential fraud but can also block genuine payments. Decide how costly each type of mistake is before choosing.'][i]+'</details>')
 const range=q('input'),mint='#8cebd5',gold='#ffd17d'
 range.oninput=()=>{
 const v=+range.value,line=(x,y,u,z,col=mint)=>'<path d="M'+x+' '+y+' L'+u+' '+z+'" stroke="'+col+'" stroke-width="2"/>',dot=(x,y,c)=>'<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+c+'"/>',label=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="white" font-size="11">'+t+'</text>'
 let svg='',out=''
 if(i===0){
 let err=0;svg=line(40,85+4*v,280,85-4*v)
 ;[50,55,65,70,80].forEach((y,j)=>{let x=40+j*60,p=64+(j-2)*v;err+=(y-p)**2;svg+=line(x,85-2*(p-64),x,85-2*(y-64),gold)+dot(x,85-2*(y-64),mint)+label(x,163,j+1+' h')+label(x,72-2*(y-64),y)})
 out='Slope '+v+' · MSE '+round(err/5)+' points²'
 }else if(i===1){
 const arr=[10,10,10,220,10,10,10],win=arr.slice(v-1,v+2)
 arr.forEach((x,j)=>svg+='<rect x="'+(8+44*j)+'" y="50" width="40" height="48" fill="rgb('+[x,x,x]+')"/>'+label(28+44*j,122,x))
 svg+='<rect x="'+(6+44*(v-1))+'" y="46" width="132" height="56" fill="none" stroke="'+mint+'" stroke-width="3"/>'
 out='Window '+v+' · Mean '+win.reduce((s,x)=>s+x,0)/3+' · Median 10'
 }else{
 let fp=0,hit=0
 ;[10,25,35,45,55,70,80,95].forEach((s,j)=>{let bad=[2,5,7].includes(j);if(s>=v)bad?hit++:fp++;svg+=dot(20+s*2.8,bad?54:112,bad?gold:mint)+label(20+s*2.8,bad?40:136,s)})
 svg+=line(20+v*2.8,15,20+v*2.8,150,'white')
 out=v+'% · Caught '+hit+'/3 frauds · Missed '+(3-hit)+' · Wrongly blocked '+fp+'/5 genuine'
 }
 q('svg').innerHTML=svg;q('output').textContent=out
 };range.oninput()
}
function show(seed){
 const k=queue[pos],id=+k.slice(1),old=read(k),n=seed??(old.miss?old.n:old.n!=null?(old.n+1)%8:Math.floor(Math.random()*8)),num=k[0]==='N'
 const [prompt,...parts]=num?generate(id,n):papers[id],steps=parts[0]
 const start=Date.now(),guided=mode==='guided',watch=num&&mode==='watch'
 let missed=false,assisted=guided&&num,finished=false,marks=null
 paint('<small>'+(mode==='exam'?'Exam mode · ':'')+esc(topic(k).label)+' · '+(pos+1)+' of '+queue.length+'</small><progress max="'+queue.length+'" value="'+pos+'"></progress><h2>'+esc(prompt)+'</h2><div id="clock44"></div><div id="answer44"></div><div id="result44" aria-live="polite"></div>')
 const here=version,body=q('#answer44'),result=q('#result44')
 if(mode==='exam'){
 const t=setInterval(()=>{if(version!==here||!room.open||finished)return clearInterval(t);q('#clock44').textContent='Elapsed · '+Math.floor((Date.now()-start)/1000)+' seconds'},500)
 }
 function done(ok){
 if(finished)return
 finished=true
 if(!watch){
 const state=read(k),repeat=state.last===day44(),stage=ok&&!assisted?(repeat?state.stage:Math.min(4,(state.stage||0)+1)):0,days=[1,1,3,7,14][stage]
 const deadline=Date.parse(profile.dates[topic(k).m])/86400000
 const next=deadline>day44()+1?Math.min(day44()+days,deadline-1):day44()+days
 localStorage.setItem(key(k),JSON.stringify({stage,n,marks,last:day44(),tries:(state.tries||0)+1,miss:!ok||((repeat||assisted)&&!!state.miss),due:next}))
 learning66.log(topic(k).m,topic(k).r,k,ok,num?'Calculation':'Written',assisted,{canonical:'lab44/'+k+(num?'/'+n:''),family:'lab44/'+k,difficulty:num?'Applied':'Challenge',verified:true,attempted:true,selfMarked:!num,source:'Practice Room'})
 if(ok)correct++
 update()
 result.innerHTML='<section><b>'+(ok?'Complete'+(assisted?' with support':''):'Saved to your mistake bank')+'</b> · Review in '+(next-day44())+' day(s)'+(mode==='exam'?' · '+Math.floor((Date.now()-start)/1000)+' seconds':'')+'</section>'
 }
 result.insertAdjacentHTML('beforeend','<div class="bar44">'+(num?'<button id="again44">'+(watch?'Try guided steps':'Practise with new numbers')+'</button>':'')+'<button class="primary" id="next44">'+(pos+1===queue.length?'Finish round':'Next question')+'</button></div>')
 if(num)q('#again44').onclick=()=>{if(watch)mode='guided';show((n+1)%8)}
 q('#next44').onclick=()=>{if(++pos<queue.length)return show();paint('<h2>Round complete</h2><p>'+queue.length+' prompts reviewed. Check your mistake bank for anything that needs another go.</p><button class="primary" id="back44">Choose another round</button>');q('#back44').onclick=home}
 }
 if(num){
 const solution=([label,why,eq,x],j)=>'<section><small>Step '+(j+1)+' · '+label+'</small><p>'+why+'</p><b>'+eq+' '+(round(x)===x?'=':'≈')+' '+round(x)+'</b></section>'
 if(watch){body.innerHTML=steps.map(solution).join('');done(false);return}
 const two=[10,12,14,16].includes(id)
 let j=two?0:steps.length-1,shown=0
 const help=document.createElement('div')
 if(guided)body.append(help)
 function step(){
 const [label,why,eq,x]=steps[j]
 body.insertAdjacentHTML('beforeend','<div id="entry44"><label>'+((two?(j===0?'Part 1 of 2':'Part 2 of 2'):'Final answer')+' · '+label)+' · round to 2 decimal places if needed<input style="width:100%" type=text inputmode="text" placeholder="Enter a number"></label><div class="bar44"><button class="primary" id="check44">Check</button>'+(mode!=='exam'?'<button id="hint44">Hint</button>':'')+'<button id="give44">Reveal solution</button></div><output></output></div>')
 const input=q('#entry44 input'),note=q('#entry44 output')
 if(guided){
 const reveal=q('#hint44')
 reveal.hidden=shown>=steps.length
 reveal.textContent='Reveal step '+(shown+1)+' of '+steps.length
 reveal.onclick=()=>{
  help.insertAdjacentHTML('beforeend',solution(steps[shown],shown))
  shown++
  if(shown===steps.length)return finish(true)
  else reveal.textContent='Reveal step '+(shown+1)+' of '+steps.length
 }
 }else if(q('#hint44'))q('#hint44').onclick=()=>{assisted=true;note.textContent=why+' '+eq}
 input.onkeydown=e=>{if(e.key==='Enter')q('#check44').click()}
 function finish(reveal){
 q('#entry44').remove()
 if(two&&j===0&&!reveal){body.insertAdjacentHTML('beforeend','<p></p>');body.lastElementChild.textContent=label+' · Your answer '+input.value;j=steps.length-1;step();return}
 else body.innerHTML=steps.map(solution).join('')
 done(!missed&&!reveal)
 }
 q('#give44').onclick=()=>finish(true)
 q('#check44').onclick=()=>{
 const raw=input.value.trim().replace('−','-'),v=(/Percentage|\(%\)/.test(label)?raw.replace(/%$/,'').trim():raw).replace(',','.')
 if(!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(v)){note.textContent='Enter a number without the units.';return}
 if(Number.isFinite(+v)&&Math.abs(+v-x)<=(Number.isInteger(x)?1e-9:.00500001))return finish(false)
 missed=true
 if(mode==='exam')return finish(false)
 note.textContent=(Math.abs(+v+x)<.005?'Check the sign. ':x&&Math.abs(+v*100-x)<.005?'Convert the proportion to a percentage. ':'Try again. ')+why
 }
 }
 step()
 }else{
 body.innerHTML='<label>Your answer · aim for 3 points<textarea rows="5" maxlength="2500"></textarea></label><small id="words44">0 words</small><div><button class="primary" id="mark44">Compare and mark</button></div><output></output>'
 const field=q('textarea')
 field.oninput=()=>q('#words44').textContent=(field.value.trim().match(/\S+/g)||[]).length+' words'
 q('#mark44').onclick=()=>{
 const answer=field.value.trim()
 if(!answer){q('output').textContent='Write your attempt first.';return}
 field.readOnly=true;q('#mark44').remove();q('output').textContent=''
 body.insertAdjacentHTML('beforeend','<section><small>Suggested model answer · self-mark</small><p>'+parts.join(' ')+'</p>Tick each distinct idea you covered. Count an equally valid, justified alternative once in place of the corresponding idea.'+parts.map(x=>'<label><input type=checkbox> '+x+'</label>').join('')+'<b id="points44">0 / 3</b><div class="bar44"><button id="save44" class="primary">Save score</button><button id="retry44">Rewrite</button></div><output id="reply44"></output></section>')
 const score=()=>room.querySelectorAll('input:checked').length
 room.querySelectorAll('input').forEach(el=>el.onchange=()=>q('#points44').textContent=score()+' / 3')
 q('#retry44').onclick=()=>{assisted=true;missed=true;field.readOnly=false;body.querySelector('section').hidden=true;field.focus();body.querySelector('section').insertAdjacentHTML('beforebegin','<button id="return44">Mark revision</button>');q('#return44').onclick=()=>{field.readOnly=true;q('#return44').remove();body.querySelector('section').hidden=false;room.querySelectorAll('input').forEach(el=>el.checked=false);q('#points44').textContent='0 / 3';q('#reply44').textContent=''}}
 q('#save44').onclick=()=>{room.querySelectorAll('input,#save44,#retry44').forEach(el=>el.disabled=true);marks=score();done(marks===3&&!missed)}

 }
 }
}
update();setInterval(update,30000)
})()
