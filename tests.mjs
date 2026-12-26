import {Match} from './dist/match.js'
import {teams,league,matchday,initialArena,cost,rank} from './dist/data.js'
import assert from 'node:assert/strict'
let seed=923
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
assert.equal(teams.length,16)
for(let t of teams){
 assert.equal(new Set(t.players.map(p=>p.name)).size,20)
 assert.equal(new Set(t.players.map(p=>p.n)).size,20)
 const c=league(t.id)
 assert.equal(new Set(c.fixtures.flat().map(p=>p.slice().sort().join(','))).size,120)
 for(let i=0;i<15;i++)matchday(c,[3,0])
 assert.equal(rank(c)[0].id,t.id)
 assert.equal(c.titles,1)
 assert.equal(c.table.reduce((sum,e)=>sum+e.g-e.a,0),0)
 assert.equal(league(t.id,c).season,2)
}
let a=initialArena(),z=cost(a)
a.stands[0].tiers++;assert.ok(cost(a).capacity>z.capacity&&cost(a).value>z.value)
console.log('16 clubs, 320 players, schedule, construction and season progression passed')
const o={clubs:[0,1],difficulty:0,form:0,duration:90,mode:'quick'}
const input={x:0,y:0,sprint:false}
for(let mode of ['pen','rush','cup','quick']){
 let goals=0,shots=0,visits=0
 for(let i=0;i<12;i++){
  const m=new Match({...o,mode,difficulty:i%3,form:i%3,clubs:[i,i+1]})
  let ticks=0,shot=0,replay=0
  while(m.phase!=='end'&&ticks++<24000){
   const p=m.selected,q=m.owner===p,d=q?1:Math.hypot(m.ball.x-p?.x,m.ball.y-p?.y)||1
   let x=q?1:(m.ball.x-p?.x)/d,y=q?0:(m.ball.y-p?.y)/d
   if(m.phase==='aim'&&m.pen.side)m.press('through')
   else if(m.phase==='aim'){x=1;if(!m.charging)m.press('shoot');if(m.power>.67)m.release()}
   else if(m.phase==='play'&&m.rush){x=0;y=p.y>0?-1:1;if(!m.charging)m.press('shoot');if(m.power>.7)m.release()}
   else if(m.phase==='play'&&q&&p.x>30){if(!m.charging)m.press('shoot');if(m.power>.68)m.release()}
   else if(m.phase==='play'&&q&&ticks%240===0)m.press('pass')
   if(m.phase==='replay'){assert.ok(m.reel.length>0);replay++}
   m.step(1/90,{x,y,sprint:true})
   assert.ok(Number.isFinite(m.ball.x+m.ball.z+m.ball.y))
  }
  if(ticks>23990)console.log(mode,i,m.phase,m.pen?.score,m.pen?.turn,m.ball,m.clock,m.shot?.speed,m.power)
  assert.equal(m.phase,'end',mode+' '+m.phase)
  if(mode==='rush'){assert.equal(m.rush.turn,10);assert.equal(m.stats[0][0],10)}
  if(m.pen)assert.notEqual(m.pen.score[0],m.pen.score[1])
  goals+=(m.pen?.score||m.score)[0];shots+=m.stats[0][0];visits+=replay?1:0
 }
 console.log(mode,goals,'goals',shots,'shots',visits,'matches with replays')
}
const start=new Match(o)
start.press('through');assert.ok(start.passTo)
console.log('Controls passed')

