'use strict'
// A seeded stream makes a whole run reproducible, so a seed can be shared or
// replayed. Seed 0 means "use the system source", which keeps the balance
// harness free to substitute its own Math.random.
let seedState=0
function setSeed(seed){seedState=(seed>>>0)%4294967296;return seedState}
function seedOf(text){
 // FNV-1a over the text, so a date or a typed code maps to one stream.
 let h=2166136261
 for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619)}
 return (h>>>0)||1
}
const seedCode=n=>(n>>>0).toString(36).toUpperCase().padStart(6,'0')
function rnd(){
 if(!seedState)return Math.random()
 // mulberry32, chosen for passing basic randomness checks in nine lines.
 seedState=(seedState+0x6D2B79F5)>>>0
 let t=seedState
 t=Math.imul(t^t>>>15,t|1)
 t^=t+Math.imul(t^t>>>7,t|61)
 if(typeof state==='object'&&state)state.rng=seedState
 return ((t^t>>>14)>>>0)/4294967296
}
const roll=n=>Math.floor(rnd()*n)
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i+1))
const first=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const grow=(a,count,f)=>{while(a.length<count)a.push(f(a,a.length));return a}
const through=(n,test)=>range(n,x=>x).filter(test)
const bits=n=>n.toString(2)
const weight=n=>bits(n).replaceAll('0','').length
const prime=n=>{if(n<2)return false;for(let k=2;k*k<=n;k++)if(n%k===0)return false;return true}
const proper=n=>through(n-1,x=>n%x===0)
const factors=n=>{let a=[];for(let k=2;k<=n;k++)while(n%k===0){a.push(k);n/=k}return a}
function happyPath(n){let a=[];while(!a.includes(n)&&n!==1){a.push(n);n=[...String(n)].reduce((s,x)=>s+x*x,0)}return [...a,n]}
function luckyList(){
 let a=through(2000,x=>x%2)
 for(let i=1;i<a.length&&a[i]<=a.length;i++){let skip=a[i];a=a.filter((_,j)=>(j+1)%skip)}
 return a.filter(x=>x<=90)
}
function partitions(n){let a=first(n+1,i=>+(i===0));for(let i=1;i<=n;i++)for(let j=i;j<=n;j++)a[j]+=a[j-i];return a}
function triangle(n){return n*(n+1)/2}
function choose(n,k){let r=1;for(let i=1;i<=k;i++)r=r*(n-i+1)/i;return r}
const golomb=grow([0,1,2,2],65,(a,n)=>1+a[n-a[a[n-1]]]).slice(1)
const recaman=grow([0],65,(a,n)=>{let x=a[n-1]-n;return x>0&&!a.includes(x)?x:a[n-1]+n}).slice(1)
const seqs=[
 ['Fibonacci','000045',grow([1,1],40,(a,n)=>a[n-1]+a[n-2]),3,2,'Add the two preceding terms. Start with 0 and 1.'],
 ['Primes','000040',through(80,prime),6,0,'Keep integers greater than 1 with exactly two positive divisors.'],
 ['Powers of 2','000079',first(30,n=>2**n),5,1,'Start at 1. Double at each step.'],
 ['Counting','000027',range(52,n=>n),3,0,'Start at 1 and add 1 at every step.'],
 ['Evens','005843',range(27,n=>2*n),0,5,'Take every second integer starting at 0.'],
 ['Odds','005408',range(27,n=>2*n-1),2,3,'Start at 1 and add 2 at each step.'],
 ['Squares','000290',range(10,n=>n*n),2,6,'Multiply each integer by itself.'],
 ['Triangular','000217',range(12,triangle),4,4,'Keep a running total of the counting numbers.'],
 ['Pell','000129',grow([1,2],23,(a,n)=>2*a[n-1]+a[n-2]),5,2,'Start with 0 and 1. Double the last term and add the one before it.'],
 ['Pentagonal','000326',range(9,n=>n*(3*n-1)/2),7,1,'Start with 1. Add 4, then 7, then 10. Each new gap is 3 larger.'],
 ['Powers of 3','000244',first(19,n=>3**n),4,5,'Start at 1 and triple the previous term.'],
 ['Oblong','002378',range(10,n=>n*(n+1)),5,4,'Multiply neighboring integers.'],
 ['Lucas','000032',grow([2,1],39,(a,n)=>a[n-1]+a[n-2]),3,3,'Use the Fibonacci rule with a different starting pair, 2 and 1.'],
 ['Tribonacci','000073',grow([0,0,1],34,(a,n)=>a[n-1]+a[n-2]+a[n-3]).slice(2),4,3,'Start with 0, 0, 1. Sum the last three terms.'],
 ['Jacobsthal','001045',grow([0,1],31,(a,n)=>a[n-1]+2*a[n-2]).slice(1),5,3,'Start with 0 and 1. Add the last term to twice its predecessor.'],
 ['Catalan','000108',first(19,n=>choose(2*n,n)/(n+1)),5,2,'Count balanced strings made from n pairs of parentheses.'],
 ['Bell','000110',grow([1],16,(a,n)=>first(n,k=>choose(n-1,k)*a[k]).reduce((u,v)=>u+v,0)),4,3,'Count ways to divide n distinct objects into nonempty groups. Group order does not matter.'],
 ['Partitions','000041',partitions(45),2,3,'Count sums of positive integers equal to n, ignoring the order of the summands.'],
 ['Factorials','000142',grow([1],13,(a,n)=>n*a[n-1]),6,2,'Multiply by 1, then 2, then 3 and so on, starting with 0! = 1.'],
 ['Mersenne','000225',range(30,n=>2**n-1),6,2,'Take one less than each power of two.'],
 ['Hex rings','003215',first(9,n=>3*n*(n+1)+1),4,6,'Build a centered hexagon from a single dot. Surround it with rings of 6, 12, 18, … dots.'],
 ['Cubes','000578',range(9,n=>n**3),8,4,'Multiply three copies of the same integer.'],
 ['Square pyramids','000330',range(9,n=>n*(n+1)*(2*n+1)/6),5,5,'Stack square layers with sides 1, 2, 3 and so on.'],
 ['Tetrahedral','000292',range(10,n=>n*(n+1)*(n+2)/6),4,5,'Stack triangular layers of increasing size.'],
 ['Recamán','005132',recaman,4,3,'From 0, take jumps of increasing length. Start with a jump of 1. Subtract if the result is positive and unused. Otherwise add.'],
 ['Padovan','000931',grow([1,0,0],61,(a,n)=>a[n-2]+a[n-3]).slice(5),3,2,'Skip the last term. Add the two terms just before it. The OEIS seeds are 1, 0, 0.'],
 ['Happy numbers','007770',through(100,n=>happyPath(n).at(-1)===1),4,5,'Square the decimal digits and add them. Repeat. Keep starting numbers that reach 1.'],
 ['Abundant','005101',through(90,n=>proper(n).reduce((a,b)=>a+b,0)>n),7,6,'Keep numbers whose positive divisors smaller than the number add up to more than it.'],
 ['Lucky numbers','000959',luckyList(),3,4,'Remove every second integer. The next survivor after 1 is 3, so remove every third survivor. Use 7 next, then 9, and continue.'],
 ['Semiprimes','001358',through(72,n=>factors(n).length===2),4,3,'Multiply exactly two primes. They can be equal.'],
 ['Composites','002808',through(60,n=>n>1&&!prime(n)),3,2,'Keep integers above 1 that split into two factors both greater than 1.'],
 ['Twin prime starts','001359',through(150,n=>prime(n)&&prime(n+2)),6,3,'Keep the smaller prime in each pair of primes two apart.'],
 ['Binary palindromes','006995',through(100,n=>bits(n)===[...bits(n)].reverse().join('')),4,4,'Read the base-two digits in both directions. Keep numbers where the digits agree.'],
 ['Evil numbers','001969',through(65,n=>weight(n)%2===0),2,4,'Keep numbers with an even count of ones in binary.'],
 ['Odious numbers','000069',through(65,n=>weight(n)%2===1),4,2,'Keep numbers with an odd count of ones in binary.'],
 ['5-smooth','051037',through(80,n=>factors(n).every(x=>x<=5)),2,2,'Allow only 2, 3 and 5 as prime factors. Include 1, which has no prime factors.'],
 ['Golomb','001462',golomb,3,4,'The number k appears exactly a(k) times. List the terms in increasing order, allowing repeats.'],
 ['Binary weight','000120',range(64,weight),2,3,'Count the ones in the binary expansion of each successive integer.'],
 ['Motzkin','001006',grow([1,1],22,(a,n)=>a[n-1]+first(n-1,k=>a[k]*a[n-k-2]).reduce((u,v)=>u+v,0)),3,4,'Count paths of n steps that start and end at height zero, never go below it and can go up, down or flat.'],
 ['Lazy caterer','000124',first(13,n=>triangle(n)+1),4,2,'Count the most pieces possible after n straight cuts across a disk.'],
 // APPENDED, never inserted. A lesson code is a bit field over these indices and
 // every grade table is aligned to them, so inserting here would silently retarget
 // every code already written on a board and every rating in seqGrade. Chosen by
 // tools/overlap.cjs: 54 shared windows across 19 partners at 0.11 concentration,
 // the best-connected candidate of twelve and the only one whose partners are
 // sparse structured sequences rather than Counting. See docs/catalogue-candidates.md.
 // `.slice(3)` drops the three leading zeros: the window index refuses terms below
 // 1, so they would contribute nothing and only shift every printed position.
 ['Tetranacci','000078',grow([0,0,0,1],30,(a,n)=>a[n-1]+a[n-2]+a[n-3]+a[n-4]).slice(3),4,3,'Start with 0, 0, 0, 1. Sum the last four terms.'],
 // Cubing the catalogue's anchor recurrence is what reaches Cubes, which shares no
 // window with anything else: {1,8}, {8,27} and the length-3 {1,8,27} all come from
 // here. Twelve terms is where the playable range ends — 144³ is already 2,985,984.
 ['Fibonacci cubed','056570',grow([1,1],12,(a,n)=>a[n-1]+a[n-2]).map(x=>x**3),3,5,'Cube each Fibonacci number.'],
 ['Fibonacci squared','007598',grow([1,1],16,(a,n)=>a[n-1]+a[n-2]).map(x=>x*x),2,6,'Square each Fibonacci number.']
]
// The one sequence the engine names rather than plays.
//
// `abilities` and the grade tables are aligned to `seqs` by index, and tier-test
// asserts that alignment — but an assertion cannot say which sequence a literal
// index MEANT, so a bare 24 in resolveEffects would keep passing every test while
// pointing at a different sequence the moment one is inserted above it. Derived
// from the A-number rather than written as a number, so inserting a sequence
// anywhere moves this with it; the throw is here because a silent -1 would make
// Lady Meridian's Stolen Hour quietly do nothing.
const RECAMAN=(()=>{
 const i=seqs.findIndex(s=>s[1]==='005132')
 if(i<0)throw new Error('Recamán (A005132) is missing; resolveEffects.returnCard has nothing to walk')
 return i
})()
// A multiset key preserves repeated terms. Each hit stores its original OEIS position.
const signature=values=>values.slice().sort((a,b)=>a-b).join(',')
const windows=new Map()
seqs.forEach(([, ,a],i)=>{
 for(let j=0;j<a.length;j++)for(let n=2;n<=8&&j+n<=a.length;n++){
   let w=a.slice(j,j+n)
   if(w.some(x=>x<1||!Number.isSafeInteger(x)))break
   let k=signature(w)
   if(!windows.has(k))windows.set(k,new Map())
   let map=windows.get(k)
   if(!map.has(i))map.set(i,j)
 }
})
function matches(values){return windows.get(signature(values))||new Map()}
const active=i=>state.patterns.includes(i)||state.focus===i
function borrow(i){
 if(state.mode!=='battle'||!seqs[i]||state.focusUsed||state.patterns.includes(i))return
 state.focus=i===state.focus?null:i
}
function payoff(i,n){
 let [,,,a,b]=seqs[i],scale=n===2?0.56:(n-2)*1.6
 return {dmg:Math.round(scale*a),block:Math.round(scale*b)}
}
// Indexing changes the view of a hand, never the ranks stored in the deck.
// A rank can wrap onto the displayed list. Legal runs never wrap across its ends.
const wrap=(x,n)=>((x%n)+n)%n
const indexed=()=>canIndex()&&!!state.indexMode&&!state.indexSpent&&state.mode==='battle'
const indexAvailable=()=>canIndex()&&!state.indexSpent&&state.casts>0&&state.hand.length>=2&&state.mode==='battle'
function initLens(s){
 s.boss??=isBoss(s.foe)?s.foe:s.floor===4&&s.paths?.length===1?s.paths[0]:5
 let hasIndex=(s.tier??GRADE_DEFAULT)>=2
 if(s.lens==null){s.lens=hasIndex?18:6;s.page=hasIndex?3:0;s.indexMode=hasIndex}
 s.indexSpent??=false;s.page??=0
}
function useLens(i,page=0){
 if(!indexAvailable()||!seqs[i]||!Number.isInteger(page))return false
 state.lens=i;state.page=wrap(page,seqs[i][2].length);state.indexMode=true
 return true
}
function face(c,i=state.lens,page=state.page){
 let a=seqs[i][2],j=wrap(c.v-1+page,a.length)
 return {...c,rank:c.v,v:a[j],j}
}
function visibleHand(hand=state.hand){
 return indexed()?hand.map(c=>face(c)):hand
}
function handMatches(cards){
 let hits=new Map(matches(cards.map(c=>c.v)))
 if(indexed()&&hits.has(state.lens)&&cards.every(c=>c.j!=null)){
  let order=cards.map(c=>c.j).sort((a,b)=>a-b)
  if(order.every((x,k)=>x===order[0]+k))hits.set(state.lens,order[0])
 }
 return hits
}
function indexEffect(i,n){
 // Scale the formerly rare spells to the cost of a regular cast.
 let [,,,a,b]=seqs[i],scale=n===2?4:11+7*(n-3)
 let dmg=Math.round(scale*a/(a+b))
 return {dmg,block:scale-dmg}
}
function parts(i,n){
 return indexed()&&i===state.lens?indexEffect(i,n):payoff(i,n)
}
function indexBonus(cards){
 if(!indexed())return {dmg:0,block:0}
 let trained=state.patterns.includes(state.lens)
 let deep=cards.length>=3&&Math.max(...cards.map(c=>c.v))>=100
 return {dmg:(trained?2:0)+(deep?3:0),block:trained?2:0}
}

