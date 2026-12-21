import {settingsFor} from './calendar.mjs'
import {atmosphere} from './weather.mjs'

const $=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]

function filter(){
  const tabs=all('[data-section]')
  if(!tabs.length)return
  const key=new URLSearchParams(location.search).get('rubrika')
  const chosen=tabs.find(a=>a.dataset.section===key)||tabs[0]
  for(const tab of tabs){
    if(tab===chosen) tab.setAttribute('aria-current','page')
    else tab.removeAttribute('aria-current')
  }
  for(const story of all('[data-story]')){
    story.hidden=chosen!==tabs[0]&&story.dataset.story!==key
  }
  document.title=chosen.textContent+' | СНТ «Правда»'
}
for(const tab of all('[data-section]')){
  tab.onclick=e=>{
    if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return
    e.preventDefault()
    if(tab.href!==location.href) history.pushState(null,'',tab.href)
    filter()
  }
}
window.addEventListener('popstate',filter)
filter()

const root=$('.panorama'), image=$('.vista img'), pause=$('#pause')
const fx=atmosphere($('.vista canvas'))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let visible=true,paused=false,raf,time=0,previous=0,w,h,pan=0,target=0,state
const fixed=image.dataset.fixed
function sync(){
  let mode='auto'
  try{
    mode=localStorage.getItem('pravda-scene-season')||mode
    paused=localStorage.getItem('pravda-scene-paused')==='true'
  }catch{}
  paused=paused||reduced.matches
  state=settingsFor(fixed?'winter':mode,Date.now())
  if(fixed){
    state.holiday='off'
    state.season='article'
    if(fixed==='meter-reading')state.effect='clear'
  }
  const src='/art/'+(fixed||state.season)+'.webp'
  if(image.getAttribute('src')!==src)image.src=src
  root.dataset.season=state.season
  pause.setAttribute('aria-pressed',String(paused))
  pause.title=paused?'Продолжить анимацию':'Пауза'
  pause.setAttribute('aria-label',pause.title)
  playback()
}
pause.onclick=()=>{
  paused=!paused
  try{localStorage.setItem('pravda-scene-paused',paused)}catch{}
  pause.setAttribute('aria-pressed',String(paused))
  pause.title=paused?'Продолжить анимацию':'Пауза'
  pause.setAttribute('aria-label',pause.title)
  playback()
}
function draw(){
  if(!w||!h||!state)return
  const iw=Math.max(w,h*1.777)*1.045,ih=iw/1.777
  const left=(w-iw)*(w<700 ? .63 : .5)+pan,top=(h-ih)*.52
  image.style.transform='translate3d('+left+'px,'+top+'px,0)'
  image.style.width=iw+'px'
  fx.draw(state,time,(x,y)=>[left+x*iw,top+y*ih],paused)
}
function loop(t){
  if(!previous||t-previous>=32){
    const dt=previous?(t-previous)/1000:0
    previous=t
    time+=dt
    pan+=(target-pan)*(1-Math.exp(-dt*5))
    draw()
  }
  raf=requestAnimationFrame(loop)
}
function playback(){
  cancelAnimationFrame(raf)
  previous=0
  document.body.classList.toggle('still',paused)
  if(!paused&&visible&&!document.hidden) raf=requestAnimationFrame(loop)
  else if(w)draw()
}
new ResizeObserver(()=>{
  w=root.clientWidth;h=root.clientHeight
  fx.resize(w,h)
  draw()
}).observe(root)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;playback()}).observe(root)
root.onpointermove=e=>{target=(.5-e.clientX/w)*Math.min(16,w*.024)}
root.onpointerleave=()=>{target=0}
window.addEventListener('storage',sync)
window.addEventListener('pageshow',sync)
document.addEventListener('visibilitychange',playback)
reduced.onchange=sync
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('#mobile-nav').classList.contains('open')){
    $('#menu-toggle').click()
    $('#menu-toggle').focus()
  }
})
sync()
