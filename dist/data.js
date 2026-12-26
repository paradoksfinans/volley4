// Season selections, autumn 2025. Roles and strengths are gameplay choices.
export const roles='TW LV IV IV RV ZDM ZM ZOM LF ST RF TW LV IV RV ZDM ZM LF ST RF'.split(' ')
const roster=[
"Çakır|Elmalı|Bardakcı|Sánchez|Singo|Torreira|Gündoğan|Gabriel Sara|B. Yılmaz|Osimhen|Sané|Güvenç|Jakobs|Baltacı|Ayhan|Lemina|Kutlu|Kutucu|Icardi|Akgün",
"Ederson|Brown|Oosterwolde|Škriniar|Semedo|Álvarez|Fred|Asensio|Aktürkoğlu|En-Nesyri|Nene|Eğribayat|Mercan|Söyüncü|Müldür|Yüksek|Szymański|O. Aydın|Durán|Kahveci",
"Günok|R. Yılmaz|Topçu|Djaló|Sazdağı|Ndidi|Kökçü|Rafa Silva|Touré|Abraham|Černý|Destanoğlu|Jurásek|Uduokhai|Svensson|Tıknaz|Uçan|Rashica|Hekimoğlu|Ünder",
"Onana|Eskihellaç|Batagov|Savić|Pina|Yokuşlu|Folgarelli|Muçi|Olaigbe|Onuachu|Zubkov|Çevikkan|Boşluk|Saatçı|Tufan|Malkoçoğlu|Bouchouari|Çanak|Felipe Augusto|Višća",
"Nübel|Mittelstädt|Chabot|Jeltsch|Vagnoman|Karazor|Stiller|Undav|Führich|Demirović|Leweling|Bredlow|Hendriks|Zagadou|Assignon|Chema Andrés|El Khannouss|Tiago Tomás|Silas|Bouanani",
"Neuer|Davies|Tah|Upamecano|Laimer|Kimmich|Pavlović|Musiala|Luis Díaz|Kane|Olise|Urbig|Guerreiro|Kim|Stanišić|Bischof|Goretzka|Gnabry|Jackson|Karl",
"Kobel|Svensson|Schlotterbeck|Anton|Ryerson|Can|Nmecha|Brandt|Beier|Guirassy|Adeyemi|Meyer|Bensebaini|Süle|Couto|Özcan|Sabitzer|Chukwuemeka|Fábio Silva|Duranville",
"Flekken|Grimaldo|Tapsoba|Badé|Vázquez|Andrich|Aleix García|Tillman|Poku|Schick|Tella|Blaswich|Belocian|Quansah|Arthur|Fernández|Palacios|Ben Seghir|Kofane|Hofmann",
"Courtois|Carreras|Rüdiger|Militão|Carvajal|Tchouaméni|Valverde|Bellingham|Vinícius Jr.|Mbappé|Rodrygo|Lunin|F. García|Huijsen|Alexander-Arnold|Camavinga|Ceballos|Brahim Díaz|Gonzalo García|Arda Güler",
"Joan Garcia|Balde|Cubarsí|Araújo|Koundé|De Jong|Pedri|Dani Olmo|Raphinha|Lewandowski|Lamine Yamal|Szczęsny|G. Martín|Christensen|Eric García|Casadó|Gavi|Rashford|Ferran Torres|Bardghji",
"Alisson|Kerkez|Van Dijk|Konaté|Frimpong|Gravenberch|Mac Allister|Wirtz|Gakpo|Isak|Salah|Mamardashvili|Robertson|J. Gomez|Bradley|Endo|Szoboszlai|Ngumoha|Ekitike|Chiesa",
"Raya|Calafiori|Gabriel|Saliba|Timber|Zubimendi|Rice|Ødegaard|Martinelli|Gyökeres|Saka|Kepa|Lewis-Skelly|Hincapié|White|Nørgaard|Merino|Trossard|Havertz|Madueke",
"Sommer|Dimarco|Bastoni|Akanji|Dumfries|Çalhanoğlu|Barella|Zieliński|Thuram|Lautaro|Luis Henrique|J. Martínez|Carlos Augusto|Acerbi|Darmian|Sučić|Frattesi|Bonny|Pio Esposito|Mkhitaryan",
"Maignan|Estupiñán|Pavlović|Tomori|Athekame|Modrić|Fofana|Rabiot|Leão|Giménez|Pulisic|Terracciano|Bartesaghi|Gabbia|De Winter|Ricci|Jashari|Loftus-Cheek|Nkunku|Saelemaekers",
"Donnarumma|Aït-Nouri|Gvardiol|Rúben Dias|Matheus Nunes|Rodri|Bernardo Silva|Foden|Doku|Haaland|Savinho|Trafford|Aké|Stones|Rico Lewis|Nico González|Reijnders|Bobb|Marmoush|Cherki",
"Chevalier|Nuno Mendes|Pacho|Marquinhos|Hakimi|Vitinha|João Neves|Fabián Ruiz|Kvaratskhelia|Dembélé|Doué|Safonov|L. Hernandez|Zabarnyi|Zaïre-Emery|Mayulu|Lee Kang-in|Barcola|Gonçalo Ramos|Mbaye"]
const nums=[[1,17,42,6,90,34,20,8,53,45,10,19,4,3,23,99,18,21,9,11],[31,3,24,37,27,11,7,21,9,19,45,1,22,4,18,5,53,70,10,17],[1,33,53,35,25,4,10,27,19,9,18,30,39,14,2,5,8,7,91,11],[24,19,44,15,20,5,26,10,70,30,22,25,77,29,11,74,8,61,99,7],
[33,7,24,29,4,16,6,26,10,9,18,1,3,23,22,30,11,8,14,27],[1,19,4,2,27,6,45,10,14,9,17,40,22,3,44,20,8,7,11,42],[1,24,4,3,26,23,8,10,14,9,27,33,5,25,2,6,20,17,21,16],[1,20,12,5,21,8,24,10,19,14,23,28,44,4,13,6,25,17,35,7],
[1,18,22,3,2,14,8,5,7,10,11,13,20,24,12,6,19,21,16,15],[13,3,5,4,23,21,8,20,11,9,10,25,18,15,24,17,6,14,7,19],[1,6,4,5,30,38,10,7,18,9,11,25,26,2,12,3,8,73,22,14],[1,33,6,2,12,36,41,8,11,14,7,13,49,5,4,16,23,19,29,20],[1,32,95,25,2,20,23,7,9,10,11,13,30,15,36,8,16,14,94,22],[16,2,31,23,24,14,19,12,10,7,11,1,33,46,5,4,30,8,18,56],[25,21,24,3,27,16,20,47,11,9,26,1,6,5,82,14,4,52,7,10],[30,25,51,5,2,17,87,8,7,10,14,39,21,6,33,24,19,29,9,49]]
export const teams=[
['Galatasaray','GAL',84,'b90d2c ff9d16 c6102b half','fcfcff d62c32 ffffff plain',1905],
['Fenerbahçe','FEN',83,'ffde15 102658 ffffff stripes','ffde10 132653 ffde15 plain',1907],
['Beşiktaş','BJK',79,'ffffff 161c28 ffffff plain','141722 ffffff 11131e stripes',1903],
['Trabzonspor','TS',78,'871336 7ad7fa 871336 stripes','fcfcff 831438 ffffff plain',1967],
['VfB Stuttgart','VFB',81,'ffffff ed1329 ffffff band','d91b32 ffffff c9192d plain',1893],
['FC Bayern München','FCB',90,'ef102d ffffff da0f2c zig','fafafa ccd4db ffffff zig',1900],
['Borussia Dortmund','BVB',85,'ffdf0c 15171f 15171f sleeves','eceff6 282b34 eeff2c slash',1909],
['Bayer Leverkusen','B04',83,'181926 d01d3c 141522 stripes','fff4ea f09ea3 fff4ea sleeves',1904],
['Real Madrid','RMA',91,'ffffff d6af58 ffffff plain','142345 b7ff55 112142 plain',1902],
['FC Barcelona','BAR',90,'164ac6 b80842 103495 stripes','ffe8ae 31253b 161421 plain',1899],
['Liverpool FC','LIV',89,'cc0b29 ffffff c30f2d plain','fff9ec b21327 141624 plain',1892],
['Arsenal FC','ARS',89,'ec102a ffffff ffffff sleeves','112246 4061a1 152746 zig',1886],
['Inter Mailand','INT',87,'115de0 0b1020 091123 stripes','ffffff 52e3e1 bbf5f5 slash',1908],
['AC Mailand','ACM',84,'e51a2f 131425 181920 stripes','ffffff de1e35 ffffff plain',1899],
['Manchester City','MCI',89,'70c8fc ffffff ffffff slash','141521 c7cdd3 12141e plain',1894],
['Paris Saint-Germain','PSG',90,'152957 f1253e 12254e center','ffffff e71e43 ffffff center',1970]
].map(([name,code,r,h,a,year],id)=>({name,code,id,year,r,kits:[h,a].map(k=>k.split(' ').map((v,i)=>i===3?v:'#'+v)),players:roster[id].split('|').map((name,i)=>({name,n:nums[id][i],role:roles[i],id:id*20+i,r:Math.min(96,r+[1,-2,1,-1,0,1,0,1,2,4,2,-7,-5,-4,-5,-3,-4,-4,-2,-4][i]+((i+id)%3-1))}))}))
export const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
export const initialArena=(type=1)=>({name:['Sportpark','Volley Arena','Metropolstadion'][type],corners:type,lights:type+1,facade:type,pitch:type,screen:type,stands:Array.from({length:4},(_,i)=>({tiers:[1,2,3][type],rows:[16,24,28][type],slope:[23,29,31][type],width:50,boxes:i%2?0:[0,1,2][type],roof:type===0?(i===0?1:0):type+1,seat:0,pattern:i%2,color:'#ba2535'}))})
export const dimensions=(s)=>({step:s.seat===2?.94:.8,rise:(s.seat===2?.94:.8)*Math.tan(s.slope*Math.PI/180),breadth:s.width/100+(s.seat===2?.07:0)})
export function cost(a){
 let capacity=0,vip=0,value=0,revenue=0,sections=[]
 a.stands.forEach((s,i)=>{
 const {step,rise,breadth}=dimensions(s),w=i%2?58:95
 let levels=[],width=0,height=1,seats=0
 for(let k=0;k<s.tiers;k++){
 const rows=k===0?s.rows:k===1?s.rows2??s.rows:s.rows3??s.rows
 let arc=a.corners===0?0:a.corners===1?1.414:Math.PI/2, d=step*rows
 let length=w+arc*(13+width+d/2)
 let n=Math.floor(rows*Math.floor(length*.89/breadth)*(s.seat===1?1.25:1))
 levels.push({k,n,width,height,d,h:rise*rows,rows})
 width+=d+1.4;height+=rise*rows+2.35
 seats+=n
 }
 let boxes=s.boxes*Math.floor(w/5)*12
 seats+=boxes;vip+=boxes;capacity+=seats
 value+=seats*(.00125+s.tiers*.00019+s.roof*.00021+s.seat*.00005+(s.slope-20)*.000012+a.facade*.00012)+boxes*.011+(s.flags ? .015 : 0)+(s.lettering?.trim() ? .045 : 0)
 revenue+=((seats-boxes)*[32,22,50][s.seat]+boxes*210)*(.84+.04*s.roof)
 sections.push({width,height,levels,seats,boxes})
 })
 return {capacity,vip,value:value+a.lights*1.6+a.screen*1.2,revenue:revenue/1e6,sections}
}
export const formation=['4-3-3','4-4-2','3-4-3']
export function schedule(id){
 const list=Array.from({length:16},(_,i)=>(i+id)%16),days=[]
 for(let i=0;i<15;i++){
  days.push(Array.from({length:8},(_,k)=>[list[k],list[15-k]]))
  list.splice(1,0,list.pop())
 }
 return days
}
export function league(id,prev){
 return {id,season:(prev?.season||0)+1,week:0,fixtures:schedule(id),table:teams.map(t=>({id:t.id,p:0,g:0,a:0,w:0,d:0,l:0})),balance:prev?prev.balance+22:50,results:[],ledger:[],players:prev?.players||teams.map(t=>t.players.map(p=>({...p}))),arena:prev?.arena||initialArena(0),last:'',form:prev?.form||0,training:0,titles:prev?.titles||0}
}
export function rank(c){return [...c.table].sort((a,b)=>b.p-a.p||(b.g-b.a)-(a.g-a.a)||b.g-a.g)}
export const lineupRating=(c,id)=>c.players[id].slice(0,11).reduce((sum,p)=>sum+p.r,0)/11
export function simulate(a,b,c=null,weather=0){
 const rating=id=>c?lineupRating(c,id):teams[id].r
 let edge=rating(a)-rating(b)
 if(c?.id===a){
  const home=homeWeek(c)
  const backing=home?gate(c.arena,c,weather).fill:.83
  edge+=(home?1:-1)*2.1*backing
 }
 return [1,-1].map(side=>{
  const chance=clamp(.235+side*edge*.009,.07,.45)
  return Array.from({length:6},()=>Math.random()<chance?1:0).reduce((a,b)=>a+b,0)
 })
}
// The user's club always occupies slot zero in a fixture and in the HUD.
export const homeWeek=(c,w=c.week)=>(w+c.season-1)%2===0
export const ticket=s=>s.price??[32,22,50][s.seat]
export function guestArena(id){
 const t=teams[id],a=initialArena(t.r>=89?2:1)
 a.name=t.name+' Arena';a.pitch=id%3;a.facade=(id+1)%3
 a.stands.forEach((s,i)=>Object.assign(s,{color:t.kits[0][i%2],flags:i%2,pattern:(id+i)%3,roof:1+(id+i)%3,lettering:i<2?t.code:'',ink:t.kits[0][i%2].toLowerCase()==='#ffffff'?'#12223e':'#ffffff'}))
 return a
}
export function gate(arena,c=null,weather=0,week=c?.week||0,opp=null){
 const z=cost(arena),home=c?teams[c.id]:null,away=c?teams[opp??c.fixtures[week]?.[0][1]]:null
 const form=c&&c.week?(c.table[c.id].p/c.week-1.45)*.078:0
 const demand=1+((c?.office?.fans??60)-60)*.003+form+((home?.r??84)-84)*.009+((away?.r??84)-84)*.007
 const scale=Math.min(1.07,Math.pow(34000/z.capacity,.56))
 const blocks=arena.stands.map((s,i)=>{
  const {seats,boxes}=z.sections[i],price=ticket(s)
  const shelter=[0,.51,.91,1][s.roof],quality=[32,22,50][s.seat]
  const comfort=.93+.062*shelter+.004*(s.width-48)+(s.flags ? .014 : 0)
  const exposure=weather===2?1-.32*(1-shelter):weather===1?1.026:1
  const factor=1.42/(1+.53*(price/quality)**2.4)
  const fill=clamp(scale*factor*demand*comfort*exposure,.025,1)
  const vip=Math.round(boxes*clamp(demand*.89,.48,1)),attend=Math.round((seats-boxes)*fill)+vip
  const revenue=((attend-vip)*price+vip*210)/1e6
  const expenses=(seats*(1.9+s.roof*.24+.21*s.tiers)+attend*3.25+vip*25)/1e6
  return {price,attend,fill:attend/seats,revenue,expenses,vip}
 })
 const sum=k=>blocks.reduce((n,b)=>n+b[k],0)
 const attend=sum('attend'),revenue=sum('revenue'),expenses=sum('expenses')
 return {blocks,attend,revenue,expenses,net:revenue-expenses,fill:attend/z.capacity}
}
export function matchday(c,score,weather=0,goals=[],played=false){
 const home=homeWeek(c),visitor=c.fixtures[c.week][0][1]
 const sales=home?gate(c.arena,c,weather):null
 const prize=score[0]>score[1]?2.1:score[0]===score[1]?1.2:.55
 const cash=prize+(sales?.net??0)
 ;(c.results??=[])[c.week]=[...score]
 ;(c.ledger??=[])[c.week]={home,visitor,weather,attend:sales?.attend??0,fill:sales?.fill??0,net:sales?.net??0,prize,cash,goals:goals.map(g=>({...g})),played,round:[]}

 c.fixtures[c.week].forEach(([a,b],i)=>{
 const [x,y]=i?simulate(a,b,c):score
 c.ledger[c.week].round.push([a,b,x,y])
 for(let [id,u,v] of [[a,x,y],[b,y,x]]){const t=c.table[id];t.g+=u;t.a+=v;t.p+=u>v?3:u===v?1:0;t[u>v?'w':u===v?'d':'l']++}
 })
 c.last=teams[c.id].code+' '+score.join(' : ')+' '+teams[c.fixtures[c.week][0][1]].code+'  ·  '+(cash>=0?'+':'')+cash.toFixed(2).replace('.',',')+' Mio. €'
 c.balance+=cash;c.week++;c.training=0
 if(c.week===c.fixtures.length&&rank(c)[0].id===c.id){
  c.titles++;c.balance+=15
  const report=c.ledger[c.week-1];report.title=15;report.cash+=15
  c.last+=' · +15 Mio. € Meisterprämie'
 }
}
