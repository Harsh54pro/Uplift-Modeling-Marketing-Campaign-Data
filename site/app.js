
const $=s=>document.querySelector(s), n=x=>Math.round(x).toLocaleString('en-US'),cash=x=>(x<0?'−':'')+'$'+n(Math.abs(x)),pct=x=>(100*x).toFixed(2)+'%',pp=x=>(100*x).toFixed(4)+' pp'
let state={page:0,pricing:0,budget:0,est:0,outcome:0,model:1,phase:2}
const pages=['Policy lab','Experiment','Models','Evidence'],models=[...new Set(data.ranking.map(x=>x.model))],budgets=['Unlimited','$1k','$5k','$10k','$25k']
function buttons(k,list){return list.map((s,i)=>`<button aria-pressed="${state[k]===i}" class="${state[k]===i?'on':''}" onclick="change('${k}',${i})">${s}</button>`).join('')}
function control(label,k,list,select=false){return `<div><label id="${k}">${label}</label>`+(select?`<select aria-labelledby="${k}" onchange="change('${k}',this.selectedIndex)">${list.map((x,i)=>`<option ${i===state[k]?'selected':''}>${x}</option>`).join('')}</select>`:`<div class="tabs" role="group" aria-labelledby="${k}">${buttons(k,list)}</div>`)+'</div>'}
function change(k,i){state[k]=i;render();document.querySelector(k==='page'?'nav .on':'#'+k+' + select, #'+k+' + .tabs .on')?.focus({preventScroll:true})}
const stat=(s,v)=>`<div class="row stat"><small>${s}</small><b>${v}</b></div>`,note=(h,p)=>`<div class="note"><b>${h}</b><p>${p}</p></div>`
function table(head,rows,active=-1){return '<div class="scroll"><table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr class="'+(i===active?'active':'')+'">'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
let plot
function draw(){
if(!plot)return
let {points,selected,format}=plot,el=$('.chart'),w=el.clientWidth,h=w<480?245:280,l=58,r=w-19,b=h-28,t=21
let vals=points.flatMap(p=>[p.y,p.z]),lo=Math.min(...vals),hi=Math.max(...vals),step=Math.pow(10,Math.floor(Math.log10((hi-lo)/4)))
step*=[1,2,2.5,5,10].find(m=>m*step>=(hi-lo)/5)
lo=Math.floor(lo/step)*step;hi=Math.ceil(hi/step)*step
let X=f=>l+f*(r-l),Y=v=>b-(v-lo)/(hi-lo)*(b-t),path=k=>points.map((p,i)=>(i?'L':'M')+X(p.x)+','+Y(p[k])).join(' '),s=''
for(let v=lo;v<=hi+.001;v+=step){let label=format===cash?(v<0?'−':'')+'$'+Math.abs(v)/1000+'k':n(v)
s+=`<path d="M${l} ${Y(v)}H${r}" stroke="#dfe7e1"/><text x="${l-9}" y="${Y(v)+4}" text-anchor="end">${label}</text>`}
for(let i=0;i<=5;i++)s+=`<text x="${X(i/5)}" y="${h-6}" text-anchor="middle">${20*i}%</text>`
el.innerHTML=`<svg tabindex="0" role="img" aria-label="Interactive curve. Use arrow keys to inspect audience shares." viewBox="0 0 ${w} ${h}" font-size="12" fill="#597169"><defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#36be97" stop-opacity=".32"/><stop offset="1" stop-color="#36be97" stop-opacity=".03"/></linearGradient></defs>${s}<path d="${path('y')} L${r} ${Y(0)} H${l}Z" fill="url(#area)"/><path d="${path('z')}" stroke="#849793" stroke-width="2" stroke-dasharray="6 5" fill="none"/><path d="${path('y')}" stroke="#008469" stroke-linejoin="round" stroke-width="3" fill="none"/>${selected?`<path d="M${X(selected.fraction)} ${Y(selected.profit)}V${b}" stroke="#e47d41" stroke-dasharray="4 4"/><circle cx="${X(selected.fraction)}" cy="${Y(selected.profit)}" r="6" stroke="white" stroke-width="2" fill="#ed8149"/>`:''}<g id="cursor"></g></svg><div class="tip" aria-live="polite" hidden></div>`
let tip=$('.tip'),idx=0,svg=$('.chart svg')
function show(i){idx=i;let p=points[i];$('#cursor').innerHTML=`<path d="M${X(p.x)} ${t}V${b}" stroke="#57776d"/><circle cx="${X(p.x)}" cy="${Y(p.y)}" r="5" fill="#095946"/>`;tip.hidden=false;tip.innerHTML=pct(p.x)+' targeted<br>Model '+format(p.y)+'<br>Random '+format(p.z);tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,X(p.x)+10))+'px'}
svg.onpointermove=svg.onpointerdown=e=>{let x=e.clientX-svg.getBoundingClientRect().left;show(points.reduce((a,p,i)=>Math.abs(X(p.x)-x)<Math.abs(X(points[a].x)-x)?i:a,0))}
svg.onblur=svg.onpointerleave=()=>{tip.hidden=true;$('#cursor').innerHTML=''}
svg.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(Math.max(0,Math.min(points.length-1,idx+(e.key==='ArrowLeft'?-1:1))))}}
}
window.addEventListener('resize',draw)


