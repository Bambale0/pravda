// Particles live in a frustum. Depth changes apparent size, velocity and parallax.
const tau=2*Math.PI
const wrap=(v,m)=>((v%m)+m)%m
export function atmosphere(canvas) {
  const ctx=canvas.getContext('2d')
  let width,height,count
  const dust=Array.from({length:380},(_,i)=>{
    const z=.38+Math.random()*1.8
    return {x:Math.random()*z,y:Math.random()*z,z,seed:i*17.89}
  })
  function resize(w,h){
    width=w
    height=h
    const scale=Math.min(devicePixelRatio,1.5,Math.sqrt(3000000/(w*h)))
    canvas.width=w*scale
    canvas.height=h*scale
    ctx.setTransform(scale,0,0,scale,0,0)
    count=Math.min(dust.length,Math.floor(w*h/3700)+45)
    if(navigator.hardwareConcurrency<=4) count=Math.floor(count*.56)
  }
  function dot(x,y,r,color){
    ctx.fillStyle=color
    ctx.beginPath()
    ctx.arc(x,y,r,0,tau)
    ctx.fill()
  }
  function halo(x,y,r,color){
    const glow=ctx.createRadialGradient(x,y,0,x,y,r)
    glow.addColorStop(0,color)
    glow.addColorStop(1,'transparent')
    ctx.fillStyle=glow
    ctx.fillRect(x-r,y-r,2*r,2*r)
  }
  function smoke(t,point){
    const [x,y]=point(.534,.174)
    for(let i=0;i<18;i++){
      const a=wrap(t*.11+i/18,1)
      ctx.globalAlpha=.105*(1-a)
      halo(x-73*a*a+6*Math.sin(a*7-t*.85),y-a*height*.22,10+39*a,'#efe8e0')
    }
  }
  function insects(t,point){
    for(let i=0;i<3;i++){
      const [x,y]=point(.495+.045*Math.sin(t*.47+i*3),.73+.035*Math.sin(t*1.1+i)+.02*i)
      ctx.save()
      ctx.translate(x,y)
      ctx.rotate(.3+Math.sin(t+i))
      ctx.scale(.18+Math.abs(Math.sin(t*10+i)),1)
      for(const sign of [-1,1]){
        ctx.fillStyle=i===1?'#ffcd73':'#fff4cd'
        ctx.beginPath()
        ctx.ellipse(sign*3,0,2.7,5,sign*.55,0,tau)
        ctx.fill()
      }
      ctx.restore()
    }
  }
  function sparks(t){
    for(let j=0;j<2;j++){
      const u=t/3+j/2
      const a=u%1
      const x=width*(.23+.23*Math.cos(Math.floor(u)*9+j))
      const y=height*(.18+.09*j)
      ctx.globalAlpha=(1-a)**2
      for(let i=0;i<40;i++){
        const d=(1-(1-a)**3)*(i%3+3)*width*.015
        dot(x+d*Math.cos(i*2.4),y+d*Math.sin(i*2.4)+a*a*85,1.8,'#ffe19f')
      }
    }
  }
  function draw(state,t,point,paused){
    ctx.clearRect(0,0,width,height)
    const {season,effect,holiday}=state
    if(season==='winter'||season==='autumn') smoke(t,point)
    ctx.globalAlpha=1
    if(season==='summer' && effect!=='rain') insects(t,point)
    if(holiday==='fireworks'&&!paused) sparks(t)
    const kind=effect==='clear' ? (season==='winter'?null:season) : effect
    if(!kind)return
    const rain=kind==='rain',snow=kind==='winter'||kind==='snow',summer=kind==='summer'
    const limit=rain||snow?count:Math.ceil(count*.17)
    const [offset]=point(0,0)
    for(let i=0;i<limit;i++){
      const {x,y,z,seed}=dust[i]
      const drift=Math.sin(t*.79+seed)
      const wind=rain ? -t*77 : 13*t+drift*16
      const fall=rain ? 685*t : summer ? 17*Math.sin(seed+t*.7) : 47*t+6*Math.sin(seed+t)
      const px=wrap(x*width/z+(wind+offset*.22)/z,width+44)-22
      const py=wrap(y*height/z+fall/z,height+54)-27
      ctx.globalAlpha=Math.min(.91,.52/z)
      if(snow){
        dot(px,py,1.35/z,'#fffdf7')
      }else if(rain){
        ctx.globalAlpha*=.55
        ctx.strokeStyle='#e2f1ff'
        ctx.beginPath()
        ctx.moveTo(px,py)
        ctx.lineTo(px-1.6/z,py+14/z)
        ctx.stroke()
      }else if(summer){
        ctx.globalAlpha*=.55+.45*Math.sin(seed+t*1.7)
        halo(px,height*.5+py*.43,9/z,'#ffe64c')
        dot(px,height*.5+py*.43,1.48/z,'#fffbc1')
      }else{
        const r=(kind==='autumn'?5:3.3)/z
        ctx.fillStyle=kind==='spring' ? '#fff1eb' : ['#d67c28','#ffc263','#944326'][i%3]
        ctx.beginPath()
        ctx.ellipse(px,py,r,r*(.1+.44*Math.abs(Math.sin(2*t+seed))),seed+t,0,tau)
        ctx.fill()
      }
    }
    ctx.globalAlpha=1
  }
  return {resize,draw}
}
