// Time is independent of requestAnimationFrame cadence. Distances are in rig units.
export const FPS=30, FRAMES=5*FPS
const tau=2*Math.PI
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
export function route(frame){
  const returning=frame>=75
  const t=clamp((returning?frame-75:frame)/70)
  // Integral of a trapezoidal speed profile, including the two slow steps.
  const ramp=.14
  const travelled=(t<ramp ? t*t/(2*ramp) : t>1-ramp ? 1-ramp-(1-t)**2/(2*ramp) : t-ramp/2)/(1-ramp)
  return {distance:returning?1-travelled:travelled,travelled,dir:returning?-1:1,
    activity:smooth(t/ramp)*smooth((1-t)/ramp)}
}
export function stride(cycles,offset,length){
  const phase=(cycles-offset+10)%1
  const contact=.4
  if(phase<=contact) return {x:(contact/2-phase)*length,lift:0}
  const t=(phase-contact)/(1-contact)
  // Ground-relative horizontal speed reaches zero before touchdown.
  return {x:length*(smooth(t)-t*(1-contact)-contact/2),lift:Math.sin(Math.PI*t)**2*43}
}
function joint(a,b,l1,l2,bend){
  const x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y)||1
  const along=(l1*l1-l2*l2+d*d)/(2*d)
  const h=bend*Math.sqrt(Math.max(0,l1*l1-along*along))
  return [a[0]+(x*along+y*h)/d,a[1]+(y*along-x*h)/d]
}
function link(c,a,b,r1,r2,top,bottom){
  const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)
  c.save()
  c.translate(...a); c.rotate(Math.atan2(dy,dx))
  const g=c.createLinearGradient(0,0,l,0)
  g.addColorStop(0,top);g.addColorStop(1,bottom)
  c.fillStyle=g
  c.beginPath();c.arc(0,0,r1,Math.PI/2,Math.PI*1.5)
  c.arc(l,0,r2,-Math.PI/2,Math.PI/2);c.closePath();c.fill()
  c.clip()
  const shade=c.createLinearGradient(0,-r1,0,r1)
  shade.addColorStop(0,'#ffb76266')
  shade.addColorStop(.52,'#7c331409')
  shade.addColorStop(1,'#1308078c')
  c.fillStyle=shade
  c.fillRect(-r1,-r1,l+r1+r2,2*r1)
  // Repeat the same fine hair pattern in bone coordinates on every frame.
  for(let i=0;i<2;i++){
    c.strokeStyle=i?'#3119093b':'#ffc38536'
    c.beginPath()
    for(let n=i;n<r1*9;n+=2){
      const x=(n*31.37%(l+r1+r2))-r1, y=(n*17.27%(2*r1))-r1
      c.moveTo(x,y); c.lineTo(x+7,y-1.6)
    }
    c.stroke()
  }
  c.restore()
}
function leg(c,anchor,paw,hind,far){
  const ankle=[paw[0]-(hind?13:5),paw[1]-(hind?39:19)]
  const knee=joint(anchor,ankle,hind?59:66,hind?56:64,hind?1:-1)
  const red=far?'#6d3116':'#aa501e',brown=far?'#482921':'#793818',dark=far?'#271d1c':'#3e2922'
  link(c,anchor,knee,hind?28:20,hind?18:13,red,red)
  link(c,knee,ankle,hind?16:12,9,brown,dark)
  link(c,ankle,paw,9,7,dark,dark)
  link(c,paw,[paw[0]+13,paw[1]],8,7,dark,'#251d1c')
}
function piece(c,img,path,x,y,angle,cx,cy){
  c.save()
  c.translate(x,y); c.rotate(angle); c.translate(-cx,-cy)
  c.clip(path); c.drawImage(img,0,0,790,790)
  c.restore()
}

// Separate fur sections on a skeleton. The head pivots at the neck and tail at the hip.
export function makeFox(node){
  const img=new Image()
  img.src='/art/fox.webp'
  const canvas=document.createElement('canvas')
  canvas.width=480; canvas.height=400
  const c=canvas.getContext('2d')
  const tail=new Path2D('M0 465H165L151 550 122 573H0Z')
  const torso=new Path2D('M111 196Q124 136 208 132L274 144 316 200Q299 251 261 246L201 233Q132 285 125 233Z')
  const face=new Path2D('M236 133L233 23H392V163L343 186 320 210 277 209Q237 189 236 133Z')
  const haunch=new Path2D('M131 182Q152 166 188 179Q218 205 194 246L165 266 125 233Z')
  let start=-Infinity,last='',next=9
  node.onclick=()=>{next=0}
  function draw(time,mobile,paused){
    if(!img.complete||!img.naturalWidth)return
    if(time>=next && time-start>=FRAMES/FPS && !paused){
      start=time;next=time+18
    }
    const frame=Math.floor((time-start)*FPS)
    const active=frame<FRAMES
    const blink=time%4.3>4.13
    const key=active ? frame : 'rest'+blink
    if(key===last)return
    last=key
    const pose=route(frame)
    const {dir,activity,distance,travelled}=pose
    const span=mobile?1.26:2.46
    const steps=mobile?2:4
    const cycles=travelled*steps
    const length=span*400/steps
    node.style.transform='translateX('+(distance*span*100)+'%)'
    node.dataset.frame=active?frame:'rest'
    c.clearRect(0,0,480,400)
    if(!active || activity<.025){
      c.save()
      c.translate(240,0);c.scale(active ? dir : 1,1)
      c.drawImage(img,blink?400:0,0,400,400,-200,0,400,400)
      c.restore()
    }else{
      c.save()
      c.translate(240,0);c.scale(dir,1);c.translate(-200,0)
      const beat=cycles*tau
      const bounce=activity*(9*Math.cos(beat*2-2.45)+8)
      const hip=[155,205+bounce+4*activity*Math.sin(beat)]
      const chest=[270,201+bounce-4*activity*Math.sin(beat)]
      function step(hind,far){
        const {x,lift}=stride(cycles,(hind===far?0:.5)+(hind?.075:0),length)
        const foot=[(hind?140:265)+x*activity+(far?13:-5)*(1-activity),341-lift*activity]
        leg(c,hind?hip:chest,foot,hind,far)
      }
      step(true,true);step(false,true)
      piece(c,img,tail,hip[0]+6,hip[1]-9,-.85+activity*(.71+.15*Math.sin(beat-.8)),151,545)
      link(c,hip,chest,40,40,'#a35223','#b9632b')
      piece(c,img,torso,211,205+bounce,(chest[1]-hip[1])/116,211,205)
      step(true,false);step(false,false)
      piece(c,img,haunch,...hip,.17*Math.cos(beat),155,205)
      piece(c,img,face,chest[0]+5,chest[1]-21,activity*(.58+.041*Math.cos(beat*2-.55)),273,177)
      c.restore()
    }
    if(!canvas.isConnected)node.replaceChildren(canvas)
  }
  img.onload=()=>draw(0,false,true)
  return draw
}
