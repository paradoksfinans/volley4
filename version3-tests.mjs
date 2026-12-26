import assert from 'node:assert/strict'
import fs from 'node:fs'
import {teams} from './dist/data.js'
import {badge,jersey} from './dist/icons.js'
import {scan,pigment} from './dist/mesh.js'
import {View} from './dist/graphics.js'
import {celebration} from './dist/scene.js'
import {Match} from './dist/match.js'
import {drawPlayer} from './dist/players.js'
import {spots,prepareFree} from './dist/freekick.js'
const sources=JSON.parse(fs.readFileSync('dist/crests/sources.json'))
assert.equal(sources.length,16)
let seen=new Set()
function verify(file){
 const bytes=fs.readFileSync('dist/'+file)
 assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
 assert.ok(bytes.readUInt32BE(16)>=180&&bytes.readUInt32BE(20)>=180)
 const key=bytes.toString('base64')
 assert.ok(!seen.has(key))
 seen.add(key)
}
for(const t of teams){
 const src=sources.find(s=>t.code===s.code)
 assert.equal(src.file,'crests/'+t.code+'.png')
 assert.ok(badge(t).includes('src="'+src.file+'"'))
 verify(src.file)
 if(src.shirt)verify(src.shirt)
 for(const k of t.kits)assert.ok(jersey(k,t).includes('href="'+(src.shirt||src.file)+'"'))
}
assert.equal(seen.size,17)
console.log('16 unique club emblems, 32 shirt bindings and the separate Liverpool shirt emblem passed')
const size=36,d=new Float32Array(size).fill(Infinity),pixels=new Uint32Array(size)
const tri=(depth,mat)=>{
 const v=(x,y)=>[x,y,depth,1,x/5,y/5]
 scan(v(0,0),v(5,0),v(0,5),mat,pixels,d,6,6)
}
tri(3,pigment('#ff0011'));tri(4,pigment('#00ff00'))
assert.equal(d[7],3);assert.equal(pixels[7]&255,255)
tri(1,{w:2,h:2,pixels:[pigment('#0000ff'),pigment('#00ff00'),pigment('#ff0000'),0]})
assert.equal(d[7],1);assert.equal((pixels[7]>>16)&255,255)
assert.equal((pixels[10]>>8)&255,255);assert.equal(pixels[25]&255,255)
assert.equal(pixels[35],0)
console.log('Triangle coverage, depth and UV sampling passed')
// For projection tests, keep the actual depth buffer, geometry, animation and
// camera. Only stub the browser's image decoder, text raster and compositing.
globalThis.Image=class {naturalWidth=240}
globalThis.ImageData=class {constructor(w,h){this.width=w;this.height=h;this.data=new Uint8ClampedArray(w*h*4)}}
globalThis.document={createElement(){
 const canvas={width:1,height:1}
 const c=new Proxy({canvas,getImageData(x,y,w,h){return new ImageData(w,h)}},{get(obj,k){return obj[k]??(()=>{})}})
 canvas.getContext=()=>c
 return canvas
}}
const createView=(W,H,dpr=1)=>{
 const v=Object.create(View.prototype)
 Object.assign(v,{W,H,dpr,c:document.createElement('canvas').getContext(),weather:0,elapsed:1,init:true})
 return v
}
const base={mode:'quick',form:0,duration:90,clubs:[0,1],difficulty:0}
const sizes=[[1363,936,1],[932,430,1.7],[430,932,1.7],[360,720,2.4]]
for(const [w,h,dpr] of sizes){
 const v=createView(w,h,dpr),m=new Match(base),club=teams[0],p=m.ps[9]
 v.camera(0,0,1,0,.1,9,Math.min(w,h)*1.8)
 const stencil=new Set()
 for(const pose of [{yaw:1},{yaw:2.4,kick:.17},{slide:.34},{dive:.43,i:0},{pace:4,step:2},{wall:true,jump:.4}]){
  drawPlayer(v,{...p,...pose},club.kits[0],club,true)
  const buf=v.playerBuffer
  assert.ok(buf.h<=buf.cw&&buf.w<=buf.cw)
  const visible=buf.rgba.subarray(0,buf.cw*buf.h).reduce((sum,c)=>sum+Number(!!c),0)
  assert.ok(visible>450)
  stencil.add(visible)
 }
 assert.ok(stencil.size>=5)
 for(let team of [0,1]){
  const scorer=m.ps[team*11+9]
  m.scorer=scorer;m.goalSide=team
  const old=JSON.stringify(m.ps)
  for(const time of [.61,.91,1.65,2.32]){
   m.goalTime=time
   const [lead]=celebration(v,m,m.ps)
   const head=v.P(lead.x,lead.y,2.18),waist=v.P(lead.x,lead.y,1)
   assert.ok(head[1]>h*.05&&waist[1]<h*.72&&head[3]>1)
   assert.equal(JSON.stringify(m.ps),old)
  }
 }
}
console.log('Player poses, goalkeeper dives, both scorers and read-only replays passed in four viewports')
const opts={quality:2,shake:0,camera:0}
for(const [w,h,dpr] of sizes){
 const v=createView(w,h,dpr),m=new Match({...base,mode:'free'}),kits=base.clubs.map(id=>teams[id].kits[0])
 v.c.createRadialGradient=()=>({addColorStop(){}})
 v.size=v.pitch=v.bg=v.bowl=v.goal=()=>{}
 v.canvas={width:w,height:h}
 for(let i=0;i<spots.length;i++){
  if(i)prepareFree(m)
  const f=m.free
  for(let phase of ['set','verdict']){
   m.phase=phase;f.outcome=phase==='verdict'?'goal':null
   v.game(m,kits,opts,1/60)
   for(let y of [-3.66,3.66])for(let z of [0,2.44]){
    const [x0,y0]=v.P(52.5,y,z)
    assert.ok(x0>0&&x0<w&&y0>0&&y0<h,'cropped goal on spot '+i)
   }
  }
 }
}
console.log('Both posts and crossbar in view for all 8 free kicks before and after the camera move')
const neutral={x:0,y:0,sprint:false}
for(const skip of [true,false]){
 const m=new Match(base)
 m.scored(0)
 for(let i=0;i<80;i++)m.step(1/90,neutral)
 assert.equal(m.phase,'goal')
 if(skip){m.press('shoot');assert.equal(m.phase,'play')}
 else{
  for(let i=0;i<140;i++)m.step(1/90,neutral)
  assert.equal(m.phase,'replay')
  for(let i=0;i<252;i++)m.step(1/90,neutral)
  assert.equal(m.phase,'play')
 }
 assert.equal(m.score[0],1)
}
console.log('Goal celebration, skip, replay and restart passed')
