
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const all=q=>Array.from(document.querySelectorAll(q))
const ease='cubic-bezier(.2,.75,.22,1)'
const motion=(node,frames,duration=390,delay=0)=>node.animate(frames,{duration,delay,easing:ease,fill:'backwards'})
const numbers='.dark .big,.stat b,.bar strong,.dark .row strong'
const meters='.track i,.meter i'
let lastPhase=-1,lastMode=-1,frame
function activeBoxes(){
 const result={}
 for(const node of all('nav .on,.tabs .on')){
  const key=node.parentElement.getAttribute('aria-labelledby')||node.parentElement.id||'chapter'
  const a=node.getBoundingClientRect(),b=node.parentElement.getBoundingClientRect()
  result[key]={node,x:a.left-b.left,y:a.top-b.top,w:a.width,h:a.height}
 }
 return result
}
function slide(old){
 for(const [key,b] of Object.entries(activeBoxes())){
  const a=old[key]
  if(!a||!a.w||!b.w||Math.abs(a.x-b.x)+Math.abs(a.y-b.y)<1)continue
  const dx=a.x-b.x+(a.w-b.w)/2,dy=a.y-b.y+(a.h-b.h)/2
  motion(b.node,[{backgroundColor:'transparent',color:'#344f65',offset:0},{backgroundColor:'transparent',color:'#344f65',offset:.32},{offset:1}],310)
  const pill=document.createElement('span')
  pill.className='sliding-pill'
  pill.style.cssText='position:absolute;pointer-events:none;inset:0;z-index:-1;border-radius:inherit;background:'+(key==='chapter'?'#ddf3ef':'#122942')
  b.node.appendChild(pill)
  const anim=motion(pill,[{transform:'translate('+dx+'px,'+dy+'px) scale('+a.w/b.w+','+a.h/b.h+')'},{transform:'none'}],310)
  anim.onfinish=()=>pill.remove()
 }
}
function roll(before){
 const items=[]
 all(numbers).forEach((el,i)=>{
  const end=el.textContent,start=before[i]
  if(!start||start===end)return
  const parse=s=>Number(s.replace(/[$,%]/g,'').replace('−','-'))
  const a=parse(start),b=parse(end)
  if(!Number.isFinite(a+b)||start.includes('%')!==end.includes('%')||start.includes('$')!==end.includes('$'))return
  items.push({el,a,b,end,fmt:end.includes('$')?cash:end.includes('%')?x=>x.toFixed(2)+'%':n})
 })
 if(!items.length)return
 const t=performance.now()
 function tick(now){
  const p=Math.min(1,Math.max(0,(now-t)/340))
  for(const {el,a,b,end,fmt} of items)el.textContent=p===1?end:fmt(a+(b-a)*(1-(1-p)**3))
  if(p<1)frame=requestAnimationFrame(tick)
 }
 tick(t)
}
function render(){
 cancelAnimationFrame(frame)
 const chapter=lastPhase!==state.phase,mode=lastMode!==state.mode
 const oldBoxes=activeBoxes(),before=all(numbers).map(el=>el.textContent)
 const width=all(meters).map(el=>el.style.width)
 const expanded=all('details').map(x=>x.open)
 const scrolls=all('.scroll').map(x=>x.scrollLeft)
 const hero=$('.cover svg')
 const oldChart=$('.chart svg')
 const navLeft=$('nav').scrollLeft
 const direction=lastPhase>state.phase?-1:1
 lastPhase=state.phase;lastMode=state.mode
 buildChapter()
 if(!chapter){
  if(hero&&$('.cover svg'))$('.cover svg').replaceWith(hero)
  if(!mode)all('details').forEach((x,i)=>x.open=expanded[i]??x.open)
  all('.scroll').forEach((x,i)=>x.scrollLeft=scrolls[i]||0)
  $('nav').scrollLeft=navLeft
 }
 if(reduced.matches)return
 slide(oldBoxes)
 if(chapter){
  all('#intro,#controls,section > .grid > .card,section > .card,section > .note,#deep').forEach((el,i)=>{
   motion(el,[{opacity:0,transform:'translate('+direction*12+'px,14px)'},{opacity:1,transform:'none'}],420,Math.min(i*48,175))
  })
  all('.tile').forEach((el,i)=>motion(el,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],440,130+i*65))
 }else if(mode){
  for(const el of all('#deep > *,details[open],#intro > .cap'))motion(el,[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}])
  motion($('section'),[{opacity:.7},{opacity:1}],270)
 }else{
  roll(before)
  for(const el of all('.note p,tbody,.legend'))motion(el,[{opacity:.4},{opacity:1}],300)
 }
 all(meters).forEach((el,i)=>{
  const from=chapter&&!el.closest('#progress')?'0%':width[i]||'0%'
  if(from!==el.style.width)motion(el,[{width:from},{width:el.style.width}],520,chapter?100:0)
 })
 const chart=$('.chart svg')
 if(chart&&chapter){
  motion(chart,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],720,120)
 }else if(chart&&oldChart&&!mode){
  oldChart.removeAttribute('tabindex')
  oldChart.setAttribute('aria-hidden','true')
  oldChart.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'))
  oldChart.style.cssText='position:absolute;inset:0;pointer-events:none'
  chart.after(oldChart)
  const out=motion(oldChart,[{opacity:.8},{opacity:0}],240)
  out.onfinish=()=>oldChart.remove()
  motion(chart,[{opacity:0},{opacity:1}],310)
 }
}
document.addEventListener('toggle',event=>{
 const el=event.target
 if(el.tagName==='DETAILS'&&el.open&&!reduced.matches)
 for(const item of el.children)if(item.tagName!=='SUMMARY')motion(item,[{opacity:0,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],270)
},true)

