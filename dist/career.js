import {teams,league,matchday,clamp,homeWeek,guestArena,gate,lineupRating,rank,simulate} from './data.js'
export const schemes=['Ausgewogen','Hohes Pressing','Konter','Ballbesitz']
export const loads=['Regeneration','Ausgeglichen','Intensiv']
export const regions=['Mitteleuropa','Türkei','Südamerika','Westafrika']
export const groups=['Tor','Abwehr','Mittelfeld','Angriff']
export const sites=['Trainingszentrum','Medizin','Nachwuchs','Fanshop']
export const partners=[['Basisvertrag',.32,0,0],['Siegprämie',.09,.57,0],['Torprämie',.09,0,.155]]
export const rounds=['Achtelfinale','Viertelfinale','Halbfinale','Finale']
export const dates=[4,11,19,27]
const slots=['TW LV IV IV RV ZDM ZM ZOM LF ST RF','TW LV IV IV RV ZM ZM LM ST ST RM','TW IV IV IV RM ZM ZM LM LF ST RF'].map(s=>s.split(' '))
export const role=(c,i)=>slots[c.form][i]
export const grp=r=>r==='TW'?0:['LV','IV','RV'].includes(r)?1:['LF','ST','RF'].includes(r)?3:2
export const squad=c=>c.players[c.id]
export const place=c=>1+rank(c).findIndex(t=>t.id===c.id)
export const round=x=>Math.round(x*1000)/1000
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1))
const pick=a=>a[rnd(0,a.length-1)]
export const wage=p=>round(.009+.021*1.082**(p.r-80))
export const bill=c=>round(squad(c).reduce((a,p)=>a+p.pay,0))
export const value=p=>Math.max(1,Math.round(115*1.124**(p.r-80)*(1+Math.min(16,(p.cap||p.r)-p.r)*.022))/10)
export const strength=c=>squad(c).slice(0,11).reduce((n,p,i)=>n+rating(p,role(c,i)),0)/11
export function rating(p,pos=p.role){
 const penalty=pos===p.role?0:grp(pos)===grp(p.role)?1:6
 return p.out?0:clamp(Math.round(p.r+(p.mood-65)*.065-(100-p.fit)*.135-penalty),35,99)
}
function enrich(p){
 p.fit??=100;p.mood??=68;p.out??=0;p.cap??=Math.min(99,p.r+3+p.id%7)
 p.apps??=0;p.goals??=0;p.assists??=0;p.xp??=0;p.deal??=1+p.id%4;p.pay??=wage(p)
 return p
}
export function news(c,title,body,section='club'){
 const d=c.office
 d.news.unshift({title,body,section,turn:d.turn+1});d.news.length=Math.min(48,d.news.length);d.unread=Math.min(d.news.length,d.unread+1)
}
export function finance(c,text,amount,cat='Sonstiges'){
 if(!amount)return
 const d=c.office
 amount=round(amount);c.balance=round(c.balance+amount)
 d.accounts.unshift({text,amount,cat,turn:d.turn+1})
}
function unique(a,n){while(a.some(p=>p.n===n))n=n%99+1;return n}
const names=[
 ['Leon Ben Mats Noah Luca Jonah Timo Felix Jonas Finn','Berger Krüger Berg Roth Keller Frey Koch Müller Bauer Kern'],
 ['Arda Kaan Mete Sarp Mert Can Baran Emir Cem Efe','Aksoy Güneş Şahin Tekin Öztürk Can Deniz Kurt Öz Alp'],
 ['Mateo Bruno Dani Enzo Pablo Lucas Diego Hugo Rafa Joel','Santos Lima Mora Vela Silva Reyes Flores Pinto Rios Costa'],
 ['Amadou Saliou Omar Ibra Ali Moussa Jules Kofi Ismaël Malik','Diarra Kamara Fofana Traoré Koné Ba Touré Diallo Keita Sow']
]
function generate(c,region,position){
 const d=c.office,r=rnd(64,72)+2*d.base[2],id=d.uid++
 let name=names[region].map(s=>pick(s.split(' '))).join(' ')
 if(c.players.some(a=>a.some(p=>p.name===name))||d.prospects.some(p=>p.name===name))name+=' '+id
 return enrich({name,role:position,id,n:rnd(12,89),r,age:rnd(18,20),cap:Math.min(98,r+rnd(12,22)),deal:4,cost:round((r-59)*.09),region})
}
function classOf(c,region,focus=0){
 const d=c.office,pool=['TW','LV','IV','RV','ZDM','ZM','ZOM','LF','ST','RF'].filter(r=>!focus||grp(r)===focus-1)
 d.prospects=[]
 for(let i=0;i<3+d.base[2];i++)d.prospects.push(generate(c,region,pick(pool)))
}
function offers(c){
 const d=c.office
 const a=squad(c).filter(p=>canSell(c,p))
 d.inbound=[]
 for(let i=0;i<2&&a.length;i++){
  const p=a.splice(rnd(0,a.length-1),1)[0]
  d.inbound.push({player:p.id,from:(c.id+rnd(1,15))%16,price:round(value(p)*rnd(85,115)/100)})
 }
}
export function ensure(c,newClub=false){
 if(c.office){c.office.cup.delay??=0;return c}
 const ended=c.week>=c.fixtures.length, t=teams[c.id],ids=teams.map(t=>t.id).filter(i=>i!==c.id)
 for(let i=ids.length-1;i>0;i--){let j=rnd(0,i);[ids[i],ids[j]]=[ids[j],ids[i]]}
 if(!ended&&c.fixtures.length===15)c.fixtures.push(...c.fixtures.map(day=>day.map(pair=>pair.slice())))
 c.results??=[];c.ledger??=[];c.balance=round(c.balance)
 const d=c.office={version:4,turn:c.week,yearStart:c.balance,style:0,width:50,line:50,load:1,base:[0,0,0,0],
  fans:60,trust:66,sponsor:-1,accounts:[],reports:[],news:[],unread:0,cups:0,history:[],
  cup:{round:0,log:[],out:ended,won:false,delay:Math.max(0,c.week-3),ids:[c.id,...ids]},
  graduates:0,prospects:[],dispatch:null,watch:[],rejected:[],inbound:[],actions:[],scorers:{},
  uid:1000+c.season*10000,aim:t.r>=89?4:t.r>=84?8:12}
 squad(c).forEach(enrich);d.captain=squad(c)[6].id
 if(c.week){
  for(const r of c.ledger.filter(Boolean))for(const g of r.goals||[])if(!g.team&&g.scorer!=='Eigentor'){
   const p=squad(c).find(p=>p.id===g.id||p.name===g.scorer)
   if(p){p.goals++;register(d,p,c.id)}
  }
  news(c,'Deine Karriere ist übernommen',ended?'Diese Saison ist abgeschlossen. Ab der nächsten Saison spielst du Hin- und Rückrunde.':'Ergebnisse und Budget bleiben erhalten. Die neuen Statistiken und Gehälter zählen ab jetzt.','calendar')
 }else{
  if(c.season===1&&newClub)c.arena.stands.forEach((s,i)=>Object.assign(s,{color:t.kits[0][i%2],flags:i===0?1:0,lettering:i===0?t.code:'',ink:t.kits[0][0]==='#ffffff'?'#192847':'#ffffff'}))
  news(c,'Willkommen bei '+t.name,'Ziel des Vorstands ist Platz '+d.aim+' oder besser. Wähle im Büro einen Sponsor für diese Saison.')
 }
 classOf(c,1);offers(c);return c
}
export const newCareer=id=>ensure(league(id),true)
export function selectSlot(data,n,id=null){
 const old=data.slot??0
 data.shelves??=[null,null,null]
 if(id===null&&n===old)return !!data.career
 if(id===null&&!data.shelves[n])return false
 if(old!==n)data.shelves[old]=data.career
 data.slot=n;data.career=id===null?ensure(data.shelves[n]):newCareer(id);data.shelves[n]=null;return true
}
export function scout(c,region,focus){
 const d=c.office
 if(d.dispatch||c.balance<.65||!event(c))return false
 finance(c,'Scouting · '+regions[region],-.65,'Nachwuchs')
 d.dispatch={region,focus,left:d.base[2]>=2?1:2};return true
}
export function signYouth(c,id){
 const d=c.office,a=squad(c),p=d.prospects.find(p=>p.id===id)
 if(!p||a.length>=26||c.balance<p.cost)return false
 finance(c,'Profivertrag · '+p.name,-p.cost,'Nachwuchs')
 p.n=unique(a,p.n);p.academy=true;a.push(p);d.graduates++;d.prospects.splice(d.prospects.indexOf(p),1)
 return true
}
export function swap(c,i,j){
 const a=squad(c)
 if(i===j||!a[i]||!a[j])return false
 if(i<11&&(a[j].out||(!i)!==(a[j].role==='TW')))return false
 if(j<11&&(a[i].out||(!j)!==(a[i].role==='TW')))return false
 ;[a[i],a[j]]=[a[j],a[i]];return true
}
export function best(c){
 const pool=squad(c).slice(),order=[]
 for(let i=0;i<11;i++){
  const p=pool.filter(x=>!x.out&&(x.role==='TW')===(!i)).sort((a,b)=>rating(b,role(c,i))-rating(a,role(c,i)))[0]
  if(!p)return false
  order.push(p);pool.splice(pool.indexOf(p),1)
 }
 c.players[c.id]=order.concat(pool);return true
}
function replace(c,i){
 const a=squad(c),p=a.slice(11).filter(x=>!x.out&&(x.role==='TW')===(!i)).sort((a,b)=>rating(b,role(c,i))-rating(a,role(c,i)))[0]
 return p&&swap(c,i,a.indexOf(p))
}
function grow(p,xp){
 if(p.r>=p.cap)return
 p.xp+=xp
 while(p.xp>=100&&p.r<p.cap){p.r++;p.xp-=100}
}
export const fees=[.32,.16,.24]
export function session(c,id,method){
 const d=c.office,p=squad(c).find(p=>p.id===id),fee=fees[method]
 if(!p||!event(c)||c.training>=2||c.balance<fee||d.actions.includes(id))return false
 if(method===0&&(p.out||p.fit<55||p.r>=p.cap)||method===1&&p.fit>=100&&!p.out||method===2&&p.mood>=100)return false
 finance(c,'Training · '+p.name,-fee,'Training')
 if(method===0){grow(p,48+9*d.base[0]);p.fit-=9}
 if(method===1){p.fit=Math.min(100,p.fit+26);p.out=Math.max(0,p.out-1)}
 if(method===2)p.mood=Math.min(100,p.mood+23)
 c.training++;d.actions.push(id);return true
}
export const renewal=p=>round(p.pay*8+value(p)*.036)
export function renew(c,id){
 const p=squad(c).find(p=>p.id===id)
 if(!p||p.deal>2||c.balance<renewal(p))return false
 finance(c,'Verlängerung · '+p.name,-renewal(p),'Verträge')
 p.deal=4;p.pay=round(wage(p)*1.12);p.mood=Math.min(100,p.mood+10);return true
}
export const improveCost=(c,i)=>round([4,3.8,4.2,5][i]*(c.office.base[i]+1))
export function upgrade(c,i){
 const d=c.office,fee=improveCost(c,i)
 if(d.base[i]>=3||fee>c.balance)return false
 finance(c,sites[i],-fee,'Infrastruktur');d.base[i]++;return true
}
export const market=c=>c.players.flatMap((arr,id)=>id===c.id?[]:arr.map(p=>({p,club:id,price:value(p)}))).filter(q=>!q.p.cover)
export function negotiate(c,id,rate,years=3){
 const q=market(c).find(x=>x.p.id===id),d=c.office,a=squad(c)
 if(!q||a.length>=26||d.rejected.includes(id)||![.8,.93,1.05].includes(rate))return 'blocked'
 const fee=round(q.price*rate)
 if(c.balance<fee)return 'cash'
 const p=q.p,other=c.players[q.club]
 if(rate<.77+((p.id*17+c.season*19+d.turn*11)%27)/100){d.rejected.push(id);return 'declined'}
 const r=generate(c,q.club%4,p.role)
 r.r=clamp(p.r-4,68,85);r.n=p.n;r.cover=true
 other[other.indexOf(p)]=r
 finance(c,'Zugang · '+p.name,-fee,'Transfers')
 Object.assign(enrich(p),{n:unique(a,p.n),fit:100,deal:years,pay:round(wage(p)*(years===4?1.11:1)),mood:78,out:0,goals:0,apps:0,assists:0})
 a.push(p);d.watch=d.watch.filter(x=>x!==id)
 news(c,'Vertrag unterschrieben',p.name+' kommt von '+teams[q.club].name+'. Er sitzt zunächst auf der Bank.','team')
 return 'signed'
}
export const bid=(c,p)=>c.office.inbound.find(o=>o.player===p.id)||{player:p.id,from:(c.id+1+p.id%15)%16,price:round(value(p)*.68)}
export function canSell(c,p){
 const a=squad(c)
 return a.length>16&&!p.out&&a.filter(x=>(x.role==='TW')===(p.role==='TW')&&x!==p&&!x.out).length>=(p.role==='TW'?2:12)
}
export function sell(c,id){
 const d=c.office,a=squad(c),p=a.find(x=>x.id===id)
 if(!p||!canSell(c,p))return false
 const deal=bid(c,p),other=c.players[deal.from],i=a.indexOf(p)
 if(i<11&&!replace(c,i))return false
 a.splice(a.indexOf(p),1);finance(c,'Abgang · '+p.name,deal.price,'Transfers')
 if(d.captain===p.id)d.captain=a[0].id
 d.inbound=d.inbound.filter(o=>o.player!==p.id)
 p.n=unique(other,p.n)
 const pos=other.findIndex(x=>x.role===p.role&&(x.cover||x.r<p.r))
 if(pos<0)other.push(p)
 else if(other[pos].cover)other[pos]=p
 else{other.push(other[pos]);other[pos]=p}
 d.rejected.push(id);return true
}

