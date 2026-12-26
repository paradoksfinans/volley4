import {View} from './graphics.js'
import {drawPlayer} from './players.js'
import {crest} from './kit.js'
import {badge,icon} from './icons.js'
const {cos,sin,PI,min,max}=Math
export function fittingRoom(team,initial,modal,back,adopt){
 let kit=initial,yaw=PI*.5-.16,drag=null,spin=0,from=0,to=0,start=0
 const names=['Heim','Auswärts']
 const options=team.players.map((p,i)=>p.role==='TW'?'':'<option value="'+i+'" '+(i===9?'selected':'')+'>'+p.n+' · '+p.name+'</option>').join('')
 const body='<div class="fitting"><div class="mannequin"><canvas aria-label="Trikot drehen" tabindex="0"></canvas><div class="guide">360° &nbsp;·&nbsp; Zum Drehen ziehen</div></div>'+
 '<div class="garment"><div class="clubhead">'+badge(team)+'<h3>'+team.name+'</h3></div>'+
 '<div class="tabs">'+names.map((n,i)=>'<button class="tab" data-style="'+i+'">'+n+'</button>').join('')+'</div>'+
 '<label class="stack">Beflockung<select id="printing">'+options+'</select></label>'+
 '<div class="tabs"><button class="tab" id="front">Vorne</button><button class="tab" id="reverse">Hinten</button></div>'+
 '<button class="primary" id="wear">'+icon('shirt')+'Trikot wählen</button></div></div>'
 modal('Trikotstudio',body,'',back,true)
 const panel=document.querySelector('.fitting'),canvas=panel.querySelector('canvas'),print=panel.querySelector('#printing')
 const v=new View(canvas),c=v.c
 const player={x:0,y:0,yaw,i:9,team:0,pace:0,skin:3,pl:team.players[9]}
 const styles=panel.querySelectorAll('[data-style]')
 function paint(){
  if(!canvas.isConnected||!canvas.clientWidth)return
  v.size(2)
  const {W:w,H:h}=v,k=team.kits[kit]
  v.camera(0,0,1.43,0,.085,5.1,min(w*4.52,h*5.75),.456)
  c.fillStyle='#061322';c.fillRect(0,0,w,h)
  const fill=c.createRadialGradient(w*.49,h*.32,0,w*.5,h*.43,w*.65)
  fill.addColorStop(0,k[0]+'69');fill.addColorStop(.59,'#46688b45');fill.addColorStop(1,'#00102600')
  c.fillStyle=fill;c.fillRect(0,0,w,h)
  c.save()
  const top=c.createLinearGradient(0,0,0,h*.67)
  top.addColorStop(0,'#e1f4ff30');top.addColorStop(1,'#accaff00')
  for(let i=0;i<32;i++)v.line([w*(i-4)/18,0],[w*(i-12)/18,h],1,top)
  v.glow([0,0],h*.62,'#6d9bb9')
  v.glow([w,-18],h*.45,'#9cc5e9')
  c.restore()
  const r=min(w*.38,h*.43)
  v.oval([w*.5,h*.855],r,r*.092,'#08142195')
  v.oval([w*.5,h*.855],r*.85,r*.064,'#020a11c5')
  player.pl=team.players[+print.value];player.yaw=yaw
  drawPlayer(v,player,k,team,false,false,true)
  const f=sin(yaw)
  panel.querySelector('#front').classList.toggle('on',f>.92)
  panel.querySelector('#reverse').classList.toggle('on',f<-.92)
  for(const button of styles)button.classList.toggle('on',+button.dataset.style===kit)
 }
 function rotate(target){
  if(!panel.isConnected)return
  cancelAnimationFrame(spin)
  const diff=Math.atan2(sin(target-yaw),cos(target-yaw))
  from=yaw;to=from+diff;start=performance.now()
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){yaw=to;paint();return}
  function turn(now){
   if(!panel.isConnected)return
   const u=min(1,max(0,(now-start)/445))
   yaw=from+(to-from)*u*u*(3-2*u)
   paint();if(u<1)spin=requestAnimationFrame(turn)
  }
  spin=requestAnimationFrame(turn)
 }
 canvas.onpointerdown=e=>{
  cancelAnimationFrame(spin);canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,yaw,id:e.pointerId}
 }
 canvas.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return
  yaw=drag.yaw-(e.clientX-drag.x)*PI*2/v.W
  paint()
 }
 canvas.onlostpointercapture=()=>drag=null
 canvas.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();rotate(yaw+(e.key==='ArrowRight'?-1:1)*PI/4)}
 }
 for(const button of styles)button.onclick=()=>{kit=+button.dataset.style;paint()}
 print.onchange=()=>{paint();rotate(1.5*PI)}
 panel.querySelector('#reverse').onclick=()=>rotate(1.5*PI)
 panel.querySelector('#front').onclick=()=>rotate(.5*PI)
 panel.querySelector('#wear').onclick=()=>adopt(kit)
 const mark=crest(team.code,true)
 if(!mark.naturalWidth)mark.addEventListener('load',paint,{once:true})
 const resize=new ResizeObserver(()=>canvas.isConnected?paint():resize.disconnect())
 resize.observe(canvas);paint()
}