// Each matching spell can contribute one rider. Derive the preview and resolution
// from the same immutable snapshot so that stacking does not depend on cast order.
const abilities=[
 ['Inheritance','Next cast gains the sum of the two prior cast lengths, including this one (max 6).',n=>({echo:Math.min(6,n+(state.prior||0))})],
 ['Indivisible','Pierce all armor. The armor stays intact.',()=>({pierce:1})],
 ['Duplication','Draw 2 cards.',()=>({draw:2})],
 ['One more','Gain one extra Shift.',()=>({shift:1})],
 ['Pair off','Weaken the attack by 1 per pair of cards.',n=>({weak:Math.floor(n/2)})],
 ['Odd one out','Draw 1. With an odd number of cards, draw 2 instead.',n=>({draw:1+n%2})],
 ['Mirror wall','Reflect blocked damage up to the length of the new square border (max 7).',n=>({reflect:Math.min(7,2*n-1)})],
 ['Next layer','Start next turn with 1 block for each card in the next row.',n=>({bank:n+1})],
 ['Double step','Gain a Double and add 1 damage to your next cast.',()=>({double:1,echo:1})],
 ['Five points','Apply 5 burn, then lose 1 burn each enemy turn.',()=>({burn:5})],
 ['Triplicate','Draw 3 cards.',()=>({draw:3})],
 ['Adjacent sides','Gain a Shift and a Double.',()=>({double:1,shift:1})],
 ['Second lineage','Next cast gains 2 damage and 1 block.',()=>({echo:2,guard:1})],
 ['Three echoes','Next cast gains 3 damage. Draw 1 card.',()=>({echo:3,draw:1})],
 ['Double memory','Next cast gains twice the previous cast length in block (max 8, starts at 2).',()=>({guard:Math.min(8,2*(state.prior||1))})],
 ['Balanced brackets','Pair a sword and shield to heal 2 HP. Otherwise draw 2.',(n,c)=>c.some(x=>x.k===0)&&c.some(x=>x.k===1)?{heal:2}:{draw:2}],
 ['Regroup','Gain a Redraw and draw 1.',()=>({redraw:1,draw:1})],
 ['Split the sum','Split cards between immediate draws and next turn’s block.',n=>({draw:Math.floor(n/2),bank:Math.ceil(n/2)})],
 ['Permute','Gain a Redraw. Draw 1 per distinct suit.',(n,c)=>({redraw:1,draw:new Set(c.map(x=>x.k)).size})],
 ['All ones','Apply 1 burn per binary one in the largest term (max 4).',(n,c)=>({burn:Math.min(4,weight(Math.max(...c.map(x=>x.v))))})],
 ['Outer ring','Reflect up to 6 blocked damage.',()=>({reflect:6})],
 ['Three axes','Gain Shift, Double and Redraw.',()=>({shift:1,double:1,redraw:1})],
 ['Stone layers','Bank 2 block per card for next turn.',n=>({bank:2*n})],
 ['Four faces','Weaken by 2 and bank 2 block for next turn.',()=>({weak:2,bank:2})],
 ['Backtrack','Recover the first spent card in sequence order. Restore its printed rank.',()=>({returnCard:1})],
 ['Skip a step','Draw 1 and bank 3 block for next turn.',()=>({draw:1,bank:3})],
 ['Reach one','Heal 1 HP and remove 1 point of incoming attack.',()=>({heal:1,weak:1})],
 ['Surplus','Earn 3 gold and draw 1.',()=>({gold:3,draw:1})],
 ['Lucky draw','Gain a Redraw and 2 gold.',()=>({gold:2,redraw:1})],
 ['Two factors','Apply 2 burn and weaken by 2.',()=>({burn:2,weak:2})],
 ['Break apart','Shatter all armor before striking.',()=>({shatter:1})],
 ['Two apart','Pierce armor and add 2 damage to the next cast.',()=>({pierce:1,echo:2})],
 ['Read backward','Reflect up to 4 blocked damage. Gain a Redraw.',()=>({reflect:4,redraw:1})],
 ['Even parity','Weaken by 2 and gain a Double.',()=>({weak:2,double:1})],
 ['Odd parity','Apply 3 burn and gain a Shift.',()=>({burn:3,shift:1})],
 ['Smooth factors','Earn 2 gold. Gain a Shift and a Double.',()=>({gold:2,shift:1,double:1})],
 ['Run lengths','Draw one card plus one per repeated value beyond its first copy.',(n,c)=>({draw:1+n-new Set(c.map(x=>x.v)).size})],
 ['Set bits','Next cast gains the highest weight played in damage.',(n,c)=>({echo:Math.max(...c.map(x=>x.v))})],
 ['Level path','Weaken by 1 per distinct suit. Draw 1.',(n,c)=>({weak:new Set(c.map(x=>x.k)).size,draw:1})],
 ['Extra slice','Earn 1 gold per card and gain a Shift.',n=>({gold:n,shift:1})],
 ['Four echoes','Next cast gains 4 damage. Draw 1 card and gain 2 block.',()=>({echo:4,draw:1,block:2})],
 ['Volume','Pierce armor and gain 3 block per term.',n=>({pierce:1,block:3*n})],
 ['Area','Gain block equal to the number of terms, squared (max 16).',n=>({block:Math.min(16,n*n)})]
]
function effects(cards,hits){
 let result={}
 if(cards.length>=3)for(let i of hits){
  let fx=abilities[i][2](cards.length,cards)
  for(let key in fx)result[key]=(result[key]||0)+fx[key]
 }
 return result
}
function resolveEffects(m,cards){
 let s=state,f=m.fx
 s.echo=f.echo||0;s.guard=f.guard||0;s.prior=cards.length
 for(let key of ['weak','burn','reflect','bank','shift','double','redraw','gold'])s[key]=(s[key]||0)+(f[key]||0)
 heal(f.heal||0)
 let retrieved
 if(f.returnCard){
  // RECAMAN rather than a bare 24. `abilities` is aligned to `seqs` by index and
  // tier-test asserts that alignment, but the assertion cannot tell you WHICH
  // sequence a literal index means — and this is the only place in the engine
  // that reaches into `seqs` for a specific entry rather than the one in play.
  // Inserting a sequence above position 24 silently retargets this effect.
  let a=seqs[RECAMAN][2],start=handMatches(cards).get(RECAMAN)
  retrieved=m.trans?cards.slice().sort((a,b)=>a.v-b.v)[0]:cards.find(c=>c.v===a[start])
 }
 discard(m.ids)
 if(retrieved){
  let c=s.deck.find(c=>c.id===retrieved.id)
  s.used.splice(s.used.indexOf(c.id),1);s.hand.push({...c,base:c.v})
 }
 // Unspent bonus draws survive a last cast, with an eight-card hand limit.
 let extra=(f.draw||0)+(s.extra||0)
 if(s.casts){
  let now=Math.min(extra,Math.max(0,handLimit()-s.hand.length))
  draw(now);extra-=now
 }
 s.extra=extra
}
function retaliation(s=state){
 let burn=s.burn||0
 let reflect=burn>=s.life?0:Math.min(s.block,intent(),s.reflect||0)
 return {burn,reflect,loss:burn>=s.life?0:Math.max(0,intent()-s.block)}
}

