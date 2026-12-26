import {crowdMap,grassSource,filledStand,sky,flood,matchLight,stadiumDetail,shotEffect} from './stadium-light.js'
import {lawn,shadow,supporter,ribbon,celebration} from './scene.js'
import {crest} from './kit.js'
import {drawPlayer} from './players.js'
import {teams} from './data.js'
import {freeOverlay,lighting,rain} from './atmosphere.js'
import {clamp,cost} from './data.js'
const {abs,PI,cos,sin,hypot,sqrt,min,max}=Math,TAU=PI*2
const shade=(hex,f)=>{let c=parseInt(hex.slice(1),16);return 'rgb('+[c>>16,c>>8&255,c&255].map(n=>Math.round(min(n*f,255))).join(',')+')'}
const tex=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
const grad=(c,x,y,w,h,stops)=>{let g=c.createLinearGradient(x,y,w,h);stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g}
function seats(s,crowd,seed,rows,occupancy){
 let t=tex(416,rows*18),rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 t.fillStyle='#192233';t.fillRect(0,0,416,rows*18)
 let colors=['#ffdcac','#fef9dd','#1f2629','#354459','#151722',s.color,'#f3ede9','#5c6373',s.color,s.color]
 for(let j=0;j<rows;j++){
  const y=j*18
  t.fillStyle='#adb4bf';t.fillRect(0,y,416,3)
  for(let i=0;i<26;i++){
   let x=i*16,c=(s.pattern===1&&j%10<2||s.pattern===2&&i%7===1)?'#d8e0ec':s.color
   if(s.seat===1)c='#5b6673'
   t.fillStyle=shade(c,.84+rng()*.3);t.fillRect(x+1,y+1,14,12)
   t.fillStyle='rgba(255,255,255,.35)';t.fillRect(x+1,y+2,14,2)
   t.fillStyle='rgba(0,0,0,.4)';t.fillRect(x+1,y+9,14,5)
   if(s.seat===1){
    t.fillStyle='#636d77';t.fillRect(x,y+2,16,14)
    if(j%3===0){t.fillStyle=s.color;t.fillRect(x,y+5,16,4);if(i%4===0)t.fillRect(x,y+5,3,13)}
   }else if(s.seat===2){t.fillStyle='#0d19287d';t.fillRect(x+3,y+3,10,7);t.fillStyle='#aab4c3';t.fillRect(x+1,y+4,2,9);t.fillRect(x+13,y+4,2,9)}
   if(crowd&&rng()<occupancy){
    supporter(t,x,y,colors[Math.floor(rng()*colors.length)],rng)
   }
  }
  t.fillStyle='#8c96a0';t.fillRect(0,y,21,18)
  t.fillStyle='#464e5c';t.fillRect(0,y,21,5);t.fillRect(0,y+9,21,4)
 }
 if(crowd){t.fillStyle='#09153756';t.fillRect(0,0,416,rows*18)}
 t.fillStyle=grad(t,0,0,0,rows*18,['#070e1b99','#0000','#0001']);t.fillRect(0,0,416,rows*18)
 t.translate(0,rows*18-360);t.fillStyle='#101a2a';t.fillRect(12,245,66,54);t.fillStyle='#273954';t.fillRect(12,237,66,8);t.fillStyle='#93b9bd';t.fillRect(18,246,53,4)
 return crowd?filledStand(t.canvas,s,rows,occupancy,seed):t.canvas
}
// Sample one continuous inscription at seat resolution. Splitting it across
// individual blocks keeps the lettering attached to the terrace in every view.
function mosaic(s,base,count){
 const rows=s.rows,columns=count*26,name=s.lettering.trim().toUpperCase()
 const mask=tex(columns,rows)
 mask.font='900 '+Math.max(8,rows*1.04)+'px sans-serif'
 const natural=mask.measureText(name).width,span=Math.min(columns*.9,Math.max(columns*.48,natural*1.32))
 mask.translate(columns/2,rows*.52);mask.scale(span/Math.max(1,natural),1)
 mask.textAlign='center';mask.textBaseline='middle';mask.fillText(name,0,0)
 const pixels=mask.getImageData(0,0,columns,rows).data
 return Array.from({length:count},(_,part)=>{
  const t=tex(416,rows*18)
  t.drawImage(base,0,0,416,rows*18)
  for(let row=0;row<rows;row++)for(let n=1;n<26;n++){
   const ix=(row*columns+part*26+n)*4+3
   if(pixels[ix]<92)continue
   const x=n*16,y=row*18
   t.fillStyle=shade(s.ink||'#ffffff',.87+.09*sin(n*49+row*2.7));t.fillRect(x,y+1,16,16)
   t.fillStyle='#ffffff85';t.fillRect(x,y+1,16,2)
   t.fillStyle='#17213442';t.fillRect(x,y+15,16,2)
  }
  return t.canvas
 })
}
// Cache smaller versions of distant surfaces. Only static artwork uses this cache.
const mips=new WeakMap()
function sampleFor(img,pixels){
 if(pixels>img.width*.55||img.width<400||img.height<120)return img
 let set=mips.get(img)
 if(!set){set=[];mips.set(img,set)}
 const ratio=pixels<img.width*.235?4:2
 if(!set[ratio]){
  const c=tex(Math.ceil(img.width/ratio),Math.ceil(img.height/ratio))
  c.drawImage(img,0,0,c.canvas.width,c.canvas.height)
  set[ratio]=c.canvas
 }
 return set[ratio]
}
function triangle(ctx,img,a,b,c,p,q,r){
 const ax=b[0]-a[0],ay=b[1]-a[1],bx=c[0]-a[0],by=c[1]-a[1]
 let det=ax*by-bx*ay
 let m=((q[0]-p[0])*by-(r[0]-p[0])*ay)/det,n=((q[1]-p[1])*by-(r[1]-p[1])*ay)/det,o=(ax*(r[0]-p[0])-bx*(q[0]-p[0]))/det,k=(ax*(r[1]-p[1])-bx*(q[1]-p[1]))/det
 ctx.save();ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.lineTo(r[0],r[1]);ctx.closePath();ctx.clip()
 ctx.transform(m,n,o,k,p[0]-m*a[0]-o*a[1],p[1]-n*a[0]-k*a[1]);ctx.drawImage(img,0,0);ctx.restore()
}
function adTexture(i,name){
 const c=tex(640,48);c.fillStyle=['#121d3b','#ef5927','#1164db','#151b29'][i%4];c.fillRect(0,0,640,48)
 c.font='italic 900 29px sans-serif';c.fillStyle='white';c.textAlign='center'
 c.fillText(i%3===0?name.toUpperCase():'/// VOLLEY     FOOTBALL     /// VOLLEY',320,34,610)
 return c.canvas
}
function blocks(a){
 let out=[]
 for(let i=0;i<4;i++){
  const w=i%2?29:47.5,n=i%2?5:8,k=i*PI/2,u=[Math.round(cos(k)),Math.round(sin(k))],v=[u[1],-u[0]],base=i%2?47.5:29
  let pt=(t,r=13)=>[t*u[0]+v[0]*(base+r),t*u[1]+v[1]*(base+r)]
  for(let j=0;j<n;j++){
   let t=w*(-1+2*j/n)
   out.push({i,j,from:d=>pt(t,d+13),to:d=>pt(t+w*2/n,d+13),normal:v,mid:j===Math.floor(n/2)})
  }
  if(a.corners)for(let side of [-1,1]){
   let count=a.corners===1?1:3
   const corner=(s,d)=>{
    let a=s*PI/4,rad=(13+d)/(a===0||count>1?1:Math.SQRT2),orig=pt(w*side,0)
    return [orig[0]+rad*(u[0]*side*sin(a)+v[0]*cos(a)),orig[1]+rad*(u[1]*side*sin(a)+v[1]*cos(a))]
   }
   for(let j=0;j<count;j++){
    const c=corner((j+.5)/count,0),p=pt(w*side,0)
    out.push({i,j,corner:true,from:d=>corner(j/count,d),to:d=>corner((j+1)/count,d),normal:[(c[0]-p[0])/13,(c[1]-p[1])/13]})
   }
  }
 }
 return out
}
export class View{
 constructor(canvas){
  this.canvas=canvas;this.c=canvas.getContext('2d',{alpha:false})
  this.grass=tex(512,512);let g=this.grass.createImageData(512,512)
  for(let i=0;i<g.data.length;i+=4){let l=Math.random()*255;g.data[i]=g.data[i+1]=g.data[i+2]=l;g.data[i+3]=255}
  this.grass.putImageData(g,0,0);this.grain=this.c.createPattern(this.grass.canvas,'repeat')
  this.tx=0;this.ty=0;this.init=true;this.cache=new Map()
 }
 prepare(arena,build=false,attendance=null,clubs=null){
  this.weather=0;this.fill=attendance?.blocks.map(b=>b.fill)||[.94,.97,.92,.99]
  this.penBG=null;this.backKey='';this.build=build;this.seated=null;this.a=arena;this.info=cost(arena);this.blocks=blocks(arena)
  if(clubs&&!crowdMap?.naturalWidth&&crowdMap?.decode){
   const current=this.blocks
   crowdMap.decode().then(()=>{if(current===this.blocks)this.prepare(arena,build,attendance,clubs)}).catch(()=>{})
  }
  if(clubs&&!grassSource?.naturalWidth&&grassSource?.decode)grassSource.decode().then(()=>{this.backKey=''}).catch(()=>{})
  this.seats=arena.stands.map((s,i)=>this.info.sections[i].levels.map(({rows})=>{const k=[!!crowdMap?.naturalWidth,s.color,s.pattern,s.seat,build&&!attendance,i,rows,build&&!attendance?0:Math.round(this.fill[i]*100)].join();if(!this.cache.has(k))this.cache.set(k,seats(s,!build||!!attendance,i+401,rows,this.fill[i]));return this.cache.get(k)}))
  this.letters=arena.stands.map((s,i)=>{
   if(!s.lettering?.trim())return null
   const prev=this.letters?.[i],base=this.seats[i][0],k=[s.lettering,s.ink].join()
   if(prev?.key===k&&prev.base===base)return prev
   return {key:k,base,blocks:mosaic(s,base,i%2?5:8)}
  })
  if(this.cache.size>12)this.cache.clear()
  this.ads=Array.from({length:4},(_,i)=>clubs&&i%2===1?ribbon(teams[clubs[i>>1]]):adTexture(i,arena.name))
  this.emblems=clubs?.map(id=>crest(teams[id].code))
  this.displayKey=null
  for(const image of this.emblems||[])if(!image.naturalWidth)image.addEventListener('load',()=>{
   this.backKey='';this.displayKey=null
  },{once:true})
  this.init=true
 }
 scoreboard(){
  const score=this.score.join(' : '),height=this.a.screen===2?180:122
  if(this.displayKey===score)return this.display
  const c=tex(460,height)
  c.fillStyle=grad(c,0,0,0,height,['#172d44','#071128'])
  c.fillRect(0,0,460,height)
  for(const [i,img] of this.emblems.entries()){
   const x=i===0?70:390,r=height*.29
   if(img.naturalWidth)c.drawImage(img,x-r,height*.5-r,r*2,r*2)
   c.fillStyle='#ff7332';c.fillRect(x-48,height-7,96,7)
  }
  c.font='900 72px sans-serif';c.textAlign='center';c.textBaseline='middle'
  c.fillStyle='#f0f7ff';c.fillText(score,230,height*.5+4,188)
  c.fillStyle='#050e2329'
  for(let y=0;y<height;y+=4)c.fillRect(0,y,460,1)
  this.displayKey=score;this.display=c.canvas
  return this.display
 }
 size(quality=1){
  const w=this.canvas.clientWidth,h=this.canvas.clientHeight
  const top=min(devicePixelRatio,quality===0?1:quality===1?1.7:2.6,2400/Math.max(w,h))
  const d=quality===0?min(top,920/max(w,h)):quality===1&&!this.build?top*(this.autoScale||1):top
  if(w!==this.W||h!==this.H||d!==this.dpr){this.W=w;this.H=h;this.dpr=d;this.canvas.width=w*d;this.canvas.height=h*d;this.c.setTransform(d,0,0,d,0,0)}
  this.c.lineCap='round';this.c.lineJoin='round'
 }
 camera(x,y,z,theta,elev,d,f,center=.5){
  const a=cos(theta),b=sin(theta),s=sin(elev),t=cos(elev),W=this.W,H=this.H
  this.eye=[x+b*d*t,y+a*d*t,z+d*s]
  this.P=(X,Y,Z=0)=>{
   let rx=X-x,ry=Y-y,u=rx*a-ry*b,r=rx*b+ry*a,depth=d-r*t-(Z-z)*s,l=f/max(.25,depth)
   return [W/2+l*u,H*center+l*(r*s-(Z-z)*t),l,depth]
  }
  this.theta=theta
 }
 poly(points,fill,line,width=.65){
  if(points.some(p=>p[3]<=.28))return
  const c=this.c;c.beginPath();c.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1]);c.closePath();c.fillStyle=fill;c.fill()
  if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
 }
 line(a,b,w,color){
  if(a[3]<.25||b[3]<.25||a[0]<-w&&b[0]<-w||a[0]>this.W+w&&b[0]>this.W+w||a[1]<-w&&b[1]<-w||a[1]>this.H+w&&b[1]>this.H+w)return
  let c=this.c;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.strokeStyle=color;c.lineWidth=max(.38,w);c.stroke()
 }
 oval(p,rx,ry,col,rotation=0){
  if(p[3]<.25||rx<=0||ry<=0)return
  let c=this.c;c.fillStyle=col;c.beginPath();c.ellipse(p[0],p[1],rx,ry,rotation,0,TAU);c.fill()
 }
 quad(img,arr,readable=false){
  let [a,b,c,d]=arr,w=img.width,h=img.height
  // The left and right corner blocks have opposite winding.
  if(readable&&a[0]+d[0]>b[0]+c[0])[a,b,c,d]=[b,a,d,c]
  if(arr.some(p=>p[3]<1)||arr.every(p=>p[0]<0)||arr.every(p=>p[0]>this.W)||arr.every(p=>p[1]<0)||arr.every(p=>p[1]>this.H))return
  if(!this.build&&img!==this.display&&img.width>=400){
   const span=max(abs(b[0]-a[0]),abs(d[0]-c[0]),abs(a[1]-d[1]),abs(b[1]-c[1]))
   img=sampleFor(img,span*this.dpr)
   w=img.width;h=img.height
  }
  triangle(this.c,img,[0,0],[w,0],[0,h],a,b,d);triangle(this.c,img,[w,0],[w,h],[0,h],b,c,d)
 }
 glow(p,r,color='#b5e3ff'){
  if(p[3]<1||r<.2)return
  let g=this.c.createRadialGradient(p[0],p[1],0,p[0],p[1],r);g.addColorStop(0,color+'c0');g.addColorStop(.21,color+'4c');g.addColorStop(1,color+'00');this.oval(p,r,r,g)
 }
 bg(){
  const c=this.c,w=this.W,h=this.H
  c.fillStyle=grad(c,0,0,0,h,this.build?['#172c41','#0d192a','#111c2a']:this.weather===1?['#5984ae','#b8e3ff','#e4eef5']:['#0b152d','#253d5d','#67788a']);c.fillRect(0,0,w,h)
  if(!this.build&&this.eye)sky(this)
  if(this.build){
   const P=this.P
   for(let i=-16;i<=16;i++){this.line(P(i*10,-160),P(i*10,160),.7,'#6d95b51c');this.line(P(-160,i*10),P(160,i*10),.7,'#6d95b51c')}
   let d=max(...this.info.sections.map(s=>s.width)),x=66+d,y=47+d
   const base=(n,z,color)=>this.poly([P(-x-n,-y-n,z),P(x+n,-y-n,z),P(x+n,y+n,z),P(-x-n,y+n,z)],color)
   base(6,-2,'#0c1323');base(4,-1,'#44566c');base(1,0,'#2c3b4b')
  }
 }
 pitch(){
  const c=this.c,P=this.P,w=this.W,h=this.H,a=this.a
  const mark=this.build?'#effff2e3':'#dcebd7',sw=this.build?.68:1
  const field=(x,y,x2,y2,fill)=>{
   const list=[[x,y],[x2,y],[x2,y2],[x,y2]],pts=[]
   for(let i=0;i<4;i++){
    const p=list[i],q=list[(i+1)%4],u=P(...p),v=P(...q)
    if(u[3]>=1)pts.push(u)
    if((u[3]<1)!==(v[3]<1)){const t=(1-u[3])/(v[3]-u[3]);pts.push(P(p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])))}
   }
   if(pts.length>2)this.poly(pts,fill)
  }
  if(!this.build){
   field(-108,-98,108,98,this.weather===1?'#455b4d':'#1c3440')
   field(-77,-59,77,59,'#43515b')
   field(-64,-45,64,45,'#758992')
   field(-63.7,-44.7,63.7,44.7,'#3b555a')
  }
  field(-60,-41.8,60,41.8,'#315a50')
  field(-57,-38,57,38,'#347342')
  const colors=this.build?['#3d9354','#33854c']:this.weather===1?['#66a342','#599541']:this.weather===2?['#226647','#1c593e']:this.weather===3?['#759839','#658734']:['#488846','#3b7c3e']
  let step=105/18
  for(let i=0;i<18;i++)field(-52.5+i*step,-34,-52.5+(i+1)*step+.01,34,colors[a.pitch?i%2:0])
  if(a.pitch===2)for(let i=0;i<12;i+=2)field(-52.5,-34+i*68/12,52.5,-34+(i+1)*68/12,'#bbffb31a')
  if(!this.build){
   if(!this.economy||this.dpr>=1)lawn(this)
   c.save();c.globalAlpha=this.economy?.069:.049;c.fillStyle=this.grain;c.fillRect(0,0,w,h);c.restore()
   c.fillStyle=grad(c,0,0,0,h,['#18395532','#f3ffb50c','#00170d28']);c.fillRect(0,0,w,h)
  }
  const line=(x,y,X,Y)=>{
   let p=P(x,y),q=P(X,Y),n=min(20,1+Math.floor(hypot(x-X,y-Y)/7))
   for(let i=0;i<n;i++){let b=P(x+(X-x)*(i+1)/n,y+(Y-y)*(i+1)/n);this.line(p,b,max(sw*.65,.113*b[2]),mark);p=b}
  }
  const arc=(x,y,r,s=0,e=TAU)=>{
   let p=P(x+r*cos(s),y+r*sin(s)),n=r>2?52:10
   for(let j=1;j<=n;j++){let v=s+(e-s)*j/n,q=P(x+r*cos(v),y+r*sin(v));this.line(p,q,max(sw*.65,.112*q[2]),mark);p=q}
  }
  const dot=(x,y)=>{let q=P(x,y);this.oval(q,q[2]*.19,q[2]*.13,mark)}
  arc(0,0,9.15);line(0,-34,0,34);dot(0,0)
  for(const s of [-1,1]){
   line(-52.5,34*s,52.5,34*s);line(52.5*s,-34,52.5*s,34);dot(41.5*s,0)
   for(let [d,wid] of [[5.5,9.16],[16.5,20.16]]){
    let X=(52.5-d)*s;line(X,-wid,X,wid)
    for(let j of [-wid,wid])line(X,j,52.5*s,j)
   }
   let ang=s===1?PI:0;arc(41.5*s,0,9.15,ang-.926,ang+.926)
   for(let t of [-1,1]){
    let z=Math.atan2(-t,-s);arc(52.5*s,34*t,1,z-PI/4,z+PI/4)
    let p=P(52.5*s,34*t,1.58);this.line(p,P(52.5*s,34*t),p[2]*.045,'#fafafa');this.poly([p,P(52.5*s+.5,34*t,1.39),P(52.5*s,34*t,1.21)],'#ffb600')
   }
  }
 }

 bowl(roof=true,selection=-1){
  const P=this.P,C=this.c,[ex,ey,ez]=this.eye
  let parts=[]
  for(let b of this.blocks){
   if(this.seated===b.i)continue
   const [x,y]=b.from(0),[u,v]=b.to(0),mid=[(x+u)/2,(y+v)/2],facing=b.normal[0]*(ex-mid[0])+b.normal[1]*(ey-mid[1])
   if(!this.build&&facing>0)continue
   if(!this.build){
    const sec=this.info.sections[b.i]
    // Reject whole stands outside the current view before generating roof detail.
    const corners=[b.from(0),b.to(0),b.from(sec.width),b.to(sec.width)].map(p=>P(...p))
    if(corners.every(p=>p[1]<-12&&p[3]>0)||corners.every(p=>p[0]<-25&&p[3]>0)||corners.every(p=>p[0]>this.W+25&&p[3]>0))continue
   }
   const depth=P(...mid)[3]
   if(!this.build&&(depth<1||P(x,y)[0]<-this.W&&P(u,v)[0]<-this.W||P(x,y)[0]>2*this.W&&P(u,v)[0]>2*this.W))continue
   parts.push({b,facing,depth})
  }
  parts.sort((a,b)=>b.depth-a.depth)
  for(const {b,facing} of parts){
   const i=b.i,s=this.a.stands[i],info=this.info.sections[i],w=info.width,h=info.height
   const A=(d,z)=>P(...b.from(d),z),B=(d,z)=>P(...b.to(d),z)
   const panel=(d,z,d2,z2)=>[A(d2,z2),B(d2,z2),B(d,z),A(d,z)]
   const outside=facing>w,bright=i===selection
   let front=panel(0,0,0,1.05)
   if(this.build)this.poly(front,'#101d35')
   let edge=bright?'#ff8b38':'#9db0c9'
   this.poly(panel(0,.1,w,h),'#263440','#24384b')
   if(this.build){
    for(const Q of [A,B])this.poly([Q(0,0),Q(w,0),Q(w,h),Q(0,1)],'#576677','#1a2636',.55)
   }
   for(let lev of info.levels){
    let {width:d,height:z,d:len,h:rise,k}=lev
    let pp=panel(d,z,d+len,z+rise)
    this.poly(pp,'#363e51',edge,.5)
    const print=k===0&&!b.corner&&this.letters[i]
    this.quad(print?print.blocks[b.j]:this.seats[i][k],pp)
    let q=panel(d+len,z+rise,d+len,z+rise+2.25)
    this.poly(q,'#0a1422','#8193a6')
    if(s.boxes>k){
     this.poly(panel(d+len,z+rise+.4,d+len,z+rise+1.9),'#85a1ad')
     for(let j=0;j<=8;j++){
      const pt=f=>[q[f][0]+j*(q[f===0?1:2][0]-q[f][0])/8,q[f][1]+j*(q[f===0?1:2][1]-q[f][1])/8]
      this.line(pt(0),pt(3),.95,'#203044')
     }
    }
    this.line(q[0],q[1],max(.8,.3*q[0][2]),bright?'#ff7b32':k===0?s.color:'#bec7d4')
    if(k>0&&!this.build)this.quad(this.ads[(i+b.j+2)%4],panel(d,z-1,d,z-.06),true)
   }
   if(!this.build||s.flags){
    if(!this.build)this.quad(this.ads[(i+b.j)%4],front,true)
    if(s.flags&&!b.corner&&b.j%2===0){
     let a=A(.27,1.9),p=A(.27,4.85),u=B(.27,4.85)
     this.line(a,p,p[2]*.06,'#dfeafa')
     const flag=(x,y)=>[p[0]+(u[0]-p[0])*.29*x,p[1]+(u[1]-p[1])*.29*x+(1.52*y+.17*sin(7*x+i+(this.build?0:this.elapsed||0)*3)*x)*p[2]]
     for(let q=0;q<7;q++){
      const l=q/7,r=(q+1)/7
      this.poly([flag(l,0),flag(r,0),flag(r,1),flag(l,1)],shade(s.color,.85+sin(q)*.16))
      this.poly([flag(l,.39),flag(r,.39),flag(r,.6),flag(l,.6)],shade('#ffffff',.9+sin(q)*.1))
     }
    }
   }
   if(!this.build&&!this.economy)stadiumDetail(this,b,A,B)
   if(this.build&&outside){
    let face=panel(w,0,w,h),base=['#86949f','#364959','#718ba8'][this.a.facade]
    this.poly(face,grad(C,0,face[0][1],0,face[3][1],[base,'#1f2c3a']), '#263243')
    for(let k=0;k<8;k++){
     const pt=(f,n)=>[face[f][0]+n*(face[f===0?1:2][0]-face[f][0])/8,face[f][1]+n*(face[f===0?1:2][1]-face[f][1])/8]
     this.line(pt(0,k),pt(3,this.a.facade===2?k+1:k),max(.4,.13*face[0][2]),'#bac7d0')
    }
    for(let k=1;k<=s.tiers;k++){
     let z=h*k/s.tiers
     this.poly(panel(w,z-2.1,w,z-.61),'#162533')
     this.line(A(w,z-.45),B(w,z-.45),max(.8,.33*face[0][2]),this.a.facade===1?s.color:'#c2d3e2')
    }
    this.poly(panel(w,.1,w,2.1),'#293644')
   }
   if(b.mid&&i%2&&this.a.screen){
    let z=h+1.2,l=this.a.screen===2?5:3
    let q=panel(w,z,w,z+l)
    this.poly(q,'#061123','#d2dae4',1.25)
    if(!outside&&this.emblems)this.quad(this.scoreboard(),q,true)
    else if(!outside){let size=q[0][2]*l*.5;C.font='900 '+max(5,size)+'px sans-serif';C.textAlign='center';C.fillStyle='white';C.fillText(this.build?'VOLLEY':this.score.join(' : '),(q[0][0]+q[1][0])/2,(q[0][1]+q[2][1])/2+size*.38,abs(q[0][0]-q[1][0]))}
   }
   if(s.roof&&roof){
    const end=w*(1-[0,.4,.76,1.02][s.roof]),Z=h+5,t=s.roof===3?1.6:0
    const light=bright?'#ffc078':s.roof===3?'#a1c9de':'#d6dee7'
    let top=panel(end,Z+t,w,Z)
    this.poly(top,ez>Z?grad(C,...top[0].slice(0,2),...top[3].slice(0,2),[light,'#8293ac']):'#182435','#3c506a',.6)
    this.line(top[0],top[3],top[0][2]*.19,'#637289')
    this.line(top[2],top[3],max(.8,top[3][2]*.48),edge)
    this.line(top[1],B(w,0),top[1][2]*.22,'#70849a')
    if(this.build||this.seated!==null){
     const u=(f)=>A(w+(end-w)*f,Z+t*f)
     const upper=(f)=>A(w+(end-w)*f,Z+t*f+1.6*(1-f)+.34)
     this.line(upper(0),upper(1),max(.66,top[3][2]*.128),'#e1ebf5')
     for(let q=0;q<6;q++){
      this.line(u(q/6),upper((q+1)/6),.74,'#485c75')
      this.line(upper((q+1)/6),u((q+1)/6),.68,'#bfc9d3')
     }
     if(s.roof===3)this.line(A(w,h+8.8),B(end,Z+t),1,'#bcc8db')
    }
    this.line(A(w,Z+1.6),A(end,Z+t),1,'#475569');this.line(A(w,Z+1.6),A(w,Z),1.2,'#9dadc3')
    if(this.a.lights>=2&&!this.build&&this.weather!==1)flood(this,top[3],top[2])
   }
   if(this.a.lights===3&&!b.corner&&b.j===0||this.a.lights===1&&!b.corner&&b.j===1){
    let p=A(w,h+10);this.line(A(w,0),p,max(1,p[2]*.34),'#647993');this.line([p[0]-p[2]*2,p[1]],[p[0]+p[2]*2,p[1]],p[2]*1.55,'#f0fcff');this.glow(p,p[2]*5.4)
   }
  }
 }
 goal(s,swell=0,hit=null){
  let P=this.P,g=s*52.5,w=3.66,h=2.44,ink='#edf5ff',net=this.build?'#ffffff52':'#e0ebff8a'
  const Q=(d,y,z)=>{
   const stretch=d>0&&swell?Math.exp(-.32*(y-(hit?.y||0))**2-.26*(z-(hit?.z||1.12))**2)*swell:0
   return P(g+s*(d+stretch),y,z)
  }
  let a=Q(0,0,0),l=max(this.build?.75:1,a[2]*.15)
  if(a[3]<0||a[0]<-this.W*.5||a[0]>this.W*1.5)return
  for(let side of [-w,w]){
   this.poly([Q(0,side,0),Q(0,side,h),Q(1.48,side,h),Q(2.2,side,0)],'#dce7ff21')
   this.line(Q(0,side,h),Q(1.48,side,h),l*.58,ink);this.line(Q(2.2,side,0),Q(1.48,side,h),l*.48,net)
   for(let i=0;i<8;i++)this.line(Q(2.2*i/8,side,0),Q(1.48*i/8,side,h),.51,net)
  }
  const count=a[2]>57?44:28
  for(let i=0;i<=count;i++){let y=-w+w*2*i/count;this.line(Q(2.2,y,0),Q(1.48,y,h),.55,net);this.line(Q(1.48,y,h),Q(0,y,h),.5,net)}
  const heightCount=a[2]>57?16:10
  for(let i=0;i<=heightCount;i++){let d=2.2-.72*i/heightCount,z=h*i/heightCount;this.line(Q(d,-w,z),Q(d,w,z),.58,net);for(let y of [-w,w])this.line(Q(0,y,z),Q(d,y,z),.52,net)}
  for(let y of [-w,w]){
   this.line(Q(0,y,0),Q(0,y,h),l+.96,'#617c9b')
   this.line(Q(0,y,0),Q(0,y,h),l*.84,ink)
   this.line(Q(0,y-.025,0),Q(0,y-.025,h),l*.4,'#ffffff')
  }
  this.line(Q(0,-w,h),Q(0,w,h),l+1,'#7494ad')
  this.line(Q(0,-w,h+.012),Q(0,w,h+.012),l*.87,'white')
 }
 arena(yaw,elev,zoom,roof,selection){
  this.seated=null;this.size();let f=Math.min(this.W*1.03,this.H*1.45),d=max(...this.info.sections.map(v=>v.width))
  this.camera(0,0,7,yaw,elev,(160+d*2.35)*Math.max(1,this.W/this.H*.39)/zoom,f,.48)
  this.bg();this.pitch();this.goal(1);this.goal(-1);this.bowl(roof,selection)
 }

 seat(i,level,pos,tilt,zoom){
  this.size();this.seated=i;this.build=false;this.score=[0,0]
  const lev=this.info.sections[i].levels[level],angle=PI-i*PI/2
  const depth=(i%2?60.5:42)+lev.width+lev.d*pos,z=lev.height+lev.h*pos+1.23
  const pitch=Math.atan2(z,depth)+tilt,d=depth/cos(pitch)
  this.camera(0,0,z-d*sin(pitch),angle,pitch,d,min(this.W*.64,this.H*1.18)*zoom,.5)
  this.bg()
  const c=this.c,W=this.W,H=this.H,far=(i%2?60.5:42)
  let near=this.P(far*sin(angle),far*cos(angle),1)
  if(near[3]>.3){c.fillStyle='#192630';c.fillRect(0,near[1]-1,W,H)}
  this.pitch();this.bowl();this.goal(1);this.goal(-1)
  if(near[3]>.3){
   this.line([0,near[1]],[W,near[1]],4,'#7f92a4')
   const s=this.a.stands[i]
   for(const lv of this.info.sections[i].levels.slice(0,level+1)){
    for(let j=0;j<lv.rows;j++){
     let r=far+lv.width+j*lv.d/lv.rows,q=this.P(r*sin(angle),r*cos(angle),lv.height+j*lv.h/lv.rows+.51)
     if(q[3]<.8||q[1]>H+60||q[1]<near[1]-6)continue
     let size=q[2]*s.width/100,y=q[1]
     c.fillStyle='#1f2c37';c.fillRect(0,y,W,H-y)
     for(let n=-Math.ceil(W/(2*size));n<=Math.ceil(W/(2*size));n++){
      if(n%22===-10||n%22===11||n%22===10||n%22===-11)continue
      let x=W/2+size*n,base=s.pattern===1&&j%10<2||s.pattern===2&&n%7===1?'#e4e6ed':s.color
      if(s.seat===1){
       if(j%3===0){this.line([x-size*.5,y],[x+size*.5,y],max(1,size*.08),s.color);if(n%4===0)this.line([x,y],[x,y+size],size*.095,s.color)}
       continue
      }
      c.fillStyle=grad(c,x,y,x,y+size,[shade(base,1.05),shade(base,.65),shade(base,.35)])
      c.beginPath();c.roundRect(x-size*.435,y,size*.87,size*.84,size*.12);c.fill()
      if(s.seat===2){c.fillStyle='#06132d48';c.beginPath();c.roundRect(x-size*.35,y+size*.09,size*.7,size*.54,size*.1);c.fill();this.line([x+size*.44,y+size*.4],[x+size*.44,y+size*.71],size*.06,'#96a5b3')}
      this.line([x-size*.31,y+size*.035],[x+size*.31,y+size*.035],max(.55,size*.038),'#ffffff4d')
     }
    }
   }
  }
  this.build=true
 }
 ball(b,t){
  const p=this.P(b.x,b.y,b.z),r=max(3.95,min(p[2]*.187,p[2]*.121+1.8)),c=this.c
  if(p[3]<0)return
  this.oval(p,r+1,r+1,'#193332ab')
  this.oval(p,r,r,'#fafcff');c.save();c.translate(p[0],p[1])
  c.save();c.rotate(t*7);c.beginPath();c.arc(0,0,r,0,TAU);c.clip()
  const pent=(x,y,w,h,ang)=>this.poly(Array.from({length:5},(_,i)=>[x+w*cos(ang+i*TAU/5),y+h*sin(ang+i*TAU/5)]),'#0c182d')
  pent(0,0,r*.372,r*.372,0)
  for(let i=0;i<5;i++){
   c.rotate(TAU/5);pent(.84*r,0,r*.24,r*.34,PI)
   this.line([r*.3,0],[r*.71,0],max(.55,r*.027),'#40516d')
   this.line([r*.86,r*.31],[r*.8,r*.62],max(.5,r*.021),'#66778d')
   if(r>8)this.line([r*.7,-r*.115],[r*.83,-r*.17],r*.065,'#ff642a')
  }
  c.restore()
  if(r>5){
   const shine=c.createRadialGradient(-r*.34,-r*.32,0,-r*.1,-r*.1,r*1.1)
   shine.addColorStop(0,'#ffffff69');shine.addColorStop(.4,'#ffffff00');shine.addColorStop(1,'#0e203976')
   this.oval([0,0],r,r,shine)
  }
  c.restore()
 }
 game(m,kits,opts,dt){
  if(opts.quality===1&&dt>0){
   this.slowFrames=dt>.041?(this.slowFrames||0)+1:0
   this.fastFrames=dt<.022?(this.fastFrames||0)+1:0
   if(this.slowFrames>4){this.autoScale=max(.65,(this.autoScale||1)-.175);this.slowFrames=0}
   if(this.fastFrames>165){this.autoScale=min(1,(this.autoScale||1)+.175);this.fastFrames=0}
  }
  this.economy=opts.quality===0||opts.quality===1&&this.autoScale<.73
  this.size(opts.quality);this.score=m.pen?.score||m.score;this.weather=m.o.weather||0
  this.elapsed=(this.elapsed||0)+dt
  let w=this.W,h=this.H,c=this.c,ps=m.rush?.ps||m.ps,b=m.ball,pen=m.pen,replay=m.phase==='replay',goal=m.phase==='goal'
  const jubilation=goal&&m.goalTime>=.61&&m.scorer?.team===m.goalSide
  if(m.free){
   const f=m.free;ps=f.players
   const D=hypot(52.5-f.base.x,f.base.y),fly=m.phase==='verdict'?(f.outcome==='wall'?9.15/D:1):m.phase==='kick'?min(1,f.elapsed*.79/f.shot.time):0
   const push=fly*fly*(3-2*fly)
   const theta=Math.atan2(f.base.x-52.5,f.base.y),d=D*.5+(w>h?11.8:10.9)
   // Rise over the taker, then settle short of the wall with the whole goal in frame.
   const focus=.5+.34*push
   this.camera(f.base.x+(52.5-f.base.x)*focus,f.base.y*(1-focus),1.23,theta,(w>h?.124:.154)+.157*push,d-D*.34*push,min(w*1.66,h*1.74),h>w?.46:.405)
  }else if(pen){
   ps=[pen.kicker,pen.keeper]
   this.camera(48,0,1.15,-PI/2,.151,15.4,min(w*1.52,h*1.56),h>w?.49:.43)
  }else if(jubilation){
   ps=celebration(this,m,ps)
   this.init=true
  }else if(replay||goal){
   let s=m.goalSide?-1:1,prog=clamp(m.goalTime/2.5,0,1)
   if(replay){const snap=m.reel[Math.floor((m.reel.length-1)*prog)];b=snap.b;ps=m.rush?snap.ps.filter(p=>m.rush.ps.some(q=>q.pl.id===p.pl.id)):snap.ps}
   else b={...b,x:s*(52.5+min(1.7,m.goalTime*9)),z:max(.2,b.z-m.goalTime*2)}
   this.camera(b.x*.78+52.5*s*.22,b.y*.81,.82,-s*(replay?.87+prog*.38:.5+m.goalTime*.33),replay?.31:.38,replay?21:17,min(w*.95,h*1.37),.47)
   this.init=true
  }else if(opts.camera===4){
   const x=b.x+(m.side?1.6:5.8),y=b.y
   const catchup=this.init||abs(x-this.tx)>22?1:1-Math.exp(-dt*8)
   this.tx+=(clamp(x,-46,53)-this.tx)*catchup;this.ty+=(clamp(y,-31,31)-this.ty)*catchup
   this.camera(this.tx,this.ty,.48,-PI/2,h>w?.36:.29,24.5-2*m.power,min(w*1.14,h*1.34),h>w?.53:.54);this.init=false
  }else{
   const touchline=opts.camera===3,zoom=[1,1.22,.84,1.28][opts.camera]||1,d=45/zoom
   let x=b.x+(m.side?-4.3:4.3)+clamp((b.vx||0)*.12,-3,3),y=b.y
   const catchup=this.init||abs(x-this.tx)>23?1:1-Math.exp(-dt*6.9)
   this.tx+=(clamp(x,-52.5+min(11,w/h*6),52.5-min(11,w/h*6))-this.tx)*catchup;this.ty+=(clamp(y,-31,31)-this.ty)*catchup
   this.camera(this.tx,this.ty,0,0,touchline?.275:opts.camera===2?.606:.512,d*(1-.062*m.power),min(h*1.43,w*1.32),h>w?.49:touchline?.56:.51);this.init=false
  }
  c.save()
  if(m.flash>0&&opts.shake)c.translate(sin(m.flash*87)*m.flash*13,cos(m.flash*108)*m.flash*12)
  const fixed=pen||m.free&&m.phase!=='kick'||m.hold===Infinity
  const key=fixed?[w,h,this.dpr,this.score.join('-'),m.free?.turn,m.phase==='verdict',this.weather,opts.camera].join(':'):''
  if(fixed&&this.backKey===key&&this.penBG){
   c.drawImage(this.penBG.canvas,0,0,w,h)
  }else{
   this.bg();this.pitch();this.bowl();lighting(this);if(this.eye&&this.a)matchLight(this)
   if(fixed){
    this.penBG=tex(this.canvas.width,this.canvas.height);this.penBG.drawImage(this.canvas,0,0);this.backKey=key
   }
  }
  let P=this.P
  for(let p of ps){
   let a=P(p.x,p.y);if(a[3]<0)continue
   shadow(this,p,a)
   if(!pen&&!goal&&!replay&&m.selected===p){c.beginPath();c.ellipse(a[0],a[1],a[2]*.78,a[2]*.39,0,0,TAU);c.strokeStyle='#ff752b';c.lineWidth=2.3;c.stroke()}
  }
  let ba=P(b.x,b.y)
  if(!jubilation&&ba[3]>0){
   const fl=this.weather===3?1.38:this.weather===1?.76:.27
   const sp=P(b.x+fl*max(0,b.z-.15),b.y+fl*.61*max(0,b.z-.15))
   this.oval(sp,max(3,sp[2]*.153),max(1.7,sp[2]*.079),'#00172190')
  }
  const netTime=goal?m.goalTime:m.free?.outcome==='goal'?m.free.elapsed:-1
  const ripple=netTime>=0?.96*sin(netTime*15.3)*Math.exp(-netTime*3.4):0
  this.goal(-1,goal&&m.goalSide===1?ripple:0,b)
  this.goal(1,!goal||m.goalSide===0?ripple:0,b)
  if(!pen&&m.shot?.track&&!goal&&!replay)shotEffect(this,m)
  if(!pen&&!m.free&&m.charging){
   const target=P(52.5,m.aim*3.04,.31+m.power*m.power*2.35)
   if(target[3]>0){
    c.save();c.beginPath();c.arc(target[0],target[1],max(7,target[2]*.245),0,TAU);c.strokeStyle='#fff';c.lineWidth=2;c.stroke();this.oval(target,3,3,'#ff6a22');c.restore()
   }
  }
  for(const p of [...ps].sort((a,b)=>P(b.x,b.y)[3]-P(a.x,a.y)[3]))drawPlayer(this,p,kits[p.team],teams[m.o.clubs[p.team]],!pen&&!replay&&!goal&&m.selected===p,goal&&p.team===m.goalSide)
  if(!jubilation)this.ball(b,pen?m.flight||0:m.free?m.phase==='set'||m.phase==='runup'?0:m.free.elapsed:m.t)
  if(m.free)freeOverlay(this,m)
  if(pen&&m.phase==='aim'&&!pen.side){
   const target=P(52.5,m.aim*3.04,.4+m.power*m.power*2.35)
   this.oval(target,max(9,target[2]*.225),max(9,target[2]*.225),'#ff61243b')
   c.save();c.beginPath();c.arc(target[0],target[1],max(9,target[2]*.225),0,TAU);c.strokeStyle='#fff';c.lineWidth=2;c.stroke();this.oval(target,3,3,'#ff6a22');c.restore()
  }
  if(!pen&&!m.free&&!goal&&!replay){
   let p=m.selected,n=P(p.x,p.y,2.15),name=p.pl.name
   c.save();c.font='bold 13px Inter,sans-serif';c.textAlign='center';let width=c.measureText(name).width+14,x=clamp(n[0],width/2,w-width/2),y=n[1]-max(11,n[2]*.6)
   c.fillStyle='#061320d4';c.fillRect(x-width/2,y-19,width,20);c.fillStyle='white';c.fillText(name,x,y-4);c.restore()
  }
  if(this.weather===2)rain(this)
  if((goal||m.phase==='verdict'&&m.free?.outcome==='goal')&&opts.shake){
    const t=m.free?m.free.elapsed:m.goalTime
    c.fillStyle='rgba(255,244,218,'+max(0,.27-t*1.9)+')';c.fillRect(0,0,w,h)
    for(let i=1;i<=27;i++){
     let x=(sin(72*i)+1)*.5*w,y=.25*h*(1+sin(i*39)),f=sin(13*t+i*123)
     if(f>.87)this.glow([x,y],(f-.87)*250)
    }
  }
  let v=c.createRadialGradient(w/2,h*.45,min(w,h)*.28,w/2,h*.5,hypot(w,h)*.55);v.addColorStop(0,'#0000');v.addColorStop(1,'#00102b55');c.fillStyle=v;c.fillRect(0,0,w,h)
  c.restore()
 }
}
