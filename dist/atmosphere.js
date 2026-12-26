import {solution} from './freekick.js'
const {cos,sin,PI,hypot,max}=Math,TAU=2*PI
export function lighting(v){
  const c=v.c,w=v.W,h=v.H
  c.save()
  if(v.weather===1){
   c.fillStyle='#ffec9316';c.fillRect(0,0,w,h)
   const P=v.P
   v.poly([P(-54,-36),P(54,-36),P(54,-27),P(-54,-17)],'#00172c40')
  }else{
   const g=c.createRadialGradient(w*.52,h*.56,0,w*.5,h*.62,hypot(w,h)*.605)
   g.addColorStop(0,'#e1ffb110');g.addColorStop(.71,'#06325515');g.addColorStop(1,v.weather===2?'#07193376':'#08193557')
   c.fillStyle=g;c.fillRect(0,0,w,h)
   if(v.weather===2){
    c.globalCompositeOperation='screen'
    for(let i=0;i<6;i++)v.glow([i*w/5,-h*.15],h*.39,'#9ccfff')
   }
  }
  c.restore()
 }
export function rain(v){
  const c=v.c,t=v.elapsed,w=v.W,h=v.H
  c.save()
  for(let j=0;j<3;j++){
   c.strokeStyle=['#a6dcff30','#d7ecff52','#edfbff74'][j];c.lineWidth=.52+j*.32
   c.beginPath()
   for(let i=0;i<120-j*41;i++){
    const len=6+7*j+i%5,speed=530+j*260+i%24
    let x=((i*197.97+j*79.3+110*t)%(w+60))-30,y=(i*371.31+speed*t)%(h+80)-40
    c.moveTo(x,y);c.lineTo(x+len*.2,y+len)
   }
   c.stroke()
  }
  c.restore()
 }
export function freeOverlay(v,m){
  const c=v.c,P=v.P,f=m.free
  const p=P(52.5,f.marker.y,f.marker.z),r=p[2]*.55
  if(m.phase==='set'||m.phase==='runup'||m.phase==='kick'){
   c.save();v.oval(p,r,r,'#ffb11761')
   c.beginPath();c.arc(p[0],p[1],r,0,TAU);c.strokeStyle='#ffcb48';c.lineWidth=2.2;c.stroke()
   v.oval(p,r*.33,r*.33,'#ffcd57');c.restore()
  }
  if(m.phase==='set'){
   const t=P(52.5,f.goalY,f.goalZ),shot=solution(f,m.charging?m.power:.69)
   const path=(n)=>{let pt=shot.at(n);return P(pt.x,pt.y,pt.z)}
   let col=m.charging&&m.power>.82?'#ff9b76':m.charging&&m.power>=.57?'#68ff93':'#fafcff'
   for(let j=1;j<=27;j++){
    const pt=path(j/28);v.oval(pt,max(1.45,pt[2]*.04),max(1.45,pt[2]*.04),col)
   }
   let R=max(10,t[2]*.23)
   c.save();c.beginPath();c.arc(t[0],t[1],R,0,TAU);c.strokeStyle='#152638';c.lineWidth=4;c.stroke();c.strokeStyle=col;c.lineWidth=2.1;c.stroke()
   for(let i=0;i<4;i++){let x=sin(i*PI*.5),y=cos(i*PI*.5);v.line([t[0]+x*R*.63,t[1]+y*R*.63],[t[0]+x*R*1.42,t[1]+y*R*1.42],1.6,col)}
   c.restore()
  }else if(m.phase==='kick'){
   c.save()
   for(let i=1;i<f.trail.length;i++){
    let a=f.trail[i-1],b=f.trail[i];c.globalAlpha=i/f.trail.length*.74
    v.line(P(a.x,a.y,a.z),P(b.x,b.y,b.z),i*.25,f.sweet?'#ffbf43':'#f3ffff')
   }
   c.restore()
  }
 }
