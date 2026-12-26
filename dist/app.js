import * as C from './career.js'
import {createOffice} from './office.js'
import {teams,roles,clamp,initialArena,cost,formation,league,rank,matchday,simulate,lineupRating,gate,homeWeek,guestArena,ticket} from './data.js'
import {icon,brand,badge,jersey} from './icons.js'
import {Match} from './match.js'
import {aimAt} from './freekick.js'
import {View} from './graphics.js'
import {fittingRoom} from './studio.js'
const $=id=>document.getElementById(id), menu=$('menu'),dlg=$('dialog'),overlay=$('overlay'),builder=$('builder'),game=$('game')
const fmt=n=>n.toLocaleString('de-DE'),euros=v=>fmt(Math.round(v*1e6))+' €',money=v=>v.toFixed(2).replace('.',',')+' Mio. €',copy=o=>JSON.parse(JSON.stringify(o)),esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const btn=(a,t,cl='secondary',ic='')=>'<button data-a="'+a+'" class="'+cl+'">'+(ic?icon(ic):'')+t+'</button>'
const round=(a,ic,t)=>'<button data-a="'+a+'" class="round" title="'+t+'" aria-label="'+t+'">'+icon(ic)+'</button>'
const tab=(a,t,b)=>btn(a,t,'tab'+(b?' on':''))
const tag=t=>'<div class="tag"><i class="slash"></i>'+t+'</div>'
const action=(a,t,ic='play')=>btn(a,t,'primary',ic)
const select=(prop,label,values,v)=>'<label class="row"><span>'+label+'</span><select data-prop="'+prop+'">'+values.map((k,i)=>'<option value="'+i+'" '+(v===i?'selected':'')+'>'+k+'</option>').join('')+'</select></label>'
const duels=ids=>'<div class="strip">'+ids.map(i=>'<div class="stack">'+badge(teams[i])+'<strong>'+teams[i].name+'</strong></div>').join('<b class="muted">VS</b>')+'</div>'
const rating=(c,id)=>lineupRating(c,id).toFixed(1).replace('.',',')
const cameras=['TV','Nah','Weit','Seitenlinie','Hinter dem Team']
const conditions=['Flutlicht','Sonne','Regen','Abendrot']
let data={weather:0,freeBest:0,clubs:[0,1],kits:[0,0],difficulty:0,duration:1,form:0,camera:0,quality:1,shake:1,audio:1,arena:initialArena(),career:null,cup:null}
try{Object.assign(data,JSON.parse(localStorage.getItem('volley-1')||'{}'))}catch{}
const save=()=>{try{localStorage.setItem('volley-1',JSON.stringify(data))}catch{notify('Speicher gesperrt. Fortschritt gilt nur in diesem Tab.')}}
let notifyT,backFn=null,match,paused=false,view,edit,arenaView,mode='quick',side=0,picked=0,controller,slot=-1,previous,optionMode='clubs'
const notify=t=>{clearTimeout(notifyT);$('toast').textContent=t;$('toast').className='show';notifyT=setTimeout(()=>$('toast').className='',2650)}
const close=()=>{overlay.hidden=true;dlg.innerHTML='';backFn=null}
function modal(title,body,foot='',back=close,wide=false,keep=false){
 const y=keep?dlg.scrollTop:0
 dlg.className=wide?'wide':'';overlay.hidden=false;backFn=back
 dlg.innerHTML='<div class="dlgHead row"><h2>'+title+'</h2>'+round('back','close','Schließen')+'</div><div class="dlgBody">'+body+'</div>'+(foot?'<div class="dlgFoot buttons">'+foot+'</div>':'')
 dlg.scrollTop=y
}
const labels=['Karriere','Pokal','Tortraining','Stadionbau','Freistöße']
function home(){
 paused=false;match=null;edit=null;close();crowd(false);game.hidden=true;builder.hidden=true;menu.hidden=false
 menu.innerHTML='<div class="scene"></div><header><div class="logoWrap">'+brand+'<em>4</em></div><div class="tools">'+btn('help','Steuerung','help','pad')+round('audio',data.audio?'sound':'mute',data.audio?'Ton aus':'Ton an')+round('settings','gear','Einstellungen')+round('full','expand','Vollbild')+'</div></header>'+
 '<section class="hero"><div>'+'<div class="matchLabel">'+tag('Freundschaftsspiel')+btn('weather',conditions[data.weather],'weather','sky'+data.weather)+'</div>'+'<h1>Anstoss<i></i></h1><div class="duo">'+data.clubs.map((id,i)=>btn('pick:'+i,badge(teams[id])+'<span>'+teams[id].name+'</span>','')).join('<span class="versus">VS</span>')+'</div><div class="buttons">'+action('quick','Spiel starten')+btn('pick:0','Teams ändern','secondary','shirt')+'</div></div></section>'+
 '<section class="modeWrap"><div class="caps"><i class="slash"></i>Weitere Modi</div><div class="cards">'+['career','cup','pen','arena','free'].map((a,i)=>'<button class="card" data-a="'+a+'" style="--pos:'+['0 0','100% 0','0 100%','100% 100%','50% 50%'][i]+'">'+(i===0?'<span class="new">Neu</span>':icon(['case','cup','aim','arena','aim'][i]))+'<strong>'+labels[i]+'</strong></button>').join('')+'</div></section>'
}
function options(inGame=false){
 const a=select('camera','Kamera',cameras,data.camera)+select('quality','Bildauflösung',['Leistung','Automatisch','Hoch'],data.quality)+select('shake','Kamera beim Schuss',['Ruhig','Dynamisch'],data.shake)+select('audio','Stadionton',['Aus','An'],data.audio)
 const b=select('weather','Wetter & Licht',conditions,data.weather)+select('difficulty','Schwierigkeit',['Einsteiger','Profi','Legende'],data.difficulty)+select('duration','Spielzeit',['90 Sekunden','3 Minuten','5 Minuten','10 Minuten'],data.duration)+select('form','Formation',formation,data.form)
 modal('Einstellungen','<div class="rules">'+(inGame?'':b)+a+'</div><p class="small">Fortschritt und Einstellungen bleiben in diesem Browser gespeichert.</p>',btn('sources','Spieldaten')+action('back','Fertig','save'),inGame?pause:home)
}
function sources(){
 modal('Spieldaten','<p>VOLLEY ist ein unabhängiges Fußballspiel. Jeder Verein hat eine Auswahl von 20 Spielern der Saison 2025/26. Aufstellungen, Rückennummern, Stärken und Positionen sind für das Spiel angepasst. Es gibt keine Live-Aktualisierung.</p><p>Die Spielerfiguren sind frei gestaltet. Die Vereinswappen sind als lokale Bilddateien eingebunden. Die Trikots sind eigene Entwürfe nach den Farben und Mustern der Clubs. Die Vereine und Verbände sind keine Herausgeber dieses Spiels. Die Kassenstände, Baukosten und Kapazitäten sind Modellwerte. Im Spiel gelten vereinfachte Regeln ohne Abseits, Fouls und Karten.</p><p class="small">Wappen, Kader und Trikotreferenzen</p><div class="buttons">'+[['Wappenquellen','crests/sources.json'],['TFF','https://www.tff.org/default.aspx?ftxtID=48473&pageID=204'],['DFB','https://datencenter.dfb.de/competitions/bundesliga/seasons/2025-2026/teams/vfb-stuttgart'],['Arsenal','https://www.transfermarkt.com/fc-arsenal/kader/verein/11/saison_id/2025'],['Trikotarchiv','https://www.footballkitarchive.com/'],['Saisonübersichten','https://en.wikipedia.org/wiki/2025%E2%80%9326_Real_Madrid_CF_season'],['Spielfeld','https://www.theifab.com/laws/latest/the-field-of-play/'],['Tribünen','https://publications.fifa.com/es/football-stadiums-guidelines/technical-guideline/stadium-guidelines/seating-and-standing-areas/']].map(([n,u])=>'<a href="'+u+'" rel="noopener" target="_blank">'+n+'</a>').join('')+'</div>','',()=>options(!!match))
}
function help(){
 const list=[['Laufen','Stick · WASD / Pfeile · linker Stick'],['Sprint','Sprint halten · Shift · RT'],['Passen / Wechseln','Pass · J · A'],['Steilpass / Grätsche','Steil · K · Y'],['Schuss / Zweikampf','Schuss · Leertaste · B'],['Finte / Pressing','Finte · L · X'],['Lupfer','Lupfer halten · C · LB'],['Vollspann','Sprint + Schuss'],['Direktschuss','Schuss kurz vor der Annahme'],['Kamera','Kamerasymbol · V'],['Pause','P · Esc · Start']]
 modal('Steuerung','<div class="rules">'+list.map(([k,v])=>'<div class="row"><b>'+k+'</b><span>'+v+'</span></div>').join('')+'</div>'+tag('So triffst du')+'<p>In der Kamera „Hinter dem Team“ greifst du nach oben an und zielst nach links oder rechts. In den übrigen Spielkameras greifst du nach rechts an und zielst nach oben oder unten. Halte die Schusstaste bis zum grünen Bereich und lass los. Ohne Richtung wählst du automatisch die lange Ecke. Mit Sprint schießt du gerader.</p><p>Bei Freistößen tippst du ins Tor oder bewegst das Ziel mit WASD. Mit J, L und K lenkst du den Bogen nach links, geradeaus oder nach rechts. Goldene Treffer geben Extrapunkte.</p><p>Beim Elfmeter zielst du nach links oder rechts. Im Tor wählst du links, Mitte oder rechts. Auf dem Handy hast du im Querformat den besten Überblick.</p>',action('back','Verstanden','save'),match?pause:close)
}
function clubsGrid(id,choose='choose'){
 return '<div class="grid clubs">'+teams.map(t=>btn(choose+':'+t.id,badge(t)+'<span>'+t.name+'</span>','cell'+(id===t.id?' on':''))).join('')+'</div>'
}
function chooseTeams(){
 let id=data.clubs[side],t=teams[id]
 const practice=mode==='pen'||mode==='rush'
 const title=mode==='rush'?'Torjagd':'Elfmeterschießen'
 const intro=practice?'<div class="tabs">'+tab('shootout','Elfmeter',mode==='pen')+tab('rush','Torjagd',mode==='rush')+'</div><p>'+(mode==='pen'?'Fünf Versuche pro Team. Du schießt und hältst abwechselnd.':'Zehn Chancen, je fünf Sekunden. Distanz, Präzision und Treffer in Serie bringen Extrapunkte. Dein Rekord liegt bei '+fmt(data.record||0)+' Punkten.')+'</p>':''
 modal(practice?'Tortraining':'Teams wählen',intro+'<div class="tabs">'+data.clubs.map((n,j)=>tab('side:'+j,badge(teams[n])+(j?'Gegner':'Dein Team'),side===j)).join('')+btn('swap','Tauschen','tab')+'</div><div class="row clubActions"><h3>'+t.name+'</h3><div class="tabs">'+btn('studio','Trikot in 3D','tab','shirt')+btn('roster:'+id,'Kader','tab')+'</div></div><div class="grid2">'+t.kits.map((k,i)=>btn('kit:'+i,jersey(k,t)+(i?'Auswärts':'Heim'),'cell'+(data.kits[side]===i?' on':''))).join('')+'</div>'+clubsGrid(id),btn('donepick','Übernehmen')+action('start',practice?title+' starten':'Anpfiff'),home,true,true)
}
function pickClub(type){
 mode=type;picked=data.clubs[0];clubSetup()
}
function clubSetup(){
 const career=mode==='career'
 modal(career?'Neue Karriere':'Pokalturnier',tag('Wähle deinen Verein')+'<p>'+(career?'30 Ligaspiele und ein Vereinspokal. Verhandle Transfers, entwickle Talente und plane deine Taktik. Die Karriere wird in diesem Browser gespeichert.':'16 Teams, vier Siege bis zum Pokal. Bei Gleichstand entscheidet das Elfmeterschießen.')+'</p>'+clubsGrid(picked,'pickClub'),action('newgame',career?'Karriere starten':'Pokal starten'),close,true,true)
}
function roster(id,career=false){
 const players=career?data.career.players[id]:teams[id].players
 const cards=(a,b)=>'<div class="grid2">'+players.slice(a,b).map((p,i)=>btn((career?'slot:':'noop:')+(i+a),'<b class="accent">'+p.n+'</b> <span>'+p.name+'<small>'+roles[a+i]+' · Stärke '+p.r+'</small></span>','cell'+(slot===a+i?' on':''))).join('')+'</div>'
 let content=career?'<p>Wähle zwei Spieler zum Tauschen. Torhüter können nur mit Torhütern tauschen. Deine Startelf und die Unterstützung zu Hause beeinflussen auch simulierte Spiele.</p>'+select('lineup','Formation',formation,data.career.form):''
 modal(teams[id].name,content+tag(career?'Startelf · Stärke '+rating(data.career,id):'Startelf')+cards(0,11)+tag('Bank')+cards(11,20),career&&slot!==-1?btn('train','Training +1 · 0,5 Mio. €')+btn('transfer','Transfermarkt'):action('back','Fertig','save'),career?careerHub:chooseTeams,true,career&&slot!==-1)
}
function careerHub(){manager.open()}
function newCup(){
 const arr=teams.map(t=>t.id).filter(i=>i!==picked)
 for(let i=arr.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
 data.cup={ids:[picked,...arr],log:[],out:false};save();cupHub()
}
function cupHub(){
 const c=data.cup,win=c.ids.length===1,done=win||c.out
 let body=tag(win?'Pokalsieger':c.out?'Ausgeschieden':({16:'Achtelfinale',8:'Viertelfinale',4:'Halbfinale',2:'Finale'})[c.ids.length])
 body+=done?'<div class="inset align">'+badge(teams[c.ids[0]])+'<h2>'+teams[c.ids[0]].name+'</h2></div>':duels(c.ids.slice(0,2))
 body+='<div class="rules">'+c.log.map(t=>'<div class="row">'+t+'</div>').join('')+'</div>'
 if(!done&&c.ids.length>2)body+=tag('Weitere Partien')+'<div class="rules">'+c.ids.map((id,i)=>i%2||i===0?'':'<div class="row"><b>'+teams[id].name+'</b><span>'+teams[c.ids[i+1]].name+'</span></div>').join('')+'</div>'
 modal('Pokal',body,btn('resetCup','Neues Turnier')+(done?'':action('cupplay','Spielen')),home)
}
function cupAdvance(result,extra){
 let c=data.cup,[p,q]=c.ids,w=result[0]>result[1]
 c.log.push(teams[p].code+' '+result.join(' : ')+' '+teams[q].code+(extra?' i. E.':''))
 if(!w)c.out=true
 else{
  let next=[p];for(let j=2;j<c.ids.length;j+=2){
    let [a,b]=c.ids.slice(j,j+2),[x,y]=simulate(a,b);next.push(x===y?(Math.random()<.5?a:b):x>y?a:b)
  }
  c.ids=next
 }
 save()
}
const sections=['Nord','Ost','Süd','West']
function build(career=false){
 close();menu.hidden=true;builder.hidden=false
 edit={a:copy(career?data.career.arena:data.arena),career,tab:0,i:0,yaw:.43,elev:.67,zoom:1,roof:true,level:0,pos:63,seatView:false,tilt:0}
 arenaView??=new View($('model'));plan()
}
const range=(key,label,val,lo,hi,unit='')=>'<label class="stack"><div class="row"><span>'+label+'</span><b class="accent" id="v'+key+'">'+val+unit+'</b></div><input aria-label="'+label+'" type="range" min="'+lo+'" max="'+hi+'" data-range="'+key+'" data-unit="'+unit+'" value="'+val+'"></label>'
function plan(){
 const e=edit,a=e.a,s=a.stands[e.i],i=e.i
 let options=''
 if(!e.tab){
  options='<div class="tabs sections">'+sections.map((name,j)=>tab('sect:'+j,name,j===i)).join('')+'</div><div class="row"><h3>'+sections[i]+'tribüne</h3><span id="standSeats"></span></div>'+range('price','Ticketpreis',ticket(s),10,90,' €')+'<div id="demand"></div>'+range('tiers','Ränge',s.tiers,1,3)+range('rows','Reihen · 1. Rang',s.rows,8,36)+(s.tiers>=2?range('rows2','Reihen · 2. Rang',s.rows2??s.rows,8,36):'')+(s.tiers>=3?range('rows3','Reihen · 3. Rang',s.rows3??s.rows,8,36):'')+range('slope','Steigung',s.slope,19,35,'°')+range('width','Platzbreite',s.width,46,60,' cm')+select('seat','Plätze',['Sitzplätze','Stehbereich','Komfort'],s.seat)+select('boxes','Logenebenen',['Keine','Eine','Zwei'].slice(0,s.tiers+1),s.boxes)+select('roof','Überdachung',['Offen','Teildach','Kragdach','Membrandach'],s.roof)+select('flags','Fanfahnen',['Aus','An'],s.flags||0)+'<label class="stack">Schriftzug im 1. Rang<input type="text" maxlength="14" placeholder="z. B. VOLLEY" id="lettering" value="'+esc(s.lettering||'')+'"></label><label class="row"><span>Schriftfarbe</span><input type="color" value="'+(s.ink||'#ffffff')+'" id="ink"></label>'+select('pattern','Sitzmuster',['Einfarbig','Querstreifen','Längsstreifen'],s.pattern)+'<label class="row"><span>Sitzfarbe</span><input type="color" value="'+s.color+'" id="seatColor"></label>'+btn('copy','Auf alle Tribünen übertragen','tab')
 }else if(e.tab===1){
  options='<label class="stack">Stadionname<input id="arenaName" type="text" maxlength="32" value="'+esc(a.name)+'"></label>'+select('corners','Eckausbau',['Offen','Diagonal','Rund'],a.corners)+select('facade','Fassade',['Beton','Stahl & Glas','Diagonalrippen'],a.facade)+select('lights','Flutlicht',['Masten','Dachleuchten','Kombiniert'],a.lights-1)+select('screen','Videowände',['Keine','Kompakt','Groß'],a.screen)+select('pitch','Rasen',['Einfarbig','Streifen','Schachbrett'],a.pitch)+tag('Vorlage laden')+'<div class="tabs">'+['Sportpark','Arena','Metropole'].map((n,i)=>tab('preset:'+i,n,false)).join('')+'</div>'
 }else options='<div id="calc"></div><p class="small">Ticketpreise gelten je Tribüne. Die Nachfrage hängt von Gegner, Form, Platzart und Wetterschutz ab. Logenplätze kosten 210 €. Nur Heimspiele bringen Ticketeinnahmen. Alle Beträge sind Modellwerte.</p>'
 if(e.seatView&&e.tab===0){
   options=options.replace('<div class="row"><h3>', '<div class="inset">'+select('level','Sitzprobe',['1. Rang','2. Rang','3. Rang'].slice(0,s.tiers),e.level)+range('pos','Reihe im Rang',e.pos,1,100,'%')+'<span class="small" id="rowView"></span></div><div class="row"><h3>')
  }
 $('planner').innerHTML='<div class="row"><h2>Stadionbau</h2>'+round('exitbuild','close','Verlassen')+'</div><div class="tabs">'+['Tribünen','Arena','Finanzen'].map((n,j)=>tab('buildtab:'+j,n,j===e.tab)).join('')+'</div><div id="options" class="stack">'+options+'</div><div class="stack final"><div class="row small" id="summary"></div>'+action('savebuild',e.career?'Bau beauftragen':'Stadion speichern','save')+'</div>'
 $('viewTools').innerHTML=round('minus','minus','Verkleinern')+round('plus','plus','Vergrößern')+round('default','reset','Ansicht zurücksetzen')+btn('seatView',e.seatView?'Übersicht':'Sitzprobe','tab')+(e.seatView?'':btn('roofVis',e.roof?'Dach ausblenden':'Dach zeigen','tab'))
 recalc()
}
function drawBuild(){
 const e=edit;if(!e)return
 if(e.seatView){e.level=Math.min(e.a.stands[e.i].tiers-1,e.level);arenaView.seat(e.i,e.level,e.pos/100,e.tilt,e.zoom);if($('rowView')){let lev=arenaView.info.sections[e.i].levels[e.level];$('rowView').textContent='Reihe '+Math.ceil(lev.rows*e.pos/100)+' von '+lev.rows+' · Augenhöhe '+(lev.height+lev.h*e.pos/100+1.23).toFixed(1).replace('.',',')+' m'}return}
 arenaView.arena(e.yaw,e.elev,e.zoom,e.roof,e.tab===0?e.i:-1)
}
function fillBar(b){
 const pct=Math.round(b.fill*100)
 return '<div class="meter"><i style="width:'+pct+'%"></i></div><div class="row small"><span>'+fmt(b.attend)+' Fans · '+pct+' %</span><b>'+euros(b.revenue-b.expenses)+'</b></div>'
}
function recalc(){
 let e=edit,a=e.a,z=cost(a),se=z.sections[e.i],c=e.career?data.career:null
 const next=c?c.week+(homeWeek(c)?0:1):0,forecast=gate(a,c,data.weather,next),b=forecast.blocks[e.i]
 const heading=c&&next<c.fixtures.length?'Heimspiel · Tag '+(next+1):'Prognose'
 e.fee=e.career?Math.max(0,z.value-cost(c.arena).value):z.value
 $('indicators').innerHTML='<strong>'+fmt(z.capacity)+' Plätze</strong><small>'+fmt(z.vip)+' VIP · '+euros(forecast.net)+' netto pro Heimspiel</small>'
 if($('standSeats'))$('standSeats').textContent=fmt(se.seats)+' Plätze'
 if($('demand'))$('demand').innerHTML=fillBar(b)
 if($('calc'))$('calc').innerHTML='<div class="rules">'+tag(heading+' · '+conditions[data.weather])+[['Modellwert',money(z.value)],['Kapazität',fmt(z.capacity)],['Logenplätze',fmt(z.vip)],['Fans erwartet',fmt(forecast.attend)],['Tickets & Logen',euros(forecast.revenue)],['Betriebskosten',euros(forecast.expenses)],['Netto',euros(forecast.net)]].map(([n,v])=>'<div class="row"><b>'+n+'</b><span>'+v+'</span></div>').join('')+'</div><div class="blocks">'+sections.map((n,i)=>'<div><div class="row"><b>'+n+' · '+forecast.blocks[i].price+' €</b><span class="small">'+fmt(z.sections[i].seats)+' Plätze · '+Math.round(z.sections[i].height)+' m</span></div>'+fillBar(forecast.blocks[i])+'</div>').join('')+'</div>'
 $('summary').innerHTML=e.career?'<span>Budget '+money(c.balance)+'</span><b class="accent">Bau '+money(e.fee)+'</b>':'<span>Freier Bau</span><b>Wert '+money(e.fee)+'</b>'
 arenaView.prepare(a,true,e.seatView?forecast:null);arenaView.weather=e.seatView?data.weather:0;drawBuild()
}
function leaveBuild(commit){
 let e=edit
 if(commit){
  e.a.name=e.a.name.trim()||'Volley Arena'
  if(e.career){
   if(e.fee>0&&data.career.balance<e.fee)return notify('Dein Budget reicht noch nicht aus.')
   C.finance(data.career,'Stadionausbau',-e.fee,'Infrastruktur');data.career.arena=e.a
  }else data.arena=e.a
  save();notify('Arena gespeichert')
 }
 home();if(e.career)careerHub()
}
const model=$('model')
let drag
model.onpointerdown=e=>{drag=[e.clientX,e.clientY];model.setPointerCapture(e.pointerId)}
model.onpointermove=e=>{if(!drag||!edit)return;if(edit.seatView)edit.tilt=clamp(edit.tilt-(e.clientY-drag[1])*.003,-.27,.35);edit.yaw-=(e.clientX-drag[0])*.009;edit.elev=clamp(edit.elev+(e.clientY-drag[1])*.006,.15,1.52);drag=[e.clientX,e.clientY];drawBuild()}
model.onpointerup=model.onpointercancel=()=>drag=null
model.onwheel=e=>{e.preventDefault();edit.zoom=clamp(edit.zoom-e.deltaY*.001,.64,2);drawBuild()}
window.addEventListener('resize',()=>{if(edit)drawBuild()})
document.addEventListener('input',e=>{
 let t=e.target,v=t.dataset.range
 if(t.id==='lettering'||t.id==='ink'){edit.a.stands[edit.i][t.id]=t.value;recalc()}
 if(t.id==='seatColor'){edit.a.stands[edit.i].color=t.value;recalc()}
 if(t.id==='arenaName'){edit.a.name=t.value;recalc()}
 if(v){
  if(v==='pos'){edit.pos=+t.value;$('vpos').textContent=t.value+'%';drawBuild();return}
  let s=edit.a.stands[edit.i];if(v==='rows'){s.rows2??=s.rows;s.rows3??=s.rows} s[v]=+t.value;$('v'+v).textContent=t.value+t.dataset.unit
  s.boxes=Math.min(s.boxes,s.tiers);recalc()
 }
})
document.addEventListener('change',e=>{
 let t=e.target,k=t.dataset.prop,n=+t.value
 if(t.dataset.range==='tiers'){edit.level=Math.min(edit.level,edit.a.stands[edit.i].tiers-1);plan();return}
 if(k==='level'){edit.level=n;drawBuild();return}
 if(k==='matchForm'){match.o.form=n;return}
 if(!k)return
 if(edit){
  let target=['seat','boxes','roof','pattern','flags'].includes(k)?edit.a.stands[edit.i]:edit.a
  target[k]=n+(k==='lights'?1:0)
  if(k==='seat'&&target.price==null){$('vprice').textContent=ticket(target)+' €';document.querySelector('[data-range=price]').value=ticket(target)}
  recalc()
 }
 else{if(k==='lineup')data.career.form=n;else data[k]=n;save();if(k==='camera'&&match)view.init=true}
})
let ac,sample,ambient,noise
function soundInit(){
 try{
 if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)()
  fetch('stadion.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(buff=>{sample=buff;if(match&&!paused)crowd(true)}).catch(()=>{})
  noise=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate);let v=noise.getChannelData(0);for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1
 }
 if(ac.state==='suspended')ac.resume()
 }catch{}
}
function crowd(play){
 if(ambient){ambient.stop();ambient=null}
 if(!play||!data.audio||!ac||!sample)return
 ambient=ac.createBufferSource();ambient.buffer=sample;ambient.loop=true;ambient.loopStart=2.2;ambient.loopEnd=8.5
 let g=ac.createGain();g.gain.value=.06+.13*(match?.attendance?.fill??1);ambient.connect(g).connect(ac.destination);ambient.start(0,2.2)
}
function fx(what){
 if(!ac||!data.audio)return
 let now=ac.currentTime
 const tone=(hz,to,v,d,delay=0,raw=false)=>{
  let n=raw?ac.createBufferSource():ac.createOscillator(),g=ac.createGain(),t=now+delay
  if(raw)n.buffer=noise;else{n.frequency.setValueAtTime(hz,t);n.frequency.exponentialRampToValueAtTime(to,t+d)}
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(g).connect(ac.destination);n.start(t);n.stop(t+d)
 }
 if(what==='goal'&&sample){let b=ac.createBufferSource();b.buffer=sample;let g=ac.createGain();g.gain.setValueAtTime(.9,now);g.gain.exponentialRampToValueAtTime(.001,now+4.4);b.connect(g).connect(ac.destination);b.start(0,.15,4.4)}
 else if(what==='whistle'){tone(2360,2820,.048,.39);tone(2480,2920,.04,.32)}
 else if(what==='post'){tone(960,785,.18,.48);tone(355,340,.15,.25)}
 else if(what==='ui')tone(450,288,.052,.082)
 else{tone(159,42,what==='pass'?.24:.58,.24);tone(0,0,.13,.099,0,true);if(what==='boom')tone(91,31,.45,.54,.04)}
}
let frameRequest
function start(kind,leadIn=null){
 cancelAnimationFrame(frameRequest)
 mode=kind
 const career=kind==='career'?data.career:null,ev=career?C.event(career):null,ids=career?ev.pair:kind==='cup'?data.cup.ids.slice(0,2):data.clubs
 const away=career&&!ev.home
 const kits=ids.map((n,i)=>teams[n].kits[career?(away?1-i:i):kind==='cup'?0:data.kits[i]])
 const similar=(k,l)=>[0,2,4].reduce((sum,j)=>sum+Math.abs(parseInt(k[0].slice(1+j,3+j),16)-parseInt(l[0].slice(1+j,3+j),16)),0)<112
 if(similar(...kits)){const change=away?0:1,t=teams[ids[change]].kits.find(k=>!similar(k,kits[1-change]));if(t)kits[change]=t}
 close();menu.hidden=true;game.hidden=false
 const arena=career?ev.venue:data.arena
 const crowdInfo=gate(arena,away?null:career,data.weather,career?.week||0,ids[1])
 view??=new View($('field'));view.prepare(arena,false,crowdInfo,ids)
 const o={mode:kind,weather:data.weather,clubs:ids,kits,form:career?career.form:data.form,players:career?.players,duration:[90,180,300,600][data.duration],difficulty:data.difficulty}
 if(career)Object.assign(o,C.entry(career),{leadIn})
 match=new Match(o,fx);match.attendance=crowdInfo;paused=false;resetInput();crowd(true)
 $('hud').innerHTML='<div class="board"><b id="min"></b><span style="border-color:'+kits[0][0]+'">'+badge(teams[ids[0]])+teams[ids[0]].code+'</span><strong id="score"></strong><span style="border-color:'+kits[1][0]+'">'+teams[ids[1]].code+badge(teams[ids[1]])+'</span></div><div id="hudTools">'+round('cam','cam','Kamera wechseln')+round('pause','pause','Pause')+'</div><div id="notice"></div><div id="banner"></div><div id="power"><span id="bar"></span></div><div id="active"></div><canvas id="map" width="300" height="180"></canvas><div id="penInfo"></div>'
 $('hudTools').querySelector('[data-a=cam]').hidden=!!match.pen||!!match.free
 game.classList.toggle('freeMode',!!match.free)
 if(match.free)$('hud').insertAdjacentHTML('beforeend','<div id="freeTop"></div><div id="freeTips"></div>')
 else $('hud').insertAdjacentHTML('beforeend','<div id="shotLabel"></div>')
 controlsState='';keyHint='';paintHUD()
 previous=performance.now();frameRequest=requestAnimationFrame(frame)
}
function pause(){
 if(!match)return
 if(match.phase==='end')return
 paused=true;resetInput();crowd(false)
 const drill=match.free||match.rush
 const header=drill?tag((match.free?'Freistöße':'Torjagd')+' · '+drill.turn+' / '+(match.free?'8':'10'))+'<h2>'+fmt(drill.points)+' Punkte</h2><p>'+match.score[0]+' '+(match.score[0]===1?'Tor':'Tore')+' · Längste Serie '+drill.best+'</p>':duels(match.o.clubs)+'<div class="strip"><span class="scoreline">'+(match.pen?.score||match.score).join(' : ')+'</span></div>'
 modal('Pause',header+'<div class="grid2">'+btn('resume','Weiter','primary','play')+btn('help','Steuerung','secondary','pad')+btn('settings','Optionen','secondary','gear')+btn('exit','Verlassen','secondary','home')+'</div>'+(!match.free&&!match.pen&&!match.rush?btn('sub','Taktik & Wechsel','secondary','shirt'):''),'',resume)
}
function substitution(i=-1){
 const m=match
 let list=i<0?m.ps.slice(0,11).map(p=>p.pl):m.bench
 let out=i>=0?m.ps[i].pl:null
 let text=select('matchForm','Formation im Spiel',formation,m.o.form)+tag(i<0?'Spieler auswählen':'Ersatz für '+out.name)
 text+='<p class="small">'+m.changes+' von 5 Wechseln · Gilt nur für dieses Spiel</p><div class="grid2">'
 text+=list.map((p,j)=>!p||p.out||out&&((out.role==='TW')!==(p.role==='TW'))?'':btn(i<0?'sub:'+j:'bring:'+i+':'+j,'<b class="accent">'+p.n+'</b> <span>'+p.name+'<small>'+p.role+' · Stärke '+p.r+(i<0?' · '+Math.round(m.ps[j].energy*100)+' % Energie':'')+'</small></span>','cell')).join('')
 text+='</div>'
 modal('Taktik & Wechsel',text,btn('back',i<0?'Fertig':'Zurück'),i<0?pause:()=>substitution(),true)
}
function resume(){close();paused=false;previous=performance.now();crowd(true)}
function exitMatch(){
 home();if(mode==='career')careerHub();else if(mode==='cup')cupHub()
}
function result(){
 paused=true;crowd(false)
 if(match.free){
  const f=match.free,newBest=f.points>data.freeBest
  if(newBest){data.freeBest=f.points;save()}
  modal('Freistöße',tag(newBest?'Neuer Rekord':'Ergebnis')+'<h2>'+fmt(f.points)+' Punkte</h2><p>'+match.score[0]+' Tore aus 8 Versuchen · '+f.log.filter(q=>q.bonus).length+' goldene Treffer · Rekord '+fmt(data.freeBest)+'</p><div class="rules">'+f.log.map((b,i)=>'<div class="row"><b>'+(i+1)+'. '+(b.bonus?'Volltreffer':({wall:'Mauer',goal:'Tor',save:'Gehalten',post:'Aluminium',miss:'Vorbei'})[b.kind])+'</b><span>'+b.speed+' km/h · '+b.gain+' Pkt.</span></div>').join('')+'</div>',btn('exit','Menü')+action('again','Noch einmal','reset'),exitMatch)
  return
 }
 if(match.rush){
  const r=match.rush,newBest=r.points>(data.record||0)
  if(newBest){data.record=r.points;save()}
  modal('Torjagd',tag(newBest?'Neuer Rekord':'Dein Ergebnis')+'<h2>'+fmt(r.points)+' Punkte</h2><p>'+match.score[0]+' von 10 Chancen verwandelt · Längste Serie '+r.best+' · Rekord '+fmt(data.record||0)+'</p>',btn('exit','Menü')+action('again','Noch einmal','reset'),exitMatch)
  return
 }
 const m=match,res=m.pen?.score||m.score,s=m.stats,win=res[0]>res[1],tied=res[0]===res[1]
 if(mode==='career'){C.complete(data.career,m.score,data.weather,m);save()}
 if(mode==='cup')cupAdvance(res,!!m.pen)
 let total=s[0][2]+s[1][2],percentage=Math.round(s[0][2]*100/total)
 let text=duels(m.o.clubs)+'<div class="strip"><span class="scoreline">'+res.join(' : ')+(m.pen?' i. E.':'')+'</span></div>'
 if(total)text+=['Torschüsse','Pässe','Ballbesitz'].map((n,i)=>'<div class="row"><b>'+(i===2?percentage+' %':s[0][i])+'</b><span class="muted">'+n+'</span><b>'+(i===2?100-percentage+' %':s[1][i])+'</b></div>').join('')
 if(m.goals.length)text+='<div class="rules">'+m.goals.map(g=>'<div class="row"><b>'+g.minute+'′ &nbsp; '+g.scorer+'</b><span>'+teams[m.o.clubs[g.team]].code+' · '+g.kind+(g.speed?' · '+g.speed+' km/h':'')+'</span></div>').join('')+'</div>'
 if(mode==='career'){
  const r=data.career.office.reports.at(-1)
  text+='<div class="inset">'+r.title+' · '+(r.home?fmt(r.attend)+' Fans':'Auswärtsspiel')+'<b>Gesamt '+money(r.cash)+'</b></div>'
 }
 modal(mode==='cup'&&data.cup.ids.length===1?'Pokalsieg!':tied?'Unentschieden':win?'Sieg!':'Niederlage',text,['quick','pen'].includes(mode)?btn('exit','Menü')+action('again','Revanche','reset'):action('exit','Weiter','save'),exitMatch)
}
let controlsState='',keyHint='',keys=new Set(),stick={x:0,y:0},sprinting=false,padState=[]
function resetInput(){keys.clear();stick={x:0,y:0};sprinting=false;if(match){match.charging=false;match.heldAt=null;match.power=0};if($('knob'))$('knob').style.transform='none'}
function getInput(){
 let x=stick.x,y=stick.y,sprint=sprinting||keys.has('ShiftLeft')||keys.has('ShiftRight')
 if(keys.has('KeyA')||keys.has('ArrowLeft'))x=-1
 if(keys.has('KeyD')||keys.has('ArrowRight'))x=1
 if(keys.has('KeyW')||keys.has('ArrowUp'))y=-1
 if(keys.has('KeyS')||keys.has('ArrowDown'))y=1
 try{
 let pad=Array.from(navigator.getGamepads?.()||[]).find(Boolean)
 if(pad){
  if(Math.abs(pad.axes[0])>.15)x=pad.axes[0]
  if(Math.abs(pad.axes[1])>.15)y=pad.axes[1]
  sprint||=pad.buttons[7]?.pressed
  const actions=['pass','shoot','skill','through','chip']
  pad.buttons.forEach((v,i)=>{if(v.pressed&&!padState[i]){if(i===9)paused?resume():pause();else if(!paused&&actions[i])match.buttonDown(actions[i],performance.now())}if(!v.pressed&&padState[i]&&(i===1||i===4)&&!paused)match.buttonUp(performance.now());padState[i]=v.pressed})
 }
 }catch{}
 if(match&&data.camera===4&&!match.pen&&!match.free)return {x:-y,y:x,sprint}
 return {x,y,sprint}
}
function nextCamera(){
 if(!match||match.pen||match.free||paused)return
 data.camera=(data.camera+1)%cameras.length;save();view.init=true;match.cue(cameras[data.camera])
}
const binding={KeyC:'chip',KeyJ:'pass',KeyK:'through',KeyL:'skill',Space:'shoot'}
window.addEventListener('keydown',e=>{
 if(e.repeat||e.target.tagName==='INPUT')return
 if(e.code==='Escape'){if(!overlay.hidden)backFn?.();else if(match)pause();else if(edit)leaveBuild(false);return}
 if(!match||match.phase==='end')return
 if(e.code==='KeyV'){nextCamera();return}
 if(e.code==='KeyP'){paused?resume():pause();return}
 if(paused)return
 e.preventDefault();keys.add(e.code);match.input=getInput()
 const a=binding[e.code];if(a)match.buttonDown(a,e.timeStamp)
})
window.addEventListener('keyup',e=>{keys.delete(e.code);if((e.code==='Space'||e.code==='KeyC')&&match&&!paused)match.buttonUp(e.timeStamp)})
window.addEventListener('blur',()=>{if(match&&!paused)pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&match&&!paused)pause()})
function controls(type){
 controlsState=type;const el=$('controls')
 const touch=(a,t)=>'<button data-hold="'+a+'" class="touch '+a+'">'+t+'</button>'
 if(type==='free'){
  el.innerHTML='<div id="bends"><small>Effet</small><div>'+['Links','Gerade','Rechts'].map((l,i)=>btn('bend:'+i,l,'bend')).join('')+'</div></div><div class="freeShoot">'+touch('shoot','Schuss')+'</div>'
  return
 }
 if(type==='skip'){el.innerHTML=btn('skip','Überspringen','tab skip');return}
 if(type==='keeper'){el.innerHTML='<div class="dives">'+touch('pass','Links')+touch('shoot','Mitte')+touch('through','Rechts')+'</div>';return}
 el.innerHTML='<div id="stick"><div id="knob"></div></div><div id="actions">'+touch('shoot',type==='def'?'Tackling':'Schuss')+(type==='pen'?match.rush?touch('chip','Lupfer'):'':touch('pass',type==='def'?'Wechsel':'Pass')+touch('through',type==='def'?'Grätsche':'Steil')+touch('sprint','Sprint')+touch('skill',type==='def'?'Druck':'Finte')+touch('chip','Lupfer'))+'</div>'
 const joy=$('stick')
 function move(e){const r=joy.getBoundingClientRect(),rx=(e.clientX-r.left-r.width/2)/r.width*2,ry=(e.clientY-r.top-r.height/2)/r.height*2,l=Math.max(1,Math.hypot(rx,ry));stick.x=rx/l;stick.y=ry/l;$('knob').style.transform='translate('+stick.x*r.width*.34+'px,'+stick.y*r.height*.34+'px)'}
 joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);move(e)}
 joy.onpointermove=e=>{if(joy.hasPointerCapture(e.pointerId))move(e)}
 joy.onlostpointercapture=()=>{stick={x:0,y:0};if($('knob'))$('knob').style.transform='none'}
}
$('controls').addEventListener('pointerdown',e=>{
 let t=e.target.closest('[data-hold]');if(!t||paused)return
 e.preventDefault();const a=t.dataset.hold;t.setPointerCapture(e.pointerId)
 match.input=getInput()
 if(a==='sprint')sprinting=true;else match.buttonDown(a,e.timeStamp)
 const done=ev=>{
  if(ev.pointerId!==e.pointerId)return
  t.onpointerup=t.onpointercancel=t.onlostpointercapture=null
  if(a==='sprint')sprinting=false
  if((a==='shoot'||a==='chip')&&match&&!paused)match.buttonUp(ev.timeStamp)
 }
 t.onpointerup=t.onpointercancel=t.onlostpointercapture=done
})
const pitch=$('field')
function pointTarget(e){
 if(!match?.free||match.phase!=='set'||paused||!view.P)return
 const b=pitch.getBoundingClientRect()
 aimAt(match.free,view.P,e.clientX-b.left,e.clientY-b.top)
}
pitch.onpointerdown=e=>{if(match?.free){pitch.setPointerCapture(e.pointerId);pointTarget(e)}}
pitch.onpointermove=e=>{if(pitch.hasPointerCapture(e.pointerId))pointTarget(e)}
function freeHUD(m){
 const f=m.free
 if(controlsState!=='free'){controls('free');$('map').hidden=$('active').hidden=true}
 const e=document.querySelector('.board')
 const content=badge(teams[m.o.clubs[0]])+'<b>'+f.turn+' / 8</b><span>'+f.dist+' m</span><strong>'+fmt(f.points)+' Pkt.</strong>'
 if(e.dataset.score!==content){e.innerHTML=content;e.dataset.score=content}
 if($('bends').dataset.value!==String(f.bend)){
  $('bends').dataset.value=f.bend;document.querySelectorAll('.bend').forEach((b,i)=>b.classList.toggle('on',i===1+f.bend))
 }
 const set=m.phase==='set'
 $('controls').style.visibility=set?'visible':'hidden'
 $('power').hidden=!set;$('bar').style.width=m.power*100+'%'
 $('bar').style.background=m.power>.82?'#ff6043':m.power>=.57?'#68ff93':'#ffc451'
 const message=m.phase==='verdict'?f.result:''
 if(keyHint!==message){keyHint=message;$('banner').innerHTML=message?'<strong>'+message+'</strong><span>'+f.shot.speed+' km/h · +'+fmt(f.gain)+' Punkte</span>':''}
 setText('freeTop',f.shooter.pl.name+' · '+m.score[0]+' '+(m.score[0]===1?'Tor':'Tore'))
 setText('freeTips',set?(m.charging?'Im grünen Bereich loslassen':(f.turn===1?'Zielen · Effet wählen · Schuss halten':'Goldenes Ziel · +250 Punkte')):'')
}
function setText(id,t){const e=$(id);if(e.textContent!==t)e.textContent=t}
function paintHUD(){
 const m=match,p=m.pen,skip=m.phase==='goal'||m.phase==='replay',def=m.owner?.team===1
 if(m.free){freeHUD(m);return}
 $('controls').style.visibility='visible'
 game.classList.toggle('defending',def)
 setText('shotLabel',m.charging&&!p?m.windup:'')
 const type=skip?'skip':p?p.side?'keeper':'pen':m.rush?'pen':def?'def':'attack'
 if(type!==controlsState){
  if((type==='def'&&controlsState==='attack')||(type==='attack'&&controlsState==='def')){
   const names=def?['Tackling','Wechsel','Grätsche','Druck']:['Schuss','Pass','Steil','Finte']
   ;['shoot','pass','through','skill'].forEach((a,i)=>document.querySelector('[data-hold='+a+']').textContent=names[i]);controlsState=type
  }else{resetInput();controls(type)}
 }
 if(m.rush){
  const e=document.querySelector('.board')
  let str=badge(teams[m.o.clubs[0]])+'<b>'+m.rush.turn+' / 10</b><span>'+fmt(m.rush.points)+' Pkt.</span><strong>'+Math.max(0,m.rush.time).toFixed(1)+' s</strong>'
  if(e.dataset.score!==str){e.innerHTML=str;e.dataset.score=str}
 }else{setText('min',p?'11 M':Math.min(90,Math.floor(m.clock))+'′')
 setText('score',(p?.score||m.score).join(' : '))}
 setText('notice',skip||p?'':!isFinite(m.hold)&&!m.rush?(m.o.fixture?m.o.fixture+(m.o.leadIn?' · Schlussphase':'')+'\n':'')+(matchMedia('(pointer:coarse),(max-width:960px)').matches?'Stick bewegen':'WASD zum Starten')+(data.camera===4?' · Angriff nach oben':' · Angriff nach rechts'):m.hintTime>0?m.hint:'')
 $('power').hidden=!m.charging;$('bar').style.width=m.power*100+'%';$('bar').style.background=m.power>.82?'#ff6043':m.power>=.57?'#68ff93':'#ffc451'
 const hero=m.phase==='goal'&&m.goalTime>=.61&&m.scorer?.team===m.goalSide
 const message=hero?m.scorer.pl.name:skip?(m.phase==='goal'?'TOR!':'Wiederholung'):m.phase==='result'?p.result:''
 if(keyHint!==message){
  keyHint=message
  const banner=$('banner'),team=m.phase==='goal'?teams[m.o.clubs[m.goalSide]]:null
  banner.className=hero?'scorer':m.phase==='replay'?'replay':''
  if(hero){
   const detail=m.goalDetail.split('  ·  ').slice(1).join('  ·  ')||team.name
   banner.innerHTML=badge(team)+'<strong>'+m.scorer.pl.n+' &nbsp;'+message+'</strong><span>'+detail+'</span>'
  }else banner.innerHTML=message?(team?badge(team):'')+'<strong>'+message+'</strong><span>'+(skip?m.goalDetail:p.kicker.pl.name)+'</span>':''
 }
 $('active').hidden=$('map').hidden=!!p||skip||!!m.rush
 if(p){
  $('hudTools').querySelector('[data-a=cam]').hidden=true
  const str=p.record.map(q=>q.map(v=>v?'●':'×').join(' ')).join('   |   ')
  setText('penInfo',(p.side?'Du hältst · Ecke wählen':'Du schießt · '+p.kicker.pl.name+' · Links / rechts zielen')+(p.turn?'    '+str:''))
 }else if(!skip&&!m.rush){
  let a=m.selected
  if($('active').dataset.n!==a.pl.name){
   $('active').dataset.n=a.pl.name;$('active').innerHTML=badge(teams[m.o.clubs[0]])+'<b>'+a.pl.n+'</b> '+a.pl.name+'<div><i id="energy"></i></div>'
  }
  $('energy').style.width=a.energy*100+'%'
  const map=$('map'),vertical=data.camera===4
  if(map.width!==(vertical?180:300)){map.width=vertical?180:300;map.height=vertical?300:180;map.classList.toggle('endView',vertical)}
  const r=map.getContext('2d')
  r.setTransform(1,0,0,1,0,0);r.clearRect(0,0,map.width,map.height)
  if(vertical)r.setTransform(0,-1,1,0,0,300)
  r.strokeStyle='#fafafa99';r.lineWidth=2;r.strokeRect(3,3,294,174);r.strokeRect(150,3,.1,174);r.strokeRect(3,43,41,94);r.strokeRect(256,43,41,94);r.beginPath();r.arc(150,90,25,0,Math.PI*2);r.stroke()
  for(let pl of [...m.ps,m.ball]){r.fillStyle=pl===m.ball?'#ff712a':pl.team?'#ffd633':'white';r.beginPath();r.arc(150+pl.x*2.7,90+pl.y*2.51,pl===a||pl===m.ball?7:4,0,Math.PI*2);r.fill()}
 }
}
function frame(now){
 if(!match||match.phase==='end')return
 const dt=clamp((now-previous)/1000,0,.25);previous=now
 const input=getInput()
 if(!paused){
  match.chargeTime(now,dt)
  for(let i=0,n=Math.ceil(dt*90);i<n;i++)match.step(dt/n,input)
  if(match.phase==='end'){result();return}
  view.game(match,match.o.kits,data,dt);paintHUD()
 }
 frameRequest=requestAnimationFrame(frame)
}
document.addEventListener('click',async e=>{
 const target=e.target.closest('[data-a]');if(!target)return
 const [a,arg,other]=target.dataset.a.split(':'),n=+arg,c=data.career
 soundInit();if(!match)fx('ui')
 switch(a){
  case 'back':backFn?.();break
  case 'full':try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('Für mehr Platz das Handy quer halten.')}break
  case 'audio':data.audio=1-data.audio;save();home();break
  case 'help':help();break
  case 'settings':options(!!match);break
  case 'sources':sources();break
  case 'weather':data.weather=(data.weather+1)%4;save();home();break
  case 'free':start('free');break
  case 'bend':if(match?.free&&match.phase==='set')match.free.bend=n-1;break
  case 'quick':start('quick');break
  case 'rush':mode='rush';chooseTeams();break
  case 'pen':case 'shootout':mode='pen';side=0;chooseTeams();break
  case 'pick':mode='quick';side=n;chooseTeams();break
  case 'side':side=n;chooseTeams();break
  case 'choose':if(data.clubs[1-side]===n){data.clubs.reverse();data.kits.reverse()}else{data.clubs[side]=n;data.kits[side]=0}save();chooseTeams();break
  case 'swap':data.clubs.reverse();data.kits.reverse();save();chooseTeams();break
  case 'studio':fittingRoom(teams[data.clubs[side]],data.kits[side],modal,chooseTeams,k=>{data.kits[side]=k;save();chooseTeams()});break
  case 'kit':data.kits[side]=n;save();chooseTeams();break
  case 'donepick':home();break
  case 'start':start(mode);break
  case 'roster':slot=-1;roster(n);break
  case 'career':c?careerHub():manager.choose();break
  case 'cup':data.cup?cupHub():pickClub('cup');break
  case 'pickClub':picked=n;clubSetup();break
  case 'newgame':if(mode==='career')manager.create(picked);else newCup();break
  case 'restartC':case 'resetCup':modal('Neu beginnen?','<p>Beim Start eines neuen Wettbewerbs wird der bisherige Spielstand in diesem Modus ersetzt.</p>',btn('back','Abbrechen')+btn(a==='restartC'?'newC':'newP','Verein wählen','primary'),a==='restartC'?careerHub:cupHub);break
  case 'newC':pickClub('career');break
  case 'newP':pickClub('cup');break
  case 'cupplay':start('cup');break
  case 'arena':build();break
  case 'stad':build(true);break
  case 'exitbuild':leaveBuild(false);break
  case 'savebuild':leaveBuild(true);break
  case 'buildtab':edit.tab=n;edit.seatView=false;plan();break
  case 'seatView':edit.seatView=!edit.seatView;edit.tab=0;edit.zoom=1;edit.tilt=0;plan();break
  case 'sect':edit.i=n;edit.level=0;edit.yaw=-n*Math.PI/2+.24;edit.roof=false;plan();break
  case 'copy':edit.a.stands=sections.map(()=>copy(edit.a.stands[edit.i]));recalc();notify('Auf alle vier Tribünen übertragen');break
  case 'preset':edit.a=initialArena(n);plan();break
  case 'minus':case 'plus':edit.zoom=clamp(edit.zoom+(a==='plus'?.12:-.12),.64,2);drawBuild();break
  case 'default':Object.assign(edit,{zoom:1,yaw:.43,elev:.67,tilt:0});drawBuild();break
  case 'roofVis':edit.roof=!edit.roof;plan();break
  case 'cam':nextCamera();break
  case 'sub':if(match.changes>=5&&arg!=null)return notify('Alle fünf Wechsel sind aufgebraucht.');substitution(arg==null?-1:n);break
  case 'bring':{
    const p=match.ps[n],j=+other,pl=match.bench[j]
    if(!pl||pl.out||match.changes>=5)return
    match.used.push(pl.id);p.pl=pl;p.energy=(pl.fit||100)/100;match.bench[j]=null;match.changes++;substitution();notify(pl.name+' eingewechselt');break
  }
  case 'pause':pause();break
  case 'resume':resume();break
  case 'skip':if(match.phase==='goal'||match.phase==='replay')match.afterGoal();break
  case 'again':start(mode);break
  case 'exit':exitMatch();break
 }
})
const manager=createOffice({data,home,save,notify,modal,close,play:opening=>start('career',opening),build:()=>build(true),pick:()=>pickClub('career'),exitSfx:()=>{soundInit();fx('ui')}})
home()
