import * as C from './career.js'
import {teams,gate,rank,cost,formation,homeWeek,lineupRating} from './data.js'
import {badge,icon,jersey} from './icons.js'
const euro=n=>Math.round(n*1e6).toLocaleString('de-DE')+' €'
const num=n=>n.toLocaleString('de-DE',{maximumFractionDigits:2})
const cash=n=>C.round(n).toLocaleString('de-DE',{maximumFractionDigits:3})+' Mio. €'
const fixed=n=>n.toFixed(1).replace('.',',')
const sign=n=>(n>0?'+':'')+cash(n)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const colors=n=>n>77?'#72e1b4':n>55?'#ffbf72':'#ff846f'
const gauge=n=>'<i class="meter"><i style="width:'+Math.min(100,n)+'%;background:'+colors(n)+'"></i></i>'
const btn=(a,t,cl='tab',off=false,label='')=>'<button data-cmd="'+a+'" class="'+cl+'" '+(off?'disabled ':'')+(label?'aria-label="'+esc(label)+'"':'')+'>'+t+'</button>'
const select=(key,values,v,label='')=>'<label class="choose"><span>'+label+'</span><select data-opt="'+key+'" aria-label="'+label+'">'+values.map((t,i)=>'<option value="'+i+'" '+(v===i?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'
const pair=(n,v)=>'<div class="pair"><span>'+n+'</span><b>'+v+'</b></div>'
const box=(title,body,more='',cls='')=>'<section class="pane '+cls+'"><div class="paneHead"><h3>'+title+'</h3>'+more+'</div>'+body+'</section>'
const item=(t,x,extra='')=>'<span class="dataItem"><small>'+t+'</small><b>'+x+'</b>'+extra+'</span>'
const club=id=>badge(teams[id])+'<span>'+teams[id].name+'</span>'
const info=s=>'<p class="hint">'+s+'</p>'
const strip=(a,b)=>'<div class="rivals"><span>'+club(a)+'</span><em>VS</em><span>'+club(b)+'</span></div>'
const rows=(n,data,cl='')=>'<div class="cols '+cl+'" style="--cols:'+n+'">'+data.join('')+'</div>'
const tabs=(type,list,active)=>'<div class="scrollTabs">'+list.map((x,i)=>btn(type+'|'+i,x,'tab'+(active===i?' on':''))).join('')+'</div>'
const sections=[['hub','Spieltag'],['team','Mannschaft'],['market','Transfers'],['youth','Akademie'],['club','Büro'],['calendar','Saison']]
const styles=['Eine kompakte Grundordnung für beide Spielphasen.','Die Mannschaft rückt höher und jagt den Ball zu zweit. Erhöht den Fitnessverbrauch.','Die Elf verteidigt tiefer. Nach Ballgewinn starten die Spitzen früh.','Kurze Abstände und viele Anspielstationen im Mittelfeld.']
const boardNotes=['+9 Trainingspunkte pro Einzeltraining und mehr Fortschritt im Team.','+1 Fitness pro Einsatz, 18 % weniger Verletzungsrisiko je Stufe.','Mehr und stärkere Talente. Ab Stufe 2 dauert ein Auftrag nur ein Spiel.','Zusätzlich 135.000 € pro Partie bei 65 % Fanstimmung.']
const weatherNames=['Flutlicht','Sonne','Regen','Abendrot']
const layout=[
 [[50,90],[13,71],[38,73],[62,73],[87,71],[50,55],[26,43],[75,41],[15,18],[50,11],[85,18]],
 [[50,90],[13,69],[38,71],[62,71],[87,69],[32,46],[68,46],[13,32],[32,12],[68,12],[87,32]],
 [[50,90],[20,70],[50,70],[80,70],[87,42],[62,46],[38,46],[13,42],[15,16],[50,11],[85,16]]
]
export function createOffice({data,save,home,notify,modal,close,play,build,pick,exitSfx}){
 const root=document.getElementById('office')
 let page='hub',sub=0,region=1,focus=0,filter=0,seller=0,sort=0,offset=0,length=3,search='',slot=0,swapping=-1
 const career=()=>data.career
 const finish=btn('close','Fertig','primary')
 function change(x,y=0){page=x;sub=y;offset=0;swapping=-1;refresh(true)}
 function refresh(top=false){
  const c=career(),d=c.office,t=teams[c.id],y=top?0:root.scrollTop
  const head='<div class="managerHeader"><div class="identity">'+btn('home',icon('home')+'<span>Menü</span>','headBtn',false,'Menü')+badge(t)+'<div><b>'+t.name+'</b><small>Saison '+c.season+' · '+formation[c.form]+'</small></div></div>'+
   '<div class="acct">'+item('Vereinsbudget',cash(c.balance))+btn('mail',icon('mail')+'<span>Postfach</span>'+(d.unread?'<em>'+d.unread+'</em>':''),'headBtn',false,'Postfach')+btn('slots',icon('save')+'<span>Spielstände</span>','headBtn',false,'Spielstände')+'</div></div>'
  const nav='<nav>'+sections.map(([key,label])=>btn('go|'+key,label,'navitem'+(key===page?' selected':''))).join('')+'</nav>'
  const body={hub,team,market,youth,club:office,calendar,slots,mail}[page](c,d,t)
  root.innerHTML='<div class="mgr">'+head+nav+body+'</div>'
  for(const name of ['nav .selected','.scrollTabs .on']){
   const e=root.querySelector(name)
   if(e)e.parentElement.scrollLeft=Math.max(0,e.offsetLeft+e.offsetWidth/2-e.parentElement.clientWidth/2)
  }
  root.scrollTop=y;save()
 }
 function open(){close();document.getElementById('menu').hidden=true;root.hidden=false;C.ensure(career());change('hub')}
 function create(id){C.selectSlot(data,slot,id);open()}
 function choose(n=0){slot=n;pick()}
 function stories(d,n){
  return d.news.slice(0,n).map(o=>btn('go|'+o.section,'<b>'+esc(o.title)+'</b><small>'+esc(o.body)+'</small>','story')).join('')||info('Keine Nachrichten.')
 }
 function hub(c,d,t){
  const ev=C.event(c),place=C.place(c),a=C.squad(c),start=Math.max(0,Math.min(11,place-3))
  const mini=rank(c).slice(start,start+5).map((q,i)=>'<div class="mini '+(q.id===c.id?'mine':'')+'"><small>'+(i+start+1)+'</small>'+club(q.id)+'<b>'+q.p+'</b></div>').join('')
  const hero=ev?'<div class="heroMeta"><label>'+ev.title+'</label><span>'+(ev.home?'Heimspiel':'Auswärts')+'</span>'+btn('weather',icon('sky'+data.weather)+weatherNames[data.weather],'sky4')+'</div>'+strip(c.id,ev.opp)+'<div class="venue">'+icon('arena')+esc(ev.venue.name)+' · '+num(gate(ev.venue,ev.home?c:null,data.weather,c.week,ev.opp).attend)+' Fans</div><div class="officeActions">'+btn('play',icon('play')+'Spielen','primary')+btn('late',icon('time')+'Ab 70′','secondary')+btn('sim','Simulieren','secondary')+'</div>':'<h2>Saison beendet</h2><h3>Platz '+place+' · '+c.table[c.id].p+' Punkte</h3>'+info(a.filter(p=>p.deal===1).length+' Verträge laufen aus.')+'<div class="officeActions">'+btn('deals','Verträge prüfen')+btn('next','Nächste Saison','primary')+'</div>'
  return '<div class="dashboard"><div class="matchHero">'+hero+'</div>'+box('Liga · Punkte',mini+(c.last?btn('last',esc(c.last.split('  ·  ')[0]),'lastResult'):'<small>Noch kein Ligaspiel</small>'),btn('go|calendar','Tabelle'),'miniBox')+'</div>'+
  rows(4,[item('Tabellenplatz','#'+place+' <small>/ 16</small>'),item('Startelf',fixed(C.strength(c))+(ev?' <small>vs. '+fixed(lineupRating(c,ev.opp))+'</small>':'')),item('Vorstand',d.trust+' %',gauge(d.trust)),item('Fanstimmung',d.fans+' %',gauge(d.fans))],'metrics')+
  '<div class="thirds">'+box('Vereinsnachrichten',stories(d,2),btn('mail',icon('mail'),'tab',false,'Nachrichten lesen'))+box('Sportliche Leitung',btn('go|team',icon('shirt')+item('Aufstellung',a.filter(p=>p.fit<65).length+' erschöpft · '+a.length+' Spieler'),'shortcut')+btn('go|market',icon('trade')+item('Transfermarkt',d.watch.length+' auf dem Merkzettel'),'shortcut')+btn('go|youth',icon('aim')+item('Jugend',d.prospects.length+' Talente'),'shortcut'))+
  box('Heimstadion','<b>'+esc(c.arena.name)+'</b><small>'+num(cost(c.arena).capacity)+' Plätze</small>'+btn('build','Stadion ausbauen','tab'),icon('arena'),'stadiumCard')+'</div>'
 }
 function playerRow(c,p){
  const a=C.squad(c),i=a.indexOf(p),capt=p.id===c.office.captain
  return btn('player|'+p.id,'<strong>'+p.role+'</strong><span>'+p.name+(capt?' Ⓒ':'')+'<small>'+(p.out?'Verletzt · '+p.out+' Spiele':(i<11?'Startelf':'Bank')+(p.academy?' · Jugend':'')+(p.deal===1?' · Letztes Jahr':''))+'</small></span><span style="color:'+colors(p.fit)+'">'+p.fit+' %'+gauge(p.fit)+'</span><b>'+C.rating(p,i<11?C.role(c,i):p.role)+'</b>','playerRow')
 }
 function pitch(c){
  const t=teams[c.id],a=C.squad(c)
  return '<div class="pitch4"><div class="lines4"><i></i><i></i><i></i></div>'+layout[c.form].map(([x,y],i)=>{
   const p=a[i]
   return '<div class="pin4" style="left:'+x+'%;top:'+y+'%">'+btn('player|'+p.id,jersey(t.kits[0],t)+'<b>'+C.rating(p,C.role(c,i))+'</b><span>'+(p.id===c.office.captain?'Ⓒ ':'')+p.name+'</span>'+gauge(p.fit),'token4')+'</div>'
  }).join('')+'</div>'
 }
 function team(c,d){
  const a=C.squad(c)
  const head='<div class="bar4">'+tabs('sub',['Aufstellung','Taktik','Training'],sub)+btn('best','Beste Elf')+'</div>'
  const right=sub===1?box('Spielidee',tabs('style',C.schemes,d.style)+info(styles[d.style])+['width','line'].map((key,i)=>'<label class="hint">'+(i?'Höhe der Abwehrkette':'Breite der Mannschaft')+' · '+d[key]+' %<input type="range" min="10" max="90" step="5" data-opt="'+key+'" value="'+d[key]+'"></label>').join('')+info('Deine Einstellungen wirken auf die Laufwege im nächsten Spiel. Ein Klick auf das Trikot öffnet das Spielerprofil.')):box('Kader · '+a.length+' / 26',(sub===2?'<b>Wochenplan</b>'+tabs('load',C.loads,d.load)+info(['Mehr Erholung, weniger Fortschritt.','Ausgewogenes Training und Erholung.','Mehr Fortschritt, höhere Belastung.'][d.load]+' Noch '+(2-c.training)+' Einheiten. Wähle einen Spieler.'):'')+'<div class="playerRow legend"><span>Pos.</span><span>Spieler</span><span>Fitness</span><span>STÄ</span></div><div class="roster4">'+a.map(p=>playerRow(c,p)).join('')+'</div>')
  const field=box('Startelf · '+fixed(C.strength(c)),pitch(c)+info('Öffne ein Spielerprofil für Training, Tausch und Vertrag. Die Zahl am Trikot ist die aktuelle Spielstärke.'),select('form',formation,c.form,'Formation'),'pitchCard')
  const change=swapping>=0?'<div class="swapHint">Tausch für '+a[swapping].name+' · Zweiten Spieler wählen '+btn('cancel','Abbrechen')+'</div>':''
  return head+change+'<div class="teamLayout '+(sub?'reverse4':'')+'">'+field+right+'</div>'
 }
 function player(id){
  const c=career(),d=c.office,a=C.squad(c),p=a.find(x=>x.id===id),i=a.indexOf(p)
  if(!p)return
  if(swapping>=0){
   if(!C.swap(c,swapping,i))return notify('Position unzulässig oder Spieler verletzt.')
   swapping=-1;refresh();return notify('Aufstellung geändert')
  }
  const pos=i<11?C.role(c,i):p.role
  let s='<div class="bio">'+jersey(teams[c.id].kits[0],teams[c.id])+'<div><h3>'+p.role+' · '+(p.out?'Verletzt · '+p.out+' Spiele':i<11?'Startelf'+(p.role===pos?'':' auf '+pos):'Reserve')+'</h3>'+info((p.age?p.age+' Jahre · ':'')+'Aktuell '+C.rating(p,pos)+' · Grundstärke '+p.r+' · Potenzial '+p.cap)+'</div></div>'
  s+=rows(3,[item('Spiele',p.apps),item('Tore',p.goals),item('Vorlagen',p.assists),item('Fitness',p.fit+' %'),item('Moral',p.mood+' %'),item('Fortschritt',p.xp+' / 100')],'metrics')
  s+='<div class="officeActions">'+btn('swap|'+i,'Tauschen')+btn('captain|'+id,d.captain===id?'Kapitän':'Zum Kapitän','tab',!!p.out||i>=11||d.captain===id)+'</div>'
  s+=box('Training · '+(2-c.training)+' frei','<div class="officeActions">'+['Technik','Reha','Gespräch'].map((t,j)=>btn('train|'+id+'|'+j,t+' · '+C.fees[j]*1000+' Tsd.','tab',!C.event(c)||c.training>=2||c.balance<C.fees[j]||d.actions.includes(id)||[p.out||p.fit<55||p.r>=p.cap,!p.out&&p.fit>=100,p.mood>=100][j])).join('')+'</div>'+info('Pro Spieler eine Einheit je Partie. Technik bringt '+(48+d.base[0]*9)+' Punkte und kostet 9 Fitness. Reha verkürzt eine Verletzung um ein Spiel. Gespräche fördern die Moral.'))
  s+=box('Vertrag',pair('Gültig',p.deal===1?'Bis Saisonende':p.deal+' Spielzeiten')+pair('Gehalt pro Ligaspiel',euro(p.pay))+pair('Marktwert',cash(C.value(p)))+'<div class="officeActions">'+(p.deal<=2?btn('renew|'+id,'Verlängern · 4 Jahre · '+cash(C.renewal(p)),'tab',c.balance<C.renewal(p)):'')+btn('sell|'+id,'Verkaufen · '+cash(C.bid(c,p).price),'tab',!C.canSell(c,p))+'</div>'+(!C.canSell(c,p)?info('Verkauf gesperrt bei Verletzung oder zu wenig Ersatz.'):''))
  modal(p.name,s,finish)
 }
 function market(c,d){
  const head=tabs('sub',['Spielersuche','Merkzettel · '+d.watch.length,'Verträge & Verkäufe'],sub)
  if(sub===2)return head+'<div class="halves">'+box('Kaufangebote',info('Gültig bis zur nächsten Partie.')+d.inbound.map(o=>{
   const p=C.squad(c).find(p=>p.id===o.player)
   return pair(teams[o.from].name+' bietet für '+p.name,btn('sell|'+p.id,cash(o.price)))
  }).join(''))+box('Vertragslaufzeit',C.squad(c).slice().sort((a,b)=>a.deal-b.deal).map(p=>pair(btn('player|'+p.id,p.name,'link4'),p.deal+' J. · '+euro(p.pay))).join(''))+'</div>'
  const list=C.market(c).filter(q=>sub?d.watch.includes(q.p.id):(!filter||C.grp(q.p.role)===filter-1)&&(!seller||q.club===seller-1)&&q.p.name.toLowerCase().includes(search.toLowerCase()))
  list.sort((a,b)=>sort===1?a.price-b.price:sort===2?b.price-a.price:b.p.r-a.p.r)
  const fields=sub?'':'<div class="filters4"><label class="choose"><span>Name</span><input id="seek4" type="text" placeholder="Spieler suchen" value="'+esc(search)+'"></label>'+select('filter',['Alle',...C.groups],filter,'Position')+select('seller',['Alle',...teams.map(t=>t.name)],seller,'Verein')+select('sort',['Stärke','Preis ↑','Preis ↓'],sort,'Sortierung')+'</div>'
  const star=q=>d.watch.includes(q.p.id)
  return head+box(list.length+' Spieler',fields+'<div class="marketList">'+list.slice(offset,offset+12).map(q=>'<div class="marketRow">'+btn('bid|'+q.p.id,badge(teams[q.club])+'<span>'+q.p.name+'<small>'+q.p.role+' · '+teams[q.club].name+'</small></span><strong>'+q.p.r+'</strong><b>'+cash(q.price)+'</b>','candidate')+btn('star|'+q.p.id,star(q)?'★':'☆','star4',false,(star(q)?'Entfernen ':'Merken ')+q.p.name)+'</div>').join('')+(list.length?'':info(sub?'Tippe auf den Stern in der Spielersuche, um einen Spieler zu merken.':'Keine Spieler gefunden.'))+'</div>','<div class="officeActions">'+btn('prev','Zurück','tab',!offset)+btn('more','Weiter','tab',offset+12>=list.length)+'</div>')
 }
 function bid(id){
  const c=career(),q=C.market(c).find(x=>x.p.id===id),p=q.p
  const locked=c.office.rejected.includes(id),full=C.squad(c).length>=26
  modal(p.name,strip(q.club,c.id)+pair(p.role+' · Stärke '+p.r,cash(q.price))+pair('Gehalt pro Ligaspiel',euro(C.round(C.wage(p)*(length===4?1.11:1))))+tabs('length|'+id,['3 Jahre','4 Jahre'],length-3)+info(locked?'Verhandlungen bis zur nächsten Partie gesperrt.':full?'Dein Kader ist voll.':('Budget '+cash(c.balance)+'. Bei Ablehnung kannst du erst nach der nächsten Partie neu verhandeln.'))+
   [.8,.93,1.05].map((rate,j)=>btn('offer|'+id+'|'+rate,['Sparangebot','Verhandeln','Sofortkauf'][j]+' · '+cash(q.price*rate),'secondary',locked||full||c.balance<C.round(q.price*rate))).join(''),btn('close','Zurück'))
 }
 function youth(c,d){
  const request=d.dispatch?info('Unterwegs in '+C.regions[d.dispatch.region]+' · Noch '+d.dispatch.left+' Spiele'):select('region',C.regions,region,'Region')+select('focus',['Alle',...C.groups],focus,'Schwerpunkt')+btn('scout','Scout senden · 650 Tsd. €','primary',c.balance<.65||!C.event(c))+info('Nach '+(d.base[2]>=2?'einem Spiel':'zwei Spielen')+' ersetzt der neue Bericht die aktuelle Auswahl.')
  const cards=d.prospects.map(p=>'<article class="pane talent">'+item(p.role,p.r)+ '<h3>'+p.name+'</h3><span>'+p.age+' Jahre · '+C.regions[p.region]+'</span>'+pair('Potenzial',p.cap)+gauge(p.cap)+pair('Gehalt',euro(p.pay))+btn('youthSign|'+p.id,'Vertrag · '+cash(p.cost),'secondary',c.balance<p.cost||C.squad(c).length>=26)+'</article>').join('')
  return '<div class="thirds">'+box('Scouting',request)+cards+'</div>'+box('Profiverträge',info('Talente sind fiktiv, unterschreiben für vier Spielzeiten und entwickeln sich durch Einsätze und Einzeltraining besonders schnell.')+C.squad(c).filter(p=>p.academy).map(p=>playerRow(c,p)).join(''))
 }
 function office(c,d){
  const head=tabs('sub',['Vorstand','Infrastruktur','Sponsoren','Finanzen'],sub)
  if(sub===1)return head+'<div class="halves">'+C.sites.map((t,i)=>box(t,pair('Stufe',d.base[i]+' / 3')+gauge(d.base[i]*100/3)+info(boardNotes[i])+btn('upgrade|'+i,d.base[i]===3?'Voll ausgebaut':'Ausbauen · '+cash(C.improveCost(c,i)),'secondary',d.base[i]===3||c.balance<C.improveCost(c,i)))).join('')+'</div>'+box(esc(c.arena.name),pair('Kapazität',num(cost(c.arena).capacity))+btn('build','Stadion & Ticketpreise','primary'))
  if(sub===2)return head+info('Dein Hauptsponsor zahlt nach jeder Partie in Liga und Pokal. Die Auswahl gilt bis Saisonende.')+'<div class="thirds">'+C.partners.map(([name,fix,w,g],i)=>box(name,pair('Je Spiel',euro(fix))+pair('Je Sieg',euro(w))+pair('Je Tor',euro(g))+btn('sponsor|'+i,d.sponsor===i?'Vertrag aktiv':'Abschließen','primary',d.sponsor!==-1||!C.event(c)))).join('')+'</div>'
  if(sub===3){
   const cats={}
   d.accounts.forEach(o=>cats[o.cat]=(cats[o.cat]||0)+o.amount)
   return head+rows(3,[item('Saisonstart',cash(d.yearStart)),item('Bilanz',sign(c.balance-d.yearStart)),item('Gehälter je Spieltag',euro(C.bill(c)))],'metrics')+'<div class="halves">'+box('Nach Kategorie',Object.entries(cats).map(([k,v])=>pair(k,sign(v))).join('')||info('Noch keine Buchungen.'))+box('Kontobewegungen','<div class="roster4">'+d.accounts.map(o=>pair(o.turn+' · '+o.text,sign(o.amount))).join('')+'</div>')+'</div>'
  }
  return head+'<div class="halves">'+box('Saisonziele',pair('Vertrauen',d.trust+' %')+gauge(d.trust)+C.goalsForBoard(c).map(([ok,label,bonus])=>pair((ok?'✓ ':'○ ')+label,cash(bonus))).join('')+info('Die Prämien werden nach dem letzten Ligaspiel ausgezahlt.'))+box('Vereinsführung',pair('Hauptsponsor',C.partners[d.sponsor]?.[0]||'Offen')+btn('sub|2','Sponsor ansehen')+pair('Gehälter je Ligaspiel',euro(C.bill(c)))+pair('Auslaufende Verträge',C.squad(c).filter(p=>p.deal===1).length)+btn('deals','Verträge & Angebote')+info('Stärken, Verträge und finanzielle Werte sind Spielwerte.'))+'</div>'
 }
 function calendar(c,d){
  const k=d.cup,head=tabs('sub',['Tabelle','Spielplan','Pokal','Torjäger','Spielberichte','Historie'],sub)
  if(sub===1)return head+box('Hin- und Rückrunde',c.fixtures.map((day,i)=>{
   const id=day[0][1]
   return '<div class="fixture4 '+(c.week===i?'mine':'')+'"><small>'+(i+1)+'.</small>'+club(id)+'<small>'+(homeWeek(c,i)?'Heim':'Auswärts')+'</small>'+(c.results[i]?btn('day|'+i,c.results[i].join(' : ')):'<span>–</span>')+'</div>'
  }).join(''))
  if(sub===2)return head+box('Vereinspokal',info((k.won?'Pokalsieger!':k.out?'Ausgeschieden.':'Noch im Rennen.')+' Bei einem Remis entscheidet das Elfmeterschießen.'))+'<div class="halves">'+C.rounds.map((title,i)=>{
   const games=k.log[i]
   let s=games?games.map(g=>pair(teams[g.a].code+' – '+teams[g.b].code,g.score.join(' : ')+(g.pens?' · '+g.pens.join(' : ')+' i. E.':''))).join(''):info('Nach Spieltag '+(C.dates[i]+Math.floor((k.delay||0)*(3-i)/3)))
   if(!games&&i===k.round)for(let j=0;j<k.ids.length;j+=2)s+=pair(club(k.ids[j]),teams[k.ids[j+1]].code)
   return box(title,s)
  }).join('')+'</div>'
  if(sub===3)return head+'<div class="halves">'+box('Liga · Beste Torschützen',Object.values(d.scorers).sort((a,b)=>b.goals-a.goals).slice(0,20).map(p=>pair(teams[p.club].code+' · '+p.name,p.goals)).join('')||info('Noch keine Tore.'))+box('Dein Team · Alle Wettbewerbe',C.squad(c).slice().sort((a,b)=>b.goals+b.assists-a.goals-a.assists).map(p=>pair(btn('player|'+p.id,p.name,'link4'),p.goals+' Tore · '+p.assists+' Vorl.')).join(''))+'</div>'
  if(sub===4)return head+box('Spielberichte',d.reports.map((r,i)=>btn('report|'+i,item(r.title,teams[r.opp].name)+'<b>'+r.normal.join(' : ')+'</b>','shortcut')).reverse().join('')||info('Die Berichte erscheinen nach dem Spiel. Die bisherigen Ergebnisse findest du im Spielplan.'))
  if(sub===5)return head+box('Vereinsgeschichte',pair('Meisterschaften',c.titles)+pair('Pokalsiege',d.cups)+d.history.map(r=>pair('Saison '+r.season,'Platz '+r.position+' · '+r.points+' Pkt.'+(r.won?' · Pokalsieg':''))).join(''))
  return head+box('Ligatabelle','<div class="table4"><table><thead><tr><th>#</th><th>Verein</th><th>Sp.</th><th>S</th><th>U</th><th>N</th><th>Tore</th><th>Diff.</th><th>Pkt.</th></tr></thead><tbody>'+rank(c).map((t,i)=>'<tr class="'+(t.id===c.id?'user':'')+'"><td>'+(i+1)+'</td><td>'+club(t.id)+'</td><td>'+(t.w+t.d+t.l)+'</td><td>'+t.w+'</td><td>'+t.d+'</td><td>'+t.l+'</td><td>'+t.g+' : '+t.a+'</td><td>'+(t.g-t.a)+'</td><td><b>'+t.p+'</b></td></tr>').join('')+'</tbody></table></div>')
 }
 function mail(c,d){return box('Postfach',stories(d,48))+btn('deals','Transferangebote','secondary')}
 function slots(){
  return box('Lokale Spielstände',info('Drei Karrieren in diesem Browser. Der Fortschritt wird automatisch gespeichert.')+Array.from({length:3},(_,i)=>{
   const active=(data.slot??0)===i,c=active?career():data.shelves?.[i]
   return '<div class="save4">'+item((i+1)+' · '+(c?teams[c.id].name:'Freier Platz'),c?'Saison '+c.season+' · '+c.week+' Ligaspiele':'Neue Karriere')+'<div class="officeActions">'+(active?'<b>Aktiv</b>':c?btn('slot|'+i,'Laden','primary'):'')+btn('create|'+i,c?'Ersetzen':'Starten')+'</div></div>'
  }).join(''))
 }
 function report(r,round=null){
  if(!r)return
  const c=career()
  const s=strip(c.id,r.opp)+'<h2 class="matchResult">'+r.normal.join(' : ')+(r.pens?' · '+r.pens.join(' : ')+' i. E.':'')+'</h2>'+info((r.late?'Ab 70′ selbst gespielt':r.played?'Selbst gespielt':'Simulation')+' · '+(r.home?num(r.attend)+' Zuschauer':'Auswärts')+' · '+weatherNames[r.weather])+
  (r.goals||[]).map(g=>pair(g.minute+'′ · '+g.scorer+(g.by?' · Vorlage '+g.by:''),teams[g.team?r.opp:c.id].code)).join('')+box('Spielabrechnung',r.lines.map(o=>pair(o.text,sign(o.amount))).join('')+pair('Gesamt',sign(r.cash)))+(round?box('Weitere Spiele',round.slice(1).map(([x,y,a,b])=>pair(teams[x].code+' – '+teams[y].code,a+' : '+b)).join('')):'')
  modal(r.title,s,finish)
 }
 function day(i){
  const c=career(),r=c.ledger[i],title='Liga · '+(i+1)+'. Spieltag'
  report(c.office.reports.find(x=>x.title===title)||{...r,title,normal:c.results[i],opp:c.fixtures[i][0][1],home:homeWeek(c,i),weather:r?.weather??0,attend:r?.attend||0,cash:r?.cash||0,lines:[]},r?.round)
 }
 root.addEventListener('change',e=>{
  const k=e.target.dataset.opt,n=+e.target.value,c=career()
  if(!k)return
  if(k==='form')c.form=n
  if(k==='filter')filter=n
  if(k==='seller')seller=n
  if(k==='sort')sort=n
  if(k==='region')region=n
  if(k==='focus')focus=n
  if(k==='width'||k==='line')c.office[k]=n
  offset=0;refresh()
 })
 root.addEventListener('input',e=>{
  if(e.target.id!=='seek4')return
  search=e.target.value;offset=0
  const template=document.createElement('template');template.innerHTML=market(career(),career().office)
  root.querySelector('.marketList').replaceWith(template.content.querySelector('.marketList'))
  root.querySelector('.paneHead').replaceWith(template.content.querySelector('.paneHead'))
 })
 document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-cmd]')
  if(!b||b.disabled||root.hidden)return
  const [cmd,arg,extra]=b.dataset.cmd.split('|'),n=+arg,c=career(),d=c.office,a=C.squad(c)
  exitSfx()
  switch(cmd){
   case 'close':return close()
   case 'home':root.hidden=true;return home()
   case 'late':{
    const e=C.event(c),opening=C.closing(c,data.weather)
    save()
    const task=opening.score[0]>opening.score[1]?'Verteidige die Führung.':opening.score[0]<opening.score[1]?'Hol den Rückstand auf.':'Entscheide die Partie.'
    return modal('Schlussphase',strip(c.id,e.opp)+'<h2 class="matchResult">'+opening.score.join(' : ')+'</h2>'+info('70 Minuten simuliert. '+task+' Du übernimmst am Mittelkreis mit Ballbesitz.'+(e.cup?' Bei Gleichstand folgt das Elfmeterschießen.':''))+opening.goals.map(g=>pair(g.minute+'′ · '+g.scorer,teams[e.pair[g.team]].code)).join(''),btn('close','Zurück')+btn('join','Ab 70′ spielen','primary'))
   }
   case 'join':root.hidden=true;return play(C.closing(c,data.weather))
   case 'play':root.hidden=true;return play()
   case 'build':root.hidden=true;return build()
   case 'go':return change(arg)
   case 'sub':return change(page,n)
   case 'deals':return change('market',2)
   case 'slots':return change('slots')
   case 'mail':d.unread=0;return change('mail')
   case 'weather':data.weather=(data.weather+1)%4;break
   case 'sim':{const r=C.complete(c,C.simulateEvent(c,data.weather),data.weather);refresh();return report(r)}
   case 'report':return report(d.reports[n])
   case 'last':return d.reports.length?report(d.reports.at(-1)):day(c.week-1)
   case 'day':return day(n)
   case 'slot':C.selectSlot(data,n);return open()
   case 'create':if((data.slot??0)===n||data.shelves?.[n])return modal('Spielstand ersetzen?',info('Beim Start einer neuen Karriere auf Platz '+(n+1)+' geht der bisherige Spielstand auf diesem Platz verloren.'),btn('close','Abbrechen')+btn('choose|'+n,'Verein wählen','primary'));return choose(n)
   case 'choose':return choose(n)
   case 'next':return modal('Nächste Saison?',info('Verträge mit einem Jahr Restlaufzeit enden. Diese Spieler werden durch fiktive Nachwuchsspieler ersetzt. Stadion und Budget bleiben dir erhalten. Für die Saison erhältst du 22 Mio. €.')+info(a.filter(p=>p.deal===1).map(p=>p.name).join(', ')),btn('close','Zurück')+btn('advance','Saison starten','primary'))
   case 'advance':data.career=C.nextSeason(c);return open()
   case 'best':C.best(c);notify('Startelf nach Form und Fitness aufgestellt');break
   case 'player':return player(n)
   case 'cancel':swapping=-1;break
   case 'swap':close();change('team');swapping=n;break
   case 'captain':d.captain=n;close();break
   case 'style':case 'load':d[cmd]=n;break
   case 'train':case 'renew':{
    const ok=cmd==='train'?C.session(c,n,+extra):C.renew(c,n)
    refresh();player(n);return notify(!ok?'Aktion nicht möglich':cmd==='train'?'Einheit abgeschlossen':'Vertrag verlängert')
   }
   case 'sell':{
    const p=a.find(x=>x.id===n),q=C.bid(c,p)
    return modal(p.name+' verkaufen?',info(teams[q.from].name+' zahlt '+cash(q.price)+'. Der Spieler verlässt den Verein sofort.'),btn('close','Abbrechen')+btn('confirmSale|'+n,'Verkaufen','primary'))
   }
   case 'confirmSale':notify(C.sell(c,n)?'Spieler verkauft':'Zu wenig Ersatz verfügbar');close();break
   case 'bid':length=3;return bid(n)
   case 'length':length=3+Number(extra);return bid(n)
   case 'offer':{
    const msg={blocked:'Verhandlung nicht möglich',cash:'Budget reicht nicht',declined:'Abgelehnt. Nach der nächsten Partie erneut versuchen.',signed:'Verpflichtet. Der Neuzugang sitzt auf der Bank.'}
    notify(msg[C.negotiate(c,n,+extra,length)]);close();offset=0;break
   }
   case 'star':if(d.watch.includes(n))d.watch.splice(d.watch.indexOf(n),1);else d.watch.push(n);if(sub&&offset>=d.watch.length)offset=Math.max(0,offset-12);break
   case 'prev':offset=Math.max(0,offset-12);break
   case 'more':offset+=12;break
   case 'scout':if(C.scout(c,region,focus))notify('Scout unterwegs');break
   case 'youthSign':if(C.signYouth(c,n))notify('In den Profikader übernommen');break
   case 'upgrade':if(C.upgrade(c,n))notify('Ausbau abgeschlossen');break
   case 'sponsor':if(d.sponsor<0)d.sponsor=n;break
  }
  refresh()
 })
 return {open,choose,create}
}
