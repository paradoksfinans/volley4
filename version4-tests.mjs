import assert from 'node:assert/strict'
import * as C from './dist/career.js'
import {teams,league,matchday} from './dist/data.js'
import {Match} from './dist/match.js'
let seed=63708
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function verify(c){
 const a=C.squad(c),d=c.office
 assert.ok(a.length>=16&&a.length<=26)
 assert.ok(a.slice(0,11).every(p=>!p.out))
 assert.equal(a[0].role,'TW')
 assert.ok(a.slice(1,11).every(p=>p.role!=='TW'))
 const all=c.players.flat().map(p=>p.id)
 assert.equal(new Set(all).size,all.length)
 assert.equal(C.round(d.yearStart+d.accounts.reduce((v,o)=>v+o.amount,0)),c.balance)
 assert.equal(c.table.reduce((n,t)=>n+t.g-t.a,0),0)
 assert.ok(c.table.every(t=>t.w+t.d+t.l===c.week))
 assert.ok(Number.isFinite(C.strength(c)))
}
for(const weeks of [1,4,12,15]){
 const old=league(4)
 for(let w=0;w<weeks;w++)matchday(old,[1,1])
 const prev=structuredClone(old.results)
 C.ensure(old);assert.deepEqual(old.results,prev)
 assert.equal(old.fixtures.length,weeks===15?15:30)
 assert.equal(!!C.event(old),weeks<15)
 while(C.event(old))C.complete(old,[2,1])
 assert.equal(C.nextSeason(old).fixtures.length,30)
}
let save={career:league(4)}
C.ensure(save.career)
C.selectSlot(save,1,0);C.selectSlot(save,2,6)
save=JSON.parse(JSON.stringify(save))
for(const [i,id] of [[0,4],[1,0],[2,6],[1,0]]){assert(C.selectSlot(save,i));assert.equal(save.career.id,id)}
console.log('V3 migration, completed seasons and three independent career slots passed')
let c=save.career,d=c.office,a=C.squad(c)
assert.equal(C.market(c).length,300)
assert.equal(C.swap(c,0,1),false)
assert.equal(C.swap(c,0,11),true)
assert.equal(C.session(c,a[4].id,0),true);assert.equal(C.session(c,a[4].id,2),false)
assert.equal(C.session(c,a[2].id,2),true);assert.equal(C.session(c,a[3].id,0),false)
assert(C.scout(c,3,4));assert(!C.scout(c,0,0))
assert(C.upgrade(c,0));assert(C.upgrade(c,3))
assert(C.signYouth(c,d.prospects[0].id))
const bargain=C.market(c).find(q=>q.price<10&&(q.p.id*17+19)%27>6)
assert.equal(C.negotiate(c,bargain.p.id,.8),'declined')
assert.equal(C.negotiate(c,bargain.p.id,1.05),'blocked')
const target=C.market(c).find(q=>q.price<10&&q.p!==bargain.p)
assert.equal(C.negotiate(c,target.p.id,1.05,4),'signed')
assert.equal(a.at(-1),target.p)
assert(C.sell(c,target.p.id));assert(!C.sell(c,target.p.id))
const x=a.find(p=>p.deal===1)
assert(C.renew(c,x.id));assert.equal(x.deal,4)
d.sponsor=1
verify(c)
let count=0,cups=0,homes=0
while(C.event(c)){
 const ev=C.event(c)
 if(ev.cup){
  assert.equal(c.week,C.dates[cups]);cups++
  const m=new Match({...C.entry(c),mode:'career',clubs:ev.pair,duration:90,difficulty:1})
  assert(m.o.knockout)
  m.half=1;m.hold=0;m.clock=90;m.step(.01,{x:0,y:0})
  assert(m.pen);m.pen.score=[5,4]
  const r=C.complete(c,[0,0],3,m);assert.deepEqual(r.pens,[5,4])
 }else{
  homes+=Number(ev.home)
  const r=C.complete(c,[3,1])
  assert.equal(r.goals.length,4)
  assert(r.lines.some(x=>x.cat==='Sponsor'))
 }
 count++;verify(c)
 if(count===2){assert(!d.dispatch);assert(d.prospects.every(x=>x.region===3&&C.grp(x.role)===3))}
}
assert.equal(count,34);assert.equal(cups,4);assert.equal(homes,15)
assert.equal(c.titles,1);assert.equal(d.cups,1)
assert.equal(C.place(c),1)
assert.equal(C.complete(c,[3,1]),null)
const n=C.nextSeason(c);verify(n)
assert.equal(n.season,2);assert.equal(n.office.cups,1);assert.equal(n.titles,1)
assert.equal(C.squad(n).find(p=>p.id===x.id).deal,3)
assert.equal(n.office.base[3],1)
console.log('Transfers, contracts, training, scouting, champions, league accounting, cup shootouts and retention passed')
let played=0,injuries=0
for(const t of teams){
 let c=C.newCareer(t.id)
 for(let season=1;season<=3;season++){
  c.office.load=season-1
  c.office.style=t.id%4
  c.office.sponsor=t.id%3
  const fixtures=new Set()
  while(C.event(c)){
   let ev=C.event(c)
   if(!ev.cup)fixtures.add([ev.opp,ev.home].join())
   C.best(c)
   const m=new Match({...C.entry(c),mode:'career',clubs:ev.pair,duration:90,difficulty:1})
   assert.equal(m.ps.filter(x=>x.captain).length,1)
   for(let j=0;j<4;j++)m.step(.015,{x:1,y:.14,sprint:true})
   assert(m.ps.every(p=>Number.isFinite(p.x+p.y)))
   m.shoot(.68,.4);m.freeBall(.018);assert(m.shot?.track.length>=2)
   C.complete(c,C.simulateEvent(c,3),3);verify(c)
   if(C.squad(c).some(p=>p.out))injuries++
   played++
  }
  assert.equal(c.office.cup.round,4)
  assert.equal(fixtures.size,30)
  c=C.nextSeason(c)
 }
}
assert(injuries>0)
console.log('16 clubs, 48 full seasons, '+played+' matchdays incl. cups, '+injuries+' with injuries passed')
{
 const c=C.newCareer(2),ev=C.event(c),leadIn=C.closing(c)
 assert.deepEqual(C.closing(JSON.parse(JSON.stringify(c))),leadIn)
 const m=new Match({...C.entry(c),mode:'career',clubs:ev.pair,duration:90,difficulty:1,leadIn})
 assert.equal(m.half,1);assert.equal(m.clock,70)
 assert.deepEqual(m.score,leadIn.score)
 assert.equal(m.goals.length,m.score[0]+m.score[1])
 for(let i=0;i<5000&&m.phase!=='end';i++)m.step(.015,{x:1,y:0,sprint:false})
 assert.equal(m.phase,'end')
 assert(C.complete(c,m.score,3,m).late)
 assert.equal(c.office.leadIn,undefined)
 verify(c)
 console.log('70th minute entry, simulated goals, final whistle and live match settlement passed')
}
{
 const c=league(1)
 c.arena.stands[0].color='#124896'
 c.arena.stands[0].lettering='KURVE'
 const oldArena=structuredClone(c.arena)
 C.ensure(c)
 assert.deepEqual(c.arena,oldArena)
 assert.equal(C.newCareer(0).arena.stands[0].lettering,'GAL')
 console.log('Legacy stadium before the first match preserved')
}