// Each threat has one source of truth for the preview and the actual cast.
const foes=[
 null,
 ['Duskwing',42,[8,5,12],'Include the glowing Fibonacci term to cut its dive by 3.',0,'Wingbeat'],
 ['Moss Colossus',63,[10,16,9],'Armor grows in squares. Play the new odd border to break it.',6,'Square wall'],
 ['Ash Oracle',54,[8,12,15],'On triangular turns, include the turn number or lose two draws next turn.',7,'Ashfall'],
 ['Frostfang',56,[8,12,16],'Each turn adds 2 attack. Play the marked even term to clear the entire bonus.',4,'Cold snap'],
 ['The Last King',151,[14,18,10,20],'Play the marked prime to shatter the crown and silence its rage for this turn.',1,'Prime decree'],
 ['Gearhorn',59,[11,14,10],'Its shell doubles every turn. A power-of-two sum cracks it and stops its growth.',2,'Clockwork'],
 ['Star Jelly',55,[10,12,13],'It heals in triangular steps. Cast exactly 3 or 6 cards to stop the pulse.',7,'Star tide'],
 ['Paper Crane',53,[9,15,11],'Match your sum’s parity to the number of ones in the turn’s binary digits. Other casts deal half damage.',37,'Mountain fold'],
 ['Cinder Fox',57,[10,12,12],'Three tails feed a Tribonacci blaze. Play all three suits together to reset it.',13,'Three tails'],
 ['Lady Meridian',137,[13,18,15,12],'Follow Recamán’s jumps. Match the target by value or sum to reclaim Index and keep your next turn intact.',24,'Stolen hour'],
 ['Jade Ouroboros',154,[11,15,12],'Its bite grows like Fibonacci. Cast the two preceding terms together to break the cycle.',0,'Twin fangs']
]
const bosses=[5,10,11],isBoss=f=>bosses.includes(f)
function threat(s=state){
 let f=s.foe,t=s.turn,k=s.step||0,seq=seqs[foes[f][4]][2],at=i=>seq[wrap(i,seq.length)]
 let v=0,bonus=0,armor=0,heal=0,goal='',result='',detail='',open=true,trail=[]
 switch(f){
 case 1:
  v=at(t+1);trail=seq.slice(t+1,t+4);goal='Play '+v;result='−3 attack'
  detail='Each new target adds the previous two. Include '+v+' anywhere in a valid cast to reduce the dive by 3.';break
 case 2:
  v=2*t-1;armor=Math.min(16,t*t);goal='Play '+v;result='Break armor'
  detail='A '+t+' × '+t+' square adds '+v+' new tiles to the last square. Its armor resets each turn, capped at 16. Play '+v+' to remove it before damage.';break
 case 3:
  v=t;open=Number.isInteger((Math.sqrt(8*t+1)-1)/2);goal=open?'Play '+t:'Safe turn';result=open?'Save 2 draws':'No ashfall'
  detail='The ash falls on turns 1, 3, 6, 10, 15, … as the gaps grow by one. On those turns, include the turn number in a cast to draw seven cards next turn instead of five.';break
 case 4:
  v=t*2;bonus=k*2;goal='Play '+v;result='Clear +'+bonus
  detail='Even targets rise by two. Each missed turn adds 2 attack until you play the current even number. A hit clears the bonus now and starts the next turn at zero.';break
 case 5:
  v=at(t-1);trail=seq.slice(t-1,t+2);armor=angry()?8:5;bonus=angry()?5:0;goal='Play '+v;result='Break crown'
  detail='The crown follows successive primes. At half HP or less the king gains 5 attack and starts turns with 8 armor instead of 5. Play '+v+' to break all armor, cancel rage and weaken by 3 this turn.';break
 case 6:
  armor=2**Math.min(k+1,4);goal='Sum to 2ⁿ';result='Crack shell'
  detail='The shell doubles from 2 to 4, 8 and 16 armor. Make the sum of one cast a power of two (for example 3 + 5 = 8) to shatter it before damage and restart at 2 next turn.';break
 case 7:
  heal=triangle(Math.min(5,t+1));goal='Cast 3 or 6';result='Stop +'+heal+' HP'
  detail='The jelly heals after attacking, adding one longer row each turn up to 15 HP. Cast a triangular number of cards (3 or 6) in one cast to stop the heal. Lethal hits still win.';break
 case 8:
  v=weight(t)%2;goal=(v?'Odd':'Even')+' sum';result='Full damage'
  detail='Turn '+t+' is '+bits(t)+' in binary, with '+weight(t)+' ones. Each cast needs an '+(v?'odd':'even')+' sum to deal full damage. Otherwise damage halves, rounded down. The fold applies to every cast.';break
 case 9:
  bonus=Math.min(16,at(k));trail=seq.slice(k,k+3);goal='All 3 suits';result='Quench +'+bonus
  detail='The flame adds the previous three terms, starting from 0, 0, 1. Its attack bonus caps at 16. Cast sword, shield and flame together to remove it now and restart at 1 next turn.';break
 case 10:
  v=at(t-1);trail=seq.slice(t-1,t+2);goal='Play or sum '+v;result='Keep casts'
  detail='Jump back by the turn number if the landing is positive and unused, otherwise jump forward. Include '+v+' or total '+v+' to refresh Index once this turn. A miss costs one cast next turn, leaving at least one.';break
 case 11:
  v=at(k+3);bonus=Math.min(21,v);trail=[at(k+1),at(k+2),v];goal='Play '+trail[0]+' & '+trail[1];result='Stop +'+bonus
  detail='The next bite adds '+trail[0]+' + '+trail[1]+' = '+v+' attack (capped at 21). Include both addends in one cast to cancel that bonus, inflict 3 burn and reset the next bite to 3.';break
 }
 return {v,bonus,armor,heal,goal,result,detail,open,trail}
}
function counter(nums,cards){
 let s=state,f=s.foe,q=threat(),sum=nums.reduce((a,b)=>a+b,0)
 if(!q.open||s.broken)return false
 switch(f){
 case 6:return sum>0&&Number.isInteger(Math.log2(sum))
 case 7:return nums.length===3||nums.length===6
 case 8:return sum%2===q.v
 case 9:return new Set(cards.map(c=>c.k)).size===3
 case 10:return nums.includes(q.v)||sum===q.v
 case 11:return nums.includes(q.trail[0])&&nums.includes(q.trail[1])
 default:return nums.includes(q.v)
 }
}
function resolveCounter(m){
 let s=state
 if(m.counter&&s.foe!==8){
  s.broken=true
  if(s.foe===10)s.indexSpent=false
 }
}
// All transformations operate on the actual face values, in ascending order.
// A recipe must produce an exact, ordered OEIS stretch to be offered.
const transforms=[
 ['Δ','Differences','Subtract each value from its right neighbor.',a=>a.slice(1).map((x,i)=>x-a[i])],
 ['Σ','Partial sums','Add each term to the running total.',a=>a.map((x,i)=>a.slice(0,i+1).reduce((u,v)=>u+v,0))],
 ['⊕','Neighbor sums','Add overlapping pairs of neighbors.',a=>a.slice(1).map((x,i)=>x+a[i])],
 ['x²','Squares','Square each value.',a=>a.map(x=>x*x)],
 ['x³','Cubes','Cube each value.',a=>a.map(x=>x**3)],
 ['×2','Double all','Double each value.',a=>a.map(x=>x*2)],
 ['−1','Predecessors','Subtract one from every value.',a=>a.map(x=>x-1)],
 ['+1','Successors','Add one to every value.',a=>a.map(x=>x+1)],
 ['÷2','Halves','Divide each value by two.',a=>a.map(x=>x/2)],
 ['√','Roots','Take positive square roots.',a=>a.map(Math.sqrt)],
 ['Δ²','Second differences','Take successive gaps twice.',a=>a.slice(2).map((x,i)=>x-2*a[i+1]+a[i])],
 ['÷','Neighbor ratios','Divide each value after the first by the one before it.',a=>a.slice(1).map((x,i)=>x/a[i])]
]
const scholars=[
 ['Arithmetician','Coprime strike','When the smallest and largest values share no factor above 1, deal 3 extra damage and pierce armor.',1],
 ['Analyst','Chain rule','Start with two extra transforms per fight. Each transformed cast draws a card and banks 3 block.',6],
 ['Geometer','Tessellation','Play a shape such as Squares or Triangular to gain 4 block and reflect up to 4 blocked damage.',7]
]
const mathRelics={
 newton:['Newton’s Prism','gem','One more transform per battle. Differences and second differences inflict 4 burn.'],
 gauss:['Gauss’s Clock','clock','When two played values have the same remainder modulo 7, weaken by 3.'],
 pascal:['Pascal’s Chalice','bell','If two played terms add to a third, draw 2 cards. Each term needs its own card.'],
 euclid:['Euclid’s Compass','eye','If the smallest and largest values have a common factor above 1, bank 5 block.'],
 pythagoras:['Right Angle','bolt','Any three values forming a right triangle deal 15 bonus damage and heal 3 HP.'],
 cantor:['Cantor’s Dust','fire','Cast 3 or 6 terms to inflict 2 burn and gain a Shift.'],
 kepler:['Kepler’s Star','logo','Double the rewards from sequence identities.']
}
const gcd=(a,b)=>b?gcd(b,a%b):a
const finalFloor=()=>state.stages||5
const chapter=f=>f===1?0:f<=3?1:f<=5?2:3
const regions=['Counting Gardens','Primeval Forest','Clockwork City','The Observatory']
const terrain=['','A prime sum adds 3 damage.','Equal first and last residues modulo 3 add 4 block.','An identity restores one transform.']
const lessonsOfRoad=[
 ['The forked oak','Which pair is coprime?', ['14 and 21','14 and 25','14 and 35'],1,'14 = 2 × 7 and 25 = 5². Their only common positive divisor is 1.','euclid'],
 ['The bronze dial','The clock has seven hours. Which value lands on the same hour as 3?', ['31','33','35'],0,'31 = 4 × 7 + 3. Subtracting four full cycles leaves 3.','gauss'],
 ['The star chart','The gaps in 1, 4, 9, 16 are 3, 5, 7. Which constant appears in the second differences?', ['4','1','2'],2,'5 − 3 = 2 and 7 − 5 = 2. Squaring produces constant second differences.','newton']
]
// Edges track pairs of spell families. Each stores a verifiable worked example.
const links=[
 [18,3,11,[24,120,720,5040],"Divide neighboring factorials. The common factors cancel, leaving the next counting number.",'echo',7],
 [37,2,-1,[],"Each power of two has binary weight 1. For example, 16 is 10000.","shift",1],
 [2,4,-1,[],"All powers of two after 1 are even. Dividing by 2 simply steps back one exponent.","draw",1],
 [15,2,-1,[],"There are 2⁶ = 64 strings of six opening or closing brackets. Exactly C(3) = 5 of those strings are balanced.","bank",4],
 [0,7,-1,[],"Both sequences contain 1, 3 and 21. In particular, F(8) = T(6) = 21.","heal",2],
 [5,1,-1,[],"Every prime after 2 is odd. An even integer greater than 2 has 2 as a proper divisor.","echo",4],
 [6,5,0,[1,4,9,16],'A square grows by an odd border.','reflect',6],
 [3,7,1,[1,2,3,4],'Stack rows of increasing length to build a triangle.','bank',6],
 [7,6,2,[1,3,6,10],'Two neighboring triangular numbers tile a square.','guard',7],
 [3,6,3,[2,3,4,5],'An n by n grid has n² cells.','shift',1],
 [3,21,4,[1,2,3,4],'Stack n squares of area n² to get n³.','burn',4],
 [3,4,5,[2,3,4,5],'Take two copies of each counting number.','draw',2],
 [5,4,7,[1,3,5,7],'Add one to an odd number to complete a pair.','weak',4],
 [7,11,5,[1,3,6,10],'Two equal triangular arrays fit inside an n by (n + 1) rectangle.','echo',8],
 [7,23,1,[1,3,6,10],'Stack triangular layers to build a tetrahedron.','bank',9],
 [6,22,1,[1,4,9,16],'Stack square layers to build a pyramid.','reflect',8],
 [7,39,7,[1,3,6,10],'Each new line in general position adds one more piece than the previous line. Start with one piece.','gold',5],
 [2,19,6,[2,4,8,16],'Subtract one from a power of two to fill all lower bits with ones.','burn',5],
 [2,1,-1,[],'2³ − 1 = 7 is prime, but 2⁴ − 1 = 15 is composite. A prime result requires a prime exponent.','weak',3],
 [11,4,0,[2,6,12,20],'Neighboring oblongs differ by an even number.','double',1],
 [21,20,0,[1,8,27,64],'The difference between consecutive cubes is a centered hexagonal number.','echo',9],
 [12,0,-1,[],'L(n) = F(n−1) + F(n+1). For n = 5, 11 = 3 + 8.','draw',2],
 [0,1,-1,[],'The same stretch 2, 3, 5 occurs in both sequences. Only some Fibonacci numbers are prime.','echo',5],
 [15,16,-1,[],'Catalan counts noncrossing partitions. Bell counts all set partitions. At n = 4 the single crossing adds one, giving 14 + 1 = 15.','heal',3],
 [18,15,-1,[],'C(n) = (2n)! / (n! × (n+1)!). At n = 3 this gives 720 / (6 × 24) = 5.','redraw',1],
 [24,7,-1,[],'Recamán’s first jumps go forward by 1, 2, 3 and reach 6. The fourth jump goes back to 2 instead of reaching 10.','shift',1],
 [33,34,-1,[],'Every positive integer has either an even or an odd number of binary ones. Together these two sequences cover them all.','weak',4],
 [37,34,-1,[],'The binary weight of 7 is 3. Its odd weight puts 7 in the odious sequence.','burn',4],
 [1,30,-1,[],'Every integer above 1 is prime or composite. For example, 7 is prime and 8 = 2 × 4 is composite.','shatter',1],
 [1,31,-1,[],'A twin prime start p is prime with p + 2 also prime. For 11 the partner is 13.','draw',2],
 [29,30,-1,[],'Semiprimes form a subset of the composites. The factors of 9 are 3 × 3, while 8 needs three prime factors.','echo',6],
 [17,16,-1,[],'Ignoring the labels on set partitions leaves integer partitions. Five set partitions of three objects give just three size patterns.','bank',6],
 [13,0,-1,[],'Tribonacci adds three previous terms. Fibonacci adds two. At 1, 1, 2 the next values are 4 and 3.','guard',6],
 [8,0,-1,[],'Pell doubles the latest term before adding its neighbor. From 1, 2 it gives 5 where Fibonacci gives 3.','double',1],
 [14,0,-1,[],'Jacobsthal doubles the older term. From 1, 1 it gives 3 where Fibonacci gives 2.','echo',6],
 [25,0,-1,[],'Padovan skips the newest term and adds the two before it. For 2, 3, 4 that gives 5 instead of 7.','weak',3],
 [10,2,-1,[],'For a string of length 3 there are 3³ = 27 choices with three symbols, but 2³ = 8 with two.','burn',4],
 [10,35,-1,[],'Every power of 3 is 5-smooth because it has no prime factor above 5.','gold',4],
 [9,7,-1,[],'Pentagonal numbers exceed triangular numbers by n(n−1). At n = 4, 22 − 10 = 12.','reflect',5],
 [26,6,-1,[],'Square and add digits to test happiness. For 13, the sum 1² + 3² = 10 leads to 1.','heal',2],
 [27,30,-1,[],'An abundant number must be composite. The proper divisors of 12 add to 16, which exceeds 12.','guard',7],
 [28,5,-1,[],'The first lucky-number sieve removes every second integer, so only odds can survive.','redraw',1],
 [32,19,-1,[],'All positive Mersenne numbers are binary palindromes. For instance 15 is 1111.','reflect',5],
 [36,3,-1,[],'Golomb repeats each counting number k exactly a(k) times. Its first runs are 1, 22, 33, 444.','draw',2],
 [38,15,-1,[],'Motzkin paths allow horizontal steps. Without those steps, paths of length 2n are counted by Catalan numbers.','bank',6],
 // Tetranacci's two links, and both witnesses were measured rather than guessed:
 // tools/overlap.cjs reports six shared windows with Powers of 2, the longest
 // being {1,2,4,8}, and a shared {1,1,2,4} with Tribonacci.
 //
 // The powers link is the one worth teaching. A term is the sum of the four
 // before it, so while fewer than four exist the sum is of everything — which is
 // exactly doubling. The sequences separate the moment the window fills.
 [40,2,-1,[1,2,4,8],'Each term sums the four before it, so while fewer than four exist it sums all of them — which doubles. The two part at the fifth term, where Tetranacci gives 15 and the powers give 16.','echo',7],
 [40,13,-1,[1,1,2,4],'Tribonacci sums three terms and Tetranacci four. Both pass through 1, 1, 2, 4 and separate at the next one: 7 against 8.','draw',2],
 // Fibonacci cubed reaches Cubes, which shares no window with anything else.
 [41,21,-1,[1,8,27],'Cubing Fibonacci passes through 1, 8 and 27, which are also the first three cubes. The fourth cube is 64, but the fourth Fibonacci cube is 5³ = 125.','burn',5],
 [41,0,-1,[],'These are the cubes of Fibonacci numbers, not a recurrence of their own. 2³ = 8 and 3³ = 27, but 8 + 27 is not 125.','bank',6],
 // Fibonacci squared is the bridge between the squares and the recurrences.
 [42,6,-1,[1,4,9,25],'Squaring Fibonacci lands on squares of its own terms: 1, 4, 9 and 25 are all perfect squares, but 16 is missing because 4 is not a Fibonacci number.','reflect',6],
 [42,0,-1,[],'Two neighbouring Fibonacci squares do not add to the next one. What does hold is that F(n−1) × F(n+1) differs from F(n)² by exactly 1, alternating in sign.','echo',6]
]
function chooseIdentity(hits,source){
 let prior=state.lastHits||[],found=[]
 for(let j=0;j<links.length;j++){
  let [a,b]=links[j]
  if((state.fired||[]).includes(j))continue
  let to=hits.includes(b)?b:hits.includes(a)?a:null
  if(to===null)continue
  let other=to===a?b:a
  if(source.includes(other)||prior.includes(other)||hits.includes(other)||hits.includes(a)&&prior.includes(b))found.push(j)
 }
 return found.sort((a,b)=>Number(meta.links?.includes(a)||false)-Number(meta.links?.includes(b)||false))[0]??-1
}
function addMath(m,cards,source=[]){
 let s=state,a=m.nums,n=a.length,lo=a[0],hi=a[n-1],notes=m.notes=[],fx=m.fx
 const give=(k,v)=>fx[k]=(fx[k]||0)+v
 let common=gcd(lo,hi)
 if(s.job===0&&common===1){m.dmg+=3;fx.pierce=1;notes.push('Coprime strike · +3 damage and pierce')}
 if(s.job===1&&m.trans){give('draw',1);give('bank',3);notes.push('Chain rule · Draw 1 and bank 3')}
 if(s.job===2&&m.hits.some(i=>[6,7,9,11,20,21,22,23].includes(i))){m.block+=4;give('reflect',4);notes.push('Tessellation · +4 block and 4 reflect')}
 if(has('euclid')&&common>1){give('bank',5);notes.push('Euclid · GCD '+common)}
 if(has('gauss')&&new Set(a.map(x=>x%7)).size<n){give('weak',3);notes.push('Gauss · Equal residues')}
 if(has('cantor')&&[3,6].includes(n)){give('burn',2);give('shift',1);notes.push('Cantor · '+n+' terms')}
 if(has('newton')&&[0,10].includes(m.trans?.op)){give('burn',4);notes.push('Newton · Differences')}
 if(has('pascal')||has('pythagoras')){
  let p=false,q=false
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++){
   p||=a[i]+a[j]===a[k]
   if(has('pythagoras'))q||=BigInt(a[i])**2n+BigInt(a[j])**2n===BigInt(a[k])**2n
  }
  if(has('pascal')&&p){give('draw',2);notes.push('Pascal · Additive triple')}
  if(has('pythagoras')&&q){m.dmg+=15;give('heal',3);notes.push('Right Angle · +15 damage')}
 }
 if(s.stages===7){
  if(chapter(s.floor)===1&&prime(a.reduce((x,y)=>x+y,0))){m.dmg+=3;notes.push('Forest · Prime sum +3 damage')}
  if(chapter(s.floor)===2&&(hi-lo)%3===0){m.block+=4;notes.push('Clockwork · +4 block')}
 }
 m.link=s.stages&&canLink()?chooseIdentity(m.hits,source):-1
 if(m.link>=0){
  let [i,j,,,,k,v]=links[m.link]
  give(k,v*(has('kepler')?2:1));notes.push(seqs[i][0]+' ↔ '+seqs[j][0])
 }
 return m
}
function castPreview(cards,spec){
 let s=state
 if(!spec)return match(cards)
 if(!s.charges||cards.length<2||!transforms[spec.op]||!opPool().includes(spec.op))return null
 let input=cards.map(c=>c.v).sort((a,b)=>a-b),out=transforms[spec.op][3](input)
 let j=matches(out).get(spec.target)
 if(j==null)return null
 let series=seqs[spec.target][2]
 if(!out.every((x,k)=>series[j+k]===x)){
  j=series.findIndex((_,idx)=>out.every((x,k)=>series[idx+k]===x))
  if(j<0)return null
 }
 let source=[...handMatches(cards).keys()]
 let base=indexEffect(spec.target,out.length)
 let m={...base,hits:[spec.target],ids:cards.map(c=>c.id),nums:out.slice().sort((a,b)=>a-b),trans:{op:spec.op,target:spec.target,input,out,j},fx:{},penalty:0}
 // All spent cards retain their suit bonuses. Output length sets the spell tier.
 m.dmg+=4+Math.max(0,cards.length-out.length)*2
 suitBonus(m,cards)
 let ordered=cards.slice().sort((a,b)=>a.v-b.v)
 let mapped=out.map((v,k)=>({...ordered[k],v}))
 if(out.length>=3)m.fx=abilities[spec.target][2](out.length,mapped)
 return finishCast(m,cards,source)
}
function suitBonus(m,cards){
 for(let c of cards){
  if(c.k===0)m.dmg+=c.p+(has('edge')?2:0)
  if(c.k===1)m.block+=c.p+(has('mirror')?2:0)
  if(c.k===2){m.dmg+=c.p+(has('flame')?2:0);m.block+=c.p+(has('flame')?1:0)}
 }
 if(has('coil')&&cards.length>=4)m.dmg+=10
 if(has('prism')&&state.casts===(state.startCasts||cap()))m.block+=4
 m.dmg+=state.echo||0;m.block+=state.guard||0
}
function finishCast(m,cards,source=[]){
 let s=state
 addMath(m,cards,source)
 let fx=m.fx,answer=m.counter=counter(m.nums,cards)
 if(answer){
  if([2,5,6].includes(s.foe))fx.shatter=1
  if([1,5].includes(s.foe))fx.weak=(fx.weak||0)+3
  if(s.foe===11)fx.burn=(fx.burn||0)+3
 }
 journeyPreview(m,cards)
 m.penalty=s.foe===8&&!answer?Math.ceil(m.dmg/2):0
 m.dmg-=m.penalty
 m.loss=Math.min(s.life,Math.max(0,m.dmg-(fx.pierce||fx.shatter?0:s.armor)))
 return m
}
function transformChoices(cards){
 let list=[]
 if(!canTransform()||!state.charges||!state.casts||state.mode!=='battle'||cards.length<2)return list
 let a=cards.map(c=>c.v).sort((a,b)=>a-b)
 let open=opPool()
 transforms.forEach(([,,,fn],op)=>{
  if(!open.includes(op))return
  let out=fn(a)
  if(!out.every(x=>x>0&&Number.isSafeInteger(x)))return
  for(let target of matches(out).keys()){
   let m=castPreview(cards,{op,target})
   if(m)list.push(m)
  }
 })
 return list
}

