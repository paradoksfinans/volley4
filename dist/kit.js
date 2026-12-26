// Local club art. All match textures stay on the same origin as the game.
const emblems=new Map(),shirts=new Map(),portraits=new Map()
export function crest(code,shirt=false){
 const name=code+(shirt&&code==='LIV'?'-shirt':'')
 let img=emblems.get(name)
 if(!img){img=new Image();img.src='crests/'+name+'.png';emblems.set(name,img)}
 return img
}
const sheet=(w,h)=>{
 const c=document.createElement('canvas');c.width=w;c.height=h
 return c.getContext('2d',{willReadFrequently:true})
}
const sample=c=>{
 const {width:w,height:h}=c.canvas
 return {w,h,pixels:new Uint32Array(c.getImageData(0,0,w,h).data.buffer)}
}
const paint=(c,fill,...points)=>{
 c.beginPath()
 points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
 c.closePath();c.fillStyle=fill;c.fill()
}
export function darkOn(col){
 const n=parseInt(col.slice(1),16)
 return (n>>16)*.28+(n>>8&255)*.59+(n&255)*.13>155
}
// The seam is on the side. The front is at u=.25, the back at u=.75.
export function kitTexture(club,kit,pl,studio=false){
 const [a,b,,pattern]=kit,mark=crest(club.code,true)
 const key=[club.code,kit,pl.n,pl.name,mark.naturalWidth,studio].join('|')
 if(shirts.has(key))return shirts.get(key)
 const c=studio?sheet(1280,640):sheet(640,320)
 if(studio)c.scale(2,2)
 c.fillStyle=a;c.fillRect(0,0,640,320)
 c.fillStyle=b
 if(pattern==='half'){c.fillRect(0,0,160,320);c.fillRect(480,0,160,320)}
 if(pattern==='stripes')for(let j=0;j<6;j++)c.fillRect(25+106.6667*j,0,55,320)
 if(pattern==='center')for(let j of [160,480]){
  c.fillStyle='#eeeef4';c.fillRect(j-34,0,68,320);c.fillStyle=b;c.fillRect(j-29,0,58,320)
 }
 if(pattern==='band')c.fillRect(0,99,640,64)
 if(pattern==='slash')for(let j of [0,320])paint(c,b,[j,21],[j+320,205],[j+320,272],[j,87])
 if(pattern==='zig')for(let j of [0,320])paint(c,b,[j,297],[j+38,202],[j+80,249],[j+153,113],[j+238,236],[j+285,181],[j+320,289],[j+320,320],[j+265,236],[j+226,306],[j+159,186],[j+77,306],[j+49,252],[j+24,320])
 // Woven pinstripes and the seams at the sides, shoulders and lower hem.
 for(let i=0;i<640;i+=6){
  c.fillStyle=i%12?'#070a180e':'#f9ffff10';c.fillRect(i,0,2,320)
 }
 for(let x of [0,320,640]){
  c.fillStyle='#07152729';c.fillRect(x-14,0,28,320)
  c.fillStyle=b;c.fillRect(x-3,0,6,320)
 }
 for(let j of [0,320])for(let f of [1,-1]){
  const x=j+160
  paint(c,'#04132338',[x+48*f,0],[x+139*f,42],[x+133*f,64],[x+45*f,6])
  paint(c,b,[x+42*f,0],[x+140*f,37],[x+138*f,44],[x+40*f,5])
 }
 for(let i=0;i<11;i++){
  const x=35+i*57,y=170+Math.sin(i*37)*26
  paint(c,'#09162a17',[x,320],[x-8,y],[x+25,320])
  paint(c,'#f4fcff16',[x+13,320],[x-8,y],[x+34,320])
 }
 c.fillStyle='#1313264c';c.fillRect(0,308,640,6)
 c.fillStyle=b;c.fillRect(0,315,640,5)
 const ink=darkOn(a)?'#10182b':'#ffffff',line=darkOn(a)?'#f2f6feb0':'#060a18bb'
 c.textAlign='center';c.lineJoin='round'
 c.font='900 31px Arial,sans-serif';c.lineWidth=4;c.strokeStyle=line;c.fillStyle=ink
 const name=pl.name.toUpperCase()
 c.strokeText(name,480,81,192);c.fillText(name,480,81,192)
 c.font='900 194px Arial,sans-serif';c.lineWidth=7
 c.strokeText(pl.n,480,246,152);c.fillText(pl.n,480,246,152)
 c.fillStyle=ink;c.fillRect(103,76,15,4);c.fillRect(107,70,15,4)
 if(mark.naturalWidth){
  c.save();c.shadowColor='#080c22aa';c.shadowBlur=3
  c.drawImage(mark,181,41,49,49);c.restore()
 }
 // Raglan collar, with a second contrasting stitch.
 for(let x of [160,480]){
  for(const [w,h,color] of [[59,34,b],[54,29,'#142234'],[48,23,a]]){
   c.fillStyle=color;c.beginPath();c.ellipse(x,-3,w,x===160?h:h*.54,0,0,Math.PI*2);c.fill()
  }
 }
 const tex=sample(c)
 if(studio){
  for(const name of shirts.keys())if(name.endsWith('|true'))shirts.delete(name)
 }
 if(shirts.size>=48)shirts.delete(shirts.keys().next().value)
 shirts.set(key,tex);return tex
}
export const skinTone=['#9c5e40','#743f29','#c7835b','#b57048','#e4ab83','#814831','#af6640','#d4946e']
export const hairTone=['#231b19','#211917','#472c22','#332020','#694025','#191819','#251915','#503122']
// Stylised generic faces. Character shapes and colours come from slot variation.
export function faceTexture(id,joy=false){
 const key=id*2+Number(joy)
 if(portraits.has(key))return portraits.get(key)
 const c=sheet(256,140),skin=skinTone[id%8],hair=hairTone[id%8]
 c.fillStyle=skin;c.fillRect(0,0,256,140)
 const dot=(x,y,w,h,col)=>{
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
 }
 for(let f of [-1,1]){
  const x=64+14*f
  dot(x,65,11,8,'#5e271f33');dot(x,66,6.2,joy?1.8:2.5,'#ffefe3')
  dot(x,66,2.9,2.7,hair);dot(x,66,1.8,2.3,'#21181c');dot(x+1,65,1,1,'#f4f3ed')
  paint(c,hair,[x-f*9,joy?56:60],[x+f*6,56],[x+f*10,59],[x-f*9,joy?59:63])
  dot(x,77,8,7,'#f5846326')
  dot(64+3*f,84,1.9,1.4,'#592a23ad')
 }
 if(id%3===1){
  paint(c,hair+'58',[15,55],[26,78],[42,91],[56,90],[71,90],[87,91],[102,78],[114,55],[104,139],[22,139])
  paint(c,hair+'45',[15,59],[31,93],[48,111],[64,117],[80,111],[97,93],[114,59],[104,139],[22,139])
 }
 if(joy){
  paint(c,'#4e2122',[51,94],[64,96],[77,94],[71,103],[64,105],[57,103])
  paint(c,'#fff5ed',[53,95],[64,96],[75,95],[71,99],[64,100],[57,99])
 }else{
  dot(64,97,9,1.6,'#58281e');dot(64,99,6,1.7,'#c1836b')
 }
 c.fillStyle=hair;c.fillRect(0,0,256,32)
 for(let x of [0,108]){c.fillStyle=hair+'ad';c.fillRect(x,26,20,29)}
 c.fillStyle=hair;c.fillRect(128,0,128,70)
 if(portraits.size>=48)portraits.delete(portraits.keys().next().value)
 const tex=sample(c);portraits.set(key,tex);return tex
}
