const symbols={
 mail:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M3 6l9 7 9-7"/>',
 sky3:'<path d="M2 17h20M6 17a6 6 0 0 1 12 0M3 21h18M12 3v4M3 7l3 3m15-3-3 3"/>',
 trade:'<path d="M3 7h17l-5-5M21 17H4l5 5"/>',
 sky0:'<path d="M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11ZM17 3v5m-2.5-2.5h5"/>',
 sky1:'<circle cx="12" cy="12" r="4.3"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.8 4.8l1.5 1.5M18 18l1.5 1.5M4.8 19.2l1.5-1.5M18 6l1.5-1.5"/>',
 sky2:'<path d="M6 15a4.5 4.5 0 0 1-1-8.8A6 6 0 0 1 16.5 7a4 4 0 1 1 1 8M9 14l-2 5m6-4-2 6m6-5-1 3"/>',
 sound:'<path d="M11 4 5 9H2v6h3l6 5zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 mute:'<path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6"/>',
 gear:'<path d="M10 2h4l.7 2.6 2 .9 2.4-1.1L22 8l-1.8 2v3.7l1.5 2-2.6 3.8-2.8-1-1.7.7L14 22h-4l-.7-2.7-2-.9-2.5 1-2.5-3.6L4 13v-2L2 8l2.8-3.7 2.5 1.1 2-.8z"/><circle cx="12" cy="12" r="3.5"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5M9 20H4v-5m16 0v5h-5"/>',
 play:'<path d="M6 3.8v16.4c0 .7.8 1.1 1.4.7l13-8.1a1 1 0 0 0 0-1.6l-13-8.1A.9.9 0 0 0 6 3.8" fill="currentColor" stroke="none"/>',
 pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
 shirt:'<path d="M8 3 2 6l1.6 5 3.1-.9V21h10.6V10l3.2 1L22 6l-6-3a4 4 0 0 1-8 0Z"/>',
 pad:'<path d="M8 5h8q4 0 5 6l1 5a3 3 0 0 1-5 3l-3-3h-4l-3 3a3 3 0 0 1-5-3l1-5q1-6 5-6ZM6 10.5h4M8 8.5v4M15 12h.2M18 9h.2"/>',
 cup:'<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3q0 7 5 7m9-7h4q0 7-5 7m-4 2v6m-4 1h8"/>',
 case:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3M2 12q10 4 20 0m-10 1v3"/>',
 aim:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 1v5M1 12h5m12 0h5M12 18v5"/>',
 arena:'<ellipse cx="12" cy="10" rx="10" ry="3.8"/><path d="m2 10 1 7q8 6 18 0l1-7M6 7V2l3 1-3 1m11 3V2l3 1-3 1M8 14v5m8-5v5"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
 reset:'<path d="M4 11a8 8 0 1 1 2 6M4 5v6h6"/>',
 save:'<path d="M5 12l5 5L20 6"/>',home:'<path d="M3 10 12 3l9 7v11h-7v-7h-4v7H3z"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.4"/>',
 time:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 cam:'<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3"/>',
}
export const icon=(name)=>'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+symbols[name]+'</svg>'
export const brand='<div class="brand"><svg viewBox="0 0 51 40"><path fill="#ff622a" d="M0 2h12l7 22L36 2h14L21 39h-9z"/><path fill="white" d="M16 2h15L20 16z"/></svg>VOLLEY</div>'
export function badge(t){
 return '<img src="crests/'+t.code+'.png" class="crest" alt="" draggable="false" decoding="async">'
}
export function jersey(k,t){
 const [a,b,short,type]=k
 let pattern={band:'M20 31h60v14H20z',stripes:'M27 8h9v62h-9zM45 13h10v57H45zM64 8h9v62h-9z',half:'M50 8H22V70H50Z',center:'M42 8H58V70H42Z',slash:'M20 5L80 57V70L20 21Z',zig:'M25 67L40 40L50 62L60 40L75 66H65L60 56L50 70L40 56L35 67Z',plain:''}
 return '<svg viewBox="0 0 100 106" class="kit"><path fill="'+short+'" d="M24 70H76L80 101H54L50 85L46 101H20Z"/><path fill="'+a+'" d="M36 6Q50 14 64 6L78 11V69H22V11Z"/><path fill="'+b+'" d="'+(pattern[type]||'')+'"/><path fill="'+(['sleeves','half'].includes(type)?b:a)+'" d="M23 10L10 15L2 34L19 40L25 25Z"/><path fill="'+(type==='sleeves'?b:a)+'" d="M77 10L90 15L98 34L81 40L75 25Z"/><path fill="#0c1726" d="M36 5Q50 27 64 5Z"/><image href="crests/'+t.code+(t.code==='LIV'?'-shirt':'')+'.png" x="55" y="18" width="17" height="17"/><path fill="#0002" d="M24 20L30 69H22ZM76 20L69 69H78Z"/></svg>'
}
