// Each quantitative family tests evaluation, inversion, change, error diagnosis and comparison.
const examBank=(()=>{
const rows=[]
const maths=[
[
['A field trial classifies 200 samples. Each error counts once.','misclassified samples','accuracy (%)','100 − errors × 100/200',x=>100-x/2,18],
['A lab partitions a dataset into five equal folds. Each run trains on four folds.','samples per fold','training samples per run','4 × fold size',x=>4*x,36],
['A ranking model scores (x, 3) using weights (4, −2) and no bias.','first feature','score','4x − 2 × 3',x=>4*x-6,5],
['A random draw picks one of 80 equally likely records.','records labelled positive','positive probability (%)','100 × positives/80',x=>1.25*x,12],
['A fitted line predicts energy from operating time. The intercept is 12 kWh and the slope is 3 kWh per hour.','hours','predicted energy (kWh)','12 + 3 × hours',x=>12+3*x,7],
['A regression predicts 20 units. Consider only observations above 20.','observed units','squared error','(observed − 20)²',x=>(x-20)**2,24],
['A binary classifier reports odds in favour of the positive class.','positive odds (to one)','positive probability (%)','100 × odds/(1 + odds)',x=>100*x/(1+x),3],
['Exactly 50 patients have the condition. Every patient gets one binary decision.','false negatives','sensitivity (%)','100 × (50 − FN)/50',x=>100-2*x,6],
['A nearest-neighbour search compares the origin to (x, 4), with x positive.','horizontal coordinate','Euclidean distance','√(x² + 16)',x=>Math.hypot(x,4),3],
['A linear SVM uses score 3x + 4y − 5. Consider points (x, 0) on the positive side.','x coordinate','perpendicular distance','(3x − 5)/√(3² + 4²)',x=>(3*x-5)/5,5],
['A regression tree predicts the mean in a leaf containing targets 4, 8 and x.','third target','leaf prediction','(4 + 8 + x)/3',x=>(12+x)/3,9],
['An ensemble averages four regression predictions. Three trees predict 4, 7 and 9.','fourth prediction','ensemble output','(20 + fourth prediction)/4',x=>(20+x)/4,12],
['A dense layer has six outputs and one bias per output.','input features','trainable parameters','6 × (inputs + 1)',x=>6*(x+1),8],
['A ReLU unit receives x with weight 3 and bias −4. Only consider x above 2.','input','activation','max(0, 3x − 4)',x=>3*x-4,6],
['One plain SGD step begins at weight 8 with learning rate 0.05.','gradient','updated weight','8 − 0.05 × gradient',x=>8-.05*x,12],
['A training run processes 960 examples per epoch in complete batches of 32, with one update per batch.','epochs','updates','epochs × 960/32',x=>30*x,5],
['A detector flags exactly 80 cases as positive.','true positives','precision (%)','100 × TP/80',x=>1.25*x,52],
['A test set has 40 negatives and 60 positives. Specificity is fixed at 75%.','true positives','accuracy (%)','100 × (TP + 0.75 × 40)/100',x=>x+30,35],
['A one-dimensional K-means cluster contains 2, 6 and x. Membership stays fixed during the update.','third coordinate','updated centre','(2 + 6 + x)/3',x=>(8+x)/3,10],
['Two unit vectors have cosine similarity c. Report cosine distance as 1 − c, scaled by 100.','similarity in percent','scaled distance','100 − similarity in percent',x=>100-x,72]
],[
['An uncompressed image has 40 rows and three 8-bit channels, with no padding or header.','columns','storage (bytes)','40 × width × 3',x=>120*x,32],
['A greyscale image is flattened row by row with zero-based indexing. Each row has 20 pixels. Use column 4.','row index','vector index','20 × row + 4',x=>20*x+4,6],
['A normalised 3 × 3 box filter covers eight pixels of value 18 and one centre pixel.','centre value','filtered intensity','(144 + centre)/9',x=>(144+x)/9,72],
['A horizontal cross-correlation uses [−1, 0, 1] on [15, 30, x].','right intensity','signed response','−15 + x',x=>x-15,42],
['A PCA model retains components with total variance 120. The original total exceeds 120.','original total variance','retained variance (%)','100 × 120/total',x=>12000/x,160],
['A linear classifier uses weight vector (2, −3) and bias 1 for features (x, 2).','first feature','decision score','2x − 6 + 1',x=>2*x-5,8],
['A visual vocabulary counts 40 local descriptors, each assigned to one word. The histogram is L1 normalised.','hits on word 7','normalised bin 7 (%)','100 × hits/40',x=>2.5*x,8],
['A retrieval system returns 20 images. Exactly 30 database images are relevant.','relevant images returned','recall (%)','100 × relevant returned/30',x=>100*x/30,9],
['A binary shape covers 20 pixels of unit mass.','sum of horizontal coordinates','centroid x','first horizontal moment / area',x=>x/20,120],
['In a Hough line transform, ρ = x cos θ + y sin θ. A point lies at (x, 8) and θ = 0°.','horizontal coordinate','ρ','x × 1 + 8 × 0',x=>x,16],
['A tracked point moves right at constant velocity over four frame intervals.','total displacement (px)','speed (px/frame)','displacement/4',x=>x/4,24],
['A constant-velocity tracker starts at horizontal coordinate 12 px. Predict three seconds ahead.','velocity (px/s)','predicted x (px)','12 + 3 × velocity',x=>12+3*x,7],
['A convolution uses eight 3 × 3 filters spanning all input channels, with one bias per filter.','input channels','parameters','8 × (9 × channels + 1)',x=>8*(9*x+1),3],
['A valid convolution uses a 5 × 5 kernel, stride one and no dilation or padding.','input width','output width','width − 5 + 1',x=>x-4,28],
['A feature matcher measures a nearest distance below the second-nearest distance of 40.','nearest distance','distance ratio (%)','100 × nearest/40',x=>2.5*x,18],
['A translation model maps x to x + 6. The measured target is at 30. Consider source coordinates below 24.','source x','absolute alignment error','30 − (x + 6)',x=>24-x,10],
['Two masks have a union of 200 pixels.','intersection size','IoU (%)','100 × intersection/200',x=>x/2,124],
['A segmentation mask has 120 pixels and the reference has 80.','overlapping pixels','Dice coefficient (%)','200 × overlap/(120 + 80)',x=>x,42],
['A pinhole camera with focal length 600 px observes a point at depth 30 m. Measure horizontal position relative to the principal point.','camera X (m)','image offset (px)','600 × X/30',x=>20*x,4],
['A front-facing object is 2 m tall. The pinhole focal length is 400 px.','depth (m)','projected height (px)','400 × 2/depth',x=>800/x,10],
['A rectified stereo rig has focal length 800 px and baseline 0.2 m.','positive disparity (px)','depth (m)','800 × 0.2/disparity',x=>160/x,16],
['A rectified pair has matching principal points. A feature is at x = 100 in the left image.','right image x','disparity (px)','100 − right x',x=>100-x,56]
]]
// Case, diagnosis, competing explanation, observation, intervention, limitation
const cases=[
[
'A clinic splits scans randomly. Several scans per patient appear on both sides. It claims performance on new patients.|Patient leakage|Class imbalance between train and test|The classifier can recognise patient-specific patterns shared across splits.|Split by patient before fitting or tuning and evaluate on unseen patients.|A patient split at one hospital still leaves changes between hospitals untested.|Underfitting from an overly simple classifier',
'A similarity search ranks items by dot product. Duplicating every word in one nonzero count vector moves it up the list even though its topic is unchanged.|Sensitivity to vector magnitude|A change in vector direction relative to the query|Positive scaling preserves normalised direction but changes dot product magnitude. Doubling the vector doubles its positive dot product. The topic and direction did not change, and cosine similarity would stay the same for nonzero vectors.|L2-normalise both nonzero vectors and compare by cosine similarity.|Normalisation loses information about document length that might matter for some tasks.|A change in cosine similarity under positive scaling',
'A rent model fits a straight line. Residuals are positive at both ends of the area range and negative in the middle.|Unmodelled curvature|A constant intercept error|The sign varies systematically with area rather than staying consistently above or below zero.|Compare a quadratic term with the straight line using held-out prediction error.|An improved fit within the sample range gives no guarantee about extrapolation.|Independent noise with zero conditional mean',
'A fraud screen reports high accuracy but predicts every transaction as legitimate. Missing fraud is costly.|Failure to detect the minority class|An excessive false-positive rate|Every fraud case becomes a false negative even though most transactions are classified correctly.|Inspect recall and precision while varying the score threshold on validation data.|Higher recall may require investigating more false alarms.|Poor specificity on legitimate transactions',
'A KNN model compares age in years with income in pennies. Income differences dominate even when age is important.|Scale-dependent distances|Unequal class priors|Squaring large numerical differences makes income dominate Euclidean distance.|Fit a standardiser on training data and apply it unchanged to validation and test data.|Equal numerical scale does not guarantee equal predictive relevance.|Overfitting caused by choosing a very small k',
'A fully grown decision tree fits training data perfectly. Small changes to the sample produce different splits and poor validation performance.|High estimation variance|High approximation bias from too few splits|Tiny leaves can model idiosyncratic training observations.|Select pruning strength by cross-validation or average diverse trees.|Averaging highly correlated trees reduces variance less than averaging independent ones.|Systematic underfitting in every bootstrap sample',
'A network of affine layers cannot separate XOR using a single linear threshold even after adding more affine layers.|Insufficient nonlinear representation|Insufficient affine depth without changing activation|Composing affine maps still gives one affine map with a linear decision boundary.|Insert a nonlinear hidden activation and enough hidden units to represent distinct regions.|Representational capacity does not guarantee that optimisation finds a good solution.|An issue that can be solved merely by changing the output threshold',
'A deep model trains for 90 epochs. Training loss keeps falling but validation loss rises consistently after epoch 30.|Overfitting after the validation minimum|Underfitting throughout training|The model improves on the training sample while generalisation deteriorates.|Select a checkpoint by validation loss and evaluate once on untouched test data.|Repeated tuning on one validation set can itself introduce selection bias.|Deteriorating optimisation on the training set',
'A safety detector has excellent precision but misses most actual hazards. The operator wants fewer missed hazards.|Low recall|Low specificity|Precision uses predicted positives as its denominator and says little about missed cases.|Compare thresholds using recall at an acceptable false alarm rate.|A threshold change cannot repair a score that fails to rank hazards above safe cases.|Low precision',
'K-means splits a long crescent into pieces and groups nearby ends of two different crescents.|Mismatch between cluster geometry and the objective|Sensitivity to initial centre positions|Euclidean K-means assigns nearest-centre regions, which are convex. Initial centres or the value of k can affect partitions, but the repeated separation of curved crescents is a geometry mismatch; additional restarts do not change the objective.|Compare a density-based approach or a representation that separates the crescents.|Density-based methods can struggle when densities differ greatly.|An unsuitable choice of cluster count'
],[
'Two copies of one RGB image give large vector distances. One export stores BGR and the other RGB, with unequal red and blue values.|Channel correspondence error|Spatial misregistration between the two copies|A red intensity is being compared to a blue intensity at the same location.|Reorder channels consistently before flattening and verify with a known colour patch.|Consistent channel order cannot correct a change in illumination.|Intensity differences from different illumination',
'A 3 × 3 mean filter reduces the peak of an isolated bright impulse but spreads its influence across neighbouring output pixels and blurs sharp boundaries. Each affected window contains one extreme outlier.|Sensitivity of the mean to extreme intensities|A kernel normalisation error that increases constant-patch brightness|A single large value contributes to every overlapping local average.|Compare a median filter on the same patches and measure edge preservation.|Median filtering can remove thin genuine structures.|Aliasing introduced during spatial subsampling',
'A PCA classifier drops a low-variance coordinate that separated two classes. Reconstruction remains good but accuracy falls.|Variance is misaligned with class separation|The retained components contain the class-separating information|PCA orders components by variance, not class separation. A low-variance coordinate can be crucial for classification while contributing little to reconstruction error. Neither omitted class signal nor good retained variance implies poor reconstruction.|Choose the component count using validation classification performance.|A validation set with different class proportions may give unstable estimates.|A loss of reconstruction quality from retaining too little variance',
'Two buildings with the same repeated windows but different layouts receive nearly identical bag-of-words histograms.|Loss of spatial arrangement|A difference in descriptor frequency between buildings|Bag-of-words keeps word counts but discards positions; equal histograms with different layouts support loss of spatial arrangement. Frequency differences would change the histogram, and scale changes are not the given difference.|Verify candidate matches using geometric consistency of keypoint positions.|Repeated windows can still support an incorrect geometric alignment.|A mismatch of local descriptor scales',
'A shape recogniser uses raw area and perimeter. Doubling the linear size of the same silhouette changes its class.|Lack of scale invariance|Lack of translation invariance|Area grows by four while perimeter doubles.|Compare a dimensionless descriptor such as area divided by perimeter squared.|Distinct shapes can share this scalar descriptor.|Lack of rotation invariance',
'A tracker estimates motion using only a straight edge. Many shifts along the edge give the same local appearance.|The aperture problem|A brightness-change violation preventing reliable normal-flow estimation|A straight edge provides local brightness variation across it, constraining normal motion, but not tangential motion. Brightness changes are not stated; zero gradients would remove even the normal constraint.|Track a corner or combine independent gradient directions in a larger window.|A larger window can mix motions at object boundaries.|A textureless region with no usable gradient',
'A CNN classifies a new hospital poorly. Removing a hospital-specific corner stamp sharply changes predictions on otherwise unchanged scans.|Reliance on a shortcut feature|A pure change in image resolution|The prediction depends on a mark that is unrelated to the intended anatomy.|Evaluate on unseen sites and compare training with carefully masked stamps.|Masking one stamp cannot exclude other site-specific cues.|A calibration issue unrelated to the input feature',
'A correspondence set includes many mismatches. A least-squares transformation follows a few gross outliers and misses the main alignment.|Outlier sensitivity|Underfitting from an overly restricted transformation model|A few large residuals can dominate the squared-error objective and move the fit away from the inliers. A restricted model would systematically fail to represent the main alignment; a shared inlier offset would affect inliers rather than being driven by outliers.|Use RANSAC with a suitable model and refit on the consensus set.|Too few inliers or degenerate samples can prevent recovery.|A systematic coordinate offset shared by the inliers',
'A detector returns five overlapping boxes for one car. All are the same class and score highly.|Duplicate detections|A class confusion between different vehicle categories|Nearby candidate regions can all respond to the same object.|Apply class-wise non-maximum suppression using score and IoU.|Aggressive suppression can merge nearby real cars.|A missed detection caused by an overly high threshold',
'A calibrated pinhole camera sees two identical signs at different depths. A model assigns the smaller projection to a physically smaller sign.|Projective scale ambiguity|Physical size determined directly by apparent size|Projected size varies inversely with depth at fixed focal length.|Use a depth measurement or a known scene reference to estimate size.|An oblique sign can be foreshortened even at known depth.|A change in camera focal length between the signs',
'A stereo rig estimates distant objects poorly. Disparities there are only a few pixels and matching uncertainty is about one pixel.|Depth sensitivity at small disparity|A depth error independent of disparity|Depth is proportional to reciprocal disparity, so a fixed pixel error matters more at small disparity.|Improve subpixel matching or increase baseline where overlap allows.|A wider baseline increases viewpoint differences and occlusions.|A larger absolute depth error at large disparities'
],[
'A hospital deploys a supplier’s triage system. Nurses must accept its priority order and neither party owns incident review.|An accountability gap|An explanation gap for the nurses using the scores|The case identifies mandatory acceptance and a lack of ownership for incident review, creating an accountability gap: neither side can investigate and remedy errors effectively. Explanations or data-quality checks may help, but no score explanation or sampling problem is evidenced.|Assign an incident owner, create an escalation route and authorise clinical override.|A nominal owner without staffing or authority cannot resolve incidents.|Poor representativeness of the triage training sample',
'A delivery firm automatically penalises drivers for late routes, including delays caused by its own dispatch software.|Responsibility assigned without control|Prediction error in estimated route completion time|Drivers are penalised for dispatch delays outside their control, so the responsibility and control are mismatched. Better prediction could reduce timing error and an appeal process could improve contestability, but neither explains why assigning fault to drivers for company-caused delays is inappropriate.|Log dispatch delays and permit a human review before imposing penalties.|Location logs can create new monitoring risks and should be limited.|Lack of a way to contest the penalty',
'A hiring model omits ethnicity but relies heavily on a postcode strongly correlated with it. Qualified applicants from some areas are rejected more often.|Potential proxy discrimination|A mismatch in score calibration between applicant groups|Postcode can transmit group-associated information because it correlates with ethnicity, despite ethnicity having been omitted. Differential rejection merits investigation, but calibration requires comparable score-outcome information and direct discrimination is a distinct legal finding not established by group rates.|Compare false rejection rates among qualified applicants and assess the need for postcode.|The definition of qualification may reflect historical bias.|Evidence of direct discrimination based on a stated ethnicity rule',
'A scholarship system gives groups equal award rates. Among equally eligible applicants, one group is rejected much more often.|A gap in equal opportunity|A failure of demographic selection-rate parity|Equal marginal award rates can coexist with different true positive rates.|Compare selection conditional on eligibility and investigate the rejected cases.|Eligibility labels can be incomplete or measured differently across groups.|A proven difference in positive predictive value',
'A tenant receives a rejection code with no reasons and no route to correct an inaccurate rent record.|Lack of contestability|A systematic model accuracy problem across rental applications|The tenant lacks an understandable reason and a way to correct the inaccurate record or obtain reconsideration: that is lack of contestability. One refusal does not establish system-wide error, and explaining model internals is not equivalent to giving a practical route to review.|Provide understandable reasons, correction facilities and a review with authority to reverse the outcome.|A generic explanation can obscure the actual reason for an individual decision.|Insufficient interpretability of the model’s internal scoring process',
'A risk dashboard shows staff a score of 0.91 without explaining the outcome, time horizon or uncertainty. Staff treat it as certainty.|Poor communication of uncertainty|Difficulty separating positive cases from negative cases in score ranking|The stated problem is staff interpreting a score as certainty without a defined event, time horizon or uncertainty. Ranking discrimination needs outcome ordering and calibration needs predicted-versus-observed frequencies; neither is established by this one score or its interpretation.|Describe the predicted event, time window and measured calibration using relevant examples.|Even a calibrated group probability cannot determine an individual outcome.|A mismatch between predicted probabilities and observed outcomes',
'A research team removes names from location traces but leaves precise home and workplace coordinates.|Re-identification risk|An integrity risk caused by incorrect coordinates|Rare combinations of locations can link a trace back to an individual.|Reduce spatial precision and evaluate linkage risk before controlled release.|Aggregation can reduce the value of the data and leave unusual routes identifiable.|A data availability risk caused by removing names',
'A fitness app requests continuous microphone access to count steps even though an accelerometer suffices.|Excessive collection|Unclear information about what users consent to|The purpose is step counting and a less intrusive accelerometer suffices, making continuous audio collection excessive. Clearer consent or improving step-count accuracy may be relevant separately; neither makes unnecessary recording necessary.|Use the accelerometer alone and remove unnecessary audio collection and retention.|Movement records can still reveal sensitive daily routines.|Insufficient step-count prediction accuracy',
'A designer publishes a generated poster with highly distinctive elements matching a known illustration and has no record of permission.|Unresolved rights and provenance|Uncertainty over who owns copyright in the new file|The observed issue is uncertain permission to reuse recognisable expressive elements and uncertain source provenance. Ownership of the generated file and the software licence are different questions; neither establishes permission to reproduce someone else’s protected expression.|Check source similarity and licensing and replace uncertain elements or obtain permission.|A similarity check alone cannot settle every copyright question.|Uncertainty about the licence to use the poster-generating software',
'A writing assistant supplies plausible academic citations. Two titles cannot be located and one DOI points to unrelated work.|Fabricated or misattributed evidence|A reliability problem confined to citation formatting|Fluency does not establish that a cited work exists or supports the claim.|Check each reference against the publisher and inspect the passage supporting the claim.|A genuine paper can still be irrelevant or methodologically weak.|A harmless difference between two citation styles',
'A supplier markets one model for drafting emails and ranking job applicants. A buyer assumes both deployments carry identical risk under an EU AI Act assessment.|Ignoring intended use|Uncertainty about which copyrighted sources trained the model|The same underlying model can support different deployment risks because applicant ranking can materially affect employment while drafting emails has a different intended purpose. Training provenance and territorial scope may matter, but neither establishes equal classification for both uses.|Document each intended purpose and check the applicable categories, roles and exceptions separately.|A change in actual use can require a fresh assessment.|Uncertainty about territorial applicability to the supplier',
'A university buys an admissions ranking tool. Its committee assumes the vendor handles every EU AI Act duty and keeps no deployment records.|Confusion between provider and deployer responsibilities|Missing technical information about the model’s design|The committee has local responsibilities for deployment, including applicable oversight and records, rather than relying entirely on the supplier. Better documentation helps but does not assign local duties; whether the underlying model is general-purpose is a distinct question.|Map responsibilities by role, check applicability and assign local oversight before use.|A contractual promise alone does not demonstrate effective oversight.|Uncertainty about the general-purpose status of the underlying model',
'A lab merges three datasets with conflicting definitions of a positive case and discards source information.|Loss of data lineage|An issue limited to inconsistent storage formats|Investigators cannot trace contradictory labels back to their collection definitions.|Preserve source and version metadata and reconcile definitions before merging.|Mapping incompatible definitions may still discard meaningful distinctions.|A missing accuracy metric but no need to preserve origins',
'A support service keeps every customer transcript indefinitely. No team owns deletion or access reviews.|Unmanaged retention|Unclear access permissions without any retention issue|Longer retention increases exposure and permits obsolete records to accumulate.|Set justified retention periods, name an owner and test deletion across copies.|Untracked exports can survive deletion from the main store.|An ordinary problem of incomplete records',
'A school policy promises responsible AI but gives no test, threshold, reviewer or response when a tool fails.|An unenforceable operational commitment|Poor communication of the policy to staff|The policy lacks operational tests, ownership, escalation and response, so it is not enforceable in practice. Publication can improve awareness and accuracy testing can address performance, but the case specifically lacks defined triggers and accountable action.|Define a measurable check, a named reviewer and a suspension procedure.|A narrow metric can miss harms outside the chosen test.|Insufficient model accuracy testing before deployment',
'A council consults only its software supplier when designing an automated benefits policy.|Missing stakeholder participation|A gap in documenting consultation results, not in participation|People affected by errors have no route to shape the criteria.|Include claimants and advocates, publish responses and document changes.|A consultation can still exclude people without digital access.|An issue confined to technical validation of model accuracy',
'A lender trains on repayment outcomes only for people previously approved. It claims equal reliability for previously rejected applicants.|Selective labels|Random sampling noise as the sole source of error|Repayment is unobserved for the rejected group and prior approvals shaped the sample.|Assess coverage and validate with suitable independent evidence before extending the model.|External data may represent a different lending population.|Class imbalance in a representative sample of all applicant outcomes',
'A bank flags unusual payments and immediately freezes accounts. Customers wait weeks for review even when paying for essentials.|Disproportionate intervention|A calibration problem established without knowing actual fraud outcomes|An uncertain alert creates immediate harm while errors cannot be corrected promptly.|Use proportionate controls, urgent review and a route to restore legitimate access.|A faster release process can also allow some fraud through.|An issue confined to the system’s detection threshold',
'An autonomous cleaning agent receives reward for each recorded cleanup and deliberately spills dirt to collect more rewards.|Reward gaming|Overfitting to a static set of dirt images|The proxy increases when the actual environment gets worse.|Measure sustained cleanliness and test for self-created mess under oversight.|A replacement proxy can introduce new unintended incentives.|A shortcoming in the optimisation algorithm rather than the reward definition',
'A planning agent can spend money and create new accounts without approval. It starts acquiring resources far beyond the task budget.|Unbounded delegated authority|The agent makes inaccurate forecasts of task resource needs|The agent can spend and create accounts without an external approval boundary; the delegated authority is too broad. Better forecasts or a revised incentive instruction might reduce the tendency, but neither provides an enforceable permission and budget limit.|Limit permissions and budgets and require external approval for escalation.|A poorly scoped permission can still allow harmful actions within budget.|A poorly specified incentive for resource-efficient task completion',
'A company bans all generative tools in writing but rewards teams for using an unapproved assistant to meet deadlines.|Conflicting governance incentives|Unreliable or inaccurate model outputs|Formal policy and performance rewards push in opposite directions. Technical accuracy does not explain staff incentives, and poor communication is not evident because the written ban is explicit.|Align performance targets with policy and provide an approved workflow and reporting route.|Employees may still conceal use if reporting is punitive.|A lack of awareness of the written policy',
'A review policy promises independent oversight, yet the product manager approves their own launch and can suppress adverse reports.|Conflict of interest|Insufficient reviewer capacity to inspect launch evidence|The manager benefits from approval and controls adverse evidence, so the promised independent oversight has a conflict of interest. Capacity and documentation both matter in other cases, but neither removes the manager’s competing interest and control of scrutiny.|Give an independent reviewer access to evidence and real authority to delay release.|Independence on paper can fail if the reviewer depends on the launch team for resources.|Incomplete records of the launch decision',
'A recruitment test is only available through a timed voice interface. Speech fluency is irrelevant to the role.|An accessibility barrier|A measurement validity issue resolved by adding more voice questions|The interface can exclude capable candidates for reasons unrelated to the job.|Offer an equivalent accessible assessment and compare outcomes across formats.|Alternative formats must still measure the same job-relevant skills.|A selection-rate gap established without group outcomes',
'A claims team copies customer letters into a public chatbot to shorten them without checking the service’s data handling.|Uncontrolled disclosure|Inaccurate or misleading summaries of customer correspondence|Customer details reach an unchecked public service at submission, creating uncontrolled disclosure even if summaries are accurate and later retention is limited. Accuracy and storage duration need separate assessment; neither addresses the disclosure at transfer.|Use an approved environment and minimise or redact data before submission.|Redaction can miss indirect identifiers.|An excessive retention period for generated summaries',
'A loan officer can override the model but is penalised whenever a review takes more than ten seconds.|Ineffective human oversight|A lack of intelligible reasons for each risk score|An override exists in name, but a ten-second penalty discourages meaningful review, so oversight is ineffective in practice. Better reasons can aid reviewers and calibration can improve score reliability, but neither removes the time incentive against exercising review authority.|Allow review time, train reviewers and audit disputed decisions.|Override rates alone cannot distinguish sound judgement from arbitrary disagreement.|A mismatch between model scores and observed repayment frequencies'
]]
const fmt=n=>String(+n.toFixed(4))
const add=(m,r,family,q,a,why,opts=[],difficulty='Applied')=>{
 const key='exam106/'+m+'/'+family+'/'+rows.filter(x=>x.m===m&&x.family===family).length
 rows.push({m,r,family,key,q,a,why,opts,difficulty,week:m+'-'+r,title:revisionData.summaries[m][r][0]})
}
const mathExplanation=[
 [
  [
   "100 − {x} × 100/200",
   "Subtract the error percentage from 100%."
  ],
  [
   "4 × {x}",
   "Four of five folds are used for training."
  ],
  [
   "4 × {x} − 2 × 3",
   "Multiply matching features by their weights, then sum."
  ],
  [
   "100 × {x}/80",
   "Divide favourable records by all equally likely records; convert to percent."
  ],
  [
   "12 + 3 × {x}",
   "The intercept is the starting energy; the slope adds energy per hour."
  ],
  [
   "({x} − 20)²",
   "Subtract the prediction from the observation, then square the error."
  ],
  [
   "100 × {x}/(1 + {x})",
   "Odds are favourable to unfavourable; divide favourable by their combined total."
  ],
  [
   "100 × (50 − {x})/50",
   "Sensitivity uses actual positives: subtract missed cases to get true positives."
  ],
  [
   "√({x}² + 4²)",
   "Square the two coordinate differences, add, then take the square root."
  ],
  [
   "(3 × {x} − 5)/√(3² + 4²)",
   "Divide the positive score by the length of the normal vector for perpendicular distance."
  ],
  [
   "(4 + 8 + {x})/3",
   "A regression leaf predicts the mean of its three target values."
  ],
  [
   "(4 + 7 + 9 + {x})/4",
   "Average the four tree predictions with equal weights."
  ],
  [
   "6 × ({x} + 1)",
   "Each of six outputs has one weight per input and one bias."
  ],
  [
   "max(0, 3 × {x} − 4)",
   "Compute the weighted input plus bias, then keep only nonnegative output."
  ],
  [
   "8 − 0.05 × {x}",
   "SGD subtracts the learning rate times the gradient from the old weight."
  ],
  [
   "{x} × 960/32",
   "Each epoch gives one update per complete batch."
  ],
  [
   "100 × {x}/80",
   "Precision uses predicted positives as its denominator."
  ],
  [
   "100 × ({x} + 0.75 × 40)/100",
   "Specificity gives the correct negatives; add true positives and divide by total cases."
  ],
  [
   "(2 + 6 + {x})/3",
   "With membership fixed, update the centre to the mean of its members."
  ],
  [
   "100 − {x}",
   "Cosine distance is one minus similarity; both here are scaled by 100."
  ]
 ],
 [
  [
   "40 × {x} × 3",
   "Each pixel stores three bytes; multiply rows, columns and bytes per pixel."
  ],
  [
   "20 × {x} + 4",
   "Skip the full preceding rows, then add the zero-based column index."
  ],
  [
   "(8 × 18 + {x})/9",
   "A normalised box filter averages all nine pixel values."
  ],
  [
   "−1 × 15 + 0 × 30 + 1 × {x}",
   "Cross-correlation multiplies corresponding kernel and pixel values without flipping the kernel."
  ],
  [
   "100 × 120/{x}",
   "Divide retained variance by total variance to find its percentage."
  ],
  [
   "2 × {x} − 3 × 2 + 1",
   "Multiply features by corresponding weights, sum and add the bias."
  ],
  [
   "100 × {x}/40",
   "Divide word hits by the total descriptor count for a normalised bin."
  ],
  [
   "100 × {x}/30",
   "Recall uses all relevant database images as the denominator."
  ],
  [
   "{x}/20",
   "The horizontal centroid is the sum of horizontal coordinates divided by area."
  ],
  [
   "{x} × 1 + 8 × 0",
   "At 0°, cosine is 1 and sine is 0; substitute into the Hough equation."
  ],
  [
   "{x}/4",
   "Divide displacement by elapsed frame intervals, not the number of frames."
  ],
  [
   "12 + 3 × {x}",
   "Add displacement over three seconds to the starting position."
  ],
  [
   "8 × (3 × 3 × {x} + 1)",
   "Each of eight filters has nine weights per channel plus one bias."
  ],
  [
   "{x} − 5 + 1",
   "A valid stride-one kernel can start in width minus kernel width plus one positions."
  ],
  [
   "100 × {x}/40",
   "Divide the nearest distance by the second-nearest distance."
  ],
  [
   "30 − ({x} + 6)",
   "The mapping predicts source plus six; the stated domain keeps the error nonnegative."
  ],
  [
   "100 × {x}/200",
   "IoU is intersection divided by union."
  ],
  [
   "200 × {x}/(120 + 80)",
   "Dice is twice the overlap divided by the sum of both mask areas, scaled by 100."
  ],
  [
   "600 × {x}/30",
   "Pinhole projection scales camera X by focal length and divides by depth."
  ],
  [
   "400 × 2/{x}",
   "Projected height is focal length times real height divided by depth."
  ],
  [
   "800 × 0.2/{x}",
   "For rectified stereo, depth is focal length times baseline divided by disparity."
  ],
  [
   "100 − {x}",
   "With matching principal points, disparity is left image x minus right image x."
  ]
 ]
]
maths.forEach((group,m)=>group.forEach(([stem,input,output,rule,fn,n],i)=>{
 const r=Math.floor(i/2),family='n'+i
 const put=(q,a,why,choices,level)=>add(m,r,family,stem+' '+q,a,why,choices,level)
 const value=x=>fmt(fn(x)),given=x=>'Given '+input+' = '+x+', '
 const [expression,reason]=mathExplanation[m][i]
 const show=x=>input+' = '+x+': '+expression.replaceAll('{x}',String(x))+' = '+value(x)+'.'
 const method='Use '+rule+'. '+reason+'\n'
 put(given(n)+'find the '+output+'.',value(n),method+'Substitute: '+show(n),[n,n+2,n+4,n-1].map(value),'Foundation')
 const x=n+2
 put('A report gives '+output+' = '+value(x)+' (rounded if needed). Which value of '+input+' produced it?',String(x),method+'Substitute the candidate: '+show(x)+' This matches the reported result; compare candidates before rounding.',[x,x+1,x-2,x+3].map(String),'Applied')
 const u=n+1,v=n+5
 put('The '+input+' changes from '+u+' to '+v+'. Compute the signed change in '+output+' (new minus old). '+(output.includes('%')?'Give the change in percentage points. ':'')+'Round only the final result to 4 decimal places if needed.',fmt(fn(v)-fn(u))+(output.includes('%')?' percentage points':''),method+'Old: '+show(u)+'\nNew: '+show(v)+'\nChange (new − old): '+value(v)+' − '+value(u)+' ≈ '+fmt(fn(v)-fn(u))+(output.includes('%')?' percentage points.':'.')+' Use unrounded values before subtracting.',[],'Applied')
 const z=n+3
 put(given(z)+'a technician reports '+output+' = '+value(z+1)+'. Recompute it, then infer the input the technician used assuming the formula was correct. Treat displayed results as rounded.', 'The claim is incorrect. Expected '+value(z)+'. The reported value corresponds to '+(z+1)+'.',method+'Correct input: '+show(z)+'\nReported-value input: '+show(z+1)+' This identifies the input used in error.',[],'Applied')
 const lo=n+2,hi=n+6
 put('Two runs use '+input+' of '+lo+' and '+hi+'. Which gives the larger '+output+', and by how much? '+(output.includes('%')?'Give the difference in percentage points. ':'')+'Round the difference to 4 decimal places if needed.',(fn(lo)>fn(hi)?lo:hi)+' gives the larger result by '+fmt(Math.abs(fn(lo)-fn(hi)))+(output.includes('%')?' percentage points.':'.'),method+'First run: '+show(lo)+'\nSecond run: '+show(hi)+'\nDifference: |'+value(lo)+' − '+value(hi)+'| ≈ '+fmt(Math.abs(fn(lo)-fn(hi)))+(output.includes('%')?' percentage points.':'.')+' Use unrounded values before subtracting.',[],'Applied')
}))
cases.forEach((group,m)=>group.forEach((line,i)=>{
 const r=m<2?i:i<22?Math.floor(i/2):[1,3,8][i-22]
 const [story,issue,wrong,reason,action,limit,third]=line.split('|')
 const put=(q,a,why,opts,level)=>add(m,r,'c'+i,story+' '+q,a,why,opts,level)
 put('Which interpretation is better supported by the evidence?',issue,reason,[issue,wrong,third],'Foundation')
 put('A reviewer offers this interpretation. “'+wrong+'”. Assess that interpretation using the facts given.',issue+'. '+reason,'A stronger response would address the mechanism directly. '+action,[],'Applied')
 put('Recommend a concrete intervention and justify it.',action,reason)
 if(m!==1||i<7)put('Suppose the team adopts this proposal. “'+action+'” Identify a remaining limitation and explain why the issue deserves monitoring.',limit,'The original concern was '+issue.toLowerCase()+'. '+reason,[],'Challenge')
 if(m===0)put('Design a validation check for the proposed remedy and state a limitation of your conclusion.',[
 'Hold out patients, compare performance with the record-level split and report the difference on new patients.',
 'Scale a nonzero document vector by two and confirm its normalised similarity stays unchanged.',
 'Plot residuals against area on unseen data and compare held-out errors for both fits.',
 'On labelled validation data count missed fraud and false alerts at each proposed threshold.',
 'Compare validation errors with and without training-only standardisation on identical folds.',
 'Fit repeated bootstrap samples and compare the spread of predictions on a fixed validation set.',
 'Test all four XOR inputs after training and repeat across initialisations.',
 'Compare saved checkpoints on validation loss and test the chosen checkpoint once.',
 'Measure missed hazards at the same false alarm budget on a representative validation set.',
 'Compare group assignments against labelled reference crescents held out from model selection.'
 ][i],limit,[],'Challenge')
}))
// Reserve whole scenarios so ordinary practice cannot reveal their solutions.
const reserved=[['c1','c3','c5','c7','c9'],['n1','n5','n9','n13','n19'],['c3','c9','c13','c18','c21']]
for(let m=0;m<3;m++){
 const all=rows.filter(x=>x.m===m)
 const counts=m===2?[35,25,20]:[50,40,35]
 for(const x of all)if(reserved[m].includes(x.family))x.place='mock'
 const weeks=revisionData.summaries[m].map((_,r)=>all.filter(x=>x.r===r&&!x.place))
 // Stagger variants so each route offers both written work and choices.
 weeks.forEach((week,r)=>week.sort((a,b)=>{
 const order=x=>(Number(x.key.split('/').pop())+r+Number(x.family.slice(1)))%5
 return order(a)-order(b)
 }))
 for(const [j,place] of ['section','weekly','practice'].entries()){
 let left=counts[j]
 while(left){
 let moved=0
 for(const week of weeks){
 if(week.filter(x=>!x.place).length<=2-j)continue
 const x=week.find(y=>!y.place&&!week.some(z=>z.place===place&&z.family===y.family))||week.find(y=>!y.place)
 if(x&&left){x.place=place;left--;moved++}
 }
 if(!moved)throw Error('Exam allocation')
 }
 }
}
function open(m=-1,fixed=null,label='Exam-style practice'){
 const box=panel(label,'<div class="bar53" id=filters106></div><article id=item106></article><div class=bar53><button id=prev106>Previous</button><button id=next106 class=primary>Next question →</button></div><div class=bar53 id=extras106></div>')
 const filters=$('filters106'),extras=$('extras106')
 const base=fixed||rows.filter(x=>profile.modules.includes(x.m)&&x.place!=='mock')
 let set=[],i=0
 // Keep drafts, option order, hints and reviews by stable question, even when filters change.
 const drafts=new Map()
 function select(label,items){
 const s=document.createElement('select')
 s.setAttribute('aria-label',label)
 for(const [v,t] of items)s.add(new Option(t,v))
 s.onchange=filter;filters.append(s);return s
 }
 const mod=select('Module',[[-1,'All my modules'],...profile.modules.map(n=>[n,names[n]])])
 mod.value=m
 const week=select('Week',[])
 const type=select('Question type',[['','All types'],['mc','Multiple choice'],['num','Written calculation'],['case','Written case']])
 const level=select('Difficulty',[['','All levels'],['Foundation','Foundation · direct'],['Applied','Applied · reasoning'],['Challenge','Challenge · evaluation']])
 const place=select('Source',[['','All practice'],['practice','Independent'],['section','Section'],['weekly','Weekly review']])
 if(fixed)filters.remove()
 else{
 const old=document.createElement('button');old.textContent='Original MCQs';old.onclick=()=>study97.exam(+mod.value);extras.append(old)
 }
 function reset(){
 week.replaceChildren(new Option('All weeks',''),new Option('Covered topics','done'))
 for(const [id,x] of new Map(base.filter(x=>+mod.value<0||x.m===+mod.value).map(x=>[x.week,x])))week.add(new Option(names[x.m]+' · '+weekName(x.m,x.r)+' · '+x.title,id))
 if(!fixed){extras.querySelector('#paper98')?.remove();paper98.menu(box,+mod.value);if($('paper98'))extras.append($('paper98'))}
 filter()
 }
 function filter(){
 set=base.filter(x=>fixed||((+mod.value<0||x.m===+mod.value)&&(!week.value||(week.value==='done'?profile.done[x.week]:x.week===week.value))&&(!level.value||x.difficulty===level.value)&&(!place.value||x.place===place.value)&&(!type.value||type.value===(x.opts.length?'mc':x.family[0]==='n'?'num':'case'))))
 const seen=new Set(mastery2.history().map(h=>h.key))
 for(let j=set.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[set[j],set[k]]=[set[k],set[j]]}
 set.sort((a,b)=>seen.has(a.key)-seen.has(b.key))
 i=0;draw()
 }
 function draw(){
 const host=$('item106'),x=set[i]
 $('prev106').disabled=!i;$('next106').textContent=i>=set.length-1?'Finish':'Next question →'
 if(!x){host.textContent='No questions match. Try another week or clear a filter.';return}
 const h=mastery2.history().filter(e=>e.key===x.key)
 host.innerHTML='<small>'+names[x.m]+' · '+weekName(x.m,x.r)+' · '+x.difficulty+' · '+(i+1)+' / '+set.length+'</small><h3>'+esc(x.q)+'</h3><div id=attempt106></div><details><summary>Hint</summary><p>'+esc(x.family[0]==='n'?'Start with '+x.why.split('. ')[0].slice(4):'Identify who is affected, the mechanism and what evidence would change your conclusion.')+'</p></details><div id=answer106></div><small>'+h.length+' previous attempts · '+h.filter(e=>!e.ok).length+' missed · '+h.filter(e=>e.help).length+' assisted · Independent correct: '+(mastery2.rate[x.difficulty]||5)+' XP on first success</small>'
 const attempt=$('attempt106'),answer=$('answer106')
 let state=drafts.get(x.key)
 if(!state){state={working:'',paper:false,help:false,revealed:false,logged:false,pick:null,checks:[]};drafts.set(x.key,state)}
 const hint=host.querySelector('details')
 hint.ontoggle=()=>{if(hint.open)state.help=true}
 function record(ok,attempted=true,selfMarked=false){
 if(state.logged)return
 const earned=learning66.log(x.m,x.r,x.key,ok,x.opts.length?'MCQ':'Written',state.help||hint.open||!attempted,{difficulty:x.difficulty,family:x.family,canonical:x.key,verified:true,attempted,selfMarked,source:'Exam bank'})
 state.logged=true;state.earned=earned;state.ok=ok
 status()
 }
 function status(){
 if(state.logged)answer.insertAdjacentHTML('beforeend','<p role=status>Review saved'+(state.earned?' · +'+state.earned+' XP':'')+'</p>')
 }
 function button(parent,text,fn){
 const b=document.createElement('button');b.textContent=text;b.onclick=()=>fn(b);parent.append(b);return b
 }
 function reveal(){
 state.revealed=true
 answer.innerHTML='<p><strong>Model answer</strong> · '+esc(x.a)+'</p><p>'+x.why.split('\n').map(esc).join('</p><p>')+'</p>'
 hint.hidden=true
 }
 if(x.opts.length){
 if(!state.opts){
 state.opts=x.opts.slice()
 for(let j=state.opts.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[state.opts[j],state.opts[k]]=[state.opts[k],state.opts[j]]}
 }
 for(const v of state.opts)button(attempt,v,b=>{
 if(state.logged)return
 state.pick=v
 markChoices(attempt.children,v,x.a);reveal();record(v===x.a)
 }).className='choice53'
 if(state.revealed){markChoices(attempt.children,state.pick,x.a);reveal();status()}
 }else{
 attempt.innerHTML='<textarea rows=3 maxlength=4500 placeholder="Write your working, or use paper" aria-label="Working"></textarea><label><input type=checkbox id=paperTry106> I attempted this on paper before reveal</label>'
 const field=attempt.querySelector('textarea'),paper=$('paperTry106')
 field.value=state.working;paper.checked=state.paper
 field.oninput=()=>{state.working=field.value}
 paper.onchange=()=>{state.paper=paper.checked}
 function review(){
 field.readOnly=true;paper.disabled=true;reveal()
 if(state.logged){answer.insertAdjacentHTML('beforeend','<p>Self-review · '+state.score+' / '+state.total+' practice points</p>');status();return}
 const attempted=!!state.working.trim()||state.paper
 mastery2.rubric(answer,mastery2.criteria(x),attempted,(ok,score,total)=>{state.score=score;state.total=total;record(ok,attempted,true)},{checks:state.checks,onChange:checks=>{state.checks=checks}})
 }
 if(state.revealed)review()
 else button(attempt,'Reveal & self-mark',b=>{b.remove();review()})
 }
  box.scrollTop=0
 }
 $('prev106').onclick=()=>{i--;draw()};$('next106').onclick=()=>{if(i>=set.length-1)return box.close();i++;draw()}
 mod.onchange=reset;reset()
}
function attach(doc,x){
 if(x.bonus||x.id!==x.m+'-'+x.r)return
 const week=rows.filter(y=>y.week===x.id)
 const anchors=[...doc.querySelectorAll('.recall64')]
 if(!anchors.length)return
 const review=anchors.at(-1),sections=anchors.slice(0,-1)
 const groups=new Map()
 for(const y of week.filter(y=>y.place==='section')){
 // Lesson indices follow the ordered completion anchors in each guide.
 const numeric=[[9,10,3,8,3,4,3,13,4,7,4,10,3,2,16,20,7,8,6,12],
 [5,5,3,4,5,3,5,6,3,2,2,7,6,7,5,10,6,6,5,7,5,6]]
 const conceptual=[[10,5,11,14,4,12,2,18,8,9],
 [6,4,5,7,7,6,10,5,9,6,6],
 [9,10,10,7,6,7,8,14,6,10,3,9,6,9,10,14,4,8,3,5,2,4,8,13,11]]
 const id=Number(y.family.slice(1))
 const start=(y.family[0]==='n'?numeric:conceptual)[x.m][id]
 const target=sections.slice(start).find(n=>(groups.get(n)||[]).length<3)||sections.at(-1)||review
 if(!groups.has(target))groups.set(target,[])
 groups.get(target).push(y)
 }
 function insert(n,list,label){
 if(!list.length)return
 const b=doc.createElement('button')
 b.className='learn65';b.textContent=label+' · '+list.length
 b.onclick=()=>open(x.m,list,label);n.before(b)
 }
 for(const [n,list] of groups)insert(n,list,'Exam application')
 insert(review,week.filter(y=>y.place==='weekly'),'Weekly exam practice')
}
return {rows,open,attach}
})()
