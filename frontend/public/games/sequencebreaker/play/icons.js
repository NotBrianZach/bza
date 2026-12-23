const pixels={
 sword:[
 '.............kkk','...........kkwwk','..........kwwhbk','.........kwwhbbk','........kwwhbbk.','.......kwwhbbk..','..kk..kwwhbbk...','..kgkkwwhbbk....','..kagkwbbbk.....','...kagkbbk......','....kagkk.......','...krkagkkk.....','..krk.kagak.....','.kgk...kkk......','kgak............','kkk.............'],
 shield:[
 '.......kk.......','.....kkggkk.....','...kkgawwagkk...','.kkgawbbbbwagkk.','.kgwbcchhhbbwgk.','.kawbcchhbbbw ak.'.replace(' ',''),'.kawbcchbbbbwak.','.kawbchbbbbdwak.','.kawbbbbbbbdwak.','..kawbbbbddwak..','..kawbbddddwak..','...kawddddwak...','....kawddwak....','.....kawwak.....','......kaak......','.......kk.......'],
 fire:[
 '........kk......','.......kpk......','.......kwpk.....','......kwwpk..k..','.....kpwwppkkpk.','....kpwwpppkppk.','..kkppwpppppppk.','..kpppppwwppppk.','.kpppppwwwpppvk.','.kvpppwwwwpppvk.','.kvppwwwwwwppvk.','.kvvpwwwwwwpvk..','..kvvppwwppvvk..','...kvvppppvvk...','....kkvvvvkk....','......kkkk......'],
 heart:['................','................','..kkkk....kkkk..','.krrrkk..krrrsk.','krwwrrrkkrrrsssk','krwrrrrrrrrrsssk','krrrrrrrrrrrsssk','krrrrrrrrrrssssk','.krrrrrrrrssssk.','..krrrrrrssssk..','...krrrrssssk...','....krrssssk....','.....kssssk.....','......kssk......','.......kk.......'],
 gem:['.......kk.......','......kwwk......','.....kwwcck.....','....kwwccchk....','....kwcccchk....','...kwcccchhhk...','..kwcccchhhbdk..','..kcccchhhhbdk..','..kchhhhhhbbdk..','...khhhhhbbdk...','....khhhbbdk....','....khhhbbdk....','.....khhbdk.....','......khdk......','.......kk.......'],
 coin:['......kkkk......','....kkggggkk....','...kgwwggggak...','..kgwgaaaagga k..'.replace(' ',''),'..kwgaggggagak..','.kgwgagwwgaggak.','.kgwgaggwgaggak.','.kgggaggwgaggak.','.kgggaggwgaggak.','.kgggaggggaggak.','..kggaggggagak..','..kgggaaaaggak..','...kaggggggak...','....kkaaaakk....','......kkkk......'],
 crown:['.......gg.......','......gwwg......','.gg....gg....gg.','gwwg..gggg..gwwg','.ggg..gggg..ggg.','..gggggwwggggg..','..gaggar raggag..'.replace(' ',''),'..gagga rrag gag..'.replaceAll(' ',''),'..ggaaggggaagg..','...gaaaaaaaag...','...gggggggggg...','...gwwggggwwg...','...aaaaaaaaaa...'],
 logo:['.......gg.......','......gwwg......','.....gw..wg.....','....gg.gg.gg....','...gg.gwwg.gg...','..gg.gw..wg.gg..','.gg.gw.gg.wg.gg.','gg.gw.gwwg.wg.gg','gg.gw.gwwg.wg.gg','.gg.gw.gg.wg.gg.','..gg.gw..wg.gg..','...gg.gwwg.gg...','....gg.gg.gg....','.....gw..wg.....','......gwwg......','.......gg.......']
}
const paths={
 book:'M12 6C9 4 6 3 2 4v15q5-1 10 2 5-3 10-2V4q-5-1-10 2v15M6 8l3 1m-3 3 3 1m6-4 3-1m-3 5 3-1',
 settings:'M10 2h4l.6 2.6 2.2 1.3 2.6-.7 2 3.5-2 2v2.6l2 2-2 3.5-2.6-.7-2.2 1.3L14 22h-4l-.6-2.6-2.2-1.3-2.6.7-2-3.5 2-2v-2.6l-2-2 2-3.5 2.6.7 2.2-1.3ZM15.5 12a3.5 3.5 0 1 0-7 0 3.5 3.5 0 1 0 7 0',
 sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q6 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',
 deck:'M10 5l10 2-3 15-10-2ZM6 17l-3-14 10-2m0 10 2 3-3 2',
 bulb:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 21h4M9 8l2-2',
 redraw:'M3 11a9 9 0 0 1 16-5l2 3m0-6v6h-6m6 4a9 9 0 0 1-16 5l-2-3m0 6v-6h6',
 close:'M5 5l14 14M5 19 19 5',
 bolt:'M14 2 4 14h7l-1 8 10-13h-7Z',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
 eye:'M1 12Q12-4 23 12 12 28 1 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 bell:'M3 18h18Q18 15 18 9a6 6 0 0 0-12 0Q6 15 3 18ZM10 21h4M12 2v1',
 check:'M4 12l5 5 11-11',
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17',
 cast:'M3 20 15 8l2 2L5 22zM15 2v2m6 2h-2m2 8h-2M8 7H5M3 9V6M10 3V1'
}
let cache={}
function icon(name){
 if(cache[name])return cache[name]
 let p=pixels[name],data=''
 if(p){
  let pal={w:'#fff6cc',k:'#21162c',a:'#b36a28',g:'#ffca52',h:'#60d7fa',c:'#c5ffff',b:'#3876db',d:'#243c82',s:'#bd2148',r:'#ff4e57',p:'#d28cff',v:'#8335bf'}
  if(name==='sword')Object.assign(pal,{w:'#fff6df',h:'#ff8065',b:'#d22e3a'})
  if(name==='fire')Object.assign(pal,{w:'#fff0ff',p:'#c685ff'})
  for(let [k,color] of Object.entries(pal)){
   let d=''
   p.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch===k)d+='M'+x+' '+y+'h1v1h-1Z'}))
   if(d)data+='<path fill="'+color+'" d="'+d+'"/>'
  }
 }else data='<path d="'+paths[name]+'" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>'
 return cache[name]='<svg aria-hidden="true" class="icon ico-'+name+'" viewBox="0 0 '+(p?'16 16" shape-rendering="crispEdges':'24 24')+'">'+data+'</svg>'
}
