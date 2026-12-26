const {min,max,sin,cos,abs}=Math
function load(file){
 if(typeof Image==='undefined')return null
 const img=new Image()
 img.src=file
 return img
}
export const crowdMap=load('terrace.webp'),grassSource=load('turf.webp')
function canvas(w,h){
 const a=document.createElement('canvas');a.width=w;a.height=h
 return a.getContext('2d',{willReadFrequently:true})
}
const colored=new Map()
function dyed(color){
 if(colored.has(color))return colored.get(color)
 const c=canvas(832,828)
 c.drawImage(crowdMap,0,0,832,828)
 const frame=c.getImageData(0,0,832,828),b=frame.data,n=parseInt(color.slice(1),16)
 const r=n>>16,g=n>>8&255,bl=n&255
 for(let k=0;k<b.length;k+=4){
  const red=b[k],green=b[k+1],blue=b[k+2]
  if(red<green*1.6||red<blue*1.55||red<58)continue
  const ink=(red-min(green,blue))/215
  b[k]=r*ink+green*.86;b[k+1]=g*ink+green*.8;b[k+2]=bl*ink+blue*.73
 }
 c.putImageData(frame,0,0)
 if(colored.size>5)colored.delete(colored.keys().next().value)
 colored.set(color,c.canvas)
 return c.canvas
}
export function filledStand(base,s,rows,occupancy,seed){
 if(!crowdMap?.naturalWidth||occupancy<.065)return base
 const w=832,h=rows*36,c=canvas(w,h)
 c.drawImage(base,0,0,w,h)
 const pic=dyed(s.color)
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const shift=Math.floor(rand()*26)
 for(let row=0;row<rows;row++){
  const y=row*36,srcY=row%23
  for(let col=1;col<26;){
   const count=min(26-col,occupancy>.75?3:2)
   if(rand()<=occupancy&&!(col<=4&&row>rows-8&&row<rows-3)){
    const at=(col+shift)%26,n=min(count,26-at)
    c.drawImage(pic,at*32,srcY*36,n*32,36,col*32,y,n*32,36)
    if(count>n)c.drawImage(pic,0,srcY*36,(count-n)*32,36,(col+n)*32,y,(count-n)*32,36)
   }
   col+=count
  }
  c.fillStyle='#06132d4d';c.fillRect(32,y+33,800,3)
 }
 const shade=c.createLinearGradient(0,0,0,h)
 shade.addColorStop(0,'#000a23b8');shade.addColorStop(.57,'#0c19384f');shade.addColorStop(1,'#172a4736')
 c.fillStyle=shade;c.fillRect(0,0,w,h)
 for(const x of [6,33]){
  c.fillStyle='#122131';c.fillRect(x,0,4,h)
  c.fillStyle='#c0d0da';c.fillRect(x,0,2,h)
 }
 return c.canvas
}
let tile
export function pitchMap(){
 if(tile||!grassSource?.naturalWidth)return tile
 const c=canvas(768,768)
 c.drawImage(grassSource,0,0,768,768)
 const d=c.getImageData(0,0,768,768),a=d.data
 for(let i=0;i<a.length;i+=4){
  const l=(a[i+1]*.77+a[i]*.23-107)*1.58
  const bright=l>0
  a[i]=bright?174:2;a[i+1]=bright?207:37;a[i+2]=bright?80:16;a[i+3]=min(147,abs(l)*1.27)
 }
 c.putImageData(d,0,0)
 tile=c.canvas;return tile
}
export function sky(v){
 const c=v.c,w=v.W,h=v.H
 if(v.weather===3){
  const g=c.createLinearGradient(0,0,0,h*.4)
  g.addColorStop(0,'#515987');g.addColorStop(.46,'#ff9770');g.addColorStop(.82,'#ffcc7c');g.addColorStop(1,'#ffe7c0')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 }
 const horizon=v.P(-sin(v.theta)*620,-cos(v.theta)*620,0)[1]
 if(horizon<-.45*h)return
 c.save()
 const hue=v.weather===3?'#3a3554':v.weather===1?'#587289':'#112441'
 for(let i=0;i<w+40;i+=14){
  const z=(1+sin(i*65))*.025*h+10
  c.fillStyle=hue;c.fillRect(i,horizon-z,15,z+14)
  if(v.weather!==1){c.fillStyle='#ffd185a9';c.fillRect(i+4,horizon-z+7,2,2)}
 }
 const city=c.createLinearGradient(0,horizon,0,horizon+.14*h)
 city.addColorStop(0,hue);city.addColorStop(1,v.weather===1?'#356354':'#112b36')
 c.fillStyle=city;c.fillRect(0,horizon,w,h+abs(horizon))
 const tree=v.weather===1?['#456c56','#2c5841','#214839']:['#222d49','#142e38','#0b2333']
 for(let layer=0;layer<3;layer++){
  const k=horizon+h*(.016+layer*.028),r=max(6,h*.023)
  c.fillStyle=tree[layer];c.beginPath()
  c.moveTo(-2,k+2*r)
  for(let i=-1;i<w+8;i+=3){
   const x=i+layer*175
   c.lineTo(i,k+r*(.66*sin(.039*x)+.38*cos(.093*x)+.21*sin(.33*x)+.13*sin(3.21*x)))
  }
  c.lineTo(w,k+2*r);c.closePath();c.fill()
  c.fillRect(0,k+1.6*r,w,h+abs(k))
 }
 c.restore()
}
export function flood(v,p,q){
 const r=p[2]
 if(p[3]<1||q[3]<1||max(p[1],q[1])<-r*8||min(p[1],q[1])>v.H+r*5)return
 const c=v.c
 v.line(p,q,r*.62,'#526579')
 v.line(p,q,r*.36,'#efffff')
 for(let j=1;j<=7;j++){
  const x=p[0]+(q[0]-p[0])*j/8,y=p[1]+(q[1]-p[1])*j/8
  if(j===4||j===1)v.glow([x,y],r*4.5,'#c7e9ff')
  v.oval([x,y],r*.23,r*.22,'#fff')
 }
 if(!v.economy){
  const a=[(p[0]+q[0])*.5,(p[1]+q[1])*.5]
  const g=c.createLinearGradient(a[0],a[1],a[0],a[1]+r*16)
  g.addColorStop(0,'#d7f0ff28');g.addColorStop(1,'#e1f4ff00')
  v.poly([p,q,[q[0]+r*4,q[1]+r*16],[p[0]-r*4,p[1]+r*16]],g)
 }
}
export function matchLight(v){
 const c=v.c,w=v.W,h=v.H,P=v.P
 c.save()
 if(v.weather===3){
  for(let x=-54;x<54;x+=9)for(let j=0;j<4;j++){
   const y=-17.5-x*.194+j*.68
   v.poly([P(x,-36),P(x+9,-36),P(x+9,y-1.746),P(x,y)],'#26264d17')
  }
  for(let x=-49;x<54;x+=14)v.poly([P(x,-31),P(x+1.6,-31),P(x+6.6,-24),P(x+5,-24)],'#10243935')
  const glow=c.createRadialGradient(w*.15,-h*.1,1,w*.15,-h*.1,h*1.21)
  glow.addColorStop(0,'#ffc079a8');glow.addColorStop(.52,'#ffa14d2c');glow.addColorStop(1,'#49296f21')
  c.fillStyle=glow;c.fillRect(0,0,w,h)
  v.glow([w*.12,-h*.018],min(h,w)*.33,'#ffbf77')
 }else if(v.weather!==1){
  const haze=c.createLinearGradient(0,0,0,h*.52)
  haze.addColorStop(0,v.weather===2?'#8ebce74a':'#94cffa21');haze.addColorStop(.44,'#4e8cc513');haze.addColorStop(1,'#10224400')
  c.fillStyle=haze;c.fillRect(0,0,w,h)
  for(const s of [-1,1]){
   const pt=P(s*40,0)
   if(pt[3]<5)continue
   const radius=pt[2]*30
   const g=c.createRadialGradient(pt[0],pt[1],1,pt[0],pt[1],radius)
   g.addColorStop(0,'#c1ff9419');g.addColorStop(1,'#c4f98100')
   v.oval(pt,radius,radius,g)
  }
 }
 c.restore()
}
export function stadiumDetail(v,b,A,B){
 const P=v.P,p=A(0,1.08),q=B(0,1.08),s=p[2]
 if(p[3]<2||q[3]<2||p[1]<-s*8||p[1]>v.H+s*5)return
 v.line(p,q,s*.086,'#071728');v.line(A(0,1.17),B(0,1.17),s*.041,'#abbdce')
 v.line(A(0,1.73),B(0,1.73),s*.055,'#b3c9d6')
 const [x,y]=b.from(0),[u,t]=b.to(0)
 for(let j=0;j<5;j++){
  const s0=x+(u-x)*j/5,s1=y+(t-y)*j/5
  v.line(P(s0,s1,1.05),P(s0,s1,1.75),max(.55,s*.045),'#8599a5')
 }
 if(b.corner||s<9||v.economy)return
 const point=(k,z,offset=-.74)=>P(x+(u-x)*k+b.normal[0]*offset,y+(t-y)*k+b.normal[1]*offset,z)
 if(b.j%3===0){
  const h=point(.88,1.64)
  for(let side of [-.011,.011])v.line(point(.88+side,0),point(.88,.81),s*.13,'#152235')
  v.line(point(.88,.79),point(.88,1.4),s*.44,'#ed722e')
  v.line(point(.862,1.09),point(.898,1.09),s*.067,'#edffb9')
  v.oval(h,s*.116,s*.143,'#bd856e');v.oval(point(.88,1.735),s*.148,s*.068,'#1c2433')
 }
 if(b.j%2){
  const g=point(.19,1.19)
  for(const f of [.15,.19,.23])v.line(point(f,.02),g,s*.044,'#242c38')
  v.line(point(.17,1.34),point(.211,1.34),s*.32,'#060c14')
  v.oval(point(.19,1.33,-.94),s*.13,s*.13,'#343c48')
  v.oval(point(.19,1.33,-.95),s*.087,s*.087,'#07121f')
 }
}
export function shotEffect(v,m){
 const {track,origin,sweet}=m.shot,shotColor=sweet?'#ffcd70':'#f6fcff',P=v.P,c=v.c
 c.save()
 let prev=P(...track[0])
 for(let j=1;j<track.length;j++){
  const a=track[j],p=P(...a),f=max(0,1-(m.flight-a[3])/.163)
  c.globalAlpha=f*f*.28;v.line(prev,p,max(1.3,p[2]*f*.175),shotColor)
  c.globalAlpha=f*.58;v.line(prev,p,max(.5,p[2]*f*.048),sweet?'#fffccd':shotColor)
  prev=p
 }
 if(m.flight<.32&&!v.economy){
  const t=m.flight
  c.globalAlpha=.87*(1-t/.32)
  for(let i=1;i<=13;i++){
   const x=origin[0]+t*cos(i*27)*2,y=origin[1]+t*sin(i*7)*2,z=max(0,t*(1.9+cos(i)-6*t))
   const p=P(x,y,z),q=P(x+.047*cos(i*4+t*19),y+.034*sin(i*5),z+.025)
   v.line(p,q,max(.8,p[2]*.019),v.weather===2?'#cdedff':i%3?'#8aaa41':'#34461f')
  }
 }
 c.restore()
}
