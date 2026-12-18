
const chapters=[
['overview','Overview','The decision in brief'],
['experiment','Experiment','Assignment vs exposure','Did the ad change behavior?','An ad platform can choose whom to target. It cannot guarantee who sees an ad. Start with the two groups defined before delivery.'],
['baselines','Baselines','Response and reach','Who rises to the top?','Imagine you can target only a fraction of the audience. Compare four ways to order the same people and see how many additional events each list captures.'],
['models','Model lab','Uplift and uncertainty','Can we find the persuadable?','A good ranking captures extra outcomes early. Follow each curve from a small, high-scoring group to the full population.'],
['policy','Policy lab','Budgets and costs','How much reach is worth buying?','The best audience depends on what triggers a charge. Compare ten policies selected on validation and evaluated on a separate holdout.'],
['holdout','Holdout','Results and sensitivity','Does the decision hold up?','Keep the targeting rule fixed. Change the assumed value of a conversion or the unit cost to see when the campaign stops paying for itself.'],
['evidence','Evidence','Methods and phase notes','What can we conclude?','Inspect the estimator gap, the assumptions behind the results and the original research notes.']]
Object.assign(state,{mode:0,share:0,calibration:0,price:1,unit:1})
const icon=i=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="'+['M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20','M3 3V21H22M8 17V11M13 17V5M18 17V8','M3 20Q3 13 10 13T17 20M14 7A4 4 0 1 1 6 7A4 4 0 1 1 14 7M16 4Q23 8 16 11M17 14Q22 14 22 20','M2 12Q12 -3 22 12Q12 27 2 12M15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12','M3 18L9 12L13 15L21 6M14 6H21V13'][i]+'"/></svg>'
function art(){
let s='<svg viewBox="0 0 510 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
for(let j=0;j<2;j++){
s+='<g class="ribbon ribbon-'+j+'">'
for(let k=0;k<34;k++){
let color=j?'#ffb081':'#6afade',d='',u=k/33
for(let i=0;i<=100;i++){
let t=i/100,x=t*540,y=211+45*Math.sin(t*5-2.8)+(u-.5)*(105+86*Math.cos(t*7))+(j?1:-1)*(128*t*t+18*Math.sin(t*8+u*2)*t)+Math.sin(t*10+u*4)*14
d+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)
if((i+3*k)%9===0)s+='<circle cx="'+x+'" cy="'+y+'" fill="'+color+'" opacity="'+t+'" r="'+(1+(k%4)*.45)+'"/>'
}
s+='<path d="'+d+'" stroke="'+color+'" stroke-width=".85" fill="none" opacity="'+(.12+.44*u)+'"/>'
if(k===12||k===25)s+='<path class="spark" d="'+d+'" stroke="'+color+'" pathLength="100" fill="none" stroke-linecap="round" stroke-width="2.2" style="animation-delay:-'+(j*2+k/4)+'s"/>'
}
s+='</g>'
}
return s+'<defs><linearGradient id="fade"><stop stop-color="#0d213a"/><stop offset=".44" stop-color="#0d213a" stop-opacity="0"/></linearGradient></defs><rect width="510" height="400" fill="url(#fade)"/></svg>'
}
const banner=art(),tile=(l,v,s,i)=>`<div class="tile"><span class="cap">${l}</span>${icon(i)}<b>${v}</b><small>${s}</small></div>`,card=(title,sub,body)=>`<article class="card"><h2>${title}</h2><p>${sub}</p>${body}</article>`,bar=(l,v,w,alt=false)=>`<div class="bar"><div class="row"><b>${l}</b><strong>${v}</strong></div><div class="track ${alt?'alt':''}"><i style="width:${Math.max(0,Math.min(100,w*100))}%"></i></div></div>`,formula=s=>'<div class="mono">'+s+'</div>'
function route(){
let [slug,mode]=location.hash.slice(1).split('/')
state.phase=Math.max(0,chapters.findIndex(x=>x[0]===slug));state.mode=+(mode==='analyst')
render();document.querySelector('nav .on').scrollIntoView({block:'nearest',inline:'nearest'});window.scrollTo(0,0)
}
function switchMode(i){state.mode=i;history.replaceState(null,'',url(state.phase));render();$('#modes .on').focus({preventScroll:true})}
const url=i=>'#'+chapters[i][0]+(state.mode?'/analyst':'')
function buildChapter(){
let {phase:f,mode:pro,pricing,budget,est,model,outcome,share,price,unit}=state,chapter=chapters[f],id=pricing*5+budget,estimator=['AIPW','IPW'][est],out=['conversion','visit'][outcome],m=models[model],p=data.test.find(x=>x.policy_id===id&&x.estimator===estimator),v=data.validation.find(x=>x.policy_id===id&&x.estimator===estimator)
document.title=chapter[1]+' · Criteo Uplift'
$('#modes').innerHTML=['Story','Analyst'].map((s,i)=>`<button class="${i===pro?'on':''}" aria-pressed="${i===pro}" onclick="switchMode(${i})">${icon(i)}${s}</button>`).join('')
$('nav').innerHTML=chapters.map(([slug,l,sub],i)=>`<a href="${url(i)}" ${i===f?'class="on" aria-current="page"':''}><em>${i===6?'EV':'0'+i}</em><div>${l}<small>${sub}</small></div></a>`).join('')
$('#progress').innerHTML='Chapter '+(f+1)+' of 7<div class="meter"><i style="width:'+pct((f+1)/7)+'"></i></div>'
$('#intro').innerHTML=f?`<div class="cap">${f===6?'Appendix':'Phase 0'+f} &nbsp; / &nbsp; ${chapter[1]} · ${pro?'Analyst':'Story'}</div><h1>${chapter[3]}</h1><p class="lead">${chapter[4]}</p>`:`<div class="cover">${banner}<div class="cap">Criteo &nbsp; / &nbsp; Causal machine learning</div><h1>The value of<br><i>showing an ad</i></h1><p>Who buys because of an ad, and who would have bought anyway? Explore how that distinction changes where to spend a campaign budget.</p><a class="cta" href="${url(1)}">Start the study &nbsp; →</a><a class="ghost" href="${url(4)}">Open policy lab ↗</a></div><div class="tiles">${tile('Audience','13.98M','Experiment rows',2)+tile('Delivery','3.60%','Of assigned users saw an ad',3)+tile('Conversion','+0.115 pp','Assignment effect',4)}</div>`
$('#next').innerHTML=(f?'<a href="'+url(f-1)+'">← '+chapters[f-1][1]+'</a>':'')+'<a href="'+url((f+1)%7)+'">'+chapters[(f+1)%7][1]+' &nbsp; →</a>'
let E=control('Estimator','est',['AIPW','IPW']),B=control('Budget cap','budget',budgets),P=control('Pay per','pricing',['Assignment','Exposure']),O=control('Outcome','outcome',['Conversion','Visit']),extra='',body='',controls=''
plot=null;state.page=[-1,1,-1,2,0,-1,3][f]
if(state.page>=0)original()
else{
if(f===0){
let rows=[0,5].map(i=>data.test.find(x=>x.policy_id===i+budget&&x.estimator===estimator))
$('#intro').innerHTML+='<h2>One campaign, two ways to pay</h2><p>Compare the selected audiences on the holdout at $50 per extra conversion and $0.05 per charge.</p>'
controls=B+(pro?E:'<small>'+estimator+' · Holdout estimates</small>')
body='<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))">'+rows.map((x,i)=>card(i?'Pay per exposure':'Pay per assignment',i?'Each exposed user incurs a single charge.':'Each person selected incurs a cost.',bar('Audience targeted',pct(x.fraction),x.fraction,i)+stat('Estimated profit',cash(x.profit))+stat('Gain vs frozen random',cash(x.gain_vs_budget_random)))).join('')+'</div>'
body+=note(budget===1?'At $1,000, both policies concentrate spending.':'What you pay for changes whom you target.',budget===1?'Even exposure pricing rewards a short list when the budget is tight. Try $5,000 to see when that changes.':'Paying only for exposure makes broad targeting affordable. Its estimated advantage over random selection is close to zero. Paying per assignment makes each extra name costly.')
if(pro)extra=card('Policy uncertainty','Bonferroni-adjusted 95% gain intervals across ten frozen policies.',table(['Basis','Model','Targeted','Cost','Gain interval'],rows.map(x=>[x.scenario,x.model,n(x.n_target),cash(x.estimated_spend),cash(x.gain_bonf_low)+' to '+cash(x.gain_bonf_high)])))
}
if(f===2){
let fraction=[.1,.2,.3,.5][share],rows=research.top.filter(x=>x.outcome===out&&x.fraction===fraction).sort((a,b)=>b.gain_per_population-a.gain_per_population),max=rows[0].gain_per_population
controls=O+control('Top share','share',['10%','20%','30%','50%'])
body=card('Estimated extra '+out+'s','Validation · IPW · '+n(2797221*fraction)+' targeted out of 2,797,221',rows.map(x=>bar(x.model,n(x.incremental_events_validation_scale),x.gain_per_population/max,x.model.includes('only'))).join(''))
body+=note('What do the rankings learn?','Response predicts who will act. Reachability predicts who will see the ad. S- and T-learners estimate how assignment changes behavior. Here '+rows[0].model+' has the largest point estimate. The order can change with audience size.')
if(pro){
let cal=research.cal.filter(x=>x.outcome===out&&x.model===['S-learner','T-learner'][state.calibration])
extra=card('Calibration by score bin','Compare predicted effects with measured assignment effects. Intervals are pointwise.','<br>'+control('Learner','calibration',['S-learner','T-learner'])+table(['Bin','Rows','Predicted','Observed IPW','95% lower','95% upper'],cal.map(x=>[x.score_bin,n(x.n),pp(x.mean_predicted_uplift),pp(x.observed_ipw_uplift),pp(x.ci_low),pp(x.ci_high)])))
}}


if(f===5){
controls=P+B+E
let rows=research.prices.filter(x=>x.policy_id===id&&x.estimator===estimator),values=[10,50,100],costs=[.01,.05,.25],x=rows.find(x=>x.value===values[price]&&x.cost===costs[unit])
body='<div class="grid">'+card('Reprice the same audience',p.model+' · '+pct(p.fraction)+' targeted · '+n(p.n_target)+' people','<br>'+control('Value per extra conversion','price',values.map(cash))+'<br>'+control('Cost per '+(pricing?'exposed user':'assignment'),'unit',costs.map(x=>'$'+x.toFixed(2)))+'<br><p>The cap selects the original rule. Repricing changes its economics without choosing a new audience.</p>')+
`<article class="card dark"><div class="cap">Holdout profit</div><div class="big">${cash(x.profit)}</div><small>95% CI · ${cash(x.low)} to ${cash(x.high)}</small>${stat('Predicted spend',cash(x.predicted_spend))}${stat('Extra conversions',n(p.incremental_conversions))}${stat('Budget check',!p.budget?'Uncapped':x.predicted_spend>p.budget?'Over cap':'Within cap')}</article></div>`
body+=note(x.low>0?'Estimated profit stays positive across the interval.':x.high<0?'The entire interval falls below zero.':'The interval includes zero.',(p.budget&&x.predicted_spend>p.budget?'The repriced rule exceeds the original budget. ':'')+'These are hypothetical returns relative to showing no ads. A profitable campaign can still offer little advantage over random targeting.')
if(pro)extra=card('Sensitivity matrix','Rows vary conversion value. Columns vary unit cost. Select a cell to inspect its interval.',table(['Value / cost',...costs.map(x=>'$'+x.toFixed(2))],values.map((val,i)=>[cash(val),...costs.map((cost,j)=>{let z=rows.find(x=>x.value===val&&x.cost===cost);return `<button aria-pressed="${price===i&&unit===j}" class="${z.profit>0?'positive':'negative'}" onclick="state.price=${i};change('unit',${j})">${cash(z.profit)}</button>`})])))+card('Threshold audit','All '+research.checks.length+' validation score arrays reloaded with zero maximum absolute difference. Rounded cutoffs were reconstructed on validation to retain tied scores. The first export recorded the original policy hash.',table(['At $50 / $0.05','Target share','Profit','Predicted spend'],[v,p].map((x,i)=>[i?'Holdout':'Validation',pct(x.fraction),cash(x.profit),cash(x.predicted_spend)])))
}
$('#controls').innerHTML=controls;$('#controls').style.display='flex';$('section').innerHTML=body
}
if(pro){
if(f===1)extra=card('Delivery breakdown','Exposure occurs after assignment. Conditioning on delivery changes the composition of the comparison groups.',table(['Group','Rows','Visits','Conversions','Conversion rate'],data.a.cells.map((x,i)=>[['Control','Assigned, unseen','Assigned, seen'][i],n(x.n),n(x.visits),n(x.conversions),pct(x.conversion_rate)]))+formula('ITT = E[Y | Z = 1] − E[Y | Z = 0]  ·  LATE = ITT / Δ exposure'))+card('Feature balance','Absolute standardized mean differences. Larger values indicate less comparable groups. The exposed subset differs sharply from controls.',table(['Feature','Assigned vs control','Exposed vs control'],data.a.balance.slice().sort((a,b)=>Math.abs(b.exposed_vs_control)-Math.abs(a.exposed_vs_control)).map(x=>[x.feature,...[x.assigned_vs_control,x.exposed_vs_control].map(y=>'<div style="background:linear-gradient(90deg,#c3eee7 '+Math.min(100,Math.abs(y)*100)+'%,transparent 0)">'+Math.abs(y).toFixed(4)+'</div>')])))
if(f===3){
let pairs=research.pairs.filter(x=>x.outcome===out&&x.estimator===estimator&&x.model===m),groups=research.groups.filter(x=>x.outcome===out&&x.model===m),q=x=>(x*10000).toFixed(3)
extra=card('Paired ranking differences',m+' minus reference on validation · Qini × 10,000. Intervals spanning zero leave the ordering uncertain.',table(['Reference','Difference','SE','95% lower','95% upper'],pairs.map(x=>[x.reference,q(x.delta_Qini),q(x.se),q(x.ci_low),q(x.ci_high)])))+card('How effects vary by score','Validation groups · raw assignment effect (ITT), delivery difference and implied effect among compliers (LATE). Small delivery differences can make the ratio unstable.',table(['Bin','Rows','ITT','Delivery Δ','LATE','LATE 95% interval'],groups.map(x=>[x.bin,n(x.n),pp(x.ITT),pp(x.first_stage),pp(x.LATE),pp(x.LATE_low)+' to '+pp(x.LATE_high)])))
}
if(f===4){
let rows=research.policies.filter(x=>x.scenario===p.scenario&&x.budget===p.budget).sort((a,b)=>b.profit-a.profit)
extra=card('Candidate rankings at this cap','Validation · AIPW selected the rule even when the sensitivity view uses IPW. Each row shows the best feasible threshold for its ranking.',formula(pricing?'Expected net value = $50 × uplift − $0.05 × predicted reach':'Expected net value = $50 × uplift − $0.05')+table(['Ranking','Target','Extra conversions','Predicted cost','Profit'],rows.map(x=>[x.model,pct(x.fraction),n(x.incremental_conversions),cash(x.predicted_spend),cash(x.profit)]),rows.findIndex(x=>x.model===p.model)))
}
if(f===6)extra=card('Propensity sensitivity','Holdout estimates using the nominal versus observed assignment probability.',table(['Outcome','Estimator','Nominal 0.85','Empirical'],data.audit.filter(x=>!x.estimator.includes('_')).map(x=>[x.outcome,x.estimator,pp(x.estimate),pp(data.audit.find(y=>y.outcome===x.outcome&&y.estimator===x.estimator+'_empirical_p').estimate)]))+formula('AIPW = m₁(X) − m₀(X) + Z(Y − m₁(X))/p − (1 − Z)(Y − m₀(X))/(1 − p)')+'<p>Z is assignment, Y is the outcome and p is assignment probability. The two m terms predict outcomes under assignment and control. Average this expression across observations to estimate the effect.</p>')
}
$('#deep').innerHTML=pro?extra:note('Explore the evidence','<button class="link" onclick="switchMode(1)">Switch to Analyst ↗</button> &nbsp; '+['Compare adjusted gain intervals.','Check feature balance and delivery groups.','Inspect calibration by score bin.','Review paired differences and subgroup effects.','Compare the ten candidate rankings.','Open the pricing matrix and threshold audit.','Check propensity sensitivity.'][f])
if(pro)document.querySelectorAll('section details').forEach(x=>x.open=true)
if(f===0) document.querySelector('.grid').classList.add('compare')
}
window.addEventListener('hashchange',route)
route()