function recharge(s=state){
 if((s.tier??GRADE_DEFAULT)<1)return 0
 return 2+(s.job===1?2:0)+(s.relics.includes('newton')?1:0)
}
function adventurer(job){
 let s=state
 if(s.job!=null||!scholars[job]||!jobPool().includes(job))return
 s.job=job;s.charges=recharge(s);s.stages??=5
 if(canIndex()&&s.castsMade===0&&s.turn===1&&s.floor===1){
  s.lens=scholars[job][3];s.page=0
  s.indexMode=true;s.preferIndex=true
 }
}
// The save format's version, and the only thing in the file that is allowed to
// decide how the rest of it is read.
//
// ── WHY A NUMBER AND NOT MORE `??=` ───────────────────────────────────────
//
// Every migration so far has been expressible as a default: a field absent means
// the old behaviour, so `s.tier ??= GRADE_DEFAULT` correctly gives a
// pre-complexity save College rules. That works for ADDITIONS and for nothing
// else. The first change that re-interprets a field already present — renaming
// one, changing a unit, splitting `journey.log` — cannot be written as a default,
// because the field is there and looks valid. Without a version there is no
// expression that distinguishes "written under the old meaning" from "written
// under the new one", and the only remaining option at that point is to discard
// every save in the wild.
//
// So: the number exists before it is needed, which is the only time it can be
// added for free. Version 1 is implicit — any save written before this field.
const SAVE_VERSION=2
function migrate(){
 let s=state
 // Absent means version 1, which is every save written before the field existed.
 // Read before the `??=` block below, so a future branch can act on the old
 // shape before the defaults paper over it.
 s.v??=1
 // Complexity predates nothing: a save without it kept Index and the Atlas.
 s.tier??=GRADE_DEFAULT
 s.seed??=0
 if(s.rng)setSeed(s.rng)
 initLens(s);s.stages??=5;s.charges??=recharge(s);s.fired??=[];s.lastHits??=[]
 meta.links??=[];s.links??=[];s.weaves??=0
 // Stamped last, so anything added above can still see the version it arrived as.
 s.v=SAVE_VERSION
}
// Campaign rules are fixed at the start of a run. Old saves keep their original balance.
const levels={
 study:['Study','56 HP, two redraws, lighter attacks and optional goals.',56,.88,-2],
 normal:['Expedition','44 HP. Practice for three floors, then face two-turn challenges.',44,1,0],
 hard:['Expert','44 HP. Challenges start on floor 2. Repeating a spell costs 4 damage and block.',44,1.12,2],
 master:['Master','40 HP. A new challenge every turn from floor 2. Repeats cost 6 damage and block.',40,1.19,4]
}
// ===== Complexity =====
// Difficulty decides how hard the enemies hit. Complexity decides which
// mechanics exist at all, and how much of the interface is drawn. The two are
// independent: a Doctorate run can be set to Study, and an Elementary run to
// Master. Saves made before complexity existed default to College, which is
// exactly the old behaviour.
const grades=[
 ['Elementary','Count, add and spot shapes. One way to cast, a six-card hand and eleven sequences.'],
 ['High school','Adds \u0394 Transform, algebra and solid shapes. Twenty-two sequences.'],
 ['College','Adds Index mode, the Link Atlas and every specialization. Thirty-four sequences.'],
 ['Doctorate','The whole catalogue, including self-referential and sieve sequences, and no worked hints.']
]
// One rating per entry, aligned by index with the table it grades.
const seqGrade=[0,0,0,0,0,0,0,0,1,1,0,0,1,1,2,2,3,2,1,1,1,0,1,1,3,3,2,2,3,2,1,2,2,2,2,2,3,2,3,1,3,3,2]
const opGrade=[1,1,1,1,2,1,1,1,1,2,2,2]
const goalGrade=[0,0,1,2,0,0,2,0,0,0,0,0]
const perkGrade=[0,0,1,1,0,0,0,0,2,2,0,0]
const foeGrade=[0,0,0,0,0,0,0,0,2,1,2,0]
const jobGrade=[0,1,0]
const relicGrade={newton:1,kepler:2}
const GRADE_DEFAULT=2
const grade=()=>(typeof state==='object'&&state?state.tier:null)??GRADE_DEFAULT
const allows=g=>grade()>=g
const canTransform=()=>allows(1)
const canIndex=()=>allows(2)
const canLink=()=>allows(2)
const handSize=()=>grade()>0?7:6
const handLimit=()=>grade()>0?8:7
// A lesson: an explicit catalogue, narrower than the tier's.
//
// ── WHY IT NARROWS RATHER THAN REPLACES ───────────────────────────────────
//
// A lesson restricts WHICH SEQUENCES are in play. It does not touch which
// mechanics exist — that is the tier's job, and the two are deliberately not the
// same axis. So a lesson is always a subset of its tier's pool: a teacher picking
// twelve sequences for Elementary gets Elementary's mechanics over those twelve,
// not Doctorate's over a short list. The picker only ever shows in-tier entries,
// so there is no silent dropping of a pick.
//
// ── WHY THERE IS A FLOOR ──────────────────────────────────────────────────
//
// `newGame` equips `seqPool().slice(0,8)`, rewards draw from what is left, and
// several floor goals need two sequences in one hand. Below about eight entries a
// goal becomes unmeetable, which `tier-test` is emphatic about: an unmeetable goal
// is a silent permanent attack penalty rather than a visible failure. LESSON_MIN
// is that floor and `lessonOf` refuses anything under it.
const LESSON_MIN=8
const lessonSet=()=>state?.lesson||null
const inPool=i=>seqGrade[i]<=grade()&&(!lessonSet()||lessonSet().includes(i))
const seqPool=(t=grade())=>{
 let pool=seqs.map((_,i)=>i).filter(i=>seqGrade[i]<=t)
 let lesson=lessonSet()
 return lesson?pool.filter(i=>lesson.includes(i)):pool
}
// A lesson code: one tier character, then the chosen set as a 40-bit field.
//
// Base 36 and uppercase so it survives being read aloud, written on a board and
// typed back. Forty sequences need forty bits, which is eight base-36 characters
// (36⁸ ≈ 2.8e12 against 2⁴⁰ ≈ 1.1e12), so the code is nine characters and fixed
// width — a fixed width is what lets `lessonOf` reject a typo instead of decoding
// it into a different lesson.
// Width tracks the catalogue. Eight base-36 characters hold forty bits
// (36⁸ ≈ 2.8e12 against 2⁴⁰ ≈ 1.1e12) and stopped holding them the moment the
// catalogue reached forty-three, so the width is derived rather than written —
// `lesson-test` caught that overflow on the first run after the catalogue grew,
// which is the whole reason a fixed width is asserted at all.
//
// A code made against a narrower catalogue is now the WRONG LENGTH and is refused
// rather than decoded. That is the intended outcome: its bits meant different
// sequences, so reading it would hand back a different lesson. A code belongs to
// a build, and saying so out loud beats quietly meaning something else.
const LESSON_WIDTH=Math.ceil(seqs.length*Math.LN2/Math.log(36))
const lessonCode=(tier,set)=>{
 let bits=0n
 for(const i of set)bits|=1n<<BigInt(i)
 return String(tier)+bits.toString(36).toUpperCase().padStart(LESSON_WIDTH,'0')
}
// Decode, or null. Null covers every bad input — wrong length, bad tier, a bit
// set for a sequence the catalogue does not have, or fewer than LESSON_MIN
// entries — because a lesson that silently became a different lesson is worse
// than one that visibly refuses.
function lessonOf(code){
 if(typeof code!=='string')return null
 code=code.trim().toUpperCase()
 if(!new RegExp('^[0-3][0-9A-Z]{'+LESSON_WIDTH+'}$').test(code))return null
 let tier=Number(code[0]),bits=0n
 // BigInt throughout. `parseInt` over ten base-36 characters passes
 // Number.MAX_SAFE_INTEGER, and losing precision there would decode a valid code
 // into a NEIGHBOURING lesson instead of refusing it — the one outcome a fixed
 // width exists to prevent.
 for(const ch of code.slice(1)){
  const d=parseInt(ch,36)
  if(Number.isNaN(d))return null
  bits=bits*36n+BigInt(d)
 }
 let set=[]
 for(let i=0;i<seqs.length;i++)if((bits>>BigInt(i))&1n)set.push(i)
 // Any bit above the catalogue means the code was made against a different build.
 if(bits>>BigInt(seqs.length))return null
 if(set.length<LESSON_MIN)return null
 // Every pick has to be reachable at the tier the code carries, or the lesson
 // would claim sequences the run cannot show.
 if(set.some(i=>seqGrade[i]>tier))return null
 return {tier,set}
}
const goalPool=(t=grade())=>disciplines.map((_,i)=>i).filter(i=>goalGrade[i]<=t)
const bossPool=(t=grade())=>bosses.filter(f=>foeGrade[f]<=t)
const foePool=(t=grade())=>[2,3,4,6,7,8,9].filter(f=>foeGrade[f]<=t)
const jobPool=(t=grade())=>scholars.map((_,i)=>i).filter(i=>jobGrade[i]<=t)
const opPool=(t=grade())=>transforms.map((_,i)=>i).filter(i=>opGrade[i]<=t)
const relicPool=(t=grade())=>Object.keys(relics).filter(k=>(relicGrade[k]??0)<=t)
// Gating a mechanic withholds output as well as interface. Index is barely
// stronger per cast than Numbers; what it removes is the ability to choose,
// since it reaches the whole catalogue and can always be dialled to fit. The
// opposition scales to match, so that complexity stays a choice about what to
// think about and difficulty stays the only choice about how hard it is.
// Tuned against balance.cjs; see docs/analysis.md §3.
const gradeHP=[.82,.92,1,1.04]
const gradeAtk=[-3,-1,0,1]
// Expert and Master tax you for repeating a primary spell and put a deadline on
// every goal. Both assume you can switch spells freely, which needs Index, a
// transform or a wide catalogue. A narrow tier pays a proportionally smaller
// tax rather than an impossible one.
const gradeTax=[.25,1,1,1]
// The attack surcharge is a stronger lever than the repeat tax, so it gets its
// own gentler curve. Both are tuned against balance.cjs; see docs/analysis.md §3.
const gradeSurcharge=[.6,1,1,1]