export function event(c){
 const k=c.office.cup,cup=k.round<4&&!k.out&&c.week>=dates[k.round]+Math.floor(k.delay*(3-k.round)/3)
 if(!cup&&c.week>=c.fixtures.length)return null
 const home=cup?(k.round+c.season)%2===1:homeWeek(c)
 const opp=cup?k.ids[1]:c.fixtures[c.week][0][1]
 return {cup,home,opp,pair:[c.id,opp],title:cup?'Pokal · '+rounds[k.round]:'Liga · '+(c.week+1)+'. Spieltag',venue:home?c.arena:guestArena(opp)}
}
export function entry(c){
 const d=c.office,a=squad(c),ev=event(c),pool=c.players.slice()
 pool[c.id]=a.map((p,i)=>({...p,r:rating(p,i<11?role(c,i):p.role)}))
 return {form:c.form,players:pool,knockout:ev.cup,style:d.style,line:d.line,width:d.width,
 captain:a.slice(0,11).some(p=>p.id===d.captain)?d.captain:a[0].id,fixture:ev.title,home:ev.home}
}
export function simulateEvent(c,weather=0){
 const ev=event(c),d=c.office
 const backing=ev.home?gate(c.arena,c,weather,c.week,ev.opp).fill:.83
 const edge=strength(c)-lineupRating(c,ev.opp)+(ev.home?1:-1)*2.1*backing+(d.style===2&&!ev.home?1:0)
 const intensity=[0,.031,-.018,.007][d.style]+(d.line-50)*.0004
 return [1,-1].map(s=>Array.from({length:6},()=>Number(Math.random()<clamp(.238+intensity+edge*s*.01,.055,.49))).reduce((a,b)=>a+b,0))
}
function fake(a,n,side){
 const who=a.slice(1,11).flatMap((p,i)=>Array(i>=7?5:i>=4?3:1).fill(p))
 return Array.from({length:n},()=>{
  const p=pick(who),q=pick(who.filter(x=>x!==p))
  return {team:side,id:p.id,scorer:p.name,minute:rnd(1,90),kind:'Tor',assist:Math.random()<.78?q.id:null}
 })
}
function register(d,p,club){
 if(!p)return
 const g=d.scorers[p.id]??={name:p.name,club,goals:0}
 g.goals++
}
function roundCup(c,result){
 const k=c.office.cup,winners=[],games=[]
 for(let i=0;i<k.ids.length;i+=2){
  const a=k.ids[i],b=k.ids[i+1],score=i===0&&result?result.normal:simulate(a,b,c)
  const pens=i===0&&result?result.pens:score[0]===score[1]?pick([[4,5],[5,4],[3,4],[4,3]]):null
  const winner=(pens||score)[0]>(pens||score)[1]?a:b
  games.push({a,b,score,pens,winner});winners.push(winner)
 }
 k.log.push(games);k.ids=winners;k.round++
 k.out=!winners.includes(c.id);k.won=!k.out&&k.round===4
 if(k.won)c.office.cups++
}
export function goalsForBoard(c){
 const d=c.office
 return [[place(c)<=d.aim,'Platz '+d.aim+' oder besser',5],[d.cup.log[0]?.[0]?.winner===c.id,'Pokal-Viertelfinale',2],[d.graduates>=2,'Zwei Nachwuchsverträge',2.5],[d.fans>=70,'Fanstimmung ab 70 %',2]]
}
export function complete(c,score,weather=0,live=null){
 const ev=event(c)
 if(!ev)return null
 const a=squad(c),d=c.office,k=d.cup,before=c.balance,count=d.accounts.length,normal=score.slice(),away=c.players[ev.opp]
 const pens=ev.cup&&normal[0]===normal[1]?(live?.pen?.score?.slice()||pick([[5,4],[4,5],[4,3],[3,4]])):null
 const result=pens||normal,win=Math.sign(result[0]-result[1]),sales=ev.home?gate(c.arena,c,weather,c.week,ev.opp):null
 const goals=(live?live.goals.map(x=>({...x})):fake(a,normal[0],0).concat(fake(away,normal[1],1))).sort((a,b)=>a.minute-b.minute)
 for(const g of goals){
  if(g.scorer==='Eigentor')continue
  const pool=g.team?away:a,p=pool.find(x=>x.id===g.id),helper=pool.find(x=>x.id===g.assist)
  if(!ev.cup)register(d,p,ev.pair[g.team])
  if(!g.team){if(p)p.goals++;if(helper){helper.assists++;g.by=helper.name}}
 }
 if(ev.cup){
  finance(c,ev.title,win>0?[2,3.5,5,12][k.round]:.8,'Pokal')
  roundCup(c,{normal,pens})
  news(c,k.won?'Pokalsieger!':k.out?'Pokal-Aus':'Eine Runde weiter',ev.title+' gegen '+teams[ev.opp].name+' · '+result.join(' : ')+(pens?' i. E.':''),'calendar')
 }else{
  while(k.out&&k.round<4&&c.week>=dates[k.round])roundCup(c)
  matchday(c,normal,weather,goals,!!live)
  const r=c.ledger[c.week-1]
  c.balance=before
  for(const [x,y,i,j] of r.round.slice(1))for(const [id,n] of [[x,i],[y,j]])for(const g of fake(c.players[id],n,0))register(d,c.players[id].find(p=>p.id===g.id),id)
  finance(c,ev.title,r.prize,'Liga')
  finance(c,'Meisterprämie',r.title||0,'Liga')
  finance(c,'TV-Geld',.62,'Liga');finance(c,'Kadergehälter',-bill(c),'Gehälter')
 }
 if(sales)finance(c,'Stadion netto',sales.net,'Stadion')
 if(d.sponsor>=0){
  const [name,fix,v,g]=partners[d.sponsor]
  finance(c,name,fix+v*Number(win>0)+g*normal[0],'Sponsor')
 }
 finance(c,'Fanshop',(.07+.135*d.base[3])*d.fans/65,'Fanshop')
 const used=new Set([...a.slice(0,11).map(x=>x.id),...(live?.used||[])])
 for(const p of a.slice()){
  if(p.out)p.out--
  if(!used.has(p.id)){p.fit=Math.min(100,p.fit+26+d.base[1]);p.mood=clamp(p.mood-2,28,100);continue}
  p.apps++;p.mood=clamp(p.mood+win*4+1,20,100)
  grow(p,[2,6,12][d.load]+d.base[0]*2+(p.academy?6:0)+goals.filter(x=>!x.team&&(x.id===p.id||x.assist===p.id)).length*5)
  const spent=live?.ps?.slice(0,11).find(x=>x.pl.id===p.id)?.energy
  p.fit=clamp(p.fit+[7,-5,-11][d.load]+d.base[1]-(d.style===1?3:0)-Math.round((1-(spent??1))*4)+rnd(-2,2),30,100)
  const i=a.indexOf(p)
  if(i<11&&Math.random()<(.004+Math.max(0,74-p.fit)*.0014)*(1-.18*d.base[1])&&replace(c,i)){
   p.out=rnd(1,3);news(c,'Verletzung · '+p.name,p.out+' Spiele Pause. Ersatz ist aufgestellt. Reha kann die Pause verkürzen.','team')
  }
 }
 d.fans=clamp(d.fans+win*4+(ev.cup&&win>0?4:0),24,100)
 d.trust=clamp(d.trust+win*3+(place(c)<=d.aim?1:-1),0,100)
 delete d.leadIn;d.rejected=[];d.actions=[];c.training=0
 if(d.dispatch&&--d.dispatch.left<=0){
  classOf(c,d.dispatch.region,d.dispatch.focus);d.dispatch=null;news(c,'Scoutbericht eingetroffen',d.prospects.length+' Talente stehen zur Auswahl.','youth')
 }
 if(c.week===c.fixtures.length){
  const bonus=goalsForBoard(c).reduce((s,[ok,,x])=>s+(ok?x:0),0)
  finance(c,'Saisonziele',bonus,'Prämien')
  news(c,'Saisonbilanz','Platz '+place(c)+' · '+bonus.toLocaleString('de-DE')+' Mio. € Zielprämien. Prüfe auslaufende Verträge.','market')
 }
 const report={turn:d.turn+1,title:ev.title,opp:ev.opp,home:ev.home,played:!!live,late:!!live?.o?.leadIn,normal,pens,goals,weather,
  attend:sales?.attend||0,cash:round(c.balance-before),lines:d.accounts.slice(0,d.accounts.length-count)}
 d.reports.push(report)
 c.last=teams[c.id].code+' '+normal.join(' : ')+' '+teams[ev.opp].code+(pens?' · '+pens.join(' : ')+' i. E.':'')
 d.turn++;offers(c)
 if(d.turn%5===0)news(c,'Vorstand · '+d.trust+' % Vertrauen','Platz '+place(c)+' in der Liga. '+(place(c)<=d.aim?'Wir liegen im Soll.':'Ziel bleibt Platz '+d.aim+'.'))
 return report
}
export function nextSeason(c){
 if(event(c))return c
 const d=c.office,n=league(c.id,c)
 n.players=c.players.slice()
 n.players[c.id]=squad(c).map(p=>{
  if(p.deal<=1){const r=generate(c,c.id%4,p.role);r.n=p.n;r.academy=true;return r}
  const x={...p,deal:p.deal-1,goals:0,assists:0,apps:0,fit:100,out:0,mood:70}
  if(x.age)x.age++
  return x
 })
 ensure(n)
 const h={season:c.season,position:place(c),points:c.table[c.id].p,won:d.cup.won,top:Object.values(d.scorers).sort((a,b)=>b.goals-a.goals)[0]?.name||'–'}
 Object.assign(n.office,{history:[h,...d.history],cups:d.cups,base:d.base.slice(),fans:d.fans,trust:d.trust,style:d.style,width:d.width,line:d.line,watch:d.watch.slice()})
 if(squad(n).some(p=>p.id===d.captain))n.office.captain=d.captain
 n.office.dispatch=d.dispatch;n.office.prospects=d.prospects;best(n)
 return n
}

