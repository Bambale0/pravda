import {settingsFor, precipitation} from './calendar.mjs'
import {atmosphere} from './weather.mjs'

const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const stage = $('#landscape'), world = $('.world'), fox = $('.fox')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const portrait = matchMedia('(max-aspect-ratio:1/1), (max-width:720px) and (min-height:501px)')
const fx = atmosphere($('canvas'))
const names = {winter:'Зима',spring:'Весна',summer:'Лето',autumn:'Осень'}
const prefs = {
  get(key) { try {return localStorage.getItem('pravda-scene-'+key)} catch {return null} },
  set(key,value) { try {localStorage.setItem('pravda-scene-'+key,value)} catch {} }
}
let mode = prefs.get('season')
if (!Object.hasOwn(names,mode)) mode = 'auto'
let weatherCode = null, state, generation = 0, weatherRequest, refresh
let paused = reduce.matches || prefs.get('paused')==='true'
let width, height, area, near, edge, layout, raf, prev = 0, time = 0
let targetX=0, targetY=0, dx=0, dy=0, runStart=-100, direction=1
const point = (x,y)=>[area.left+area.w*x+dx, area.top+area.h*y+dy]

function resize(){
  width=stage.clientWidth
  height=stage.clientHeight
  const mobile=portrait.matches
  const h=Math.max(height*(mobile ? .85 : 1.035),width*1.04*941/1672)
  const w=h*1672/941
  const focus=mobile ? .53 : .655
  area={w,h,left:Math.min(-8,Math.max(width-w+8,width*focus-.655*w)),top:mobile ? height-h+7 : (height-h)*.5}
  Object.assign(world.style,{left:area.left+'px',top:area.top+'px',width:w+'px',height:h+'px'})
  layout=mobile ? 'portrait' : 'wide'
  fx.resize(width,height)
  render()
}

function garland(kind){
  const tree=$('#garland')
  if(tree.dataset.kind===kind) return
  tree.dataset.kind=kind
  tree.replaceChildren()
  if(kind==='off') return
  for(let i=0;i<27;i++){
    const bulb=document.createElement('i')
    const t=i/26
    bulb.style.left=(43.6+31.8*t)+'%'
    bulb.style.top=(48.3-10.6*Math.min(1,t/.69)+Math.max(0,t-.69)*11.5+Math.abs(Math.sin(t*Math.PI*4))*1.2)+'%'
    bulb.style.animationDelay=-i*.29+'s'
    tree.append(bulb)
  }
}

async function select(value){
  const id=++generation
  const next=settingsFor(value,Date.now(),weatherCode)
  if(next.season!==state?.season){
    const pic=new Image()
    pic.className='photo'
    pic.alt=''
    pic.fetchPriority='high'
    pic.src='/art/'+next.season+'.webp'
    try { await pic.decode() } catch {
      if(id===generation) $('#notice').textContent='Не удалось загрузить пейзаж. Попробуйте выбрать сезон ещё раз.'
      return
    }
    if(id!==generation) return
    $('#notice').textContent=''
    const layer=document.createElement('div')
    layer.className='layer'
    near=pic.cloneNode()
    edge=pic.cloneNode()
    near.classList.add('near')
    edge.classList.add('edge')
    layer.append(pic,near,edge)
    const layers=$('#layers')
    layers.append(layer)
    setTimeout(()=>{while(layer.previousElementSibling) layer.previousElementSibling.remove()},1250)
    fox.hidden=false
  }
  mode=value
  state=next
  prefs.set('season',mode)
  stage.dataset.phase=state.phase
  stage.dataset.season=state.season
  stage.dataset.effect=state.effect
  garland(state.holiday)
  for(const b of all('.seasons button')){
    b.setAttribute('aria-pressed',String(b.dataset.season===state.season))
  }
  $('#mode').textContent=names[state.season]+(mode==='auto' ? ' · по московскому календарю' : ' · выбрано вручную')
  $('#auto').hidden=mode==='auto'
  if(mode!=='auto') disableWeather()
  render()
}

function disableWeather(){
  clearTimeout(refresh)
  weatherRequest?.abort()
  weatherCode=null
  $('#live').checked=false
  $('#forecast').textContent=''
}
async function requestWeather(){
  clearTimeout(refresh)
  weatherRequest?.abort()
  const controller=weatherRequest=new AbortController()
  const timer=setTimeout(()=>controller.abort(),7000)
  $('#forecast').textContent='Уточняем погоду…'
  try {
    const url=new URL('https://api.open-meteo.com/v1/forecast')
    url.search=new URLSearchParams({latitude:'60.22',longitude:'30.27',current:'temperature_2m,weather_code'})
    const response=await fetch(url,{signal:controller.signal,referrerPolicy:'no-referrer'})
    if(!response.ok) throw Error()
    const {current}=await response.json()
    const kind=precipitation(current.weather_code)
    if(!kind || !Number.isFinite(current.temperature_2m)) throw Error()
    if(controller!==weatherRequest || !$('#live').checked) return
    weatherCode=current.weather_code
    $('#forecast').textContent=Math.round(current.temperature_2m)+' °C · '+({rain:'дождь',snow:'снег',clear:'без осадков'})[kind]
  } catch {
    if(controller!==weatherRequest || !$('#live').checked) return
    weatherCode=null
    $('#forecast').textContent='Погода недоступна. Показываем обычный сезонный пейзаж.'
  } finally { clearTimeout(timer) }
  select('auto')
  refresh=setTimeout(requestWeather,15*60*1000)
}
$('#live').onchange=()=>{
  if($('#live').checked) requestWeather()
  else {disableWeather();select('auto')}
}
$('#auto').onclick=()=>select('auto')
for(const b of all('.seasons button')) b.onclick=()=>{disableWeather();select(b.dataset.season)}
setInterval(()=>{if(mode==='auto' && !document.hidden) select(mode)},60000)

