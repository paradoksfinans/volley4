import {prepareFree,freeInput,freeStep,strikeFree} from './freekick.js'
import {teams,clamp} from './data.js'
const hypot=Math.hypot,abs=Math.abs,rand=(a=1)=>(Math.random()-.5)*a
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y)
const V=(x=0,y=0,z=.2)=>({x,y,z,vx:0,vy:0,vz:0,spin:0})
const shapes=[
[[-50,0],[-26,-22],[-30,-8],[-30,8],[-26,22],[-15,0],[-7,-13],[-5,12],[5,-23],[10,0],[5,23]],
[[-50,0],[-26,-22],[-30,-8],[-30,8],[-26,22],[-9,-8],[-9,8],[-4,-23],[9,-7],[9,7],[-4,23]],
[[-50,0],[-29,-15],[-32,0],[-29,15],[-8,24],[-11,7],[-11,-7],[-8,-24],[7,-20],[10,0],[7,20]]]
export class Match {
 constructor(o,fx=()=>{}){
  this.o=o;this.fx=fx;this.dif=o.difficulty;this.clock=0;this.side=0;this.score=[0,0];this.stats=[[0,0,0],[0,0,0]];this.reel=[];this.t=0;this.charging=false;this.power=0;this.flash=0;this.slow=0;this.freeze=0;this.hint='';this.goalTime=0;this.input={x:0,y:0};this.half=0
  this.ps=o.clubs.flatMap((id,team)=>(o.players?.[id]||teams[id].players).slice(0,11).map((pl,i)=>({...V(),pl,team,i,s:team?-1:1,energy:(!team&&pl.fit?pl.fit/100:1),captain:!team&&pl.id===o.captain,yaw:team?Math.PI:0,step:0,kick:0,dive:0,cool:0,stun:0,pace:0,move:0,skin:(i*17+team*19+5)%7})))
  this.used=[];this.assist=null
  this.bench=(o.players?.[o.clubs[0]]||teams[o.clubs[0]].players).slice(11);this.changes=0
  this.goals=[];this.pressTime=0;this.buffer=0;this.windup=''
  if(o.mode==='free')prepareFree(this);else if(o.mode==='pen')this.penalties();else if(o.mode==='rush'){this.rush={turn:0,points:0,streak:0,best:0};this.chance()}else this.kickoff(0)
  if(o.leadIn){
   this.clock=70;this.half=1;this.score=o.leadIn.score.slice();this.goals=o.leadIn.goals.slice()
   this.stats=o.leadIn.stats.map(([shots,passes,share])=>[shots,passes,share/100*o.duration*70/90])
   for(const p of this.ps)p.energy*=.76
   this.cue('Schlussphase',1.45)
  }
 }
 cue(s,d=1.35){this.hint=s;this.hintTime=d}
 kickoff(team){
  this.phase='play';this.pressTime=0;this.buffer=0;this.ball=V();this.shot=null;this.reel=[];this.at=0;this.dead=0;this.passTo=null;this.owner=null;this.manual=0
  for(const p of this.ps){const [x,y]=this.shape(p);Object.assign(p,V(p.s*Math.min(-1.5,x),y));p.dive=p.stun=p.kick=p.pace=p.cool=0;p.yaw=p.team?Math.PI:0;if(p.team!==team&&p.i&&Math.abs(p.y)<10&&p.x*p.s>-9.5)p.x=-9.5*p.s}
  let p=this.ps[team*11+9]
  p.x=-.69*p.s;p.y=-.32*p.s;this.selected=this.ps[9];this.take(p);this.hold=team?.9:(this.clock===0?Infinity:2);this.cue(team?'Anstoß · Gegner':this.half?'2. Halbzeit':'Anstoß',1.8);this.fx('whistle')
 }
 shape(p){return shapes[p.team?0:this.o.form][p.i]}
 take(p){
  this.assist=this.passTo===p&&this.last?.team===p.team?this.last.pl.id:null
  this.duel=0;this.windup='';this.owner=p;this.last=p;this.side=p.team;this.passTo=null;this.shot=null;this.possession=0;this.manual=0;this.immune=p.team?.23:.53;this.decision=.35+Math.random()*.43;this.charging=false;this.power=0;this.ball=V(p.x+.69*p.s,p.y+.32*p.s);if(!p.team)this.selected=p
  if(this.buffer>0&&!p.team&&p.i){this.buffer=0;this.shoot(.645,this.bufferAim,false,'Direktschuss')}
  this.buffer=0
 }
 nearest(team,omit=null){
  let winner,best=1e5
  for(let p of this.ps)if(p.team===team&&p.i&&p!==omit){
   let d=hypot(this.ball.x+this.ball.vx*.12-p.x,this.ball.y+this.ball.vy*.12-p.y)+p.stun*4
   if(d<best){best=d;winner=p}
  }
  return winner
 }
 pass(through){
  let p=this.owner;if(!p)return
  let {x,y}=this.input,d=hypot(x,y)
  if(d<.2||p.team){x=p.s;y=-p.y*.025;d=hypot(x,y)}
  let best=-1e9,q
  for(let other of this.ps)if(other.team===p.team&&other!==p&&other.i){
   let dx=other.x-p.x,dy=other.y-p.y,len=hypot(dx,dy)||1
   let score=(dx*x+dy*y)/d/len*22-Math.abs(len-(through?23:14))*.42
   if(through)score+=dx*p.s*.26
   for(let def of this.ps)if(def.team!==p.team){
    let u=clamp(((def.x-p.x)*dx+(def.y-p.y)*dy)/(len*len),0,1)
    if(u>.08&&hypot(def.x-p.x-u*dx,def.y-p.y-u*dy)<2)score-=p.team?17:5
   }
   if(score>best){best=score;q=other}
  }
  if(!q)return
  let dx=clamp(q.x+(through?p.s*5.9:q.vx*.27),-50,50)-this.ball.x,dy=clamp(q.y+q.vy*.25,-32.8,32.8)-this.ball.y,l=hypot(dx,dy)||1,v=clamp(l*.34+14,13,28)
  this.launch(p,dx/l*v,dy/l*v,through?Math.min(l*.23,5.6):.4,0)
  this.passTo=q;this.stats[p.team][1]++;if(!p.team)this.selected=q;this.fx('pass')
 }
 launch(p,vx,vy,vz,curve){
  p.yaw=Math.atan2(vy,vx);p.kick=.32;p.cool=.28;this.owner=null;this.last=p;this.flight=0;this.charging=false;this.windup='';this.power=0
  Object.assign(this.ball,{vx,vy,vz,spin:curve})
 }
 shoot(power,aim,pen=false,style=''){
  let p=this.owner,b=this.ball,s=pen?1:p.s
  const kind=pen?'Elfmeter':style||(p.team?'Schuss':this.windup||'Schlenzer')
  const chip=kind==='Lupfer',hard=kind==='Vollspann',curl=kind==='Schlenzer'
  let l=Math.max(.4,52.5-b.x*s),sweet=power>=.57&&power<=.82
  let speed=(18+power*14+(sweet?3:0))*(.91+p.pl.r/1000)
  if(chip)speed*=.68
  if(hard)speed*=1.17
  let spread=(hard?1.38:1)*(sweet?.19:power>.9?1.4:.75)*(1+(90-p.pl.r)*.018)
  let target=clamp(aim,-1,1)*3.04+rand(spread),height=.31+Math.pow(power,1.8)*1.98+Math.max(0,power-.87)*9+rand(spread*.33)
  if(chip)height=.6+1.6*power+Math.max(0,power-.82)*6
  if(hard)height*=.85
  let length=hypot(l,target-b.y),duration=length/speed
  if(length>28){let extra=length-28;height-=extra*.21;target+=rand(extra*.26);duration+=extra*.013}
  let curve=pen||chip?0:hard?clamp((b.y-target)*.4,-3,3):clamp((b.y-target)*(curl?2.75:1.55),-13,13)
  let gravity=chip?clamp(23/(duration*duration),10,48):9.81
  this.launch(p,l*s/duration,(target-b.y)/duration-curve*duration*.5,(height-b.z)/duration+gravity*.5*duration,curve)
  this.windup=''
  this.shot={p,target,height,sweet,kind,gravity,origin:[b.x,b.y],track:[[b.x,b.y,b.z,0]],speed:Math.round(speed*3.6),distance:Math.round(hypot(l,b.y)),tried:false,pen}
  this.stats[p.team][0]++;this.flash=.16;this.fx(sweet?'boom':'kick');this.kickSpeed=this.shot.speed
  if(!p.team&&!pen)this.cue(kind+' · '+(sweet?'Perfekt!  ·  ':'')+this.kickSpeed+' km/h',1.25)
 }
 press(a){
  if(this.phase==='end')return
  if(this.free){freeInput(this,a);return}
  if(this.phase==='goal'){if(this.goalTime>.55)this.afterGoal();return}
  if(this.phase==='replay'){this.afterGoal();return}
  if(this.pen){if(this.phase==='aim'&&a==='shoot'&&!this.pen.side)this.charge()
   if(this.phase==='aim'&&this.pen.side&&['shoot','pass','through'].includes(a))this.divePen(a==='pass'?-1:a==='through'?1:Math.round(this.input.x))
   return}
  if(this.phase!=='play')return
  if(this.rush&&(a==='pass'||a==='through'))return
  let p=this.selected
  if(this.owner===p){
   this.hold=0
   if(this.charging&&a==='skill'){this.windup='Lupfer';return}
   if(a==='pass'||a==='through')this.pass(a==='through')
   else if(a==='shoot'||a==='chip'){this.windup=a==='chip'?'Lupfer':this.input.sprint?'Vollspann':'Schlenzer';this.charge()}
   else if(a==='skill'&&p.move<=0&&p.energy>.12){let v=this.input.y|| (p.y>0?-1:1);p.vy=11*Math.sign(v);p.vx=6;p.move=.48;this.immune=.47;p.energy-=.13;this.fx('pass')}
  }else if(a==='pass'){this.selected=this.nearest(0,p);this.manual=1.6}
  else if(a==='shoot'&&this.passTo===p&&!p.team&&!this.owner){this.buffer=1.05;this.bufferAim=this.input.y|| (p.y>0?-.92:.92);this.cue('Direktschuss bereit',.78)}
  else if(a==='skill'&&this.owner?.team){
   if(this.pressTime<=-1.6||this.pressTime===0){this.pressTime=2.3;this.cue('Doppelpass verhindern · Pressing',1)}
  }else if(p.cool<=0&&(a==='shoot'||a==='through')){
   let dx=this.ball.x-p.x,dy=this.ball.y-p.y,d=hypot(dx,dy)||.01
   const slide=a==='through'
   p.yaw=Math.atan2(dy,dx)
   if(this.owner?.team&&d<2.23&&this.immune<=0&&!slide){this.owner.stun=.44;this.take(p);this.fx('pass');this.cue('Balleroberung',.8)}
   else {p.vx=dx/d*(slide?10.3:7.6);p.vy=dy/d*(slide?10.3:7.6);p.move=slide?.39:.18;p.slide=slide?.55:0;p.kick=slide?0:.32;p.cool=slide?1.42:.58;p.stretch=slide?.4:.18}
  }
 }
 // Timestamped events keep a shot accurate even when two events arrive in one frame.
 buttonDown(action,time){
  const was=this.charging
  this.press(action)
  if(!was&&this.charging)this.heldAt=time
 }
 chargeTime(now,upcoming=0){
  if(this.charging&&this.heldAt!=null){
   const seconds=(now-this.heldAt)*.001-upcoming
   this.power=clamp((this.free?.04:.07)+seconds*(this.free?.88:.94),0,1)
  }
 }
 buttonUp(time){
  this.chargeTime(time);this.heldAt=null;this.release()
 }
 charge(){if(!this.charging){this.charging=true;this.power=.07;this.aim=this.pen?this.input.x:this.ball.y>0?-0.78:.78}}
 release(){
  if(!this.charging)return
  this.heldAt=null
  if(this.free){strikeFree(this);return}
  if(this.pen&&this.phase==='aim')this.firePen()
  else if(this.phase==='play'&&this.owner===this.selected)this.shoot(this.power,this.aim)
  this.charging=false
 }
 run(p,dx,dy,speed,dt){
  let l=hypot(dx,dy),k=l>.03?speed/l:0
  let f=Math.min(1,dt*11)
  if(p.stun>0)k=0
  if(!(p.move>0)){p.vx+=(dx*k-p.vx)*f;p.vy+=(dy*k-p.vy)*f}
  p.x=clamp(p.x+dt*p.vx,-52.25,52.25);p.y=clamp(p.y+dt*p.vy,-33.95,33.95)
  p.pace=hypot(p.vx,p.vy);p.step+=p.pace*dt*2.7
  if(p.pace>.3&&p.kick<.1){let a=Math.atan2(p.vy,p.vx)-p.yaw;p.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*f*1.35}
 }
 updatePlayers(dt){
  const b=this.ball,q=this.owner,inp=this.input
  const defenders=[this.nearest(0),this.nearest(1)]
  if(!q?.team&&q)this.selected=q
  else if(!this.passTo&&!this.manual&&this.selected!==defenders[0]&&dist(this.selected,b)>dist(defenders[0],b)+2.4)this.selected=defenders[0]
  const press=defenders[1],second=this.pressTime>0&&q?.team?this.nearest(0,this.selected):null
  for(let p of this.ps){
   p.slide=Math.max(0,(p.slide||0)-dt);p.stretch=Math.max(0,(p.stretch||0)-dt);p.kick=Math.max(0,p.kick-dt);p.cool-=dt;p.stun-=dt;p.move-=dt;p.dive=Math.max(0,p.dive-dt)
   let dx,dy,speed=5.7+(p.pl.r-80)*.045
   if(!p.i){
    const threat=52.5+b.x*p.s
    let x=-p.s*(52.5-clamp(threat*.109,1,4.2)),y=clamp(b.y*6/(threat+5),-3.1,3.1)
    if(q&&q.team!==p.team&&threat<25&&abs(b.y)<14)x=-p.s*(52.5-clamp(threat*.36,2,7.3))
    if(this.shot&&this.shot.p.team!==p.team){x=p.x;if(threat<12&&this.flight>.14){y=this.shot.target;speed=4.8}}
    if(p===q){x=p.x;y=p.y;if(this.possession>.68&&!this.charging)this.pass(false)}
    else if(!this.shot&&threat<6&&abs(b.y)<6&&!q){x=b.x;y=b.y}
    if(!p.dive){this.run(p,x-p.x,y-p.y,Math.min(speed,hypot(x-p.x,y-p.y)*5),dt);p.yaw=p.team?Math.PI:0}
    continue
   }
   if(p===this.selected){
    dx=inp.x;dy=inp.y
    if(this.charging){dx=0;dy=0}
    if(p.slide>0&&p.stretch<=0){dx=0;dy=0}
    if(this.passTo===p&&hypot(dx,dy)<.12){dx=b.x+b.vx*.15-p.x;dy=b.y+b.vy*.15-p.y}
    if(inp.sprint&&p.energy>.02&&hypot(dx,dy)>.1){speed+=2.9;p.energy-=dt*.116}else{speed+=.8;p.energy=Math.min(1,p.energy+dt*.085)}
    speed*=Math.min(1,hypot(dx,dy)*1.5)
   }else if(p===q){
    const near=dist(defenders[0],p),goal=52.5-p.s*p.x
    dx=p.s;dy=clamp(-p.y/(goal+1),-.8,.8)+Math.sin(this.t*3)*.17
    if(near<4)dy+=.64*Math.sign(p.y-defenders[0].y||1)
    speed+=this.dif*.54-.3
    if(this.decision<=0){
     if(goal<18+this.dif*2&&abs(p.y)<14)this.shoot(.32+Math.random()*.5,rand(1.95))
     else if(near<4.2||this.possession>3||goal<6)this.pass(Math.random()<.22)
     this.decision=.44+Math.random()*.39
    }
   }else{
    let [base,wide]=this.shape(p),attack=this.side===p.team
    let x=clamp(base+(attack?13:-4)+p.s*b.x*(base<-18?.62:.53),-46,47)*p.s
    let y=wide*.86+b.y*.27
    if(!p.team&&this.o.style!=null){
     const f=this.o.style
     y*=.65+this.o.width*.007
     if(base<-12)x+=(this.o.line-50)*.135
     if(f===1){x+=4;speed+=.36;if(!attack&&p===this.nearest(0,this.selected)){x=b.x;y=b.y;speed+=1.2}}
     if(f===2){x+=attack&&base>=0?5:!attack?-5:0;if(attack&&base>=0)speed+=.7}
     if(f===3&&attack){x+=(b.x-x)*.14;y+=(b.y-y)*.25}
    }
    if(p===this.passTo||(!q&&p===defenders[p.team]&&!this.shot)){
     x=b.x+b.vx*.2;y=b.y+b.vy*.2;speed+=1.65
    }else if(!attack){
     if(p===second||p===defenders[p.team]||(!p.team&&p===this.nearest(0,this.selected)&&dist(this.selected,b)>7)){
      x=b.x+(q?.vx||0)*.19;y=b.y+(q?.vy||0)*.19;speed+=p.team?this.dif*.82-.05:.2
     }else if(base<-16){
      x=clamp(x*p.s,-48,b.x*p.s-3)*p.s;y=wide*.65+b.y*.27
     }
    }else if(base>=0&&b.x*p.s>13){x=clamp(b.x*p.s+12,29,47)*p.s;y=wide*.64+b.y*.1}
    dx=x-p.x;dy=y-p.y;speed=Math.min(speed,hypot(dx,dy)*2.1)
   }
   this.run(p,dx,dy,speed,dt)
  }
  for(let i=0;i<22;i++)for(let j=i+1;j<22;j++){
   let p=this.ps[i],r=this.ps[j],x=p.x-r.x,y=p.y-r.y
   if(abs(x)>1||abs(y)>1)continue
   let l=hypot(x,y)||.001
   if(l<.94){let m=(.94-l)*.5/l;p.x+=x*m;p.y+=y*m;r.x-=x*m;r.y-=y*m}
  }
  if(q?.team&&q.i&&this.owner===q&&this.selected.stretch>0&&dist(this.selected,b)<1.86&&this.immune<=0){
   const p=this.selected
   this.cue(p.slide?'Grätsche!':'Tackling!',.95);this.fx('pass')
   q.stun=.62;p.stretch=0;p.move=0;p.vx*=.35;p.vy*=.35;p.slide=0;this.take(p)
  }
  if(q&&this.owner===q&&this.immune<=0&&q.i){
   const def=q.team?defenders[0]:press
   if(!def.slide&&def.stun<.01&&dist(def,q)<(q.team?1.38:1.04+this.dif*.11)){
    this.duel+=dt
    if(this.duel>(q.team?.08:.36-this.dif*.11)){q.stun=.48;this.take(def);this.fx('pass');this.duel=0}
   }else this.duel=0
  }
 }
 step(dt,input){
  this.input=input;this.flash=Math.max(0,this.flash-dt);this.hintTime-=dt
  if(this.phase==='end')return
  if(this.free){freeStep(this,dt,input);return}
  this.buffer=Math.max(0,this.buffer-dt)
  if(this.pressTime!==0){this.pressTime-=dt;if(this.pressTime<-1.6)this.pressTime=0}
  if(this.charging){
   this.power=Math.min(1,this.power+dt*.94)
   const a=this.pen?input.x:input.y
   if(abs(a)>.12)this.aim=a
   if(this.power>=1)this.release()
  }
  if(this.pen){this.updatePen(dt);return}
  if(this.phase==='miss'){this.goalTime+=dt;if(this.goalTime>1.12)this.chance();return}
  if(this.phase==='goal'||this.phase==='replay'){
   this.goalTime+=dt
   if(this.phase==='goal'&&this.goalTime>2.32){this.phase='replay';this.goalTime=0}
   if(this.phase==='replay'&&this.goalTime>2.65)this.afterGoal()
   return
  }
  if(this.hold>0){if(!isFinite(this.hold))this.hintTime=1.5;this.hold-=dt;if(this.owner?.team||hypot(input.x,input.y)<.2)return;this.hold=0}
  if(this.charging)dt*=.38
  this.t+=dt;this.clock+=dt*90/this.o.duration
  this.manual=Math.max(0,this.manual-dt);this.possession+=dt;this.immune-=dt;this.decision-=dt
  if(!this.rush&&!this.shot&&this.clock>=(this.half?90:45)){
   if(!this.half){this.half=1;this.kickoff(1);this.cue('Halbzeit  ·  Weiter geht’s',1.45)}
   else if((this.o.mode==='cup'||this.o.knockout)&&this.score[0]===this.score[1])this.penalties()
   else this.finish()
   return
  }
  if(this.rush)this.rushStep(dt);else this.updatePlayers(dt)
  this.stats[this.side][2]+=dt
  if(this.owner){
   const p=this.owner,b=this.ball,d=.72+Math.sin(p.step)*p.pace*.024
   const cs=Math.cos(p.yaw),sn=Math.sin(p.yaw),foot=.32+.068*Math.sin(p.step)*Math.min(1,p.pace/5)
   b.x=clamp(p.x+cs*d-sn*foot,-52.42,52.42);b.y=clamp(p.y+sn*d+cs*foot,-33.94,33.94);b.z=.15+.032*Math.abs(Math.sin(p.step))*Math.min(1,p.pace/5)
  }else this.freeBall(dt)
  if(this.rush&&this.phase==='play'&&!this.shot&&(!this.owner||this.owner.team||this.rush.time<=0)){this.phase='miss';this.goalTime=0;this.rush.streak=0;this.cue(this.rush.time<=0?'Zeit vorbei':'Versuch vergeben',1.1);this.fx('whistle')}
  if(this.t>=this.at||this.phase==='goal'){
   this.at=this.t+.033;this.reel.push({ps:this.ps.map(p=>({...p})),b:{...this.ball}})
   if(this.reel.length>48)this.reel.shift()
  }
 }
 freeBall(dt){
  let b=this.ball,sh=this.shot
  this.flight+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt+.5*b.spin*dt*dt;b.vy+=b.spin*dt
  const gravity=sh?.gravity||9.81;b.z+=b.vz*dt-gravity*.5*dt*dt;b.vz-=gravity*dt
  if(b.z<.185){b.z=.185;b.vz=abs(b.vz)*.38;let loss=Math.exp(-dt*(this.o.weather===2?.63:.83));b.vx*=loss;b.vy*=loss;b.spin*=loss}
  if(sh){
   if(sh.track){
    sh.track.push([b.x,b.y,b.z,this.flight])
    while(sh.track.length>2&&this.flight-sh.track[0][3]>.165)sh.track.shift()
   }
   const kp=this.ps[sh.p.team?0:11],g=52.5-b.x*sh.p.s
   if(!sh.tried&&g<Math.max(1.45,52.5-abs(kp.x)+.33)){
    sh.tried=true
    const diff=b.y-kp.y
    kp.dive=.78;kp.dir=(Math.sign(diff)||1)*(kp.team?1:-1)
    let reach=(sh.p.team?1.85:1.41+this.dif*.23)+(this.flight-.42)*.55-(sh.sweet?.42:0)
    if(abs(diff)<reach&&b.z<2.39&&Math.random()<(sh.sweet?.68:.92)){
     kp.kick=0
     this.fx('save');this.cue('Gehalten!')
     if(Math.random()<.27){b.vx*=-.48;b.vy+=rand(14);b.spin=0;b.vz=2;this.shot=null;this.last=kp;kp.cool=.59;this.flight=0;return}
     this.take(kp);return
    }
   }
  }
  if(this.rush&&(!this.shot||Math.abs(b.y)>33.8)){this.shot=null;this.owner=null;return}
  if(abs(b.x)>=52.5){
   const s=Math.sign(b.x)
   if((abs(abs(b.y)-3.66)<.195&&b.z<2.59)||(abs(b.z-2.44)<.18&&abs(b.y)<3.74)){
    this.fx('post');this.cue(b.z>2.25?'Latte!':'Pfosten!');b.x=52.25*s;b.vx*=-.63;b.spin=0;b.vy+=rand(6);b.vz*=-.55;this.shot=null;this.passTo=null;return
   }
   if(abs(b.y)<3.66&&b.z<2.44){this.scored(s>0?0:1);return}
   const team=s>0?1:0,corner=this.last.team===team
   const player=this.ps[(corner?1-team:team)*11+(corner?10:0)]
   player.x=(corner?51.6:47)*s;player.y=corner?Math.sign(b.y)*33:0
   if(this.rush){this.shot=null;return}
   this.take(player);this.cue(corner?'Eckball':'Abstoß');this.fx('whistle');return
  }
  if(abs(b.y)>34){let p=this.nearest(1-this.last.team);p.x=b.x;p.y=Math.sign(b.y)*33.6;this.take(p);this.cue('Einwurf');return}
  let best=99,winner
  for(let p of this.ps){
   if(this.rush&&p!==this.ps[11])continue
   if(p.cool>0||p.stun>0||p.dive>0||b.z>(p.i?1.64:2.33)||(!p.i&&this.shot))continue
   if(sh&&sh.p.team===p.team&&this.flight<1.6)continue
   let d=dist(b,p)
   if(d<(sh ? .69 : p===this.passTo?1.68:1.12)&&d<best){winner=p;best=d}
  }
  if(winner){if(this.shot)this.cue('Geblockt',.6);this.take(winner)}
  else if(this.flight>3.5){this.passTo=null;this.shot=null}
 }
 scored(team){
  this.score[team]++;this.phase='goal';this.goalTime=0;this.scorer=this.last;this.goalSide=team;this.fx('goal')
  if(this.rush){let r=this.rush;r.streak++;r.best=Math.max(r.best,r.streak);r.gain=(this.shot.distance*10+(this.shot.sweet?100:0)+(abs(this.shot.target)>2.6?100:0))*r.streak;r.points+=r.gain}
  this.goals.push({minute:Math.max(1,Math.min(90,Math.ceil(this.clock))),team,assist:this.last.team===team?this.assist:null,scorer:this.last.team===team?this.last.pl.name:'Eigentor',id:this.last.pl.id,kind:this.shot?.kind||'Abpraller',speed:this.shot?.speed||0})
  this.goalDetail=(this.last.team===team?this.last.pl.name:'Eigentor')+(this.shot?'  ·  '+this.shot.kind+'  ·  '+this.shot.distance+' m  ·  '+this.shot.speed+' km/h':'')+(this.rush?'  ·  +'+this.rush.gain+' Pkt.':'')
 }
 afterGoal(){if(this.rush)this.chance();else this.kickoff(1-this.goalSide)}
 chance(){
  const r=this.rush
  if(r.turn===10){this.finish();return}
  let [x,y]=[[36,0],[34,-8],[33,11],[29,0],[35,14],[38,-14],[26,-4],[29,14],[24,0],[26,-12]][r.turn]
  r.turn++;r.time=5;this.hold=0;this.t=0;this.at=0;this.reel=[];this.goalTime=0;this.phase='play';this.side=0;this.shot=null
  let p=this.ps[[9,8,10,7,9][(r.turn-1)%5]],k=this.ps[11]
  Object.assign(p,V(x,y),{yaw:Math.atan2(-y,52.5-x),kick:0,pace:0,energy:1,move:0})
  Object.assign(k,V(50.7,0),{yaw:Math.PI,kick:0,pace:0,dive:0})
  r.ps=[p,k];this.take(p);this.cue('Chance '+r.turn+' / 10  ·  '+p.pl.name,1.3)
 }
 rushStep(dt){
  const r=this.rush,[p,k]=r.ps,b=this.ball
  if(!this.shot)r.time-=dt
  p.kick=Math.max(0,p.kick-dt);p.move-=dt
  const i=this.input,run=!this.charging&&this.owner===p
  this.run(p,run?i.x:0,run?i.y:0,3.8,dt)
  p.x=clamp(p.x,17,42);p.y=clamp(p.y,-21,21)
  k.dive=Math.max(0,k.dive-dt)
  if(!this.shot)k.x=52.5-clamp((52.5-b.x)*.29,2.7,6.6)
  const target=this.shot&&this.flight>.14?this.shot.target:clamp(b.y*.23,-2,2)
  if(!k.dive)k.y+=clamp(target-k.y,-dt*(4.4+this.dif*.45),dt*(4.4+this.dif*.45))
 }
 penalties(){this.pen={turn:0,record:[[],[]],score:[0,0]};this.resetPen()}
 resetPen(){
  let m=this.pen;m.side=m.turn%2;m.kicker=this.ps[m.side*11+[9,8,10,7,6,5,4,3,2,1,0][Math.floor(m.turn/2)%11]];m.keeper=this.ps[m.side?0:11]
  this.flight=0;this.phase='aim';this.aim=0;this.power=0;this.charging=false;this.goalTime=0;this.owner=m.kicker
  Object.assign(m.kicker,V(40.08,-.96),{yaw:.1,pace:0,dive:0,kick:0})
  Object.assign(m.keeper,V(52,0),{yaw:Math.PI,pace:0,dive:0,kick:0})
  this.ball=V(41.5);this.fx('whistle')
 }
 divePen(dir){let m=this.pen;m.jump=dir;this.aim=[-.96,-.73,0,.73,.96][Math.floor(Math.random()*5)];this.power=.22+Math.random()*.71;this.firePen()}
 firePen(){
  const m=this.pen
  if(!m.side)m.jump=[-1,0,1][Math.floor(Math.random()*3)]
  m.kicker.x=40.77;m.kicker.y=-.22
  this.shoot(this.power,this.aim,true);this.phase='flight';m.keeper.dir=m.jump
 }
 updatePen(dt){
  const m=this.pen,b=this.ball
  if(this.phase==='aim'){if(!m.side)this.aim=clamp(this.input.x,-1,1);return}
  if(this.phase==='flight'){
   dt*=.53;this.flight+=dt;m.kicker.kick=Math.max(0,m.kicker.kick-dt)
   b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.vz-=9.81*dt
   if(this.flight>.12&&m.jump){m.keeper.dive=Math.max(.3,.81-(this.flight-.12)*1.55);m.keeper.y=m.jump*clamp((this.flight-.12)*5.2,0,1.44)}
   if(b.x>=52.25){
    let out=abs(this.shot.target)>3.53||this.shot.height>2.33
    let save=abs(this.shot.target-m.jump*2.14)<(this.shot.sweet?1.01:1.44)&&this.shot.height<(this.shot.sweet?1.83:2.29)
    let goal=!out&&!save
    if(goal)m.score[m.side]++
    m.record[m.side].push(goal);m.result=out?'Vorbei!':save?'Gehalten!':'Tor!';this.fx(goal?'goal':out?'whistle':'save');this.phase='result';this.goalTime=0
   }
  }else if(this.phase==='result'){
   this.goalTime+=dt
   if(m.result==='Tor!')b.x=Math.min(54.1,b.x+dt*8)
   else if(m.result==='Gehalten!')b.x-=dt*4
   else b.x+=dt*6
   b.z=Math.max(.19,b.z-dt*1.9)
   if(this.goalTime>1.4){
    m.turn++
    const [a,d]=m.score
    if(a>d+Math.max(0,5-m.record[1].length)||d>a+Math.max(0,5-m.record[0].length)){
     if(m.turn<=10||m.turn%2===0){this.finish();return}
    }
    this.resetPen()
   }
  }
 }
 finish(){this.phase='end';this.fx('whistle')}
}