// A repeatable lead-in for the closing minutes. Reopening the fixture cannot reroll the score.
export function closing(c,weather=0){
 const d=c.office,e=event(c)
 if(!e)return null
 if(!d.leadIn){
  const normal=simulateEvent(c,weather).map(n=>Array.from({length:n},()=>Math.random()<70/90?1:0).reduce((a,b)=>a+b,0))
  const possession=clamp(Math.round(50+(strength(c)-lineupRating(c,e.opp))*.67+rnd(-6,6)),31,69)
  const stats=normal.map((n,i)=>[n+rnd(2,7),rnd(68,147),i?100-possession:possession])
  d.leadIn={normal,stats}
 }
 const {normal,stats}=d.leadIn
 const pool=[squad(c),c.players[e.opp]]
 const goals=normal.flatMap((n,side)=>Array.from({length:n},(_,i)=>{
  const p=pool[side][[9,8,7,10,6][(i+side+d.turn)%5]]
  const q=pool[side][[6,7,10,8,9][(i+side+d.turn)%5]]
  return {team:side,id:p.id,scorer:p.name,minute:Math.floor(69*(i+1)/(n+1))+side,kind:'Simulation',assist:q.id}
 })).sort((a,b)=>a.minute-b.minute)
 return {score:normal.slice(),goals,stats:stats.map(s=>s.slice())}
}
