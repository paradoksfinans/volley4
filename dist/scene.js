import {pitchMap} from './stadium-light.js'
import {crest,darkOn} from './kit.js'
const {abs,floor,max,min,sin,cos,PI}=Math
function seed(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
function sheet(w,h){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 return canvas.getContext('2d')
}
// Periodic value noise. The surface is seeded once, so every patch and scuff
// remains tied to the same point on the grass as the camera tracks play.
function grassMap(){
 const w=576,rnd=seed(4566),c=sheet(w,w),g=c.createImageData(w,w)
 const tile=new Float32Array(w*w)
 for(const [n,gain] of [[4,15],[9,9],[24,14],[64,14],[192,18]]){
  const grid=Float32Array.from({length:n*n},()=>gain*(rnd()*2-1))
  const at=(x,y)=>grid[y%n*n+x%n]
  for(let i=0;i<w;i++){
   let y=i*n/w,v=floor(y),t=y-v;t=t*t*(3-2*t)
   for(let j=0;j<w;j++){
    const x=j*n/w,u=floor(x),k=x-u
    const a=at(u,v)*(1-k)+at(u+1,v)*k,b=at(u,v+1)*(1-k)+at(u+1,v+1)*k
    tile[i*w+j]+=a+(b-a)*t
   }
  }
 }
 for(let i=0;i<tile.length;i++){
  const k=i*4,val=tile[i]+(rnd()-.5)*95
  g.data[k]=val>0?172:1;g.data[k+1]=val>0?202:28
  g.data[k+2]=val>0?90:19;g.data[k+3]=abs(val)*1.13
 }
 c.putImageData(g,0,0)
 for(let i=0;i<26000;i++){
  const x=rnd()*w,y=rnd()*w,l=.65+3*rnd()
  c.fillStyle=rnd()>.44?'#edffb436':'#07211440'
  c.fillRect(x,y,1,l)
 }
 return c.canvas
}
function wearMap(){
 const c=sheet(256,416),rnd=seed(171)
 for(let i=0;i<12400;i++){
  const x=150+(rnd()+rnd()+rnd()-1.5)*93,y=211+(rnd()+rnd()+rnd()-1.5)*147
  c.fillStyle=['#a6974b24','#4e36261f','#c6bd8233','#96905023'][i%4]
  c.fillRect(x,y,1+rnd()*3,1+rnd()*2)
 }
 return c.canvas
}
let turf,wear
export function lawn(v){
 const P=v.P,c=v.c
 const detailed=pitchMap()
 if(!detailed)turf??=grassMap()
 wear??=wearMap()
 const a=v.economy?105/6:105/10,b=v.economy?68/4:68/6
 c.save()
 c.globalAlpha=detailed?(v.weather===2?.92:.84):.67
 for(let x=-52.5;x<52;x+=a)for(let y=-34;y<33.9;y+=b){
  const p=P(x+a*.5,y+b*.5)
  if(p[3]<-8||p[3]>8&&(p[0]<-p[2]*16||p[0]>v.W+p[2]*16||p[1]>v.H+p[2]*13||p[1]<-p[2]*12))continue
  const ix=Math.round((x+52.5)/a),iy=Math.round((y+34)/b)
  const l=x+(ix%2?a:0),r=x+(ix%2?0:a),top=y+(iy%2?b:0),end=y+(iy%2?0:b)
  v.quad(detailed||turf,[P(l,top),P(r,top),P(r,end),P(l,end)])
 }
 c.globalAlpha=.94
 for(let f of [-1,1])v.quad(wear,[P(48*f,-4.8),P(53*f,-4.8),P(53*f,4.8),P(48*f,4.8)])
 c.restore()
}
export function shadow(v,p,a){
 const c=v.c,P=v.P,r=a[2],x=p.x,y=p.y,day=v.weather===1
 if(a[3]<1||a[1]>v.H+r*2||a[0]<-r*3||a[0]>v.W+r*3)return
 const angle=p.yaw,cs=cos(angle),sn=sin(angle)
 const stride=sin(p.step||0)*min(1,p.pace/6)*.33
 const air=p.jump||0,low=p.dive||p.slide
 const body=(dx,dy,color)=>{
  const pt=(h,j=0,u=0)=>P(x+dx*(h+air)+cs*u-sn*j,y+dy*(h+air)+sn*u+cs*j)
  const head=pt(1.86,0,.13),neck=pt(1.56,0,.08),hip=pt(1)
  c.beginPath()
  if(r>42||!v.economy&&v.weather===3&&r>18){
   const flatten=max(.2,min(.95,v.eye[2]/a[3]))
   // One filled silhouette avoids dark seams at knees and shoulders.
   function bone(a,b,from,to){
    const x=b[0]-a[0],y=(b[1]-a[1])/flatten,s=r/max(.01,Math.hypot(x,y))
    const dx=y*s,dy=-x*s*flatten
    c.moveTo(a[0]+dx*from,a[1]+dy*from)
    c.lineTo(b[0]+dx*to,b[1]+dy*to)
    c.lineTo(b[0]-dx*to,b[1]-dy*to)
    c.lineTo(a[0]-dx*from,a[1]-dy*from);c.closePath()
   }
   function ball(a,w,h){
    c.moveTo(a[0]+r*w,a[1])
    c.ellipse(a[0],a[1],w*r,h*r*flatten,0,0,2*PI)
   }
   bone(hip,neck,.172,.206);ball(hip,.16,.098);ball(neck,.19,.085)
   bone(neck,head,.092,.068);ball(head,.125,.103)
   for(const s of [-1,1]){
    const foot=pt(.02,s*.19,stride*s),knee=pt(.53,s*.14,stride*s*.53+.08)
    bone(hip,knee,.122,.075);ball(knee,.074,.054);bone(knee,foot,.079,.049)
    bone(foot,pt(.02,s*.2,stride*s+.19),.052,.049)
    const shoulder=pt(1.55,s*.199,.06),cheer=p.joy!=null
    const up=cheer?.4+.53*sin(p.joy*3.1+s*.19):0
    const elbow=pt(cheer?1.54+up*.22:1.26,s*(cheer?.52:.32),-stride*s)
    const hand=pt(cheer?1.58+up*.4:1,s*(cheer?.763:.4),-stride*s)
    bone(neck,shoulder,.118,.10);ball(shoulder,.10,.10);bone(shoulder,elbow,.092,.057)
    ball(elbow,.055,.05);bone(elbow,hand,.055,.04);ball(hand,.047,.042)
   }
   c.fillStyle=color;c.fill();return
  }
  const poly=points=>{
   c.moveTo(...points[0].slice(0,2))
   for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1])
  }
  for(const s of [-1,1]){
   const foot=pt(.02,s*.2,stride*s)
   poly([foot,pt(.53,s*.14,stride*s*.53+.08),hip])
   poly([neck,pt(1.26,s*.33,-stride*s),pt(1,s*.4,-stride*s)])
  }
  c.lineWidth=max(.7,r*.127);c.strokeStyle=color;c.stroke()
  v.line(hip,neck,r*.388,color)
  v.line(neck,head,r*.139,color)
  v.oval(head,r*.142,r*.104,color)
 }
 if(!low){
  if(v.weather===3)body(1.38,.83,'#131c3972')
  else if(day)body(.76,.48,'#04182555')
  else if(r>14){body(-.55,.57,'#001c2435');body(.63,-.43,'#051c2a30')}
 }
 const radius=r*(low?1.32:.81)
 const g=c.createRadialGradient(a[0],a[1],0,a[0],a[1],radius)
 g.addColorStop(0,air>.1?'#03181840':'#021a18a6');g.addColorStop(.57,'#021e192f');g.addColorStop(1,'#021a1800')
 c.save();c.translate(a[0],a[1]);c.scale(1,.38);c.translate(-a[0],-a[1])
 v.oval(a,radius,radius,g);c.restore()
}
export function supporter(c,x,y,kit,rnd){
 const u=x+8+rnd()*4-2,v=y+rnd()*5,chance=rnd()
 const skin=['#edb68d','#d39664','#bd8766','#835741','#f6ceb2'][floor(rnd()*5)]
 const hair=['#453438','#272333','#252126','#221a17','#8b6038'][floor(rnd()*5)]
 c.fillStyle=kit;c.beginPath();c.roundRect(u-6.2,v+5,12.4,11,3);c.fill()
 c.fillStyle='#19243950';c.fillRect(u-6,v+11,12,6)
 c.fillStyle=skin;c.beginPath();c.ellipse(u,v+3.1,3.2,3.9,0,0,2*PI);c.fill()
 c.fillStyle=hair;c.beginPath();c.ellipse(u-.1,v+1.3,3.55,2.4,-.14,0,0,2*PI);c.fill()
 c.fillStyle='#edf6ff55';c.fillRect(u-5,v+6,2,1.8)
 if(chance<.235){
  c.strokeStyle=skin;c.lineWidth=1.77
  for(let s of [-1,1]){
   c.beginPath();c.moveTo(u+5*s,v+9);c.lineTo(u+7.5*s,v+4);c.lineTo(u+6*s,v-3.5);c.stroke()
  }
  if(chance<.082){
   c.fillStyle=kit;c.fillRect(u-8,v-5,16,3.8)
   c.fillStyle='#fff9de';c.fillRect(u-8,v-4.1,16,1.1)
  }
 }else if(chance>.935){
  c.fillStyle='#f6ffff';c.fillRect(u+2,v+7,2,2)
 }
}
export function ribbon(club){
 const c=sheet(640,48),a=club.kits[0][0],b=club.kits[0][1]
 c.fillStyle=a;c.fillRect(0,0,640,48)
 for(let i=0;i<10;i++){
  c.fillStyle=i%2?'#ffffff1d':'#060d2409'
  c.beginPath();c.moveTo(i*78-42,0);c.lineTo(i*78+26,0);c.lineTo(i*78-6,48);c.lineTo(i*78-74,48);c.fill()
 }
 c.fillStyle=b;c.fillRect(0,44,640,4)
 c.font='italic 900 31px sans-serif';c.textAlign='center';c.fillStyle=darkOn(a)?'#10152b':'#ffffff'
 c.fillText(club.name.toUpperCase(),320,35,442)
 const img=crest(club.code)
 const decorate=()=>{for(const x of [49,551]){
  c.fillStyle='#ffffffec';c.beginPath();c.arc(x+19,22,21,0,PI*2);c.fill()
  c.drawImage(img,x,3,38,38)
 }}
 if(img.naturalWidth)decorate()
 else img.addEventListener('load',decorate,{once:true})
 return c.canvas
}

