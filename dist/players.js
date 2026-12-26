import {PlayerBuffer,pigment} from './mesh.js'
import {skinTone,hairTone,kitTexture,faceTexture,darkOn} from './kit.js'
import {clamp} from './data.js'
const {cos,sin,PI,max,min,abs,hypot}=Math
const slices=new Map()
function circle(n){
 if(!slices.has(n))slices.set(n,Array.from({length:n+1},(_,i)=>{
  const t=(.25-i/n)*2*PI
  return [cos(t),sin(t),i/n]
 }))
 return slices.get(n)
}
const blend=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
const scale=1.17
const guardKits=[['#c759ff','#2c1755','#29183b','band'],['#1bd6a3','#082943','#122540','zig']]
export function drawPlayer(v,p,kit,club,selected,celebrate=false,studio=false){
 const P=v.P,origin=P(p.x,p.y),r=origin[2],c=v.c
 if(origin[3]<1||origin[0]<-r*3||origin[1]<-r||origin[0]>v.W+r*3||origin[1]>v.H+r*3)return
 const distant=v.economy&&!studio&&r<33
 const near=r>(v.economy?75:48),mid=r>(v.economy?37:24),detail=r>(v.economy?153:83)||studio
 const sideCount=studio?48:detail?16:near?12:mid?8:distant?5:6
 const rig=v.playerBuffer??=new PlayerBuffer()
 const keeper=p.i===0
 if(keeper)kit=guardKits[p.team]
 const [main,alt,short,pattern]=kit,seed=p.i+p.team*11+club.id*17
 const tone=(p.skin+club.id*3)%skinTone.length
 const skin=skinTone[tone],hair=hairTone[tone]
 const sole=['#152034','#ff663a','#eff5fc','#f2f234','#09dce8'][seed%5],sock=keeper?short:main
 const stripe=darkOn(sock)?'#162441':'#f0f3f5'
 const t=v.elapsed||0,run=clamp(p.pace/6,0,1),cycle=p.step||0
 const kick=sin(PI*clamp((p.kick||0)/.32,0,1))
 const dive=p.dive>0?clamp(min((.91-p.dive)*4,p.dive*7),0,1):0
 const slide=p.slide>0?clamp(min((.59-p.slide)*8,p.slide*4.65),0,1):0
 const air=p.jump||0,breath=(1-run)*.009*sin(t*3+seed*3.1)
 const sway=run*.034*sin(cycle)+breath
 const pose=sin(cycle)*run
 const angle=p.yaw,cs=cos(angle),sn=sin(angle)
 const da=(p.dir||1)*dive*1.41,cd=cos(da),sd=sin(da)
 const elev=clamp((v.eye[2]-1)/origin[3],-.3,.95)
 const toward=sin(angle+v.theta),across=cos(angle+v.theta)
 const daylight=v.weather===1,sunset=v.weather===3
 if(!rig.begin(v,p,slide+dive>0,scale,studio))return
 function vertex(x,y,z,nx,ny,nz,u=0,w=0,light=1){
  const l=y*cd-z*sd,h=y*sd+z*cd+dive*.41
  const q=P(p.x+(cs*x-sn*l)*scale,p.y+(sn*x+cs*l)*scale,h*scale+air)
  const sx=nx,sy=ny*cd-nz*sd,sz=ny*sd+nz*cd
  const orient=sx*toward+sy*across,screen=sx*across-sy*toward
  const facing=clamp(orient*(1-elev*.5)+sz*elev,0,1)
  const key=sunset?max(0,-.78*(sx*cs-sy*sn)-.47*(sx*sn+sy*cs)+sz*.47):max(0,orient*.41-screen*.74+sz*.59)
  const rim=(1-facing)**3*max(0,screen*.86+sz*.63)
  const intensity=((daylight?.53:.52)+.28*facing+key*(daylight?.59:sunset?.74:.5)+(sunset?.59:.47)*rim+max(0,sz)*.14)*light
  q[0]=(q[0]-rig.left)*rig.d;q[1]=(q[1]-rig.top)*rig.d;q[2]=q[3];q[3]=intensity;q[4]=u;q[5]=w
  return q
 }
 function join(a,b,mat){
  const paint=pigment(mat)
  for(let j=1;j<b.length;j++){
   rig.tri(a[j-1],a[j],b[j],paint);rig.tri(a[j-1],b[j],b[j-1],paint)
  }
 }
 // A lathed profile with independently offset and twisted cross sections.
 function form(rows,mat,n=sideCount){
  let prev
  const rings=circle(n)
  for(let i=0;i<rows.length;i++){
   const [x,y,z,rx,ry,turn=0,ao=1,textureY=1-i/(rows.length-1)]=rows[i],u=cos(turn),w=sin(turn)
   const below=rows[max(0,i-1)],above=rows[min(rows.length-1,i+1)]
   const slope=clamp((below[4]-above[4])/max(.001,above[2]-below[2]),-3,3),inv=1/Math.sqrt(1+slope*slope)
   const ring=[]
   for(const [a,b,s] of rings){
    ring.push(vertex(x+a*rx*u-b*ry*w,y+b*ry*u+a*rx*w,z,(a*u-b*w)*inv,(b*u+a*w)*inv,slope*inv,s,textureY,ao))
   }
   if(prev)join(prev,ring,mat)
   prev=ring
  }
 }
 // Sweep tapered sections between bones. End caps meet inside the next section.
 function bone(a,b,sections,mat,n=near?10:distant?4:6){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=hypot(dx,dy,dz)||.01
  const norm=hypot(dz,dx)||.01,fx=-dz/norm,fz=dx/norm
  const lx=-fz*dy/len,ly=norm/len,lz=fx*dy/len
  const rings=circle(n)
  let prev
  for(const [time,rad,material=mat,width=rad,ao=1] of sections){
   const ring=[],x=a[0]+time*dx,y=a[1]+time*dy,z=a[2]+time*dz
   for(const [f,l] of rings){
    ring.push(vertex(x+f*fx*rad+l*lx*width,y+l*ly*width,z+f*fz*rad+l*lz*width,f*fx+l*lx,l*ly,f*fz+l*lz,0,0,ao))
   }
   if(prev)join(prev,ring,material)
   prev=ring
  }
 }
 function ball(center,x,y,z,col,n=near?10:6){
  const [a,b,h]=center
  form([[a,b,h-z,.001,.001],[a,b,h-.55*z,.83*x,.83*y],[a,b,h+.26*z,x,y],[a,b,h+.8*z,.63*x,.63*y],[a,b,h+z,.001,.001]],col,n)
 }
 const hipZ=.959+run*(.045*abs(cos(cycle))-.089)-.08*Number(keeper)-slide*.705-.055*kick-.03*Number(!!p.wall)
 const lean=.048+.115*run+.063*Number(keeper)+.048*Number(!!p.wall)+.062*kick-.5*slide
 const twist=-pose*.24-.36*kick
 const bendZ=hipZ+.51+breath-.17*slide
 const sx=lean,sy=sway
 const fabric=kitTexture(club,kit,p.pl,studio)
 if(!studio){
 for(const s of [-1,1]){
  const lead=s===1
  const stride=pose*s*.577+(lead?kick*1.34:-kick*.15)+(keeper?.36:.105)+slide*(lead?1.32:.78)
  const curl=.186+run*(.122+.24*max(0,-s*pose)+.91*max(0,s*cos(cycle+.42)))+(keeper?.44:0)+(lead?kick*.26:kick*.17)+slide*(lead?-.17:.75)
  const hip=[-.034*s*pose,s*.104,hipZ]
  const knee=[hip[0]+.437*sin(stride),s*(keeper?.189:.13+breath+.038*kick),max(.143,hipZ-.437*cos(stride))]
  const ankle=[knee[0]+.437*sin(stride-curl),s*(keeper?.286:.166+slide*.11),max(.093,knee[2]-.437*cos(stride-curl))]
  if(!kick&&!slide&&!air&&!keeper&&run>.12){
   const load=clamp(-s*cos(cycle)*2.7+.12,0,1)*run
   ankle[2]+=(.096-ankle[2])*load
   knee[2]+=(hipZ*.55-knee[2])*load*.63
  }
  bone(hip,knee,near?[[-.11,.05],[0,.106,short,.109],[.3,.118,short,.107],[.545,.112,short,.105],[.57,.113,alt,.106],[.60,.115,short,.109],[.601,.087,short,.082,.64],[.83,.069,skin],[1,.062,skin],[1.09,.043,skin]]:[[0,.111],[.58,.116],[.59,.08,skin],[1.09,.055,skin]],short)
  bone(knee,ankle,near?[[-.09,.034],[0,.062],[.10,.058],[.135,.069,sock],[.168,.069,alt],[.196,.069,sock],[.214,.068,stripe],[.31,.074,sock,.065],[.57,.058,sock,.052],[.94,.039,sock],[1.05,.041,sock]]:[[-.06,.048],[.19,.065,skin],[.31,.073,sock],[1,.04,sock]],skin)
  const heel=[ankle[0]-.047,ankle[1],ankle[2]-.026]
  const toe=[ankle[0]+.195,ankle[1]+s*.035,ankle[2]-.051+max(0,sin(stride-curl))*.052]
  bone(heel,toe,[[0,.039],[.21,.057],[.57,.04],[.89,.034,sole,.056],[1,.02,sole,.042],[1.04,.002]],sole)
  if(near){
   bone([heel[0],heel[1],heel[2]-.042],[toe[0],toe[1],toe[2]-.028],[[0,.012,'#0c1820',.045],[1,.012,'#0c1820',.05]],'#0c1820')
   if(detail)for(const edge of [-.031,.031])for(const fraction of [.17,.73,.89]){
    const q=blend(heel,toe,fraction)
    ball([q[0],q[1]+edge,q[2]-.053+.013*fraction],.012,.011,.014,alt,5)
   }
   for(let j=0;j<3;j++){
    const q=blend(heel,toe,.38+j*.077);q[2]+=.041
    bone([q[0]-.01,q[1]-.033,q[2]-.009],[q[0]+.006,q[1]+.033,q[2]-.009],[[0,.006],[1,.006]],'#fff9e8',4)
   }
  }
 }
 form([[0,0,hipZ-.155,.083,.167,0,.58],[0,0,hipZ-.095,.136,.204],[0,0,hipZ+.018,.136,.195],[.012,0,hipZ+.09,.117,.164]],short)
 }
 const at=(t,x,y,shade=1)=>[sx*t,sy*t,hipZ+(bendZ-hipZ)*t,x,y,t*twist,shade,1-t*.926]
 const barrel=mid?[
  at(-.038,.144,.199,.81),at(.003,.149,.202,1.05),at(.08,.14,.186,.96),
  at(.16,.131,.176,1.04),at(.23,.13,.166,.9),at(.36,.129,.165,1.01),
  at(.56,.137,.187,.96),at(.74,.145,.207,1.04),at(.86,.14,.215,1),
  at(.943,.115,.214,.94),at(1,.094,.16,.98),at(1.075,.077,.081,.78)
 ]:[at(-.03,.15,.204),at(.34,.136,.173),at(.83,.145,.216),at(1,.091,.20),at(1.06,.08,.08)]
 form(barrel,fabric)
 const neck=[sx+.03,sy,bendZ+.115]
 if(studio){
  form([[sx,sy,bendZ+.027,.087,.094],[sx,sy,bendZ+.044,.084,.093],[sx,sy,bendZ+.052,.075,.084]],alt,32)
  form([[sx,sy,bendZ+.045,.001,.001],[sx,sy,bendZ+.052,.075,.084]],'#0c1421',32)
 }else{
  bone([sx,sy,bendZ-.012],neck,[[0,.079],[.26,.072],[.89,.063,skin,.061,.77],[1.14,.071,skin]],alt)
  if(near)form([[sx+.007,sy,bendZ+.009,.092,.098],[sx+.009,sy,bendZ+.03,.087,.093],[sx+.009,sy,bendZ+.041,.074,.08]],alt,12)
 }
 for(const s of [-1,1]){
  const shoulder=[sx-s*.205*sin(twist),sy+s*.205*cos(twist),bendZ-.062+.017*pose*s]
  const active=celebrate||dive>.06
  let elbow=[sx-.054-s*pose*.237,sy+s*(keeper?.417:.299+.063*run+.18*kick),bendZ-.339+.057*run]
  let wrist=[sx+.048-s*pose*.345,sy+s*(keeper?.544:.329+.09*kick),bendZ-.588+.215*run-.131*pose*s]
  if(p.wall){
   elbow=[sx+.033,s*.272,bendZ-.343];wrist=[sx+.192,s*.069,bendZ-.515]
  }else if(celebrate&&p.joy!=null){
   const t=p.joy,up=.4+.53*sin(t*3.1+s*.19)
   elbow=[sx+.03*pose*s,sy+s*(.49-.092*up),bendZ+up*.22-.083]
   wrist=[sx+.068+.09*s*pose,sy+s*(.718-.20*up),bendZ+up*.40-.044]
  }else if(active){
   elbow=[sx+.066,s*.42,bendZ+.137];wrist=[sx+.155,s*(celebrate?.611:.42),bendZ+.37]
  }else if(slide){
   elbow=[sx-.17,s*.396,bendZ-.235];wrist=[sx-.323,s*.50,bendZ-.373]
  }
  const sleeve=pattern==='sleeves'||(pattern==='half'&&s>0)?alt:main
  const trim=sleeve===alt?main:alt
  if(studio){
   bone(shoulder,[sx-.036,s*.419,bendZ-.361],[[-.17,.026],[-.098,.07],[.08,.098],[.32,.096],[.53,.091],[.58,.092,trim],[.63,.092],[.638,.077,trim],[.62,.001,'#09162a']],sleeve,22)
   continue
  }
  bone(shoulder,elbow,near?[[-.21,.021],[-.12,.071],[.08,.089],[.34,.08],[.582,.076],[.614,.077,trim],[.689,.075],[.69,.06,sleeve,.06,.71],[.84,.054,skin],[1,.048,skin]]:[[-.2,.044],[.1,.089],[.64,.075],[1,.046,skin]],sleeve)
  bone(elbow,wrist,[[-.09,.041],[.06,.05],[.28,.054],[.84,.034],[1.04,.031,keeper?'#12333f':skin]],skin)
  if(p.captain&&s<0)bone(shoulder,elbow,[[.254,.088],[.296,.087,'#071c33'],[.49,.084,'#ffec33'],[.53,.084,'#071c33']],'#ffec33')
  if(mid&&(keeper||seed%4===0||seed%3===0&&s===1))bone(elbow,wrist,[[.715,.045],[.86,.041],[.917,.04,keeper?main:'#c0d0e4']],'#f4f6fb')
  const hand=blend(elbow,wrist,1.165)
  if(near){
   const palm=keeper?'#ecfcff':skin
   bone(wrist,hand,[[0,.032],[.62,keeper?.049:.036,palm,keeper?.076:.048],[1.37,.031,palm,keeper?.065:.038],[1.64,.008]],palm)
   ball([hand[0]+.022,hand[1]-s*.027,hand[2]+.01],.021,.021,.036,palm,6)
  }else if(!distant||keeper)ball(hand,.052,.045,.063,keeper?'#ecfcff':skin)
 }
 if(studio){rig.end(c);return}
 const fx=neck[0]+.024,fy=neck[1],hz=bendZ+.187+breath
 const turn=twist*.34+sin(t*1.52+seed)*.056
 const skinMat=near?faceTexture(seed%9*8+tone,celebrate):skin
 form([
  [fx+.046,fy,hz-.122,.026,.043,turn,.66,1],
  [fx+.024,fy,hz-.095,.072,.077,turn,.89,.893],
  [fx+.006,fy,hz-.052,.094,.092,turn,.98,.70],
  [fx,fy,hz-.013,.107,.099,turn,1,.52],
  [fx,fy,hz+.038,.112,.1,turn,1.06,.354],
  [fx-.01,fy,hz+.083,.10,.095,turn,1,.19],
  [fx-.018,fy,hz+.119,.055,.063,turn,.85,0]
 ],skinMat,near?16:7)
 if(near){
  ball([fx+.108*cos(turn),fy+.108*sin(turn),hz-.028],.019,.016,.029,skin,9)
  for(const s of [-1,1])ball([fx-.013,fy+s*.096,hz-.024],.021,.015,.033,skin,7)
 }
 const style=seed%5,volume=[.013,.003,.022,.035,.017][style]
 form([[fx-.081,fy,hz-.071,.024,.061,0,.7],[fx-.069,fy,hz-.004,.049,.10],[fx-.047,fy,hz+.035,.075,.106],[fx-.008,fy,hz+.055,.118,.106],[fx-.012,fy,hz+.104+volume,.10,.093],[fx+.016,fy,hz+.141+volume,.058,.06],[fx+.019,fy,hz+.149+volume,.001,.001]],hair,near?14:7)
 if(near&&style===4){
  ball([fx-.113,fy,hz+.095],.066,.062,.071,hair,10)
  ball([fx-.16,fy,hz+.078],.037,.041,.045,hair,7)
 }
 if(near&&style===2)form([[fx-.037,fy,hz+.011,.081,.109],[fx-.036,fy,hz+.033,.088,.111]],stripe,14)
 if((detail&&style!==1)||(near&&style===3))for(let i=0;i<8;i++){
  const angle=i*PI/4
  ball([fx+.069*cos(angle),fy+.067*sin(angle),hz+.1+volume+sin(angle*3)*.008],.044,.04,.024+volume*.28,hair,7)
 }
 rig.end(c)
 if(selected){
  const pt=P(p.x,p.y,2.19)
  v.poly([[pt[0],pt[1]],[pt[0]-max(6,r*.315),pt[1]-max(8,r*.4)],[pt[0]+max(6,r*.315),pt[1]-max(8,r*.4)]],'#ff6327','#fff',1.45)
 }
}

