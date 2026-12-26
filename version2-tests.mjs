import assert from 'node:assert/strict'
import {Match} from './dist/match.js'
import {gate,homeWeek,league,matchday,initialArena,cost,guestArena,ticket,teams,lineupRating,simulate} from './dist/data.js'
import {aimAt} from './dist/freekick.js'
const opts={mode:'quick',form:0,duration:90,clubs:[0,1],difficulty:0}
const neutral={x:0,y:0,sprint:false},step=(m,n)=>{for(let j=0;j<n;j++)m.step(1/90,neutral)}
let seed=1971
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function strike(action,sprint=false){
 const m=new Match(opts)
 m.selected.x=35;m.take(m.selected)
 m.input={...neutral,sprint}
 m.press(action);step(m,55);m.release()
 assert.ok(m.shot.sweet)
 return m.shot
}
const s=strike('shoot'),v=strike('shoot',true),l=strike('chip')
assert.deepEqual([s.kind,v.kind,l.kind],['Schlenzer','Vollspann','Lupfer'])
assert.ok(v.speed>s.speed&&s.speed>l.speed&&l.gravity>s.gravity)
const p=new Match(opts)
p.press('pass');p.press('shoot');assert.ok(p.buffer>0)
const receiver=p.passTo
p.take(receiver);assert.equal(p.shot.p,receiver);assert.equal(p.shot.kind,'Direktschuss')
assert.equal(p.buffer,0)
const d=new Match(opts)
d.kickoff(1);d.press('skill');d.press('through')
assert.ok(d.pressTime>0&&d.selected.slide>0&&d.selected.stretch>0)
const roll=(weather)=>{
 const m=new Match({...opts,weather})
 m.ps.forEach(p=>p.y=-20)
 m.press('pass')
 Object.assign(m.ball,{x:2,y:0,z:.185,vz:0,vx:12,vy:0})
 for(let i=0;i<60;i++)m.freeBall(1/90)
 return m.ball.x
}
assert.ok(roll(2)>roll(0))
console.log('Shot types, first-time strike, pressing, sliding and wet grass passed')
function session(difficulty,aim){
 const m=new Match({...opts,mode:'free',difficulty}),f=m.free
 for(let j=0;j<8;j++){
  assert.equal(f.turn,j+1);assert.equal(m.phase,'set')
  const project=(x,y,z)=>[300+50*y/(1+.012*y),200-60*z/(1+.012*y)]
  aimAt(f,project,...project(52.5,f.marker.y,f.marker.z))
  assert.ok(Math.abs(f.goalY-f.marker.y)<.001&&Math.abs(f.goalZ-f.marker.z)<.001)
  m.press(aim?(f.marker.y>0?'through':'pass'):'skill')
  m.press('shoot');step(m,68);m.release()
  assert.equal(m.phase,'runup')
  let n=0
  while(!['end','set'].includes(m.phase)&&n++<480){step(m,1);assert.ok(Number.isFinite(m.ball.x+m.ball.y+m.ball.z))}
  assert.equal(f.log.length,j+1)
 }
 assert.equal(m.phase,'end');assert.equal(m.stats[0][0],8)
 assert.equal(f.points,f.log.reduce((n,r)=>n+r.gain,0))
 return f
}
for(let dif=0;dif<3;dif++){
 const on=session(dif,true),off=session(dif,false)
 assert.ok(on.log.every(r=>r.bonus),JSON.stringify(on.log))
 assert.ok(off.log.some(r=>r.kind==='wall')&&off.points<on.points)
 assert.equal(on.best,8)
}
console.log('48 free kicks, golden target reachable at every spot on all difficulties')
for(let t of teams){
 const c=league(t.id)
 delete c.results;delete c.ledger
 const a=c.arena
 assert.equal(ticket(a.stands[0]),32)
 assert.ok(gate(a,c,2).attend<gate(a,c,1).attend)
 const before=gate(a,c,2);a.stands[0].roof=3
 const roof=gate(a,c,2)
 assert.ok(roof.attend>before.attend)
 const value=cost(a).value;a.stands[0].price=82
 assert.equal(value,cost(a).value)
 assert.ok(gate(a,c,2).blocks[0].attend<roof.blocks[0].attend)
 for(let i=0;i<15;i++){
  const net=homeWeek(c)?gate(a,c,i%3).net:0
  const bal=c.balance
  matchday(c,[1,0],i%3,[{scorer:'Test',team:0,minute:12}],true)
  const log=c.ledger[i]
  assert.equal(log.net,net);assert.equal(log.home,i%2===0)
  assert.equal(log.goals[0].minute,12)
  assert.ok(Math.abs(c.balance-bal-(2.1+net+(i===14?15:0)))<.000001)
 }
 assert.equal(c.ledger.length,15);assert.equal(c.results.length,15)
 const next=league(c.id,JSON.parse(JSON.stringify(c)))
 assert.equal(homeWeek(next),false);assert.equal(next.arena.stands[0].price,82)
 assert.equal(next.ledger.length,0)
 const guest=guestArena(t.id)
 assert.ok(guest.name.includes(t.name)&&gate(guest).attend<=cost(guest).capacity)
}
const legacy=league(4)
legacy.week=3;legacy.results=[[1,2],[0,0],[2,2]];delete legacy.ledger
matchday(legacy,[2,0],2);assert.equal(legacy.ledger[3].home,false)
assert.deepEqual(legacy.results,[[1,2],[0,0],[2,2],[2,0]])
for(let i=0;i<3;i++){
 const a=initialArena(i)
 for(let price=10;price<=90;price+=4)for(let weather=0;weather<3;weather++){
  a.stands.forEach(s=>s.price=price)
  const g=gate(a,null,weather)
  assert.ok(Number.isFinite(g.net)&&g.fill<=1&&g.attend>0&&g.expenses>0)
 }
}
console.log('V1 migration, season reports, ticket prices, roofs and home/away budget passed')


for(const dt of [0,.011,.17]){
 const f=new Match({...opts,mode:'free'})
 f.buttonDown('shoot',150)
 if(dt>0){
  f.chargeTime(650,dt)
  f.step(dt,neutral)
  assert.ok(Math.abs(f.power-.48)<.001)
 }
 f.buttonUp(900)
 assert.equal(f.free.shot.speed,99)
 assert.ok(f.free.sweet)
 const m=new Match(opts)
 m.buttonDown('chip',2300);m.buttonUp(2980)
 assert.ok(m.shot.sweet)
 assert.equal(m.shot.kind,'Lupfer')
}
console.log('Charge timing for slow rendering and rapid input passed')
const squad=league(1),initial=lineupRating(squad,1)
squad.players[1][12].r++
assert.equal(lineupRating(squad,1),initial)
squad.players[1][8].r++
assert.ok(lineupRating(squad,1)>initial)
const trials=()=>{
 seed=48
 return Array.from({length:1000},()=>simulate(1,0,squad,2)[0]).reduce((a,b)=>a+b,0)
}
const baseline=trials()
squad.week=1
assert.ok(trials()<baseline)
squad.players[1].slice(0,11).forEach(p=>p.r=99)
assert.ok(trials()>baseline)
console.log('Line-up, training and home support influence the season simulation')
