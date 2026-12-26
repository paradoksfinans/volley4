// A small depth rasteriser for the projected player meshes. Uses the same
// projection as the stadium so depth, pose and scale agree at any camera angle.
const {min,max,ceil,floor,abs}=Math
const paintCache=new Map()
export function pigment(hex){
 if(typeof hex!=='string')return hex
 if(paintCache.has(hex))return paintCache.get(hex)
 const n=parseInt(hex.slice(1),16),v=(n>>16)+(n&65280)+((n&255)<<16)
 paintCache.set(hex,v);return v
}
// Vertices are [x, y, depth, light, u, v] in the local render target.
export function scan(a,b,c,material,dst,depth,w,h,warm=false){
 const ax=a[0],ay=a[1],bx=b[0],by=b[1],cx=c[0],cy=c[1]
 const vx=bx-ax,vy=by-ay,ux=cx-ax,uy=cy-ay
 const area=vx*uy-vy*ux
 if(abs(area)<.002)return
 const x0=max(0,ceil(min(ax,bx,cx))),x1=min(w-1,floor(max(ax,bx,cx)))
 const y0=max(0,ceil(min(ay,by,cy))),y1=min(h-1,floor(max(ay,by,cy)))
 if(x1<x0||y1<y0)return
 const du=uy/area,dv=-vy/area,eu=-ux/area,ev=vx/area
 const z0=a[2],zu=b[2]-z0,zv=c[2]-z0,l0=a[3],lu=b[3]-l0,lv=c[3]-l0
 const texture=typeof material==='object'?material:null
 let col=texture?0:material
 for(let y=y0;y<=y1;y++){
  let u=(x0-ax)*du+(y-ay)*eu,v=(x0-ax)*dv+(y-ay)*ev,k=w*y+x0
  for(let x=x0;x<=x1;x++,k++,u+=du,v+=dv){
   if(u<-.001||v<-.001||u+v>1.001)continue
   const z=z0+u*zu+v*zv
   if(z>=depth[k])continue
   depth[k]=z
   let light=l0+lu*u+lv*v
   if(texture){
    const s=a[4]+(b[4]-a[4])*u+(c[4]-a[4])*v
    const t=a[5]+(b[5]-a[5])*u+(c[5]-a[5])*v
    col=texture.pixels[min(texture.w-1,max(0,s*texture.w|0))+texture.w*min(texture.h-1,max(0,t*texture.h|0))]
   }
   const rim=max(0,light-1)*58
   const R=min(255,(col&255)*light+rim+2+(warm?light*13+rim*.6:0))|0
   const G=min(255,(col>>8&255)*light+rim+3)|0
   const B=min(255,(col>>16&255)*light*(warm?.875:1)+rim+(warm&&light<.83?12:6))|0
   dst[k]=0xff000000|B<<16|G<<8|R
  }
 }
}
export class PlayerBuffer{
 constructor(){
  this.canvas=document.createElement('canvas')
  this.c=this.canvas.getContext('2d',{alpha:true,willReadFrequently:true})
  this.pool=new Map()
 }
 begin(v,p,wide,scale,studio=false){
  this.warm=!studio&&v.weather===3
  const pt=v.P(p.x,p.y),r=pt[2]
  const d=studio?min(v.dpr*1.52,2.4,1024/max(v.W,v.H)):min(v.dpr*(v.economy?1.12:r<55?1.52:1.26),r>130?2.45:3.3,(v.economy?155:wide?174:279)/r)
  const half=(wide?2.85:1.54)*r*scale,top=r*scale*(2.76+(p.jump||0)),down=r*scale*(wide?1.05:.45)
  const left=max(-6,pt[0]-half),right=min(v.W+6,pt[0]+half),y=max(-6,pt[1]-top),bottom=min(v.H+6,pt[1]+down)
  if(right<=left||bottom<=y)return false
  let w=ceil((right-left)*d/16)*16,h=ceil((bottom-y)*d/16)*16
  const cls=max(w,h)<=180?192:max(w,h)<=400?400:max(w,h)<=680?688:max(w,h)<=1056?1056:1280
  if(!this.pool.has(cls)){
   const img=new ImageData(cls,cls)
   if(this.pool.size>5)this.pool.clear()
   this.pool.set(cls,{img,rgba:new Uint32Array(img.data.buffer),depth:new Float32Array(cls*cls)})
  }
  const {img,rgba,depth}=this.pool.get(cls)
  if(this.canvas.width<cls||this.canvas.height<cls){this.canvas.width=cls;this.canvas.height=cls}
  this.cw=cls;this.w=w;this.h=h;this.img=img;this.depth=depth;this.rgba=rgba
  this.d=d;this.left=left;this.top=y
  rgba.fill(0,0,cls*h);depth.fill(Infinity,0,cls*h)
  return true
 }
 tri(a,b,c,paint){scan(a,b,c,paint,this.rgba,this.depth,this.cw,this.h,this.warm)}
 end(context){
  // Keep the bilinear filter at the crop boundary away from the previous player.
  this.c.clearRect(this.w,0,2,this.h+2)
  this.c.clearRect(0,this.h,this.w,2)
  this.c.putImageData(this.img,0,0,0,0,this.w,this.h)
  context.drawImage(this.canvas,0,0,this.w,this.h,this.left,this.top,this.w/this.d,this.h/this.d)
 }
}