function render(){
  if(!area || !state) return
  const mobile=layout==='portrait'
  const breeze=paused ? 0 : Math.sin(time*.7)
  world.style.transform='translate3d('+dx+'px,'+dy+'px,0)'
  near.style.transform='translate('+dx*.95+'px,'+dy*.9+'px) rotate('+breeze*.42+'deg)'
  edge.style.transform='translate('+dx*.55+'px,'+dy*.5+'px) rotate('+breeze*.22+'deg)'
  const t=(time-runStart)/2.3
  const moving=t>=0 && t<1
  const progress=moving ? t*t*(3-2*t) : 1
  const x=mobile ? .655-.30*width/area.w : Math.max(.34, (.18*width-area.left)/area.w)
  const span=mobile ? width/area.w*.105 : Math.min(.103,.11*width/area.w)
  const distance=direction===1 ? 1-progress : progress
  const size=mobile ? Math.min(width*.215,area.w*.08) : area.w*.087
  const jump=moving ? Math.abs(Math.sin(t*Math.PI*8))*size*.095 : 0
  fox.style.width=size+'px'
  fox.style.left=(x-distance*span)*area.w-size/2+'px'
  fox.style.top=area.h*(mobile ? .745 : .828)-size*.86-jump+'px'
  fox.style.transform='scaleX('+direction+')'
  const blink=time%4.3>4.14 || (time+2.6)%13<.2
  fox.firstElementChild.style.backgroundPosition=moving ? (Math.floor(t*16)%2?'100% 100%':'0 100%') : (blink?'100% 0':'0 0')
  fx.draw(state,time,point,paused)
}

function run(){
  if(!paused && time-runStart>2.5){direction*=-1;runStart=time}
}
fox.addEventListener('click',run)
function frame(now){
  const dt=prev ? Math.min((now-prev)/1000,.065) : 0
  if(!prev || dt>=(navigator.hardwareConcurrency<=4 ? .031 : .016)){
    prev=now
    time+=dt
    dx+=(targetX-dx)*(1-Math.exp(-dt*5))
    dy+=(targetY-dy)*(1-Math.exp(-dt*5))
    if(time-runStart>19 && time>10) run()
    render()
  }
  raf=requestAnimationFrame(frame)
}
function playback(){
  cancelAnimationFrame(raf)
  prev=0
  stage.classList.toggle('paused',paused)
  $('#pause').setAttribute('aria-pressed',String(paused))
  $('#pause').title=paused?'Продолжить анимацию':'Пауза'
  $('#pause').setAttribute('aria-label',$('#pause').title)
  if(!paused && !document.hidden && !$('dialog[open]')) raf=requestAnimationFrame(frame)
  else render()
}
$('#pause').onclick=()=>{paused=!paused;prefs.set('paused',paused);playback()}
reduce.onchange=()=>{paused=reduce.matches || prefs.get('paused')==='true';playback()}
document.addEventListener('visibilitychange',()=>{playback();if(!document.hidden) select(mode)})
stage.addEventListener('pointermove',e=>{
  if(paused || e.pointerType==='touch')return
  targetX=(.5-e.clientX/width)*Math.min(18,width*.026)
  targetY=(.5-e.clientY/height)*Math.min(10,height*.025)
})
stage.addEventListener('pointerleave',()=>{targetX=targetY=0})
for(const el of all('[data-open]')){
  el.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return
    e.preventDefault()
    $('dialog[open]')?.close()
    $('#'+el.dataset.open).showModal()
    playback()
  })
}
for(const modal of all('dialog')){
  const btn=document.createElement('button')
  btn.className='close'
  btn.setAttribute('aria-label','Закрыть')
  btn.textContent='×'
  btn.onclick=()=>modal.close()
  modal.prepend(btn)
  modal.onclick=e=>{
    const rect=modal.getBoundingClientRect()
    if(e.target===modal && (e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)) modal.close()
  }
  modal.onclose=playback
}
$('.door').onclick=e=>{
  if(paused || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return
  e.preventDefault()
  const anim=world.animate([{scale:1,filter:'brightness(1)'},{scale:1.75,filter:'brightness(1.5)'}],{duration:570,easing:'cubic-bezier(.58,.04,.5,1)'})
  anim.onfinish=()=>location.assign('/lk/')
}
window.addEventListener('resize',resize)
resize()
playback()
select(mode)
