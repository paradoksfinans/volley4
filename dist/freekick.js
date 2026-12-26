import {clamp} from './data.js'
// Each challenge defines the spot, keeper's side and number of defenders.
export const spots=[[19,0,-1,3],[20,6,1,3],[22,-7,-1,4],[23,1,1,4],[21,-12,1,4],[24,11,-1,4],[26,0,1,5],[28,-6,-1,5]]
const {sin,PI,hypot,abs,min,max}=Math
export function prepareFree(m){
 const f=m.free??={turn:0,log:[],points:0,streak:0,best:0}
 if(f.turn===spots.length){m.finish();return}
 const [dx,y,side,n]=spots[f.turn++],x=52.5-dx,d=hypot(dx,y)
 const along=dx/d,lat=-y/d
 f.base={x,y,z:.2};f.dist=Math.round(d);f.side=side;f.bend=0
 f.goalY=0;f.goalZ=1.48;f.marker={y:-side*2.72,z:f.turn%3===0?.73:1.75}
 f.shooter=m.ps[[9,7,10,8,6,9,10,9][f.turn-1]]
 f.keeper=m.ps[11]
 f.shot=null;f.result='';f.elapsed=0;f.gain=0;f.trail=[];f.outcome=null;f.sweet=false
 m.phase='set';m.power=0;m.charging=false;m.ball={...f.base};m.flash=0;m.t=0
 const reset={dive:0,kick:0,pace:0,step:0,jump:0,wall:false}
 Object.assign(f.shooter,reset,{x:x-1.42*along+.77*lat,y:y-1.42*lat-.77*along,yaw:Math.atan2(lat,along)})
 Object.assign(f.keeper,reset,{x:51.94,y:1.05*side,yaw:Math.PI})
 f.wall=m.ps.slice(12,12+n).map((pl,j)=>{
  let w=(j-(n-1)/2)*.73-.51*side
  return Object.assign(pl,reset,{wall:true,x:x+9.15*along-w*lat,y:y+9.15*lat+w*along,yaw:Math.atan2(-lat,-along)})
 })
 f.players=[f.shooter,f.keeper,...f.wall]
 m.fx('whistle')
}
export function solution(f,power){
 const {x,y,z}=f.base
 const speed=17+15*power,distance=hypot(52.5-x,f.goalY-y)
 const err=power<.57?power-.57:power>.82?power-.82:0
 const time=distance/speed,curve=f.bend*(1.9+distance*.013)*(.68+power*.47)
 // A quadratic lateral bend and gravity plus topspin give continuous velocity.
 const apex=1.66+clamp((distance-19)*.04,0,.62)-power*.43+max(0,f.goalZ-1.6)*.65
 const end=f.goalY+err*(f.bend||f.side)*1.6,high=f.goalZ+err*(err>0?6.6:2.6)
 const at=u=>({x:x+(52.5-x)*u,y:y+(end-y)*u+4*u*(1-u)*curve,z:max(.176,z+(high-z)*u+4*u*(1-u)*apex)})
 return {at,time,speed:Math.round(speed*3.6),end,high,curve}
}
export function freeInput(m,a){
 const f=m.free
 if(m.phase==='verdict'){if(f.elapsed>.38)prepareFree(m);return}
 if(m.phase!=='set')return
 if(a==='shoot'&&!m.charging){m.charging=true;m.power=.04}
 if(['pass','through','skill'].includes(a))f.bend={pass:-1,through:1,skill:0}[a]
}
export function strikeFree(m){
 const f=m.free
 if(!m.charging||m.phase!=='set')return
 f.shot=solution(f,m.power);f.sweet=m.power>=.57&&m.power<=.82
 m.phase='runup';m.charging=false;f.elapsed=0
 f.from={x:f.shooter.x,y:f.shooter.y}
}
function outcome(m,kind){
 const f=m.free
 f.outcome=kind;f.elapsed=0;m.phase='verdict'
 const goal=kind==='goal',bonus=goal&&hypot(m.ball.y-f.marker.y,m.ball.z-f.marker.z)<.55
 f.streak=goal?f.streak+1:0;f.best=max(f.best,f.streak)
 f.gain=goal?(100+f.dist*5+(f.sweet?75:0)+(bonus?250:0)+(f.bend?35:0)+50*(f.streak-1)):0
 f.points+=f.gain;f.log.push({kind,bonus,gain:f.gain,speed:f.shot.speed})
 if(goal)m.score[0]++
 f.result=bonus?'Volltreffer!':{goal:'Tor!',wall:'Mauer!',save:'Gehalten!',post:'Aluminium!',miss:'Vorbei!'}[kind]
 m.fx(kind==='goal'?'goal':kind==='post'?'post':kind==='miss'?'whistle':'save')
}
export function freeStep(m,dt,input){
 const f=m.free,g=f.keeper,k=f.shooter
 m.t+=dt;f.elapsed+=dt
 if(m.phase==='set'){
  f.goalY=clamp(f.goalY+input.x*dt*4.4,-3.92,3.92)
  f.goalZ=clamp(f.goalZ-input.y*dt*2.2,.26,2.77)
  g.y=f.side*1.05+sin(m.t*2)*.14;g.step=m.t*5;g.pace=.6
  if(m.charging){m.power=min(1,m.power+dt*.88);if(m.power===1)strikeFree(m)}
  return
 }
 if(m.phase==='runup'){
  const t=min(1,f.elapsed/.31)
  k.x=f.from.x+(f.base.x-.66-f.from.x)*t;k.y=f.from.y+(f.base.y-.21-f.from.y)*t
  k.step=t*PI*2;k.pace=4
  if(t===1){m.phase='kick';k.kick=.32;k.pace=0;f.elapsed=0;m.flash=.16;m.fx(f.sweet?'boom':'kick');m.stats[0][0]++}
  return
 }
 if(m.phase==='verdict'){
  const t=f.elapsed
  f.wall.forEach(p=>p.jump=max(0,p.jump-dt*2.7));k.kick=max(0,k.kick-dt)
  if(f.outcome==='goal')m.ball.x=min(54.02,m.ball.x+dt*7)
  else if(f.outcome==='miss')m.ball.x+=dt*8
  else m.ball.x-=dt*4
  m.ball.z=max(.19,m.ball.z-dt*2.5)
  if(t>2.05)prepareFree(m)
  return
 }
 const u=min(1,f.elapsed*.79/f.shot.time),b=f.shot.at(u),prev=m.ball
 m.ball=b;k.kick=max(0,k.kick-dt)
 f.trail.push({...b});if(f.trail.length>20)f.trail.shift()
 for(const p of f.wall){
  const center=(p.x-f.base.x)/(52.5-f.base.x)
  p.jump=max(0,.47*(1-((u-center+.015)/.22)**2))
  if(prev.x<p.x&&b.x>=p.x){
   const q=f.shot.at(center)
   if(abs(q.y-p.y)<.46&&q.z<2.31+p.jump&&q.z+.18>p.jump){outcome(m,'wall');return}
  }
 }
 const delayed=f.sweet&&f.bend!==0
 if(u>(delayed?.52:.39)){
  const read=f.shot.end+f.shot.curve*(1-u)*.74
  g.dir=Math.sign(read-g.y)||1
  const speed=(2.65+m.dif*.29)*(f.sweet?.87:1)
  g.y+=clamp(read-g.y,-speed*dt,speed*dt)
  if(u>.61&&abs(read-g.y)>.49&&!g.dive)g.dive=.78
  if(g.dive)g.dive=max(.25,g.dive-dt*1.5)
 }
 if(u>=1){
  const y=abs(b.y),z=b.z
  const post=abs(y-3.66)<.16&&z<2.54||abs(z-2.44)<.16&&y<3.82
  const save=abs(b.y-g.y)<(g.dive?1.53:.78)+.08*m.dif&&z<(g.dive?1.76:2.3)
  outcome(m,post?'post':y>3.66||z>2.44?'miss':save?'save':'goal')
 }
}
export function aimAt(f,project,x,y){
 // Invert the projected goal plane, including foreshortening from sided kicks.
 let lat=0,z=1.25
 for(let i=0;i<5;i++){
  const a=project(52.5,lat,z),b=project(52.5,lat+.1,z),c=project(52.5,lat,z+.1)
  const dx=b[0]-a[0],dy=b[1]-a[1],hx=c[0]-a[0],hy=c[1]-a[1],det=dx*hy-dy*hx
  if(abs(det)<1e-6)return
  lat=clamp(lat+.1*((x-a[0])*hy-(y-a[1])*hx)/det,-3.92,3.92)
  z=clamp(z+.1*(dx*(y-a[1])-dy*(x-a[0]))/det,.26,2.77)
 }
 f.goalY=lat;f.goalZ=z
}