// Separate render poses leave the match and recorded replay untouched.
export function celebration(v,m,players){
 const t=m.goalTime-.61,scorer=m.scorer
 const side=m.goalSide?-1:1,flank=scorer.y<0?-1:1
 const angle=Math.atan2(flank*.875,side*(scorer.x*side>44?-.48:.48))
 const dx=cos(angle),dy=sin(angle),travel=4.8*t-.68*t*t
 const lead={...scorer,x:scorer.x+dx*travel,y:scorer.y+dy*travel,yaw:angle,
  step:scorer.step+travel*2.52,pace:5.8-t*1.28,kick:0,slide:0,dive:0,joy:t}
 const theta=PI*.5-angle+side*flank*(.42-t*.46)
 const W=v.W,H=v.H,dist=5.1-t*.55
 v.camera(lead.x,lead.y,1.30,theta,.033,dist,min(W*1.57,H*1.52),H>W?.415:.433)
 const group=[lead]
 for(const p of players){
  if(p===scorer)continue
  const x=scorer.x-p.x,y=scorer.y-p.y
  const d=Math.hypot(x,y)
  if(d<3||d>42||(p.x-lead.x)*dx+(p.y-lead.y)*dy>-.8)continue
  if(p.team===m.goalSide&&p.i){
   const u=min(.82,travel/max(1,d))
   group.push({...p,x:p.x+x*u,y:p.y+y*u,yaw:Math.atan2(y,x),step:p.step+travel*2.2,pace:5,joy:t*.86})
  }else group.push(p)
 }
 return group
}