const disciplines=[
 ['Three terms','Cast at least three terms.','Look for three neighboring ranks in Index. A three-term spell activates its special effect.',m=>m.nums.length>=3],
 ['Counter','Meet the enemy’s pattern.','Tap the enemy pattern for a worked example. You can change the sequence or starting index before committing.',m=>m.counter],
 ['Transform','Cast a transformation.','Open Δ Transform with no cards selected to explore your hand. Try printed ranks if you need smaller values.',m=>!!m.trans],
 ['Link','Activate an Atlas link.','Index Squares from n = 1. Transform three adjacent squares with Differences and choose Odds. You can also play connected spells in succession.',m=>m.link>=0],
 ['Three suits','Use a sword, shield and flame together.','Suits stay fixed in Index. Shift a rank to close a gap and use all three suits in one cast.',(m,c)=>new Set(c.map(x=>x.k)).size===3],
 ['Two spells','Match two spells in one cast.','Try 2, 3, 5 in Numbers. It belongs to both Primes and Fibonacci. A pair of 2 and 3 works too.',m=>m.hits.length>=2],
 ['Deep index','Cast 3+ terms, including a value of 100 or more.','Index Factorials starting at n = 5. Three adjacent ranks will usually do it.',m=>m.nums.length>=3&&m.nums.some(n=>n>=100)],
 ['Prime sum','Make the sum of a cast prime.','Two consecutive counting numbers such as 3 and 4 total a prime. Index Counting to try another pair.',m=>prime(m.nums.reduce((x,y)=>x+y,0))],
 ['Alter a rank','Cast a card changed by Shift or Double.','Change 1 to 2 using Shift, then match 2 and 3. Modifiers affect ranks before indexing.',(m,c)=>c.some(x=>(x.rank??x.v)!==x.base)],
 ['Perfect square','Include a perfect square greater than 1.','Try Squares in Index. Playing 4, 9 or 16 in another sequence works as well.',m=>m.nums.some(x=>x>1&&Number.isInteger(Math.sqrt(x)))],
 ['Change spell','Cast a different primary spell from your last one.','Check your previous spell, then switch your Index or play a different sequence in Numbers.',m=>state.lastHits.length>0&&state.lastHits[0]!==m.hits[0]],
 ['Even sum','Cast values whose total is even.','Two odd numbers always total an even number. Use the Odds sequence or a pair of evens.',m=>m.nums.reduce((x,y)=>x+y,0)%2===0]
]
const pathsOfStudy=[
 [['Sieve','If your cast totals a prime, inflict 3 burn.'],['Divisor','A common factor above 1 between the extremes grants 6 block.']],
 [['Cascade','A change of transform type adds 6 damage, including the first transform.'],['Reserve','A Numbers cast of 3+ terms recovers a transform once per turn.']],
 [['Rampart','A cast of 3+ terms with a perfect square banks 4 block.'],['Spikes','Every cast that grants reflection inflicts 2 burn.']],
 [['Riposte','A counter adds 7 damage.'],['Shelter','A counter heals 2 HP once per turn.']],
 [['Synthesis','An Atlas link adds 8 damage.'],['Momentum','An Atlas link draws 2 cards and grants a Shift.']],
 [['Precision','A two-term cast grants 4 block.'],['Reach','A cast of 4+ terms deals 6 extra damage.']]
]
function startJourney(mode){
 let s=state
 meta.grades??={}
 if(!Object.hasOwn(levels,mode))mode='normal'
 if(meta.lastBoss===s.boss)s.boss=shuffle(bossPool().filter(b=>b!==s.boss))[0]??s.boss
 if(s.planning!==true)meta.lastBoss=s.boss
 s.journey={mode,skills:[],cleared:[],misses:0,answered:0,attempts:0,log:[],runDamage:0}
 s.max=s.hp=levels[mode][2];s.hard=mode==='hard'||mode==='master'
 meta.records??={};meta.badges??={}
 if(meta.wins&&mode!=='study'){
  // Replay the skills the player has practiced least, with random tie breaks.
  let teachable=[0,1,2,3,5,7,8,9,11].filter(i=>goalGrade[i]<=grade())
  s.journey.practice=shuffle(teachable).sort((a,b)=>(meta.badges[a]||0)-(meta.badges[b]||0)).slice(0,4)
  s.journey.pending=s.journey.practice[0]
 }
}
function fatigue(){
 let full=state.journey?.mode==='master'?6:state.journey?.mode==='hard'?4:0
 return full?Math.max(2,Math.round(full*gradeTax[grade()])):0
}
function pressure(floor=state.floor,elite=state.elite){
 let mode=state.journey?.mode
 if(!mode||mode==='study'||floor<(mode==='normal'?4:2))return 0
 let base=(mode==='master'?6:mode==='hard'?5:4)+(elite?2:0)+(floor>=6?2:0)
 return Math.max(2,Math.round(base*gradeTax[grade()]))
}
function nextTask(floor,elite=false){
 let s=state,open=goalPool(),deck=[4,5,6,7,8,9,11].filter(x=>open.includes(x))
 // The first regular path walks the tier's goals in teaching order.
 if(!elite&&floor<=4)return s.journey.practice?.[floor-1]??open[Math.min(floor-1,open.length-1)]
 if(floor===7)return 1
 let recent=s.journey.log.slice(-2).map(x=>x.id)
 return shuffle(deck.filter(x=>!recent.includes(x)))[0]??deck[0]
}
function advanceTask(){
 let s=state,p=s.journey
 if(!p)return
 if(s.turn>1&&s.turn<=p.until)return
 if(s.turn>1&&!p.done)p.misses++
 let open=goalPool()
 let rotation=(s.foe===5?[7,5,8]:s.foe===10?[10,6,8]:[5,9,11]).filter(x=>open.includes(x))
 let id=s.turn===1?p.first:isBoss(s.foe)?rotation[(p.cycle-1)%rotation.length]:
  shuffle([0,4,5,6,7,8,9,10,11].filter(x=>x!==p.id&&open.includes(x)&&(x!==10||s.lastHits.length)))[0]??open[0]
 if(id===10&&!s.lastHits.length)id=8
 p.id=id;p.cycle++;p.done=false;p.attempts++
 let span=pressure()?(p.mode==='master'&&grade()>0?1:2):Infinity
 p.until=Number.isFinite(span)?s.turn+span-1:99999
}
function danger(){
 let p=state.journey
 return p&&!p.done&&state.turn===p.until?pressure():0
}
function journeyPreview(m,cards){
 let s=state,p=s.journey
 if(!p)return
 let grant=(key,n)=>m.fx[key]=(m.fx[key]||0)+n
 let perk=(id)=>p.skills.includes(id)
 let note=id=>m.notes.push(pathsOfStudy[id>>1][id%2][0])
 if(perk(0)&&disciplines[7][3](m)){grant('burn',3);note(0)}
 if(perk(1)&&gcd(m.nums[0],m.nums.at(-1))>1){m.block+=6;note(1)}
 if(perk(2)&&m.trans&&p.previousOp!==m.trans.op){m.dmg+=6;note(2)}
 if(perk(3)&&!indexed()&&!m.trans&&m.nums.length>=3&&!p.restored){m.restore=1;note(3)}
 if(perk(4)&&m.nums.length>=3&&disciplines[9][3](m)){grant('bank',4);note(4)}
 if(perk(5)&&m.fx.reflect){grant('burn',2);note(5)}
 if(perk(6)&&m.counter){m.dmg+=7;note(6)}
 if(perk(7)&&m.counter&&!p.mended){grant('heal',2);note(7);m.mend=true}
 if(perk(8)&&m.link>=0){m.dmg+=8;note(8)}
 if(perk(9)&&m.link>=0){grant('draw',2);grant('shift',1);note(9)}
 if(perk(10)&&m.nums.length===2){m.block+=4;note(10)}
 if(perk(11)&&m.nums.length>=4){m.dmg+=6;note(11)}
 m.goal=!p.done&&disciplines[p.id][3](m,cards)
 if(m.goal)m.notes.push('✓ '+disciplines[p.id][0]+' · '+(danger()?'−'+danger()+' attack':!p.hits?'+4 gold':'Goal met'))
 if(fatigue()&&m.hits[0]===s.lastHits[0]){
  m.fatigue= Math.min(m.dmg,fatigue());m.tiredBlock=Math.min(m.block,fatigue())
  m.dmg-=m.fatigue;m.block-=m.tiredBlock
  m.notes.push('Repeated spell · −'+m.fatigue+' damage, −'+m.tiredBlock+' block')
 }
}
function recordCast(m){
 let s=state,p=s.journey
 if(!p)return
 if(m.trans)p.previousOp=m.trans.op
 if(m.mend)p.mended=true
 if(m.restore){p.restored=true;s.charges++}
 if(m.goal){
  p.done=true;p.answered++;p.hits++;p.cleared.push(p.id)
  meta.badges[p.id]=(meta.badges[p.id]||0)+1
  if(p.hits===1)s.gold+=4
 }
}
function closeFloor(won){
 let s=state,p=s.journey
 if(!p||p.log.length>=s.floor)return
 if(!p.done&&!won)p.misses++
 p.log.push({id:p.first,foe:s.foe,turns:s.turn,damage:p.damage,hits:p.hits})
 for(let r of [meta.records[p.mode]??={best:0,wins:0,skills:0},(meta.grades??={})[grade()]??={best:0,wins:0,skills:0}]){
  if(won){r.best=Math.max(r.best,s.floor);if(s.floor===7)r.wins++}
  r.skills=Math.max(r.skills,new Set(p.cleared).size)
 }
}
function skillOptions(){
 let s=state,p=s.journey
 if(!p||s.job==null||s.mode!=='road'||![2,4].includes(s.floor)||p.skills.length>=s.floor/2)return []
 let i=2*(s.job+(s.floor===4?3:0)),pair=[i,i+1].filter(x=>perkGrade[x]<=grade())
 // Cascade, Reserve, Synthesis and Momentum need mechanics a low tier does not
 // have. Backfill in a fixed order so the offer is stable across re-renders.
 for(let x of [0,1,4,5,6,7,10,11]){
  if(pair.length>=2)break
  if(perkGrade[x]<=grade()&&!pair.includes(x)&&!p.skills.includes(x))pair.push(x)
 }
 return pair
}
function studyPath(id){if(skillOptions().includes(id))state.journey.skills.push(id)}
function puzzle(index){
 // Vary the numbers but keep the concept, worked answer and relic linked.
 let [title,,,,,r]=lessonsOfRoad[index],n=2+roll(8),v=1+roll(6)
 let opts,answer,why,q
 if(grade()===0){
  // Same three concepts, asked without algebra.
  if(index===0){
   let k=2*n
   answer=(k+1)+' and '+(k+3);opts=[answer,k+' and '+(k+2),k+' and '+(2*k)]
   q='Which pair has no shared factor bigger than 1?'
   why=answer+' are both odd, so 2 cannot divide them, and they are only 2 apart. Both other pairs are even.'
  }else if(index===1){
   q='You count around a 7-hour clock starting at 0. Where do you stop after '+(7*n+v)+' steps?'
   answer=v;opts=[v,(v+1)%7,(v+3)%7]
   why='Every 7 steps brings you back to 0. Take away '+n+' full loops and '+v+' steps are left.'
  }else{
   let k=1+roll(5)
   q='The squares are 1, 4, 9, 16, 25, 36. How much is added to get from '+(k*k)+' to '+((k+1)*(k+1))+'?'
   answer=2*k+1;opts=[answer,answer+2,Math.max(1,answer-2)]
   why=(k+1)+' × '+(k+1)+' = '+((k+1)*(k+1))+' and '+k+' × '+k+' = '+(k*k)+'. The gap is '+(2*k+1)+', and every such gap is odd.'
  }
  opts=shuffle(opts)
  return [title,q,opts.map(String),opts.indexOf(answer),why,r]
 }
 let variant=roll(3)
 if(variant===1){
  if(index===0){
   q='What is the greatest common divisor of '+(3*n)+' and '+(5*n)+'?';answer=n;opts=[n,2*n,3*n]
   why='Remove the shared factor '+n+' and you are left with 3 and 5, which are coprime.'
  }else if(index===1){
   q='A hand starts at '+v+' on a dial marked 0–6. After '+(n*7+3)+' ticks, where is it?';answer=(v+3)%7;opts=[answer,(answer+2)%7,(answer+4)%7]
   why='Skip '+n+' whole turns of the dial. The final 3 ticks take you from '+v+' to '+answer+'.'
  }else{
   q='The square numbers have a constant second difference. What comes after '+range(3,k=>(n+k)**2).join(', ')+'?';answer=(n+4)**2;opts=[answer,answer-2,answer+2]
   why='Add the next odd border of '+(2*(n+4)-1)+' to '+(n+3)**2+' to get '+answer+'.'
  }
 }else if(variant===2){
  if(index===0){
   q='Which pair has greatest common divisor '+n+'?';answer=n+' and '+2*n;opts=[answer,2*n+' and '+4*n,n+' and '+(n+1)]
   why='The smaller value '+n+' divides both members. No larger number can divide the smaller one.'
  }else if(index===1){
   q='Which remainder does '+(n*7+v)+' leave when divided by 7?';answer=v;opts=[v,(v+2)%7,(v+5)%7]
   why='Subtract '+n+' groups of 7 to leave '+v+'.'
  }else{
   q='Which is the next gap between successive cubes after '+[n,n+1,n+2].map(x=>(x+1)**3-x**3).join(', ')+'?'
   answer=(n+4)**3-(n+3)**3;opts=[answer,answer-6,answer+6]
   why='The gaps are a quadratic sequence. Their differences grow by 6 each time. The next gap is '+(n+4)+'³ − '+(n+3)+'³ = '+answer+'.'
  }
 }else if(index===0){
  let k=2*n
  q='Which value is coprime to '+k+'?';answer=k+1;opts=[k+2,k*2,answer]
  why='Consecutive integers '+k+' and '+answer+' differ by 1, so any common divisor must divide 1. The other two choices are even.'
 }else if(index===1){
  q='Which value leaves remainder '+v+' when divided by 7?';answer=7*n+v;opts=[answer,answer-1,answer+1]
  why=answer+' = 7 × '+n+' + '+v+'. Removing '+n+' whole cycles leaves '+v+'.'
 }else{
  let series=range(4,x=>n*x*x+v)
  q='Find the constant second difference of '+series.join(', ')+'.';answer=n*2;opts=[n,answer,3*n]
  why='First differences are '+[3*n,5*n,7*n].join(', ')+'. Subtract neighbors again to get '+answer+'.'
 }
 opts=shuffle(opts)
 return [title,q,opts.map(String),opts.indexOf(answer),why,r]
}
function currentTrial(){return state.journey?.puzzle??lessonsOfRoad[state.event]}