function original(){
plot=null
let {page,pricing,budget,est,outcome,model}=state,estimator=['AIPW','IPW'][est],target=['conversion','visit'][outcome],id=5*pricing+budget,match=x=>x.policy_id===id&&x.estimator===estimator,v=data.validation.find(match),p=data.test.find(match)
let E=control('Estimator','est',['AIPW','IPW']),O=control('Outcome','outcome',['Conversion','Visit']),body='',controls=''
let graph=(title,sub,model,sel='')=>`<article class="card"><h2>${title}</h2><p>${sub}</p><div class="chart"></div><div class="axis">Share of audience targeted</div><br><div class="legend"><span>${model}</span><span>Random</span>${sel}</div></article>`
if(page===0){
controls=control('Pay per','pricing',['Assignment','Exposure'])+control('Budget cap','budget',budgets)+E
let lines=data.curves.filter(x=>x.scenario===v.scenario&&x.estimator===estimator&&x.model===v.model).sort((a,b)=>a.fraction-b.fraction)
plot={points:lines.map(x=>({x:x.fraction,y:x.profit,z:x.fraction*v.blanket_profit})),selected:v,format:cash}
body='<div class="grid">'+graph('Profit by audience size','Validation · $50 per incremental conversion · $0.05 per '+(pricing?'exposed user':'assignment'),v.model,'<span>Selected at '+pct(v.fraction)+'</span>')+`
<article class="card dark"><div class="cap">Holdout &nbsp; / &nbsp; ${estimator}</div><h3>Estimated incremental profit</h3><div class="big">${cash(p.profit)}</div><p>95% CI &nbsp; ${cash(p.profit_low)} – ${cash(p.profit_high)}</p>
<div class="row" style="margin-top:23px"><small>Audience targeted</small><strong>${pct(p.fraction)}</strong></div><div class="meter"><i style="width:${pct(p.fraction)}"></i></div>
${stat('People targeted',n(p.n_target))}${stat('Extra conversions',n(p.incremental_conversions))}${stat('Estimated cost',cash(p.estimated_spend))}${stat('Gain vs frozen random',cash(p.gain_vs_budget_random))}</article></div>`
body+=note(pricing?(budget===1?'A tight budget rewards selective targeting.':'Broad targeting performs about as well as random selection.'):'Paying for every assignment favors a smaller audience.',
(pricing?'Only exposed users incur a cost. ':'Every selected person costs $0.05, even if they never see the ad. ')+
'The adjusted 95% interval for gain over the frozen random policy is '+cash(p.gain_bonf_low)+' to '+cash(p.gain_bonf_high)+'. '+(p.gain_bonf_low>0?'The estimated advantage remains positive across this interval.':'The interval includes zero.')+(p.budget&&p.estimated_spend>p.budget?' Estimated cost exceeds this cap despite meeting it in prediction.':''))
body+=`<details class="card"><summary>Compare all five budgets · ${p.scenario} pricing</summary><p>The same rule can win under multiple caps. Predicted spend determines eligibility.</p>${table(['Cap','Model','Target','Predicted cost','Estimated cost','Profit','Gain vs random'],budgets.map((s,i)=>{let x=data.test.find(x=>x.policy_id===pricing*5+i&&x.estimator===estimator);return [s,x.model,pct(x.fraction),cash(x.predicted_spend),cash(x.estimated_spend),cash(x.profit),cash(x.gain_vs_budget_random)]}),budget)}</details>
<details class="card"><summary>How to read the chart and estimates</summary><p>AIPW selected a model and cutoff on 2,797,221 validation rows. The curve includes thresholds above the budget cap. The dashed line targets the same audience share at random. Switching to IPW evaluates the same rule.</p><p>Applying the cutoff to 2,793,907 holdout rows changes the share slightly. Profit equals $50 times estimated extra conversions minus estimated cost. The comparison uses a random policy fixed on validation, so test spend can differ. Gain intervals adjust for ten comparisons. Profit intervals are pointwise.</p></details>`
}else if(page===1){
controls=O
let x=data.a.estimates[outcome]
body=`<div class="grid"><article class="card"><h2>What changed with assignment?</h2><p>Full experiment · ${target} rate</p>${[['Control',x.control_rate,x.n_control],['Assigned',x.assigned_rate,x.n_assigned]].map(([name,r,count],i)=>`<h3 class="row">${name} · ${n(count)} people <b>${(r*100).toFixed(4)}%</b></h3><div class="meter" style="height:22px;background:#eef3ef"><i style="background:${i?'#008469':'#94ada7'};width:${pct(r/x.assigned_rate)}"></i></div>`).join('')}<br><p>Both bars start at zero. The difference measures the effect of being assigned to advertising, including people who never saw it.</p></article>
<article class="card dark"><div class="cap">Intent to treat</div><div class="big">+${x.itt_pp.toFixed(4)} pp</div><p>95% CI · ${x.itt_ci_low_pp.toFixed(4)} to ${x.itt_ci_high_pp.toFixed(4)} percentage points</p><br>${stat('Total observations',n(data.a.n))}${stat('Exposed among assigned',pct(x.first_stage))}${stat('Exposed controls',0)}</article></div>`
body+=note('Why exposure can mislead','People who see ads may already be more active. The naïve exposure comparison is '+x.naive_pp.toFixed(3)+' percentage points. Dividing the assignment effect by the exposure difference gives '+x.late_pp.toFixed(3)+' points for people whose exposure changes with assignment, assuming random assignment, exclusion, monotonicity and no interference.')
body+='<details class="card"><summary>Inspect the data split</summary>'+table(['Sample','Group','Rows','Visits','Conversions','Exposed'],data.splits.map(x=>[x.split,x.treatment?'Assigned':'Control',n(x.n),n(x.visits),n(x.conversions),n(x.exposed)]))+'</details>'
}else if(page===2){
controls=O+control('Ranking model','model',models,true)+E
let filter=x=>x.outcome===target&&x.estimator===estimator,rows=data.ranking.filter(filter).sort((a,b)=>b.Qini-a.Qini),m=models[model]
plot={points:data.lines.filter(x=>filter(x)&&x.model===m).map(x=>({x:x.fraction,y:x.gain*1e5,z:x.random_gain*1e5})),format:n}
body='<div class="grid">'+graph('Cumulative incremental '+target+'s','Holdout · per 100,000 eligible people',m)+`<article class="card dark"><div class="cap">Holdout · Qini × 10,000</div><h3>Ranking performance</h3>${rows.map(x=>stat(x.model===m?'● '+x.model:x.model,(x.Qini*1e4).toFixed(3))).join('')}<br><p>Qini measures the area between the model curve and random targeting.</p></article></div>`
body+=note(m,['Ranks people by predicted probability of exposure.','Ranks people by predicted response under assignment.','Uses one model and changes the assignment input to estimate lift.','Fits separate response models for assigned and control groups.','Learns from outcome predictions corrected with weighted residuals.','Uses residuals to isolate variation associated with assignment.'][model]+' Small differences in ranking do not establish statistical superiority.')
body+='<details class="card"><summary>Compare validation and holdout Qini × 10,000</summary>'+table(['Model','Baseline IPW','Validation '+estimator,'Holdout '+estimator],rows.map(x=>[x.model,...[data.base.filter(y=>y.outcome===target),data.advanced.filter(filter),rows].map(list=>{let y=list.find(y=>y.model===x.model);return y?(y.Qini*1e4).toFixed(3):'—'})]))+'</details>'
}else{
body=`<article class="card"><h2>Holdout effects in percentage points</h2><p>Assignment probability 85% · 2,793,907 observations</p>${table(['Outcome','Raw difference','IPW','AIPW','AIPW − IPW'],['conversion','visit','exposure'].map(o=>{let [i,a]=['IPW','AIPW'].map(e=>data.audit.find(x=>x.outcome===o&&x.estimator===e));return [o,pp(i.raw_difference),pp(i.estimate),pp(a.estimate),pp(a.estimate-i.estimate)]}))}<h3>Why show both?</h3><p>Inverse probability weighting (IPW) weights outcomes by assignment probabilities. Augmented IPW adds outcome predictions and weights the remaining errors. Changing to the observed assignment rate leaves a gap. Conditional imbalance or differences across pooled trials could contribute. Trial identifiers are unavailable.</p></article>`
body+=note('Limits of the holdout','Policies were frozen before test scoring. Early aggregate summaries included test observations. Rounded thresholds were reconstructed on validation to restore tied scores. Intervals assume independent observations and may understate uncertainty if rows cluster.')
body+='<article class="card" style="margin-top:16px"><h2>Research notes</h2>'+['Experiment and compliance','Baseline models','Causal learners','Policy selection','Holdout evaluation'].map((s,i)=>`<p><a download href="phase${i+1}_observations.md">0${i+1} &nbsp; ${s} ↓</a></p>`).join('')+'</article>'
}
$('#controls').style.display=controls?'flex':'none';$('#controls').innerHTML=controls;$('section').innerHTML=body;draw()
}