function roadside(answer){
 let s=state
 if(s.mode!=='road'||s.event==null||s.solved!=null)return
 let [,,,correct,why,relic]=currentTrial()
 s.solved=answer
 if(answer===-1){heal(10);s.eventResult='You rested and recovered up to 10 HP.'}
 else if(answer===correct){
  let prize=(relicGrade[relic]??0)<=grade()?relic:relicPool().find(k=>!has(k))
  if(!prize||has(prize)){s.gold+=25;s.eventResult='Correct! You own this relic, so take 25 gold.'}
  else{s.relics.push(prize);s.eventResult='Correct! You gained '+relics[prize][0]+'.'}
 }else{s.gold+=5;s.eventResult='You found 5 gold in the ruins.'}
}
const relics={
 ...mathRelics,
 edge:['Ruby Edge','sword','Sword cards deal 2 extra damage each.'],
 mirror:['Moon Mirror','shield','Each shield adds 2 extra block.'],
 echo:['Echo Bell','bell','Each extra sequence in a cast deals 4 more damage.'],
 prism:['Prism','gem','Each turn’s first cast grants 4 block.'],
 coil:['Sun Coil','bolt','Casts with 4+ cards deal 10 extra damage.'],
 thorn:['Blood Thorn','heart','Heal 3 HP after every turn you fully block.'],
 shift:['Twin Lens','eye','Use Shift twice each turn.'],
 flame:['Wildfire','fire','Flames add 2 more damage and 1 more block.'],
 loop:['Timepiece','clock','Gain a third cast every turn.'],
 ink:['Gold Ink','coin','Gain 10 extra gold and heal 4 HP after each fight.']
}
const starter=[ [1,0],[2,1],[3,0],[4,2],[5,1],[7,0],[8,2],[1,1],[2,0],[3,2],[4,1],[5,0],[6,1],[6,0],[7,1],[8,0],[9,2],[10,0]]
let state,meta={wins:0,best:0,known:[],sound:true}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=roll(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
// The route map, generated once per run and then navigated.
//
// ── WHY A MAP AND NOT TWO FRESH ENEMIES ───────────────────────────────────
//
// What came before offered two shuffled foes at every camp and threw them away
// after the choice. That is a fork, not a route: nothing you picked on floor two
// could reach or cut off anything on floor five, so the only thing a choice ever
// decided was the next ten minutes. A map that exists before you walk it is what
// makes a run a *path* — committing left at floor two is what puts the floor-five
// elite out of reach, and that is the whole mechanic.
//
// ── ONE FOE PER ROW, AND WHY IT HAS TO BE ─────────────────────────────────
//
// `foePool()` is seven foes at its widest and six regular floors stand before the
// boss, so "every route meets seven distinct foes" — which `expedition-test`
// asserts and which keeps a run from re-fighting the same enemy — leaves exactly
// one assignment: the row picks the foe, the column does not. So a column choice
// never changes WHICH enemy is on a floor. It changes whether that floor is an
// elite and which goal it sets, and, through the edges, what you can still reach
// two floors later. A narrow tier has fewer than six foes and repeats; that was
// already true and is not made worse here.
//
// ── THE LEFT EDGE IS THE OLD GAME ─────────────────────────────────────────
//
// Column 0 is never an elite and always leads to column 0. Walking `onward(0)`
// from floor one therefore reproduces the previous route exactly, trials on
// floors 2, 4 and 6 included. That is not nostalgia: it is what lets the existing
// expedition and seed suites keep asserting what they assert, and it gives a
// player who ignores the map a coherent run rather than an arbitrary one.
function buildMap(){
 let s=state,last=finalFloor(),pool=shuffle(foePool())
 // Rows are 1-indexed to match `s.floor`; index 0 is left unused rather than
 // offset everywhere, because an off-by-one in a map is invisible until it is a
 // wrong enemy.
 let rows=[null,[{f:1,t:'battle',e:[]}]]
 for(let r=2;r<last;r++){
  let f=pool[(r-2)%pool.length]
  // Two or three columns. Width is drawn before the nodes so the edge pass can
  // see the next row, and the final branching row is kept narrow so the funnel
  // into the boss is not a cliff.
  let w=r===last-1?2:2+roll(2)
  rows[r]=Array.from({length:w},(_,i)=>({f,t:i===0?'battle':i===w-1?'elite':'battle',e:[]}))
 }
 rows[last]=[{f:s.boss,t:'boss',e:[]}]
 // Edges. Node i reaches the contiguous window [lo_i, hi_i] of the next row, and
 // both bounds are forced non-decreasing in i — that is exactly the condition for
 // no two edges to cross, which is what keeps the drawing readable and lets a
 // player see where a column goes without tracing it.
 //
 // `lo` is the position node i maps onto; `hi` may reach one column further
 // across. A window of width one is a corridor, and a map of corridors is three
 // separate games played in parallel — the whole point is that routes merge and
 // split, so the extra column is drawn from the seeded stream rather than fixed.
 for(let r=1;r<last;r++){
  let here=rows[r],next=rows[r+1],w=here.length,v=next.length,ceiling=0
  here.forEach((n,i)=>{
   let lo=w===1?0:Math.round(i*(v-1)/(w-1))
   let hi=Math.min(v-1,lo+(roll(2)?1:0))
   // Running max, so a row where two nodes map onto the same column cannot hand
   // the later one a lower ceiling than the earlier one and cross over it.
   hi=ceiling=Math.max(ceiling,hi,lo)
   for(let j=lo;j<=hi;j++)n.e.push(j)
  })
  // A node nothing points at is a column the player can see and never enter.
  // The last node that can reach it without breaking monotonicity adopts it.
  next.forEach((_,j)=>{
   if(here.some(n=>n.e.includes(j)))return
   let i=w-1
   while(i>0&&here[i].e[0]>j)i--
   here[i].e.push(j);here[i].e.sort((x,y)=>x-y)
  })
  // Column 0 always continues into column 0, so `onward(0)` from floor one is a
  // real route and not an accident of the draw.
  here[0].e.includes(0)||here[0].e.unshift(0)
 }
 s.map=rows;s.at=0
}
function newGame(hard=false,boon='',job=null,stages=5,mode=hard?'hard':'normal',planning=false,opts={}){
 let tier=grades[opts.tier]?opts.tier:GRADE_DEFAULT
 // Seeding before the first shuffle puts the boss, the route and every reward
 // inside the seeded stream, so one code replays the whole run.
 setSeed(opts.seed||0)
 // `lesson` is set in the same statement that creates `state`, not after it, and
 // that ordering is load-bearing: `seqPool` reads the lesson off `state`, and
 // `patterns` below is the first thing to ask it. Assigning the lesson a line
 // later would equip eight sequences from the tier's full pool and then narrow
 // everything else, which is the one wrong answer that still looks plausible.
 let lesson=Array.isArray(opts.lesson)&&opts.lesson.length>=LESSON_MIN?opts.lesson.slice().sort((a,b)=>a-b):null
 state={planning,tier,lesson,seed:opts.seed||0,rng:seedState,mode:'battle',boss:shuffle(bossPool(tier))[0],hard,deck:starter.map(([v,k],id)=>({v,k,id,p:1})),serial:18,relics:boon?[boon]:[],max:44,hp:44,gold:20,floor:1,seen:[],total:0,longest:0,route:[],castsMade:0}
 state.patterns=seqPool(tier).slice(0,8)
 if(stages===7||job!=null){
  state.stages=stages;migrate()
 }
 if(stages===7)startJourney(mode)
 // After `startJourney`, because the map is drawn from the seeded stream and the
 // journey seeds its own practice order from it first; before `battle`, because
 // floor one is already a node on it.
 buildMap()
 battle(1)
 if(job!=null)adventurer(job)
}
const has=id=>state.relics.includes(id)
const cap=()=>has('loop')?3:2
function health(f,floor=state.floor,elite=false){
 if(state.journey){
  let base=isBoss(f)?({5:196,10:184,11:199})[f]:[0,44,73,88,105,123,140][floor]+(floor===1?0:foes[f][1]-56)
  return Math.ceil(base*levels[state.journey.mode][3]*gradeHP[grade()]*(elite?1.16:1))
 }
 if(state.stages===7){
  let base=foes[f][1]+(isBoss(f)?66:Math.max(0,floor-2)*14)
  return Math.ceil(base*(floor===1?1:1.17)*(elite?1.2:1)*(state.hard?1.18:1))
 }
 return Math.ceil((foes[f][1]+(f===1||isBoss(f)?0:13*(floor-2)))*(floor===1?1:1.18)*(elite?1.25:1)*(state.hard?1.18:1))}
function battle(f,elite=false){
 let s=state
 initLens(s)
 for(let k of ['weak','reflect','burn','bank','prior','extra','echo','guard'])s[k]=0
 s.projected=null;s.lastHits=[];s.fired=[];s.charges=recharge(s);s.step=0;s.broken=false;s.mode='battle';s.focus=null;s.focusUsed=false;s.tried=null;s.foe=f;s.elite=elite;s.life=s.full=health(f,s.floor,elite);s.turn=0;s.route.push(f);s.pile=shuffle(s.deck.map(c=>c.id));s.hand=[];s.used=[]
 if(s.journey){
  let p=s.journey
  Object.assign(p,{hits:0,cycle:0,damage:0,previousOp:null,first:p.pending??0,pending:null})
 }
 if(f===1&&!s.hard&&(!s.journey||s.journey.mode==='study'||!meta.wins)){s.pile=s.pile.filter(i=>i>=7).concat([6,5,4,3,2,1,0])}
 turn()
}
function angry(){return state.foe===5&&state.life*2<=state.full}
function intent(after=null){
 let {foe:f,turn:t,elite,floor,hard}=state,p=foes[f][2]
 let bonus=state.broken||after?.counter?0:threat().bonus
 if(after&&f===5&&!state.broken&&!after.counter&&(state.life-after.loss)*2<=state.full)bonus=5
 let weak=(state.weak||0)+(after?.fx?.weak||0)
 if(state.journey){
  let rank=levels[state.journey.mode][4]
  let extra=rank>0?Math.min(Math.max(0,floor-2)*2,rank+3):0
  // Expert and Master add a surcharge over the base attack. Relieve that
  // surcharge for a narrow catalogue rather than the base, so complexity does
  // not quietly soften Study and Expedition too.
  let surcharge=rank>0?Math.round((rank+extra)*gradeSurcharge[grade()]):rank+extra
  let late=Math.max(0,t-(isBoss(f)?7:5))*(rank>0?3:2)
  return Math.max(0,p[(t-1)%p.length]+bonus+(elite?2:0)+surcharge+gradeAtk[grade()]+[0,0,2,4,8,11,12,7][floor]+(after?.goal?0:danger())+late-weak)
 }
 return Math.max(0,p[(t-1)%p.length]+bonus+(elite?3:0)+(hard?3:0)+(f===1?0:2)+(state.stages===7?(isBoss(f)?5:Math.ceil(1.7*Math.max(0,floor-2))):!isBoss(f)?2*Math.max(0,floor-2):0)+Math.max(0,t-5)*3-weak)
}
function predictedLoss(m=null){
 if(state.life<=(m?.loss||0)+(state.burn||0)+(m?.fx?.burn||0))return 0
 return Math.max(0,intent(m)-state.block-(m?.block||0))
}
function turn(){
 let s=state,f=s.foe,miss=s.turn>0&&!s.broken
 let ash=miss&&f===3&&threat().open,stolen=miss&&f===10
 s.step=miss?(s.step||0)+1:0
 s.broken=false;s.indexSpent=false;s.indexMode=s.preferIndex??true;s.turn++
 s.block=s.bank||0;s.bank=0;s.reflect=0;s.weak=0;s.armor=threat().armor
 s.casts=cap()-(stolen?1:0);s.startCasts=s.casts;s.shift=has('shift')?2:1;s.double=1;s.redraw=1
 if(s.journey){
  s.journey.restored=false;s.journey.mended=false
  if(s.journey.mode==='study')s.redraw++
  advanceTask()
 }
 let n=ash?handSize()-2:handSize(),extra=Math.min(handLimit()-n,s.extra||0)
 draw(n+extra);s.extra=(s.extra||0)-extra
}
function draw(n){
 let s=state
 while(n--){
  if(!s.pile.length){s.pile=shuffle(s.used);s.used=[]}
  if(!s.pile.length)break
  let id=s.pile.pop(),c=s.deck.find(c=>c.id===id)
  s.hand.push({...c,base:c.v})
 }
 s.hand.sort((a,b)=>a.v-b.v)
}
function discard(ids){
 let s=state;s.hand=s.hand.filter(c=>!ids.includes(c.id));s.used.push(...ids)
}
function redraw(ids){
 let s=state;if(!s.redraw||!s.casts||!s.hand.length)return
 if(!ids.length)ids=s.hand.map(c=>c.id)
 s.redraw--;discard(ids);draw(ids.length)
}
function modify(id,op){
 let c=state.hand.find(c=>c.id===id)
 if(!c||!state[op]||!state.casts)return false
 let val=op==='shift'?c.v+1:c.v*2
 if(!Number.isSafeInteger(val))return false
 c.v=val;state[op]--;state.hand.sort((a,b)=>a.v-b.v);return true
}
function match(cards){
 let s=state,n=cards.length
 if(n<2)return null
 let nums=cards.map(c=>c.v).sort((a,b)=>a-b)
 let all=handMatches(cards)
 if(indexed()&&!all.has(s.lens))return null
 let hits=[...all.keys()].filter(i=>active(i)||indexed()&&i===s.lens)
 if(indexed())hits.sort((a,b)=>Number(b===s.lens)-Number(a===s.lens))
 if(!hits.length)return null
 let {dmg,block}=indexBonus(cards)
 for(let i of hits){
  let part=parts(i,n)
  dmg+=part.dmg;block+=part.block
 }
 let m={ids:cards.map(c=>c.id),nums,hits,dmg,block,fx:effects(cards,hits)}
 suitBonus(m,cards)
 if(has('echo'))m.dmg+=4*(hits.length-1)
 return finishCast(m,cards)
}
// Every legal cast from this hand, or none when there is no cast left to make.
//
// The casts check is the whole reason this comment exists. Without it the
// function answered "what could you play?" with a list the player cannot play,
// and three UI call sites each guarded that separately — `hints`, the Codex
// gap-filler and the end-turn confirmation. The guards were correct, so no player
// ever saw it; a test harness driving the engine directly did, and lost an hour
// to it. The honest place for the rule is here, where the question is asked.
//
// Deliberately NOT optimised beyond this. The worst realistic case — eight cards,
// forty sequences equipped, both nested-loop relics — measures about 2.3 ms, and
// a subset enumeration that reads this plainly is worth more than one that reads
// fast.
function options(hand=visibleHand()){
 if(state&&!state.casts)return []
 let list=[]
 for(let mask=3;mask<(1<<hand.length);mask++){
   let m=match(hand.filter((_,i)=>mask>>i&1));if(m)list.push(m)
 }
 return list.sort((a,b)=>b.dmg+Math.min(b.block,intent()-state.block)-a.dmg-Math.min(a.block,intent()-state.block))
}
function heal(amount){state.hp=Math.min(state.max,state.hp+amount)}
function cast(ids,spec){
 let s=state,cards=visibleHand().filter(c=>ids.includes(c.id)),m=castPreview(cards,spec)
 if(!m||!s.casts||s.mode!=='battle')return
 s.casts--;s.castsMade++;s.longest=Math.max(s.longest,ids.length)
 s.armor=m.fx.shatter?0:m.fx.pierce?s.armor:Math.max(0,s.armor-m.dmg)
 s.life-=m.loss;s.total+=m.loss;s.block+=m.block
 for(let i of m.hits){
   if(!meta.known.includes(i))meta.known.push(i)
   if(!s.seen.includes(i))s.seen.push(i)
 }
 resolveEffects(m,cards)
 if(m.trans){s.charges--;s.weaves=(s.weaves||0)+1}
 if(m.link>=0){
  s.fired.push(m.link)
  if(!s.links.includes(m.link))s.links.push(m.link)
  if(!meta.links.includes(m.link)){meta.links.push(m.link);exportLink(m.link)}
  if(s.stages===7&&chapter(s.floor)===3)s.charges++
 }
 recordCast(m)
 s.lastHits=m.hits.slice()
 if(indexed()){
  s.indexSpent=true
  if(!s.patterns.includes(m.hits[0]))s.projected=m.hits[0]
  s.peak=Math.max(s.peak||0,...cards.map(c=>c.v))
 }
 resolveCounter(m)
 if(m.hits.includes(s.focus)){s.tried=s.focus;s.focusUsed=true;s.focus=null}
 if(!s.life)win()
 return m
}
function endTurn(){
 let s=state
 if(s.mode!=='battle')return
 let {loss,burn,reflect}=retaliation()
 let returned=Math.min(s.life,burn+reflect)
 s.total+=returned;s.life-=returned;s.burn=Math.max(0,burn-1)
 if(s.journey){s.journey.damage+=Math.min(loss,s.hp);s.journey.runDamage+=Math.min(loss,s.hp)}
 s.hp=Math.max(0,s.hp-loss)
 if(!loss&&has('thorn'))heal(3)
 if(!s.hp){s.mode='lost';closeFloor(false);return loss}
 if(!s.life){win();return loss}
 if(s.foe===7&&!s.broken)s.life=Math.min(s.full,s.life+threat().heal)
 discard(s.hand.map(c=>c.id));turn()
 return loss
}
function win(){
 let s=state
 closeFloor(true)
 meta.best=Math.max(meta.best,s.floor)
 if(s.floor===finalFloor()){s.mode='won';meta.wins++;return}
 s.earned=(s.elite?36:18)+(has('ink')?10:0);s.gold+=s.earned
 if(has('ink'))heal(4)
 let pool=shuffle(relicPool().filter(k=>!has(k)))
 if(s.elite&&pool.length){s.bonus=pool.shift();s.relics.push(s.bonus)}else s.bonus=null
 // A small catalogue can be learned out entirely, so the draft slot has to
 // survive having nothing left to teach.
 let choices=shuffle(seqPool().filter(i=>!s.patterns.includes(i)))
 let id=[s.tried,s.projected,choices[0]].find(i=>i!=null&&!s.patterns.includes(i))
 s.alt=s.projected!=null&&s.projected!==id?s.projected:choices.find(i=>i!==id)
 if(s.alt==null)delete s.alt
 s.gifts=[{type:'relic',id:pool.shift()},id==null?{type:'vitality'}:{type:'pattern',id},{type:'card',v:shuffle([1,2,3,4,5,6,8,9,11,12,13,16])[0],k:roll(3),p:4}]
 if(!s.gifts[0].id)s.gifts[0]={type:'vitality'}
 s.shop=pool.shift()
 s.mode='reward'
}
function reward(index){
 let s=state;if(s.mode!=='reward')return
 let g=index===4&&s.alt!=null?{type:'pattern',id:s.alt}:s.gifts[index]
 if(!g)heal(6)
 else if(g.type==='vitality'){s.max+=8;heal(8)}
 else if(g.type==='pattern')s.patterns.push(g.id)
 else if(g.type==='relic')s.relics.push(g.id)
 else s.deck.push({v:g.v,k:g.k,p:g.p,id:s.serial++})
 s.mode='road';s.bought=[];s.solved=null;s.event=null
 if(s.stages===7&&[2,4,6].includes(s.floor))s.event=s.floor/2-1
 openRoad()
 if(s.journey){
  let p=s.journey
  p.puzzle=s.event!=null?puzzle(s.event):null
  p.routes=s.ahead.map(n=>n.g)
  if(s.shop===p.puzzle?.[5])s.shop=relicPool().find(x=>!has(x)&&x!==s.shop)
 }
}
// A first-time Atlas discovery, written out as a correlation-game offering.
//
// ── THERE IS NO postMessage HERE, AND THERE CANNOT BE ─────────────────────
//
// The obvious design is to message a host page. It does not work: this bundle is
// reached by a plain <a> to a static asset and is never framed, so
// `window.parent === window` and there is nobody on the other end. The host and
// the bundle do share an origin, which is what makes an outbox work and is also
// why the bundle must not reach for the host's credentials. So: write a queue,
// send nothing, and let the host collect on its own terms. Same contract as
// `breaker.obs.v1` in study.js.
//
// ── ONLY LINKS WITH A TRANSFORM ──────────────────────────────────────────
//
// A composed offering must carry ordered concrete steps that a second person
// could perform — that is the guard which keeps composed media honest, and a
// derivation satisfies it exactly. 15 of the 45 links name a transform and the
// input it applies to, so those 15 become steps. The other 30 carry prose and no
// construction; exporting them as composed offerings would be asserting a
// derivation that does not exist, so they are skipped rather than padded.
//
// `framing` is required and never defaulted. The link's own sentence IS the
// framing — it already says which part of the identity is being pointed at —
// which is the one piece of luck in this mapping.
const EXPORTS='breaker.offer.v1'
function exportLink(j){
 let [a,b,op,input,text]=links[j]
 if(op<0||!input?.length)return
 let out=transforms[op][3](input)
 try{
  let q=JSON.parse(localStorage.getItem(EXPORTS)||'[]')
  if(!Array.isArray(q))q=[]
  q.push({
   medium:'theorem',
   composed:{
    title:seqs[a][0]+' and '+seqs[b][0],
    steps:[
     'Take these terms of '+seqs[a][0]+': '+input.join(', ')+'.',
     transforms[op][2],
     'Read the result: '+out.join(', ')+'.',
     'Those are terms of '+seqs[b][0]+'. '+text
    ],
    intent:'shown'
   },
   framing:text,
   // Not `translation`: that one requires the medium to change and the server
   // refuses a cross-media claim that stayed put. Held constant is the figure,
   // inverted is which construction reaches it — which is transformation.
   claimedRelation:'transformation',
   meta:{
    a_number_from:seqs[a][1],a_number_to:seqs[b][1],
    transform:transforms[op][1],witness:input.join(','),
    complexity:grades[grade()][0],seed:state.seed?seedCode(state.seed):null
   },
   at:Date.now()
  })
  localStorage.setItem(EXPORTS,JSON.stringify(q.slice(-100)))
 }catch{}
}
// Which nodes are still reachable from where the player stands.
//
// Forward closure, not "every node on a later floor". The difference is the
// mechanic: a map whose columns all stay open is a list of forks, and the only
// thing that makes a route a decision is that taking one shuts the others. A
// greyed column is this function telling the truth about a choice already made.
//
// Lives here rather than beside the view that draws it because it is the
// mechanic, and map-test asserts against it without loading any presentation.
function reachable(){
 let s=state,seen=new Set()
 if(!s.map)return seen
 let front=[[s.floor,s.at]]
 while(front.length){
  let [r,i]=front.pop(),key=r+':'+i
  if(seen.has(key))continue
  seen.add(key)
  for(let j of s.map[r]?.[i]?.e||[])front.push([r+1,j])
 }
 return seen
}
// Which nodes of the next row this one leads to, and the view of them the rest of
// the game already expects: `s.paths` is foes, positionally aligned with
// `s.ahead`, because `onward`, the camp screen and seed-test all index by it.
//
// Goals are filled in here rather than in `buildMap` on purpose. `nextTask` reads
// `journey.log` and the practice record, so a goal decided at run start would
// freeze the adaptive ordering the whole feature exists for. The node caches it
// once assigned, so re-entering the camp does not reroll it.
function openRoad(){
 let s=state,next=s.map?.[s.floor+1]
 if(!next){s.ahead=[];s.paths=[];return}
 let here=s.map[s.floor]?.[s.at]
 s.ahead=(here?here.e:next.map((_,i)=>i)).map(i=>next[i])
 s.paths=s.ahead.map(n=>n.f)
 if(!s.journey)return
 for(let n of s.ahead)n.g??=nextTask(s.floor+1,n.t==='elite')
 // Two routes offering the same goal is a choice about nothing. Shift the later
 // ones onto goals nobody ahead is already using.
 let used=[]
 for(let n of s.ahead){
  if(used.includes(n.g))n.g=[4,5,6,7,8,9,11].find(x=>!used.includes(x))??n.g
  used.push(n.g)
 }
}
function restAmount(){return state.journey?.mode==='master'?6:state.journey?.mode==='hard'?8:12}
const prices={rest:18,forge:20,remove:16,shop:32}
function buy(k,id){
 let s=state;if(s.mode!=='road'||s.gold<prices[k]||s.bought.includes(k))return
 let c=s.deck.find(c=>c.id===id)
 if(k==='rest')heal(restAmount())
 else if(k==='forge'&&c)c.p+=3
 else if(k==='remove'&&c)s.deck=s.deck.filter(x=>x!==c)
 else if(k==='shop'&&s.shop)s.relics.push(s.shop)
 else return
 s.gold-=prices[k];s.bought.push(k)
}
function onward(index){
 let s=state,node=s.ahead?.[index]
 if(s.mode!=='road'||!node)return
 if(s.event!=null&&s.solved==null)roadside(-1)
 if(s.journey){s.journey.pending=node.g;s.journey.puzzle=null}
 // Record which column was taken before the floor advances, so the map can draw
 // the route walked and `openRoad` can ask the right node what it reaches.
 s.at=s.map[s.floor+1].indexOf(node)
 s.taken=[...(s.taken||[]),s.at]
 s.floor++;battle(node.f,node.t==='elite')
}
