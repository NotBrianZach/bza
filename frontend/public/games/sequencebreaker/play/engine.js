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
// Up here because the catalogue below is built with it.
const gcd=(a,b)=>b?gcd(b,a%b):a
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
 ['Evens','005843',range(27,n=>2*n),0,5,'Start at 2 and add 2 at each step.'],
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
 ['Padovan','000931',grow([1,0,0],61,(a,n)=>a[n-2]+a[n-3]).slice(5),3,2,'Ignore the term immediately before. Add the two terms before that.'],
 ['Happy numbers','007770',through(100,n=>happyPath(n).at(-1)===1),4,5,'Square the decimal digits and add them. Repeat. Keep starting numbers that reach 1.'],
 ['Abundant','005101',through(90,n=>proper(n).reduce((a,b)=>a+b,0)>n),7,6,'Add up every divisor of a number except itself. Keep the number when the total exceeds it.'],
 ['Lucky numbers','000959',luckyList(),3,4,'Remove every second integer. The next survivor after 1 is 3, so remove every third survivor. Use 7 next, then 9, and continue.'],
 ['Semiprimes','001358',through(72,n=>factors(n).length===2),4,3,'Multiply exactly two primes. They can be equal.'],
 ['Composites','002808',through(60,n=>n>1&&!prime(n)),3,2,'Keep integers above 1 that split into two factors both greater than 1.'],
 ['Twin prime starts','001359',through(150,n=>prime(n)&&prime(n+2)),6,3,'Keep the smaller prime in each pair of primes two apart.'],
 ['Binary palindromes','006995',through(100,n=>bits(n)===[...bits(n)].reverse().join('')),4,4,'Read the base-two digits in both directions. Keep numbers where the digits agree.'],
 ['Evil numbers','001969',through(65,n=>weight(n)%2===0),2,4,'Keep numbers with an even count of ones in binary.'],
 ['Odious numbers','000069',through(65,n=>weight(n)%2===1),4,2,'Keep numbers with an odd count of ones in binary.'],
 ['5-smooth','051037',through(80,n=>factors(n).every(x=>x<=5)),2,2,'Allow only 2, 3 and 5 as prime factors. Include 1, which has no prime factors.'],
 ['Golomb','001462',golomb,3,4,'Each term says how many times its own position number occurs in the list. The list never decreases.'],
 ['Binary weight','000120',range(64,weight),2,3,'Count the ones in the binary expansion of each successive integer.'],
 ['Motzkin','001006',grow([1,1],22,(a,n)=>a[n-1]+first(n-1,k=>a[k]*a[n-k-2]).reduce((u,v)=>u+v,0)),3,4,'Each step rises, falls or stays level. Count the walks of n steps that begin and end at the same level and never drop below it.'],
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
 ['Fibonacci squared','007598',grow([1,1],16,(a,n)=>a[n-1]+a[n-2]).map(x=>x*x),2,6,'Square each Fibonacci number.'],
 // Added so that every scholar has something left to draft below College. Chosen
 // for small terms a starting deck can reach, since Elementary has no Index.
 ['Threes','008585',range(27,n=>3*n),2,4,'Start at 3 and add 3 at each step.'],
 ['Threes plus one','016777',first(27,n=>3*n+1),4,2,'Start at 1 and add 3 at each step.'],
 ['Not threes','001651',through(60,n=>n%3>0),3,2,'Keep counting numbers that 3 does not divide.'],
 ['Quarter-squares','002620',range(16,n=>Math.floor((n+1)**2/4)),2,4,'Find the largest whole-number rectangle inside a fixed half-perimeter. Its sides are equal or differ by one.'],
 ['Centered triangles','005448',range(12,n=>3*n*(n-1)/2+1),4,4,'Start with one dot. Surround it with triangles of 3, 6, 9, … dots.'],
 ['Spiral sides','008619',first(40,n=>Math.floor(n/2)+1),2,3,'Walk a square spiral outward. Use each side length twice, then make it 1 longer.'],
 ['Squarefree','005117',through(80,n=>{for(let k=2;k*k<=n;k++)if(n%(k*k)===0)return false;return true}),3,2,'Keep numbers that no square above 1 divides.'],
 ['Divisor counts','000005',range(60,n=>proper(n).length+1),2,3,'Count the divisors of each successive integer, including 1 and the number itself.'],
 ['Prime gaps','001223',through(200,prime).map((p,k,a)=>a[k+1]-p).slice(0,-1),4,2,'Subtract each prime from the next prime.'],
 ['Leonardo','001595',grow([1,1],35,(a,n)=>a[n-1]+a[n-2]+1),4,2,'Start with 1 and 1. Add the last two terms, then add 1.'],
 ['Perrin','001608',grow([3,0,2],50,(a,n)=>a[n-2]+a[n-3]).slice(2),3,3,'Start with 3, 0, 2. Skip the newest term and add the two before it.'],
 ['Narayana’s cows','000930',grow([1,1,1],50,(a,n)=>a[n-1]+a[n-3]),3,3,'Start with 1, 1, 1. Add the last term to the one three places back.'],
 ['Powers plus one','000051',first(30,n=>2**n+1),5,2,'Add one to each power of two.'],
 ['Fibonacci less one','000071',grow([1,2],36,(a,n)=>a[n-1]+a[n-2]+1),3,3,'Subtract one from each Fibonacci number.'],
 // Second Elementary batch: three more each for the two scholars who play there.
 ['Threes plus two','016789',first(27,n=>3*n+2),4,2,'Start at 2 and add 3 at each step.'],
 ['Fours','008586',range(27,n=>4*n),2,5,'Start at 4 and add 4 at each step.'],
 ['Odd parts','000265',range(60,n=>{while(n%2===0)n/=2;return n}),3,2,'Halve each counting number until the result is odd.'],
 ['Polygon diagonals','000096',range(12,n=>n*(n+3)/2),4,3,'Count the diagonals of a square, a pentagon, a hexagon and so on.'],
 ['Snug borders','027434',range(60,n=>Math.ceil(2*Math.sqrt(n))),2,3,'Pack unit squares into a shape with the shortest border. Record half of that border.'],
 ['Triangle counts','005044',Array.from({length:50},(_,k)=>k+5).map(n=>Math.round(n*n/12)-Math.floor(n/4)*Math.floor((n+2)/4)),3,3,'Count the triangles with whole-number sides and a given perimeter. Start at perimeter 5.'],
 // Seven that the earlier live build had and this one did not.
 ['Totient','000010',range(50,n=>through(n,x=>gcd(n,x)===1).length),5,2,'Count the integers from 1 to n that share no factor above 1 with n.'],
 ['Sum of divisors','000203',range(50,n=>[...proper(n),n].reduce((a,b)=>a+b,0)),4,6,'Add up every divisor of each successive integer, including 1 and the number itself.'],
 ['Fibonacci bisection','001906',grow([1,3],12,(a,n)=>3*a[n-1]-a[n-2]),5,2,'Keep every other Fibonacci number. Each term is three times the last, minus the one before it.'],
 ['Central binomials','000984',first(12,n=>choose(2*n,n)),4,4,'Take the middle entry of each even row of Pascal’s triangle.'],
 // The slice drops 1 and 0. A term below 1 can never be matched.
 ['Derangements','000166',grow([1,0],12,(a,n)=>(n-1)*(a[n-1]+a[n-2])).slice(2),6,2,'Count the arrangements of n objects that leave nothing in its own place.'],
 ['Centered squares','001844',first(11,n=>n*n+(n+1)**2),2,6,'Add two neighboring squares. The result is a square tilted on its corner.'],
 ['Octahedral','005900',range(10,n=>n*(2*n*n+1)/3),4,6,'Set two square pyramids base to base, one layer shorter than the other, so the middle layer is counted once.']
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
 // Capped, and the caps were measured rather than chosen. Written first as
 // `3*n` block and `min(16,n²)`, these two came out as the strongest abilities in
 // the game at five cards — 16 each, against 10 for Stone layers and a median of
 // 4 across the forty-one measurable abilities. Both sequences also carry high
 // defence coefficients already (5 and 6), so an uncapped block ability
 // double-dips on the thing they are good at. The caps put them at the top of the
 // band instead of above it.
 ['Volume','Pierce armor and gain 2 block per term, up to 8.',n=>({pierce:1,block:Math.min(8,2*n)})],
 ['Area','Gain block equal to the number of terms, squared, up to 9.',n=>({block:Math.min(9,n*n)})],
 ['Third beat','Weaken by 1 and bank 1 block per card for next turn.',n=>({weak:1,bank:n})],
 ['Carry one','Gain a Shift and add 2 damage to your next cast.',()=>({shift:1,echo:2})],
 ['Leave a remainder','Apply 2 burn and draw 1.',()=>({burn:2,draw:1})],
 ['Best fit','Gain 1 block per card. Your next cast gains 3 block.',n=>({block:n,guard:3})],
 ['Three fronts','Reflect up to 4 blocked damage and bank 2 block.',()=>({reflect:4,bank:2})],
 ['Turn the corner','Draw 1 and gain a Redraw.',()=>({draw:1,redraw:1})],
 ['No repeats','Draw 1 and add 2 damage to your next cast.',()=>({draw:1,echo:2})],
 ['Full accounting','Bank block equal to the largest value played (max 7).',(n,c)=>({bank:Math.min(7,Math.max(...c.map(x=>x.v)))})],
 ['Mind the gap','Pierce armor and draw 1.',()=>({pierce:1,draw:1})],
 ['Plus one','Next cast gains 1 damage per card in this one (max 5).',n=>({echo:Math.min(5,n)})],
 ['Prime witness','Weaken by 2 and add 1 damage to your next cast.',()=>({weak:2,echo:1})],
 ['Growing herd','Draw 1 and earn 2 gold.',()=>({draw:1,gold:2})],
 ['End bits','Apply 2 burn and add 2 damage to your next cast.',()=>({burn:2,echo:2})],
 ['Running tally','Bank 4 block and gain a Shift.',()=>({bank:4,shift:1})],
 ['Two left over','Next cast gains 2 damage and 2 block.',()=>({echo:2,guard:2})],
 ['Four square','Gain 4 block and weaken by 1.',()=>({block:4,weak:1})],
 ['Halve again','Apply 2 burn and gain a Double.',()=>({burn:2,double:1})],
 ['Cross-brace','Gain 1 block per card and draw 1.',n=>({block:n,draw:1})],
 ['Tight fit','Bank 3 block and reflect up to 3 blocked damage.',()=>({bank:3,reflect:3})],
 ['Three sides','Weaken by 1 and draw 1. With exactly three cards, draw 2 instead.',n=>({weak:1,draw:n===3?2:1})],
  ['Nothing in common','Pierce armor and gain 1 block per card.',n=>({pierce:1,block:n})],
  ['Sum of parts','Heal 2 HP and gain 2 block.',()=>({heal:2,block:2})],
  ['Skip a term','Next cast gains 3 damage. Gain a Double.',()=>({echo:3,double:1})],
  ['Middle of the row','Draw 2 cards and bank 2 block for next turn.',()=>({draw:2,bank:2})],
  ['Out of place','Shatter all armor and weaken by 1 per pair of cards.',n=>({shatter:1,weak:Math.floor(n/2)})],
  ['Tilted square','Gain 2 block and weaken the attack by 2.',()=>({block:2,weak:2})],
  ['Two pyramids','Gain 3 block and bank 3 block for next turn.',()=>({block:3,bank:3})]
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
 ['Jade Ouroboros',154,[11,15,12],'Its bite grows like Fibonacci. Cast the two preceding terms together to break the cycle.',0,'Twin fangs'],
 // APPENDED, like every other index-keyed table here. `foeGrade`, `tactics` and
 // `bossRoll` are all aligned to these positions and `state.route` stores them,
 // so inserting would retarget a saved run's history.
 //
 // Each of the four answers to a counter SHAPE the roster did not have. Every
 // existing boss is answered by including a particular value, totalling one, or
 // playing a particular size or parity — all of them questions about one cast's
 // contents. These ask something else.
 ['The Sieve Warden',168,[12,16,13,11],'Its ward counts anything composite. A cast made only of primes passes through it.',30,'Sieve ward'],
 ['The Hollow Theorem',174,[13,14,17],'It cannot be touched by a cast you have not transformed. Δ Transform any play to reach it.',17,'Hollow proof'],
 // The secret two. Excluded from `bossPool`, so they are never drawn and never
 // promised at the camp — they replace the final floor's occupant on the
 // threshold, which is the whole effect. See `revealed`.
 ['The Keeper',205,[14,18,13,16],'The tower itself. Its count rises and falls like a Motzkin path; answer with the term it has reached.',38,'Closing walk'],
 ['The Nameless Ordinal',212,[15,13,19,14],'It knows every sequence you do. Cast one it has not yet named this battle.',15,'Unspoken name'],
 // Four more for the summit. Again each asks for a shape nothing else does: a
 // total that has to be large, a pair of casts that match, cards left unheld, and
 // a suit rather than a number.
 ['The Tide Reckoner',152,[12,15,13,18],'The water rises through the triangular numbers. Total at least the marked height in one cast to hold it back.',7,'Rising tide'],
 ['The Mirror Magistrates',158,[13,13,17],'Two judges, one verdict. Make a cast with as many cards as the one before it this turn.',48,'Twin verdict'],
 ['The Remainder',150,[12,16,12,15],'It feeds on what you hold back. Finish a cast with two or fewer cards in hand.',45,'What is left'],
 ['The Threefold Weaver',148,[13,11,17],'Each turn she threads one suit. Cast two cards of that suit together to cut the thread.',43,'Third thread']
]
const bosses=[5,10,11,12,13,14,15,16,17,18,19],isBoss=f=>bosses.includes(f)
// Secret bosses are bosses in every way that matters to the engine — health,
// rage, the final-floor check — and are simply never DRAWN. Keeping them inside
// `bosses` rather than parallel to it is what makes that true for free: every
// `isBoss` reader already handles them, and only the pool has to know.
const secrets=[14,15]
const isSecret=f=>secrets.includes(f)
// Atlas links in one run that summon the Nameless Ordinal. Set above the 9.4
// that the strongest simulated policy averages, so it is a target rather than
// a by-product. See `revealed`.
const SECRET_LINKS=12
// Boss health on the seven-floor journey, which does not use `foes[f][1]` — that
// column is the five-stage figure and is far too low for a final floor. A boss
// absent from this table falls back to its own column scaled like a floor-7
// enemy, so adding a boss cannot silently produce a NaN health bar.
const bossRoll={5:196,10:184,11:199,12:206,13:214,14:248,15:256,16:206,17:208,18:212,19:212}
const bossHP=f=>bossRoll[f]??Math.round(foes[f][1]*1.3)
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
 case 12:
  // Armor rather than a target value: there is nothing to "play", only a
  // standard to meet, so the goal names the standard.
  armor=Math.min(18,6+3*k);goal='Cast only primes';result='Pierce the ward'
  detail='The ward thickens by 3 each turn you feed it a composite, up to 18 armor. A cast in which EVERY value is prime ignores it entirely. 1 is not prime and will not pass.';break
 case 13:
  bonus=Math.min(14,2*k);goal='Transform the cast';result='Reach it'
  detail='Untransformed casts deal half damage, and each one it shrugs off adds 2 attack up to 14. Any Δ Transform recipe counts — the theorem does not care which, only that the values were derived rather than played.';break
 case 14:
  // A Motzkin walk returns to zero, so the trail genuinely rises and falls.
  v=at(t);trail=seq.slice(t,t+3);armor=angry()?10:4;bonus=angry()?6:0;goal='Play '+v;result='Answer the walk'
  detail='The walk counts paths of '+t+' steps that start and end level: '+v+'. Play it to answer. Below half health the Keeper raises its walls to 10 armor and strikes 6 harder.';break
 case 15:
  // `named` is the set of primary spells it has already heard, so the demand
  // changes every time it is met.
  goal='Name a new spell';result='Unspoken'
  detail='Every primary spell you cast is named and will not work twice. It has heard '+((s=>s.named?.length||0)(state))+' so far. A cast whose primary sequence is new deals full damage; a repeat deals half and heals it 6.';break
 case 16:
  // Capped lower without Index, where printed ranks have to reach the total.
  v=at(Math.min(t+2,canIndex()?6:5));trail=seq.slice(t+1,t+4);bonus=Math.min(14,4+2*k);goal='Total '+v+' or more';result='Stop +'+bonus
  detail='The water climbs 10, 15, 21'+(canIndex()?', 28':'')+' and holds there. Total at least '+v+' in one cast to cancel its bonus attack and weaken it by 3. Each turn you miss adds 2 more attack, up to 14.';break
 case 17:
  armor=6;bonus=Math.min(14,4+2*k);goal='Match your last cast';result='Stop +'+bonus
  detail='Make two casts of the same size in one turn: a pair after a pair, or three cards after three. The second one breaks all armor and cancels the bonus attack. Each turn without a matching pair adds 2 attack, up to 14.';break
 case 18:
  bonus=Math.min(14,4+2*k);goal='Keep 2 cards or fewer';result='Stop +'+bonus
  detail='Finish a cast with at most two cards left in hand, before any you draw from it. That cancels the bonus attack and inflicts 3 burn. Each turn you hold back more adds 2 attack, up to 14.';break
 case 19:
  v=(t-1)%3;armor=Math.min(14,5+3*k);goal='Two '+['swords','shields','flames'][v];result='Cut the thread'
  detail='The thread runs swords, shields, flames and round again. Put two '+['swords','shields','flames'][v]+' in one cast to break all her armor and weaken her by 3. Armor grows by 3 for each thread left uncut, up to 14.';break
 }
 return {v,bonus,armor,heal,goal,result,detail,open,trail}
}
// `m` is optional because two callers ask hypothetically — `encounters.js`
// previews whether a hand COULD counter, before any cast object exists. The two
// bosses whose answer is a property of the cast rather than of its values
// therefore read it defensively and report false when asked without one, which
// is the honest answer to "could these numbers alone counter": no.
function counter(nums,cards,m=null){
 let s=state,f=s.foe,q=threat(),sum=nums.reduce((a,b)=>a+b,0)
 if(!q.open||s.broken)return false
 switch(f){
 case 6:return sum>0&&Number.isInteger(Math.log2(sum))
 case 7:return nums.length===3||nums.length===6
 case 8:return sum%2===q.v
 case 9:return new Set(cards.map(c=>c.k)).size===3
 case 10:return nums.includes(q.v)||sum===q.v
 case 11:return nums.includes(q.trail[0])&&nums.includes(q.trail[1])
 // A predicate over EVERY value rather than membership of one. An empty cast
 // cannot vacuously satisfy it, which `nums.length` is there to prevent.
 case 12:return nums.length>0&&nums.every(prime)
 // Properties of the cast, not of its values.
 case 13:return !!m?.trans
 case 14:return nums.includes(q.v)
 case 15:return !!m&&m.hits.length>0&&!(s.named||[]).includes(m.hits[0])
 case 16:return sum>=q.v
 // `prior` is the size of the last cast and outlives the turn it was made in, so
 // this also needs a cast to have been spent since the turn began.
 case 17:return s.casts<s.startCasts&&cards.length>0&&cards.length===s.prior
 case 18:return cards.length>0&&s.hand.length-cards.length<=2
 case 19:return cards.filter(c=>c.k===q.v).length>=2
 default:return nums.includes(q.v)
 }
}
function resolveCounter(m){
 let s=state
 // `s.broken` means "answered for the rest of this TURN", which is wrong for the
 // three foes whose demand is renewed by every cast: the Paper Crane, the
 // Hollow Theorem and the Nameless Ordinal. Breaking for them would let one
 // qualifying cast carry an unlimited number of lazy ones behind it.
 if(m.counter&&![8,13,15].includes(s.foe)){
  s.broken=true
  if(s.foe===10)s.indexSpent=false
 }
 // The Nameless Ordinal remembers primary spells for the whole battle and heals
 // when it hears one twice. Recorded here rather than in `finishCast`, which
 // also runs for every hypothetical preview the hand can produce — naming a
 // spell by hovering over it would be the most frustrating bug in the game.
 if(s.foe===15&&m.hits?.length){
  s.named??=[]
  if(m.counter)s.named.push(m.hits[0])
  else s.life=Math.min(s.full,s.life+6)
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
 ['Arithmetician','Coprime strike','When the smallest and largest values share no factor above 1, deal 3 extra damage, pierce armor and gain 3 block (2 at Elementary, 6 from College up).',1],
 ['Analyst','Chain rule','Start with two extra transforms per fight. Each transformed cast draws a card and banks 3 block.',6],
 ['Geometer','Tessellation','Play a shape such as Squares or Triangular to gain 4 block (6 at High school) and reflect up to 4 blocked damage.',7]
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
const finalFloor=()=>state.stages||5
const chapter=f=>f===1?0:f<=3?1:f<=5?2:3
const regions=['Counting Gardens','Primeval Forest','Clockwork City','The Observatory']
const terrain=['','A prime sum adds 3 damage.','Equal first and last residues modulo 3 add 4 block.','An identity restores one transform.']
const lessonsOfRoad=[
 ['The forked oak','Which pair is coprime?', ['14 and 21','14 and 25','14 and 35'],1,'14 = 2 × 7 and 25 = 5². Their only common positive divisor is 1.','euclid'],
 ['The bronze dial','The clock has seven hours. Which value lands on the same hour as 3?', ['31','33','35'],0,'31 = 4 × 7 + 3. Subtracting four full cycles leaves 3.','gauss'],
 ['The star chart','The gaps in 1, 4, 9, 16 are 3, 5, 7. Which constant appears in the second differences?', ['4','1','2'],2,'5 − 3 = 2 and 7 − 5 = 2. Squaring produces constant second differences.','newton'],
 // APPENDED like the sequence catalogue, and for a weaker but real version of
 // the same reason: a save in progress stores the trio it drew as indices into
 // this table, so inserting a row would hand a loaded run a different trial
 // than the one it was showing.
 //
 // Each new row pays a relic that matches its concept. Four of the five take the
 // remaining mathematician relics, which is the whole of `mathRelics` spoken for
 // across the eight trials; the fifth pays Prism, because divisor-counting has
 // no mathematician in the set and a trial that paid nothing new would be the
 // one nobody is glad to see.
 ['The glass triangle','Each entry is the sum of the two above it. Which row follows 1, 3, 3, 1?',['1, 3, 6, 3, 1','1, 4, 6, 4, 1','1, 4, 5, 4, 1'],1,'Add neighbouring pairs: 1 + 3 = 4, 3 + 3 = 6, 3 + 1 = 4. The ends stay 1.','pascal'],
 ['The plumb line','A right triangle has legs 5 and 12. How long is its longest side?',['17','15','13'],2,'5² + 12² = 25 + 144 = 169, and 13² = 169.','pythagoras'],
 ['The endless ledger','A shelf holds 4 books and you may take any of them, including none. How many choices is that?',['16','8','12'],0,'Each book is taken or left independently, so the count doubles once per book: 2⁴ = 16. Taking none is one of the choices.','cantor'],
 ['The orrery','A sequence runs 2, 6, 18, 54. What is its common ratio?',['6','3','4'],1,'Divide any term by the one before it: 6 ÷ 2 = 3, and 18 ÷ 6 = 3.','kepler'],
 ['The miller’s stones','Which of these has an odd number of divisors?',['10','11','9'],2,'Divisors pair up as d and N ÷ d, so the count is even unless one divisor is its own partner — which happens exactly when N is a perfect square. 9 = 3².','prism']
]
// Superscripts for the exponents these questions print. Beyond the table it
// falls back to `^n`, which is ugly but never wrong.
const sup=x=>['⁰','¹','²','³','⁴','⁵','⁶','⁷','⁸','⁹'][x]??('^'+x)
// The Pythagorean triples the plumb line draws from. Listed rather than
// generated because a generated triple can come out similar to its own decoys,
// and every decoy below is built by nudging one side of a triple that is exact.
const triples=[[3,4,5],[5,12,13],[8,15,17],[7,24,25],[20,21,29],[9,40,41]]
// Question generators, ALIGNED BY INDEX with `lessonsOfRoad` above — the same
// idiom as `seqGrade` against `seqs`, and `trial-test` pins the two lengths
// together so a new trial cannot ship with no questions behind it.
//
// Each entry has `easy`, asked without algebra for Elementary, and `asks`, the
// variants for every other complexity. A generator returns the question, the
// answer, three options and the explanation; `puzzle` shuffles and locates the
// answer, so a generator never has to track which position it ended up in.
//
// Every option set must stay DISTINCT after `String()`. That is the one
// mechanical trap here: `2 ** n` and `n * n` collide at n = 2 and n = 4, and an
// option list with a duplicate silently becomes a two-way guess.
const trialAsks=[
 {// The forked oak · coprimality
  easy(){
   let n=2+roll(8),k=2*n
   return {q:'Which pair has no shared factor bigger than 1?',answer:(k+1)+' and '+(k+3),opts:[(k+1)+' and '+(k+3),k+' and '+(k+2),k+' and '+(2*k)],
    why:(k+1)+' and '+(k+3)+' are both odd, so 2 cannot divide either, and they are only 2 apart. Both other pairs are even.'}
  },
  asks:[
   ()=>{let n=2+roll(8);return {q:'What is the greatest common divisor of '+(3*n)+' and '+(5*n)+'?',answer:n,opts:[n,2*n,3*n],
    why:'Remove the shared factor '+n+' and you are left with 3 and 5, which share nothing.'}},
   ()=>{let n=2+roll(8);return {q:'Which pair has greatest common divisor '+n+'?',answer:n+' and '+2*n,opts:[n+' and '+2*n,2*n+' and '+4*n,n+' and '+(n+1)],
    why:'The smaller value '+n+' divides both members, and nothing larger can divide '+n+' itself.'}},
   ()=>{let k=2*(2+roll(8));return {q:'Which value is coprime to '+k+'?',answer:k+1,opts:[k+2,k*2,k+1],
    why:'Consecutive integers '+k+' and '+(k+1)+' differ by 1, so any common divisor would have to divide 1. The other two choices are even.'}}
  ]},
 {// The bronze dial · modular arithmetic
  easy(){
   let n=2+roll(8),v=1+roll(6)
   return {q:'You count around a 7-hour clock starting at 0. Where do you stop after '+(7*n+v)+' steps?',answer:v,opts:[v,(v+1)%7,(v+3)%7],
    why:'Every 7 steps brings you back to 0. Take away '+n+' full loops and '+v+' steps are left.'}
  },
  asks:[
   ()=>{let n=2+roll(8),v=1+roll(6);return {q:'A hand starts at '+v+' on a dial marked 0–6. After '+(n*7+3)+' ticks, where is it?',answer:(v+3)%7,opts:[(v+3)%7,(v+5)%7,(v+7)%7],
    why:'Skip '+n+' whole turns of the dial. The final 3 ticks take you from '+v+' to '+((v+3)%7)+'.'}},
   ()=>{let n=2+roll(8),v=1+roll(6);return {q:'Which remainder does '+(n*7+v)+' leave when divided by 7?',answer:v,opts:[v,(v+2)%7,(v+5)%7],
    why:'Subtract '+n+' groups of 7 to leave '+v+'.'}},
   ()=>{let n=2+roll(8),v=1+roll(6);return {q:'Which value leaves remainder '+v+' when divided by 7?',answer:7*n+v,opts:[7*n+v,7*n+v-1,7*n+v+1],
    why:(7*n+v)+' = 7 × '+n+' + '+v+'. Removing '+n+' whole cycles leaves '+v+'.'}}
  ]},
 {// The star chart · differences
  easy(){
   let k=1+roll(5)
   return {q:'The squares are 1, 4, 9, 16, 25, 36. How much is added to get from '+(k*k)+' to '+((k+1)*(k+1))+'?',answer:2*k+1,opts:[2*k+1,2*k+3,Math.max(1,2*k-1)],
    why:(k+1)+' × '+(k+1)+' = '+((k+1)*(k+1))+' and '+k+' × '+k+' = '+(k*k)+'. The gap is '+(2*k+1)+', and every such gap is odd.'}
  },
  asks:[
   ()=>{let n=2+roll(8);return {q:'The squares have a constant second difference. What comes after '+range(3,k=>(n+k)**2).join(', ')+'?',answer:(n+4)**2,opts:[(n+4)**2,(n+4)**2-2,(n+4)**2+2],
    why:'Add the next odd border of '+(2*(n+4)-1)+' to '+(n+3)**2+' to get '+(n+4)**2+'.'}},
   ()=>{let n=2+roll(8);return {q:'Which is the next gap between successive cubes after '+[n,n+1,n+2].map(x=>(x+1)**3-x**3).join(', ')+'?',answer:(n+4)**3-(n+3)**3,opts:[(n+4)**3-(n+3)**3,(n+4)**3-(n+3)**3-6,(n+4)**3-(n+3)**3+6],
    why:'The gaps grow by 6 each time. The next is '+(n+4)+'³ − '+(n+3)+'³ = '+((n+4)**3-(n+3)**3)+'.'}},
   ()=>{let n=2+roll(8),v=1+roll(6);return {q:'Find the constant second difference of '+range(4,x=>n*x*x+v).join(', ')+'.',answer:n*2,opts:[n,n*2,n*3],
    why:'First differences are '+[3*n,5*n,7*n].join(', ')+'. Subtract neighbours again to get '+(2*n)+'.'}}
  ]},
 {// The glass triangle · binomial coefficients
  easy(){
   let k=1+roll(4),row=range(k+2,i=>choose(k+1,i-1))
   return {q:'Each entry is the sum of the two above it. Which row follows '+row.join(', ')+'?',
    answer:range(k+3,i=>choose(k+2,i-1)).join(', '),
    opts:[range(k+3,i=>choose(k+2,i-1)).join(', '),range(k+3,i=>i===1||i===k+3?1:choose(k+1,i-1)).join(', '),range(k+3,i=>choose(k+2,i-1)+(i===2?1:0)).join(', ')],
    why:'Add neighbouring pairs and keep 1 at each end. The row above sums to '+2**(k+1)+', and every row doubles the one before it.'}
  },
  asks:[
   // n from 4, not 2. The decoy `choose(n,2)+n` is `choose(n+1,2)`, which equals
   // the other decoy `n(n-1)` exactly at n = 3 — found by fuzzing, not by
   // reading. Below 4 this question also stops being worth asking.
   ()=>{let n=4+roll(6);return {q:'How many different pairs can be chosen from '+n+' objects?',answer:choose(n,2),opts:[choose(n,2),n*(n-1),choose(n,2)+n],
    why:'Each of the '+n+' objects pairs with the '+(n-1)+' others, which counts every pair twice. So '+n+' × '+(n-1)+' ÷ 2 = '+choose(n,2)+'.'}},
   ()=>{let n=2+roll(8);return {q:'What do the entries in row '+n+' of Pascal’s triangle add up to? Row 0 is a single 1.',answer:2**n,opts:[2**n,2**(n-1),2**n+n],
    why:'Every entry feeds two entries in the next row, so each row totals twice the one before. Row 0 totals 1, so row '+n+' totals 2'+sup(n)+' = '+2**n+'.'}},
   // `2n` as a decoy equals `choose(n,2)` at n = 5. `2n+1` cannot: it would need
   // n² − 5n − 2 = 0, which has no integer root.
   // From 4, because row 3 is 1, 3, 3, 1 — asking for the third entry when the
   // second is also 3 is correct and useless.
   ()=>{let n=4+roll(6);return {q:'In row '+n+' of Pascal’s triangle the second entry is '+n+'. What is the third?',answer:choose(n,2),opts:[choose(n,2),n+1,2*n+1],
    why:'The third entry counts the ways to choose 2 from '+n+', which is '+n+' × '+(n-1)+' ÷ 2 = '+choose(n,2)+'.'}}
  ]},
 {// The plumb line · right triangles
  easy(){
   let k=1+roll(3)
   return {q:'A right triangle has legs '+(3*k)+' and '+(4*k)+'. How long is its longest side?',answer:5*k,opts:[5*k,6*k,7*k],
    why:(3*k)+'² + '+(4*k)+'² = '+(9*k*k)+' + '+(16*k*k)+' = '+(25*k*k)+', and '+(5*k)+'² = '+(25*k*k)+'.'}
  },
  asks:[
   ()=>{let t=triples[roll(triples.length)];return {q:'Which triple of side lengths makes a right triangle?',answer:t.join(', '),
    opts:[t.join(', '),[t[0],t[1]+1,t[2]].join(', '),[t[0]+1,t[1],t[2]].join(', ')],
    why:t[0]+'² + '+t[1]+'² = '+(t[0]**2+t[1]**2)+', which is exactly '+t[2]+'². Lengthening either leg overshoots.'}},
   ()=>{let t=triples[roll(triples.length)];return {q:'A right triangle has legs '+t[0]+' and '+t[1]+'. How long is the hypotenuse?',answer:t[2],opts:[t[2],t[2]+1,t[0]+t[1]],
    why:t[0]+'² + '+t[1]+'² = '+(t[0]**2+t[1]**2)+' = '+t[2]+'². Adding the legs instead would give '+(t[0]+t[1])+', which is always too long.'}},
   ()=>{let t=triples[roll(triples.length)];return {q:'A right triangle has hypotenuse '+t[2]+' and one leg '+t[0]+'. How long is the other leg?',answer:t[1],opts:[t[1],t[2]-t[0],t[1]+2],
    why:t[2]+'² − '+t[0]+'² = '+(t[2]**2-t[0]**2)+' = '+t[1]+'². Subtracting the lengths instead would give '+(t[2]-t[0])+'.'}}
  ]},
 {// The endless ledger · counting subsets
  easy(){
   let k=3+roll(5)
   return {q:'A shelf holds '+k+' books and you may take any of them, including none. How many choices is that?',answer:2**k,opts:[2**k,2**(k-1),2**k-k],
    why:'Each book is taken or left independently, so the count doubles once per book: 2'+sup(k)+' = '+2**k+'. Taking none is one of the choices.'}
  },
  asks:[
   ()=>{let k=3+roll(7);return {q:'How many subsets of a set of '+k+' elements have an even number of elements?',answer:2**(k-1),opts:[2**(k-1),2**k,2**(k-1)-1],
    why:'Exactly half of all '+2**k+' subsets have even size. Pair each subset with the one differing only in whether the first element is present — that pairing always joins an even subset to an odd one.'}},
   ()=>{let k=3+roll(7);return {q:'A set of '+k+' elements has '+2**k+' subsets. How many does a set of '+(k+1)+' elements have?',answer:2**(k+1),opts:[2**(k+1),2**k+1,2**k+k],
    why:'Each new element doubles the count: every old subset appears once with it and once without. '+2**k+' × 2 = '+2**(k+1)+'.'}},
   ()=>{let k=3+roll(7);return {q:'How many subsets of a set of '+k+' elements leave at least one element out?',answer:2**k-1,opts:[2**k-1,2**k,2**(k-1)],
    why:'Every subset except the whole set qualifies, so '+2**k+' − 1 = '+(2**k-1)+'.'}}
  ]},
 {// The orrery · geometric growth
  easy(){
   let v=1+roll(6)
   return {q:'A pattern runs '+[v,v*2,v*4,v*8].join(', ')+'. What comes next?',answer:v*16,opts:[v*16,v*10,v*12],
    why:'Each term is twice the one before it, so the next is 2 × '+(v*8)+' = '+(v*16)+'.'}
  },
  asks:[
   ()=>{let v=1+roll(6),r=2+roll(3);return {q:'A geometric sequence begins '+[v,v*r,v*r*r].join(', ')+'. What is its common ratio?',answer:r,opts:[r,r+1,r*2],
    why:'Divide any term by the one before it: '+(v*r)+' ÷ '+v+' = '+r+'.'}},
   ()=>{let v=1+roll(6),r=2+roll(3);return {q:'What is the fifth term of a geometric sequence starting at '+v+' with ratio '+r+'?',answer:v*r**4,opts:[v*r**4,v*r**3,v*r**5],
    why:'Multiply by '+r+' four times: '+v+' × '+r+sup(4)+' = '+(v*r**4)+'.'}},
   ()=>{let m=2+roll(3);return {q:'Kepler’s third law says the square of a period equals the cube of a distance. At distance '+(m*m)+', what is the period?',answer:m**3,opts:[m**3,m**4,m*m],
    why:(m*m)+'³ = '+(m**6)+', and '+(m**3)+'² = '+(m**6)+'. So the period is '+(m**3)+'.'}}
  ]},
 {// The miller's stones · divisors
  easy(){
   let N=[12,18,20,28,32][roll(5)],d=proper(N).concat(N)
   return {q:'How many positive numbers divide '+N+' exactly, counting 1 and '+N+' itself?',answer:d.length,opts:[d.length,d.length-1,d.length+2],
    why:'The divisors of '+N+' are '+d.join(', ')+'.'}
  },
  asks:[
   ()=>{let a=2+roll(5);return {q:'How many positive divisors does 2'+sup(a)+' have?',answer:a+1,opts:[a+1,a,2*a],
    why:'Every divisor is 2 raised to some power from 0 up to '+a+', which is '+(a+1)+' values.'}},
   // The two decoys are the two real mistakes — multiplying the exponents and
   // adding them. They collide with each other only at a = b = 2, so `b` is
   // drawn strictly above `a` to put that case out of reach by construction
   // rather than by a reroll that could still be unlucky.
   ()=>{let a=1+roll(3),b=a+1+roll(2);return {q:'A number factors as 2'+sup(a)+' × 3'+sup(b)+'. How many positive divisors does it have?',answer:(a+1)*(b+1),opts:[(a+1)*(b+1),a*b,a+b],
    why:'Choose the power of 2 in '+(a+1)+' ways and the power of 3 in '+(b+1)+' ways, independently: '+(a+1)+' × '+(b+1)+' = '+((a+1)*(b+1))+'. Multiplying or adding the exponents themselves counts neither.'}},
   ()=>{let m=2+roll(6);return {q:'Which of these has an odd number of divisors?',answer:m*m,opts:[m*m,m*m+1,m*m+2],
    why:'Divisors pair up as d and N ÷ d, so the count is even unless one divisor is its own partner — which happens exactly when N is a perfect square. '+(m*m)+' = '+m+'².'}}
  ]}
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
 [42,0,-1,[],'Two neighbouring Fibonacci squares do not add to the next one. What does hold is that F(n−1) × F(n+1) differs from F(n)² by exactly 1, alternating in sign.','echo',6],
 [3,43,-1,[],'Take every third counting number: 3, 6, 9, 12.','draw',1],
 [43,44,7,[3,6,9,12],'Add one to a multiple of three. The remainder on division by three is now 1.','weak',4],
 [43,45,-1,[],'Every counting number is either a multiple of three or not. Together these two sequences cover them all.','burn',4],
 [48,3,-1,[],'A square spiral uses every counting number as a side length, twice each: 1, 1, 2, 2, 3, 3.','shift',1],
 [46,48,0,[1,2,4,6,9],'Growing the best rectangle adds a strip along its longer side. Those strips are the sides of a square spiral.','bank',6],
 [46,6,-1,[],'Every second quarter-square is a square. In 1, 2, 4, 6, 9, 12, 16 the squares are 1, 4, 9 and 16.','reflect',5],
 [47,43,0,[1,4,10,19],'Each new triangle around the center has 3 more dots than the last.','echo',6],
 [47,7,-1,[],'A centered triangle is three copies of a triangular number around one dot. For example, 19 = 3 × 6 + 1.','guard',6],
 [49,1,-1,[],'A prime has no square factor above 1, so every prime is squarefree. Products of different primes, such as 6, also qualify.','draw',2],
 [49,30,-1,[],'Composites can go either way. 10 = 2 × 5 is squarefree, but 12 contains 2².','guard',6],
 [50,1,-1,[],'A number is prime exactly when its divisor count is 2.','echo',5],
 [50,6,-1,[],'Divisors pair up unless one is its own partner, so the count is odd only for squares. 9 has 1, 3 and 9.','reflect',5],
 [1,51,0,[2,3,5,7,11],'Subtract neighboring primes. After the first gap of 1, every gap is even.','burn',4],
 [52,0,-1,[],'Each Leonardo number is twice a Fibonacci number, less one. For example, 15 = 2 × 8 − 1.','echo',6],
 [53,25,-1,[],'Perrin and Padovan share a rule and differ only in their starting terms.','weak',3],
 [53,1,-1,[],'When p is prime, p divides the Perrin number at position p. Position 7 holds 7 and position 11 holds 22.','draw',2],
 [54,0,-1,[],'Fibonacci adds the term two places back. Narayana’s cows wait one year longer and add the term three places back.','guard',6],
 [2,55,7,[1,2,4,8],'Add one to a power of two. Above 2, its binary form has a 1 at each end and zeros between.','burn',5],
 [0,56,6,[2,3,5,8],'Subtract one from a Fibonacci number. The result is a running total of the Fibonacci numbers.','bank',6],
 [44,57,7,[1,4,7,10],'Add one to a number that leaves remainder 1 on division by three. The remainder becomes 2.','echo',5],
 [57,43,7,[2,5,8,11],'Add one to a number that leaves remainder 2 on division by three. The leftover pair becomes a full group.','weak',4],
 [4,58,5,[2,4,6,8],'Doubling an even number gives a multiple of four.','guard',6],
 [59,5,-1,[],'Halving stops at an odd number, so every odd part is odd. An odd number is already its own odd part.','draw',2],
 [59,2,-1,[],'The odd part of a power of two is 1. For example, 8 halves to 4, 2 and then 1.','burn',4],
 [7,60,6,[3,6,10,15],'A polygon’s diagonal count is always one less than a triangular number. A hexagon has 9 = 10 − 1.','reflect',5],
 [61,6,-1,[],'A square number of tiles fits most snugly as a square. Nine tiles form a 3 × 3 block with half-border 6.','reflect',5],
 [61,46,-1,[],'Quarter-squares ask for the most area inside a border. Snug borders ask for the least border around an area.','bank',6],
 [62,43,-1,[],'A perimeter allows a triangle with three equal whole-number sides exactly when it is a multiple of three.','heal',2],
 [63,1,-1,[],'For a prime p nothing below it shares a factor with it, so φ(p) = p − 1. That is why 4 and 6 appear here: they count the companions of 5 and 7.','weak',4],
 [64,27,-1,[],'The abundant test is this sum with the number itself removed. σ(12) = 28 leaves 16, which overshoots 12. σ(6) = 12 leaves exactly 6, so 6 is perfect.','guard',7],
 [65,0,-1,[],'Take every other Fibonacci number. 1, 3, 8, 21 are F(2), F(4), F(6) and F(8), and each is 3 times the last minus the one before.','echo',7],
 [66,15,-1,[],'Catalan is the central binomial divided by n + 1. At n = 3 that is 20 ÷ 4 = 5.','redraw',1],
 [67,18,-1,[],'Of the 24 arrangements of four objects, 9 leave nothing in place. The share settles near 1 in e.','shatter',1],
 [6,68,2,[1,4,9,16],'Add neighboring squares and you get a square standing on its corner. 4 + 9 = 13, and 13 dots do make a tilted square.','guard',7],
 [69,68,0,[1,6,19,44],'The gaps between octahedral numbers are the centered squares: 6 − 1 = 5, 19 − 6 = 13, 44 − 19 = 25.','bank',6],
 [17,0,-1,[1,1,2,3,5],'Both open 1, 1, 2, 3, 5 and separate immediately after. There are 7 partitions of 5, but F(6) = 8.','draw',2]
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
 // The block is what keeps this scholar level on Master. In balance.cjs, raising
 // the damage to 5 instead changed almost nothing: they were running out of health.
 // The amount follows complexity because the gap did. Against the other scholars
 // on Master, 3 was too much at Elementary and too little once Index opens.
 if(s.job===0&&common===1){let b=[2,3,6,6][grade()];m.dmg+=3;m.block+=b;fx.pierce=1;notes.push('Coprime strike · +3 damage, +'+b+' block and pierce')}
 if(s.job===1&&m.trans){give('draw',1);give('bank',3);notes.push('Chain rule · Draw 1 and bank 3')}
 // High school gets 6. There the Geometer won 64 of 120 simulated Master runs
 // against 76 and 114.
 if(s.job===2&&m.hits.some(i=>[6,7,9,11,20,21,22,23,46,47,48,60,61,62].includes(i))){let b=grade()===1?6:4;m.block+=b;give('reflect',4);notes.push('Tessellation · +'+b+' block and 4 reflect')}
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
 // The result may be unequipped, but not above this complexity or outside the lesson.
 if(!inPool(spec.target))return null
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
 // Block from an ability is ordinary block for this cast, so it joins the total
 // here, where numbers and transforms meet. It stays in `fx` only so the effect
 // line can name it: `resolveEffects` must not pay it a second time.
 m.block+=m.fx.block||0
 addMath(m,cards,source)
 let fx=m.fx,answer=m.counter=counter(m.nums,cards,m)
 if(answer){
  if([2,5,6,12,17,19].includes(s.foe))fx.shatter=1
  if([1,5,16,19].includes(s.foe))fx.weak=(fx.weak||0)+3
  if([11,14,18].includes(s.foe))fx.burn=(fx.burn||0)+3
 }
 journeyPreview(m,cards)
 // Three foes halve an unanswered cast rather than merely resisting it: the
 // Paper Crane's parity fold, the Hollow Theorem's demand for a transform, and
 // the Nameless Ordinal's refusal to hear a spell twice.
 m.penalty=[8,13,15].includes(s.foe)&&!answer?Math.ceil(m.dmg/2):0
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
 // Never below one. Zero charges would read as "transforms are gone", which is a
 // complexity decision and not a difficulty one.
 return Math.max(1,2+(s.job===1?2:0)+(s.relics.includes('newton')?1:0)+ascSum('charge',s.asc||0))
}
function adventurer(job){
 let s=state
 if(s.job!=null||!scholars[job]||!jobPool().includes(job))return
 s.job=job;s.charges=recharge(s);s.stages??=5
 // A scholar chosen after the run was dealt. Before the first cast the opening
 // loadout is re-dealt from their school; later on the player keeps what they
 // have learned and only the drafts change.
 if(s.school==null){
  s.school=job
  if(!s.castsMade&&s.floor===1)s.patterns=loadout()
 }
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
const SAVE_VERSION=5
// Version 4 was written by a different build, which aireadalong.com served for a
// while. It shares the first forty-three sequences and fifty-one links with this
// one, then appended its own, so the same number names a different sequence there.
// These are its extra entries in order, by A-number and by the pair each link
// joined. All of them exist here, which `save-test` checks.
const V4_SEQS=['000005','000010','000203','001906','000984','000166','005448','001844','005900']
const V4_LINKS=[['000005','000040'],['000010','000040'],['000203','005101'],['001906','000045'],['000984','000108'],['000166','000142'],['005448','000217'],['000290','001844'],['005900','001844'],['000041','000045']]
function fromV4(s){
 const at=id=>seqs.findIndex(x=>x[1]===id)
 const seq=i=>i<43?i:at(V4_SEQS[i-43])
 const link=j=>{
  if(j<51)return j
  let [a,b]=V4_LINKS[j-51].map(at)
  return links.findIndex(l=>l[0]===a&&l[1]===b)
 }
 for(let k of ['known','practiced'])if(meta[k])meta[k]=meta[k].map(seq)
 if(meta.links)meta.links=meta.links.map(link)
 for(let k of ['links','fired'])if(s[k])s[k]=s[k].map(link)
 for(let k of ['patterns','seen','named','lastHits','lesson'])if(s[k])s[k]=s[k].map(seq)
 for(let k of ['focus','tried','projected','lens','alt'])if(s[k]!=null)s[k]=seq(s[k])
 for(let g of s.gifts||[])if(g.type==='pattern')g.id=seq(g.id)
 // A few lists are a different length here.
 if(s.lens!=null)s.page=wrap(s.page||0,seqs[s.lens][2].length)
 s.lesson?.sort((a,b)=>a-b)
}
// Master wins from before the ladder existed were counted without a scholar, so
// they opened nothing and the player who earned them saw no ladder at all. Nobody
// can say now who won them, so they open the first rung for every scholar.
//
// Once per profile, and the mark is on `meta` because a new run migrates too. A
// profile that begins here is marked before its first win, so from then on each
// scholar earns their own ladder.
function creditOldWins(){
 if(meta.oldWins)return
 meta.oldWins=true
 if(!meta.records?.master?.wins)return
 meta.ascension??={}
 scholars.forEach((_,job)=>meta.ascension[job]??=0)
}
function migrate(){
 let s=state
 // Absent means version 1, which is every save written before the field existed.
 // Read before the `??=` block below, so a future branch can act on the old
 // shape before the defaults paper over it.
 s.v??=1
 // Complexity predates nothing: a save without it kept Index and the Atlas.
 s.tier??=GRADE_DEFAULT
 s.seed??=0
 if(s.v===4)fromV4(s)
 if(s.rng)setSeed(s.rng)
 // Ascension arrived at version 3. A run in progress from before it is a run at
 // rung 0, which is every run the game used to have — so the default is the old
 // behaviour exactly, and `ascSum` over an empty prefix is 0 in every field.
 //
 // `meta.ascension` is left ABSENT rather than defaulted to `{}` with zeros in
 // it, because `ascUnlocked` reads absence as "this scholar has never won on
 // Master" and a zero would claim they had.
 creditOldWins()
 s.asc??=0
 // A save from before the trial pool kept the fixed trio in its original order,
 // which is what [0,1,2] is. Restoring it rather than redrawing means a loaded
 // run shows the trial it was already showing.
 s.trials??=[0,1,2]
 // A run in progress from before unlocks existed reports nothing as newly
 // opened, which is honest: it cannot know what was open when it started.
 s.had??=unlockIds()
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
 ['Elementary','Count, add and spot shapes. One way to cast, a six-card hand and twenty-three sequences.'],
 ['High school','Adds \u0394 Transform, algebra and solid shapes. Forty-three sequences.'],
 ['College','Adds Index mode, the Link Atlas and every specialization. Fifty-nine sequences.'],
 ['Doctorate','The whole catalogue, including self-referential and sieve sequences, and no worked hints.']
]
// One rating per entry, aligned by index with the table it grades.
const seqGrade=[0,0,0,0,0,0,0,0,1,1,0,0,1,1,2,2,3,2,1,1,1,0,1,1,3,3,2,2,3,2,1,2,2,2,2,2,3,2,3,1,3,3,2,0,0,0,0,0,0,1,1,1,1,1,1,1,1,0,0,0,0,0,0,2,3,1,2,3,2,3]
const opGrade=[1,1,1,1,2,1,1,1,1,2,2,2]
const goalGrade=[0,0,1,2,0,0,2,0,0,0,0,0]
const perkGrade=[0,0,1,1,0,0,0,0,2,2,0,0]
// The Hollow Theorem demands a transform and the Nameless Ordinal demands a
// second sequence to switch to, so neither is answerable at Elementary — the
// one place a counter that cannot be met is a wall rather than a puzzle.
const foeGrade=[0,0,0,0,0,0,0,0,2,1,2,0,0,1,2,2,0,0,0,0]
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
// ===== Schools =====
//
// Which sequences belong to which scholar, aligned by index with `scholars`.
// A sequence appears in at most one row. Everything in none of them is common
// ground, which every scholar shares: Fibonacci, Counting, Evens, Odds, Squares.
//
// A school governs what a run EQUIPS and what its rewards OFFER. It does not
// hide anything: Index, the Atlas, the Codex and the one trial per battle still
// reach the whole catalogue, because those are how a player studies a sequence
// and not how a scholar comes to own one.
//
// Five common and three of their own make the opening eight. Everything past the
// first three in a row is there to be drafted, so each row needs several entries
// at every tier its scholar can play. `school-test` holds that floor.
const schools=[
 // Primes, powers, divisors and sieves.
 [1,2,10,24,26,27,28,29,30,31,32,35,43,44,45,49,50,51,57,58,59,63,64],
 // Recurrences, counting problems and sequences that describe themselves.
 [8,12,13,14,15,16,17,18,19,33,34,36,37,40,52,53,54,55,56,65,66,67],
 // Shapes, solids, dissections and lattice paths.
 [7,46,11,9,20,21,22,23,25,38,39,41,42,47,48,60,61,62,68,69]
]
const schoolOf=i=>schools.findIndex(set=>set.includes(i))
// What a scholar may equip or draft. No scholar means the whole tier, which is
// also what a save from before schools existed gets: `state.school` is absent
// there, so a run in progress keeps the rules it started with.
//
// A lesson wins outright. It is an explicit list somebody chose, and splitting
// eight sequences three ways would leave a scholar with almost none of them.
const canOwn=(i,job=state?.school)=>job==null||schoolOf(i)<0||schoolOf(i)===job
const draftPool=(t=grade(),job=state?.school,lesson=lessonSet())=>
 seqs.map((_,i)=>i).filter(i=>seqGrade[i]<=t&&(lesson?lesson.includes(i):canOwn(i,job)))
// The opening eight: the common five, then the first three of the scholar's own
// that this tier reaches, in the order `schools` lists them. That order is a
// choice. The Geometer opens on Quarter-squares and not Cubes because 1, 8, 27 is
// almost uncastable from the starting deck.
const loadout=(t=grade(),job=state?.school,lesson=lessonSet())=>{
 let pool=draftPool(t,job,lesson),own=(schools[job]||[]).filter(i=>pool.includes(i))
 return pool.filter(i=>!own.includes(i)).concat(own).slice(0,8).sort((a,b)=>a-b)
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
const bossPool=(t=grade())=>bosses.filter(f=>!isSecret(f)&&foeGrade[f]<=t)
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

// ===== Ascension =====
//
// A third axis, and deliberately the narrowest one. Complexity decides which
// mechanics exist; difficulty decides how hard the opposition hits; ascension
// starts where difficulty runs out. Rung 1 is strictly harder than Master,
// which is why it unlocks by winning on Master and why every ascending run
// IS a Master run — `startJourney` forces the mode rather than offering it.
// Without that, "ascension 7 on Study" would be a weaker run than plain Master
// wearing a harder-sounding label.
//
// ── CUMULATIVE, AND WHY THE TABLE SAYS SO IN DATA ─────────────────────────
//
// A run at rung n carries every modifier from 1 through n. Each entry therefore
// states only its OWN delta and `ascSum` adds up the prefix — which is what
// lets `ascension-test` assert the ladder is monotonic in every field without
// knowing what any particular rung means. Writing the totals per rung instead
// would make rung 14 a number nobody can check against rung 13.
//
// ── ONE KNOB PER RUNG ─────────────────────────────────────────────────────
//
// Each rung moves one thing and says which in its own words. That is a design
// constraint, not a stylistic one: a player who loses at rung 12 should be able
// to name what killed them, and a rung that quietly moved four numbers at once
// cannot be named. Where a knob returns for a second turn it is labelled II.
const ASC_MAX=20
const ascents=[
 null,
 // Rung 1 moves the attack, not the elites. An elite modifier here measured as a
 // byte-identical run in `balance.cjs`, because column 0 is never an elite and a
 // player who hugs it would never meet the change — and the FIRST rung is the one
 // that has to land. Elites wait for rung 6, by which point the ladder has
 // already given a reason to leave column 0.
 ['Pressing attack','Every enemy attacks for 2 more.',{atk:2}],
 ['Thicker hide','Enemies have 5% more health.',{hp:.05}],
 ['Lean rations','You start with 4 less health.',{life:-4}],
 ['Early deadlines','Floor goals carry a deadline from floor 1, and cost 1 more attack when missed.',{press:1},'early'],
 ['Long memory','Repeating a primary spell costs 2 more damage and block.',{tax:2}],
 ['Sharpened elites','Elites attack for 4 more instead of 2.',{elite:2}],
 ['Crowned bosses','Bosses have 8% more health.',{bossHp:.08}],
 ['Thin purse','You start with 8 less gold.',{gold:-8}],
 ['Guarded routes','Every branching column except the first is an elite.',{},'allElite'],
 ['Bitter camps','Resting restores half as much health.',{},'grim'],
 ['Thicker hide II','Enemies have a further 5% more health.',{hp:.05}],
 ['Costly study','Camp services cost a quarter more.',{price:.25}],
 ['Heavier deadlines','A missed goal costs 2 more attack.',{press:2}],
 ['Pressing attack II','Every enemy attacks for a further 2 more.',{atk:2}],
 ['Fewer gifts','One less choice in every reward draft.',{gifts:1}],
 ['Crowned bosses II','Bosses have a further 8% more health.',{bossHp:.08}],
 ['Lean rations II','You start with a further 4 less health.',{life:-4}],
 ['Spent focus','One less transform charge per battle.',{charge:-1}],
 ['Long memory II','Repeating a primary spell costs a further 2.',{tax:2}],
 // The top rung adds no flat number at all, and that is the point. A surcharge
 // here would simply outscale the player; rage is conditional, announced, and
 // answerable — the same bargain The Last King has always offered, extended to
 // whichever boss the route gives you.
 ['The waking Keeper','Bosses gain the rage that only The Last King had: more attack and armor below half health.',{},'rage']
]
// The rung a run is being played at. Zero is "not ascending", which is every
// run the game has ever had, so every read below is a no-op by default.
const ascLevel=(s=state)=>(typeof s==='object'&&s?s.asc:0)||0
const ascSum=(key,n=ascLevel())=>{
 let total=0
 for(let i=1;i<=Math.min(n,ASC_MAX);i++)total+=ascents[i][2][key]||0
 return total
}
const ascHas=(flag,n=ascLevel())=>{
 for(let i=1;i<=Math.min(n,ASC_MAX);i++)if(ascents[i][3]===flag)return true
 return false
}
// Highest rung this scholar has CLEARED. `null` means the ladder is still
// locked for them, which is a different thing from having cleared none of it,
// and the picker needs to tell those two apart.
const ascCleared=job=>meta.ascension?.[job]
const ascUnlocked=job=>ascCleared(job)!=null
// One rung above what you have cleared, which is the standard shape: the ladder
// opens as you climb rather than all at once.
const ascCap=job=>ascUnlocked(job)?Math.min(ASC_MAX,ascCleared(job)+1):0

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
 // Ascension starts where difficulty stops, so an ascending run IS a Master run.
 // Forcing it here rather than trusting the caller means a save, a seed or a
 // test that sets `asc` without the mode cannot produce the one incoherent
 // combination: a high rung resting on Study's gentler numbers.
 if(ascLevel(s))mode='master'
 if(meta.lastBoss===s.boss)s.boss=shuffle(bossPool().filter(b=>b!==s.boss))[0]??s.boss
 if(s.planning!==true)meta.lastBoss=s.boss
 s.journey={mode,skills:[],cleared:[],misses:0,answered:0,attempts:0,log:[],runDamage:0}
 // Floored well above zero: a rung is meant to start you thinner, not dead.
 s.max=s.hp=Math.max(24,levels[mode][2]+ascSum('life'))
 s.gold=Math.max(0,s.gold+ascSum('gold'))
 s.hard=mode==='hard'||mode==='master'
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
 // Ascension only ever adds to a tax that already exists. A rung cannot invent
 // one, because every ascending run is a Master run and Master already charges.
 return full?Math.max(2,Math.round(full*gradeTax[grade()]))+ascSum('tax'):0
}
function pressure(floor=state.floor,elite=state.elite){
 let mode=state.journey?.mode
 if(!mode||mode==='study')return 0
 if(floor<(ascHas('early')?1:mode==='normal'?4:2))return 0
 let base=(mode==='master'?6:mode==='hard'?5:4)+(elite?2:0)+(floor>=6?2:0)
 return Math.max(2,Math.round(base*gradeTax[grade()]))+ascSum('press')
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
// ===== Unlocks =====
//
// What a finished run leaves behind. The game already had exactly one of these
// — a three-relic choice at `meta.best >= 3` — and nothing else, so a victory
// paid in a counter nobody could spend. These are the preparations a run starts
// with, and they are the reason to finish the next one.
//
// ── WHY A TABLE AND NOT SIX INLINE CONDITIONS ─────────────────────────────
//
// Each entry carries its own requirement as a predicate over `meta`, which lets
// the planner and the end-of-run screen LIST them — met and unmet alike — from
// the same source the engine gates on. The previous `meta.best >= 3` was
// written twice, once to gate the picker and once to print "Clear floor 3 to
// unlock starting relics", and the two could have drifted apart silently.
//
// ── WHY `meta.wins` AND NOT A NEW COUNTER ─────────────────────────────────
//
// `win()` already increments it on the final floor and has since before any of
// this, so every existing save brings its history with it: a player with four
// victories banked opens the shelf, the card and the sequence slot the moment
// they load. A fresh counter would have reset everyone to zero and called it a
// feature.
// ── WHY THE FIRST TWO GATES COUNT FLOORS AND NOT WINS ─────────────────────
//
// The first cut of this table put every gate after the first on `meta.wins`,
// which meant a player who kept dying on floor 5 earned nothing from twenty
// runs. That is the wrong shape for a loop whose whole job is to make the next
// attempt more interesting than the last. Progress gates the early
// preparations and victory gates the late ones, so improving at the game is
// rewarded before mastering it is.
//
// Six wins for the last one was also simply too many: a run is seven floors,
// and asking for six victories put the whole shelf past the point where anyone
// still needed it. Four, or any ascension rung — the ladder is already proof of
// mastery and now pays for itself, which also gives a player who has topped out
// on victories a second reason to climb.
const anyAscent=m=>Object.values(m.ascension||{}).some(v=>v>=1)
const unlocks=[
 ['relic','Starting relic','Begin each run holding a random relic.',m=>(m.best||0)>=3,'Clear floor 3.'],
 ['shelf','A wider shelf','Your starting relic is drawn from six instead of three.',m=>(m.best||0)>=6,'Reach floor 6.'],
 ['card','A prepared card','Begin each run with a random extra card in your deck.',m=>(m.wins||0)>=1,'Win a run.'],
 ['pattern','A ninth sequence','Begin each run with a random extra sequence equipped.',m=>(m.wins||0)>=2,'Win two runs.'],
 ['vault','The whole shelf','Your starting relic can be any your complexity reaches.',m=>(m.wins||0)>=4||anyAscent(m),'Win four runs, or clear any ascension rung.']
]
const unlocked=id=>!!unlocks.find(u=>u[0]===id)?.[3](meta)
const unlockIds=()=>unlocks.filter(u=>u[3](meta)).map(u=>u[0])
// The relics a run's starting relic is drawn from. Three to start, six once a run has
// been won, and eventually the whole shelf — which is still filtered by
// complexity, so Elementary is never dealt a relic it cannot be taught.
const BOONS=['shift','prism','ink','edge','mirror','echo']
const boonPool=(t=grade())=>{
 if(!unlocked('relic'))return []
 if(unlocked('vault'))return relicPool(t)
 return BOONS.slice(0,unlocked('shelf')?6:3).filter(k=>(relicGrade[k]??0)<=t)
}
// Prepared cards. Every value here is ABSENT from `starter`, which tops out at
// 10 — a prepared card that duplicated an existing face value would be a
// marginal upgrade rather than a new reach, and reaching further up a sequence
// is the thing a deck cannot otherwise buy.
//
// One per suit, so the draw favors none of them. The suit bonus matches a reward
// card rather than a starter card, because this is earned.
const preparedCards=[
 ['twin','Twin Pillar','An 11 of swords. Reaches the Lucas and Pell terms that no starting card can.',{v:11,k:0,p:4}],
 ['clock','Clock Face','A 12 of shields. Lands on the oblong and abundant numbers.',{v:12,k:1,p:4}],
 ['ember','Thirteenth','A 13 of flames. The Fibonacci and Tribonacci term the deck is missing.',{v:13,k:2,p:4}]
]
const preparedCard=id=>preparedCards.find(c=>c[0]===id)
// One number per preparation, drawn whether or not it is unlocked. They come from
// a stream of their own, so what a player has unlocked does not move the boss, the
// map or the trials of a shared seed.
function preparationDraws(seed){
 let main=seedState
 if(seed)setSeed(seedOf('preparations/'+seed))
 let draws=[rnd(),rnd(),rnd()]
 seedState=main
 return draws
}
const pickAt=(list,x)=>list[Math.floor(x*list.length)]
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
// Build one trial: pick a question for the current complexity, shuffle its
// options and report where the answer landed.
//
// The generators live in `trialAsks` and are aligned by index with
// `lessonsOfRoad`, so this function no longer branches on which trial it is —
// which is the whole point of the restructure. Adding a trial is one row and
// one generator entry, not a new arm in four `if(index===...)` chains.
//
// The returned shape is unchanged: [title, question, options, answerIndex,
// explanation, relic]. Every caller — `trialStage`, `roadside`, `currentTrial`
// and four test suites — reads that tuple, and none of them needs to know that
// the questions behind it are now generated differently.
function puzzle(index){
 let row=lessonsOfRoad[index],gen=trialAsks[index]
 // A trial with no generator falls back to its authored row rather than
 // throwing. `trial-test` forbids that state, so this is a belt on a brace.
 if(!gen)return row.slice()
 let {q,answer,opts,why}=grade()===0?gen.easy():gen.asks[roll(gen.asks.length)]()
 // Locate the answer AFTER shuffling, by value. A generator never has to know
 // or state which position it ended up in, which is one fewer thing that can
 // be authored wrong — and the earlier code's habit of listing the answer first
 // and trusting `indexOf` is exactly what this preserves.
 let shown=shuffle(opts).map(String)
 return [row[0],q,shown,shown.indexOf(String(answer)),why,row[5]]
}
// The trials a run will meet, drawn once so the draw is seeded and the three
// are distinct. Stored on the state because the alternative — deriving it from
// the floor — is what limited the game to three trials in a fixed order.
//
// Falls back to [0,1,2] for a save written before the pool existed, which is
// precisely the old behaviour: oak at floor 2, dial at 4, chart at 6.
const TRIAL_SLOTS=3
// EVERY trial, at every complexity, and the relic grade deliberately does not
// gate this. Each trial has an `easy` form written for Elementary, which is the
// whole reason that branch exists — filtering by the relic would have taken the
// star chart and the orrery away from the tier their simplified questions were
// written for. A trial whose relic is above the tier still pays: `roadside`
// already substitutes an affordable relic, and has since before this pool.
const trialPool=()=>lessonsOfRoad.map((_,i)=>i)
// Three distinct trials, drawn from the seeded stream. Distinct matters: the
// reward is a relic, and meeting the same trial twice in one run would offer
// the same relic twice, which `roadside` can only answer with gold.
function drawTrials(){
 let pool=trialPool()
 let picks=shuffle(pool).slice(0,TRIAL_SLOTS)
 // Only reachable if the table were ever shorter than three rows. Top up rather
 // than leave a floor with no trial on it.
 while(picks.length<TRIAL_SLOTS)picks.push(pool[picks.length%pool.length]??0)
 return picks
}
function currentTrial(){return state.journey?.puzzle??lessonsOfRoad[state.event]}

function roadside(answer){
 let s=state
 if(s.mode!=='road'||s.event==null||s.solved!=null)return
 let [,,,correct,why,relic]=currentTrial()
 s.solved=answer
 if(answer===-1){heal(10);s.eventResult='You rested and recovered up to 10 HP.'}
 else if(answer===correct){
  // Counted for the Keeper's reveal. A run that answers all three correctly has
  // demonstrated the thing the tower is about, which is the condition it opens on.
  s.trialsRight=(s.trialsRight||0)+1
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
const blankMeta=()=>({wins:0,best:0,known:[],sound:true})
// `onStart` is true while the start screen is up. No save is open then, and
// `state` is only a placeholder.
let state,meta=blankMeta(),onStart=false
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
// ── TWO FOES PER ROW ──────────────────────────────────────────────────────
//
// On the seven-floor climb a floor holds two foes in alternate columns, so the
// column decides who you fight as well as whether it is an elite and which goal
// it sets. `foePool()` is only seven foes at its widest, so a route can meet one
// of them twice, but never on neighboring floors. The five-stage run keeps one
// foe per floor.
//
// ── THE LEFT EDGE IS THE OLD GAME ─────────────────────────────────────────
//
// Column 0 is never an elite and always leads to column 0. Walking `onward(0)`
// from floor one is therefore always a legal route, with trials on floors 2, 4
// and 6. The expedition and seed suites rely on that, and it gives a
// player who ignores the map a coherent run rather than an arbitrary one.
//
// ── WHAT STANDS BETWEEN THE FLOORS ────────────────────────────────────────
//
// On the seven-floor climb a row of stops lies between each pair of floors, in
// `s.ways[r]` for the road from floor r to r+1. A fight leads to stops and a stop
// leads to fights, so both the stop and the next opponent come from the path.
// Each fight still carries `e`, the fights it can reach through any stop, so
// everything that only asks about floors reads the map as it always did.
//
// A run saved before the stops existed has no `s.ways`, and keeps a market at
// every camp as it had when it began.

// Edges. The two rows are walked together from left to right, and every step moves
// on in one row, in the other or in both, joining the pair it lands on. That
// gives each node at least one road in and one out, and no two roads can cross:
// a node never reaches further left than its left neighbor reaches right.
//
// Stepping both rows at once leaves a corridor, and a map of corridors is three
// separate games played in parallel, so most steps move one row and make a fork
// or a merge. The walk is kept near the diagonal so no road runs across the map.
// It starts at the left edge of both rows, so column 0 always continues into
// column 0 and `onward(0)` from floor one is a real route.
function joinRows(here,next){
 let w=here.length-1,v=next.length-1,i=0,j=0
 for(let n of here)n.e=[]
 here[0].e.push(0)
 while(i<w||j<v){
  let lean=(w?i/w:1)-(v?j/v:1),step=i===w?1:j===v?0:lean>.3?1:lean<-.3?0:roll(5)
  // 0 and 2 move this row, 1 and 3 the next, 4 both.
  if(step%2===0)i++
  if(step%2||step===4)j++
  here[i].e.push(j)
 }
}
// The stops on one road, one more than the fights below it, so that every fight
// leads to the two on either side of it and nobody is ever walked down a corridor.
// Neighbors always differ, which makes those two a real choice. Before the boss
// every other stop is a campfire, so everyone passes one. Treasure lies on one
// road only, about halfway up.
function stopRow(r,last,treasure,fights){
 let kinds=shuffle(['market','rest','forge','mystery'])
 if(r===last-1){let [x,y]=kinds.filter(k=>k!=='rest');kinds=['rest',x,'rest',y]}
 else if(fights===1)kinds=kinds.slice(0,3)
 else if(fights===4)kinds.push(kinds[roll(3)])
 if(r===treasure)kinds[roll(kinds.length)]='chest'
 return kinds.map(t=>t==='mystery'?{t,id:roll(encounters.length),e:[]}:{t,e:[]})
}
function buildMap(){
 let s=state,last=finalFloor(),pool=shuffle(foePool()),climb=s.stages===7
 // Rows are 1-indexed to match `s.floor`; index 0 is left unused rather than
 // offset everywhere, because an off-by-one in a map is invisible until it is a
 // wrong enemy.
 let rows=[null,[{f:1,t:'battle',e:[]}]]
 let main=r=>r<2||r>=last?null:pool[(r-2)%pool.length],second=[]
 for(let r=2;r<last;r++){
  let f=main(r)
  if(!climb){
   let w=r===last-1?2:2+roll(2)
   rows[r]=Array.from({length:w},(_,i)=>({f,t:i===0?'battle':ascHas('allElite')||i===w-1?'elite':'battle',e:[]}))
   continue
  }
  // Two foes share a floor in alternate columns, so most forks offer both. The
  // first column's are all different. The second foe is never one from the floor
  // above or below, and not from two away either when the catalogue can spare it.
  let near=[main(r-1),f,main(r+1),second[r-1]],far=[...near,main(r-2),main(r+2),second[r-2]]
  let free=ban=>pool.filter(x=>!ban.includes(x)),open=free(far).length?free(far):free(near)
  let g=second[r]=open.length?open[roll(open.length)]:f
  let w=r===2||r===last-1?3:3+roll(2)
  // Column 0 stays an ordinary battle at every rung. It is the route a player
  // who ignores the map walks, and the comment above is explicit that it has to
  // remain coherent — turning it elite would make "ignore the map" unplayable
  // rather than merely unambitious.
  let guarded=shuffle(range(w-1,i=>i)).slice(0,w===4?1+roll(2):1)
  rows[r]=Array.from({length:w},(_,i)=>({f:i%2?g:f,t:i>0&&(ascHas('allElite')||guarded.includes(i))?'elite':'battle',e:[]}))
 }
 rows[last]=[{f:s.boss,t:'boss',e:[]}]
 // Two bosses hold the summit, and the last roads decide between them.
 let rival=climb&&shuffle(bossPool().filter(f=>f!==s.boss))[0]
 if(rival)rows[last].push({f:rival,t:'boss',e:[]})
 if(climb){
  let treasure=3+roll(2)
  s.ways=[null];s.way=null;s.trod=[]
  for(let r=1;r<last;r++){
   let stops=s.ways[r]=stopRow(r,last,treasure,rows[r].length)
   rows[r].forEach((n,i)=>n.w=r===1?[0,1,2]:[i,i+1])
   joinRows(stops,rows[r+1])
   for(let n of rows[r])n.e=[...new Set(n.w.flatMap(k=>stops[k].e))].sort((x,y)=>x-y)
  }
 }else for(let r=1;r<last;r++)joinRows(rows[r],rows[r+1])
 s.map=rows;s.at=0
}
// `opts.prepare` draws whatever this profile has unlocked. Without it a caller gets
// exactly the relic, card and sequence it names, which is how the tests pin a run.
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
 // The rung is clamped to what this scholar has actually unlocked, so a hand-
 // edited save or a stale planner cannot start a run at a rung the ladder has
 // not opened. A run with no scholar cannot ascend at all: the ladder is per
 // class, and `recordAscent` would have nowhere to write the result.
 let asc=job==null?0:Math.max(0,Math.min(Math.trunc(opts.asc||0),ascCap(job)))
 // Checked against the COMPLEXITY, not against the unlocks. `boon` is an
 // explicit argument — a caller that names a relic means it, and `test.cjs`
 // opens a relic-exhaustion run with `newGame(false,'ink')` for exactly that
 // reason. What a tier cannot teach it still must not hand out, because the
 // codex would have no entry for it.
 //
 // The unlocks gate the random draw instead, because that is what a player gets.
 let draws=opts.prepare?preparationDraws(opts.seed||0):null
 if(draws)boon=pickAt(boonPool(tier),draws[0])
 let gift=boon&&relicPool(tier).includes(boon)?boon:''
 state={planning,tier,lesson,asc,seed:opts.seed||0,rng:seedState,mode:'battle',boss:shuffle(bossPool(tier))[0],hard,deck:starter.map(([v,k],id)=>({v,k,id,p:1})),serial:18,relics:gift?[gift]:[],max:44,hp:44,gold:20,floor:1,seen:[],total:0,longest:0,route:[],castsMade:0}
 // Set before `patterns`, which is dealt from it.
 if(scholars[job]&&jobPool(tier).includes(job))state.school=job
 // The preparations a finished run paid for. Recorded on the state so the
 // end-of-run screen can report what THIS run newly opened rather than what is
 // open now — the two differ by exactly the run being summarised.
 state.had=unlockIds()
 // Same rule as the relic above: a caller naming a prepared card gets it.
 let card=draws?unlocked('card')&&pickAt(preparedCards,draws[1]):preparedCard(opts.card)
 // card[3], not card[2]. Index 2 is the description, and spreading a string
 // yields a character-indexed object that passes every length check and holds
 // no card — which is exactly how `unlock-test` found this.
 if(card)state.deck.push({...card[3],id:state.serial++})
 state.patterns=lesson||state.school==null?seqPool(tier).slice(0,8):loadout(tier)
 // The ninth sequence has to be inside this scholar's pool and outside the
 // eight already equipped, or it is either unshowable or a no-op.
 let spare=draftPool(tier).filter(i=>!state.patterns.includes(i))
 let extra=draws?unlocked('pattern')?pickAt(spare,draws[2]):null:opts.extra
 if(spare.includes(extra))state.patterns.push(extra)
 else extra=null
 // Kept by name, so the screens can say what this run was dealt.
 if(draws)state.prepared={relic:gift||null,card:card?card[0]:null,extra}
 // Drawn here, inside the seeded stream and before `startJourney`, so one seed
 // replays the same three trials in the same order as everything else it fixes.
 state.trials=drawTrials()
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
  let base=isBoss(f)?bossHP(f):[0,44,73,88,105,123,140][floor]+(floor===1?0:foes[f][1]-56)
  let climb=1+ascSum('hp')+(isBoss(f)?ascSum('bossHp'):0)
  return Math.ceil(base*levels[state.journey.mode][3]*gradeHP[grade()]*(elite?1.16:1)*climb)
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
 // The Nameless Ordinal's memory lasts one battle, not one turn and not one
 // run. Cleared here with everything else that is per-fight.
 s.named=[]
 if(s.journey){
  let p=s.journey
  Object.assign(p,{hits:0,cycle:0,damage:0,previousOp:null,first:p.pending??0,pending:null})
 }
 if(f===1&&!s.hard&&(!s.journey||s.journey.mode==='study'||!meta.wins)){s.pile=s.pile.filter(i=>i>=7).concat([6,5,4,3,2,1,0])}
 turn()
}
// Rage is The Last King's signature, and the final rung hands it to every boss.
// Reading it through one predicate rather than `foe===5` is what makes that a
// one-word change here instead of a hunt through `threat` and `intent`.
function angry(){return (state.foe===5||ascHas('rage')&&isBoss(state.foe))&&state.life*2<=state.full}
// The borrowed half of the king's rage: 5 attack and 8 armor, for a boss that
// got it from rung 20 rather than from its own design. Returns 0 for the king,
// whose `threat` case already pays it, and 0 for everything that is not a boss.
const RAGE_ARMOR=8
function rageEdge(f=state.foe,after=null){
 if(!ascHas('rage')||f===5||!isBoss(f)||state.broken||after?.counter)return 0
 let life=state.life-(after?.loss||0)
 return life>0&&life*2<=state.full?5:0
}
function intent(after=null){
 let {foe:f,turn:t,elite,floor,hard}=state,p=foes[f][2]
 let bonus=state.broken||after?.counter?0:threat().bonus
 if(after&&f===5&&!state.broken&&!after.counter&&(state.life-after.loss)*2<=state.full)bonus=5
 // The Last King carries its rage inside `threat` case 5. A boss that only has
 // rage because of the final rung has no case of its own, so it is added here —
 // and only for those, or the king would be charged for it twice.
 bonus+=rageEdge(f,after)
 let weak=(state.weak||0)+(after?.fx?.weak||0)
 if(state.journey){
  let rank=levels[state.journey.mode][4]
  let extra=rank>0?Math.min(Math.max(0,floor-2)*2,rank+3):0
  // Expert and Master add a surcharge over the base attack. Relieve that
  // surcharge for a narrow catalogue rather than the base, so complexity does
  // not quietly soften Study and Expedition too.
  let surcharge=rank>0?Math.round((rank+extra)*gradeSurcharge[grade()]):rank+extra
  let late=Math.max(0,t-(isBoss(f)?7:5))*(rank>0?3:2)
  return Math.max(0,p[(t-1)%p.length]+bonus+(elite?2+ascSum('elite'):0)+surcharge+gradeAtk[grade()]+[0,0,2,4,8,11,12,7][floor]+(after?.goal?0:danger())+late+ascSum('atk')-weak)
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
 s.block=s.bank||0;s.bank=0;s.reflect=0;s.weak=0
 s.armor=threat().armor+(rageEdge()?RAGE_ARMOR:0)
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
// A win on Master opens the ladder for the scholar who did it; a win ON the
// ladder records the rung. Both are per-scholar by design — the request was an
// ascension for each class, so an Analyst's climb says nothing about a
// Geometer's, and three scholars means three ladders to walk.
//
// `Math.max` rather than assignment: replaying rung 4 after clearing 11 must not
// cost you rungs 5 through 11.
function recordAscent(){
 let s=state,job=s.job
 if(job==null||s.journey?.mode!=='master')return
 meta.ascension??={}
 meta.ascension[job]=Math.max(meta.ascension[job]??0,ascLevel(s))
}
function win(){
 let s=state
 closeFloor(true)
 meta.best=Math.max(meta.best,s.floor)
 if(s.floor===finalFloor()){
  s.mode='won';meta.wins++
  recordAscent()
  return
 }
 s.earned=(s.elite?36:18)+(has('ink')?10:0);s.gold+=s.earned
 if(has('ink'))heal(4)
 let pool=shuffle(relicPool().filter(k=>!has(k)))
 if(s.elite&&pool.length){s.bonus=pool.shift();s.relics.push(s.bonus)}else s.bonus=null
 // A small catalogue can be learned out entirely, so the draft slot has to
 // survive having nothing left to teach.
 let choices=shuffle(draftPool().filter(i=>!s.patterns.includes(i)))
 // Trying or indexing a sequence nominates it for the draft, but only if this
 // scholar can own it. A lesson has no schools to respect.
 let fits=i=>i!=null&&!s.patterns.includes(i)&&(!!s.lesson||canOwn(i))
 let id=[s.tried,s.projected,choices[0]].find(fits)
 s.alt=fits(s.projected)&&s.projected!==id?s.projected:choices.find(i=>i!==id)
 if(s.alt==null)delete s.alt
 s.gifts=[{type:'relic',id:pool.shift()},id==null?{type:'vitality'}:{type:'pattern',id},{type:'card',v:shuffle([1,2,3,4,5,6,8,9,11,12,13,16])[0],k:roll(3),p:4}]
 if(!s.gifts[0].id)s.gifts[0]={type:'vitality'}
 // Narrow the draft from the back, so the relic — the choice a run is actually
 // built around — is the last thing a rung takes away. Never below one, because
 // a reward screen with nothing on it is a bug that looks like a rule.
 let keep=Math.max(1,s.gifts.length-ascSum('gifts'))
 s.gifts=s.gifts.slice(0,keep)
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
 s.mode='road';s.bought=[];s.solved=null;s.event=null;s.way=null;s.visited=null
 // The floor still decides WHICH SLOT, so trials remain on floors 2, 4 and 6.
 // What changed is that the slot now indexes the trio this run drew instead of
 // being the trial number itself.
 if(s.stages===7&&[2,4,6].includes(s.floor))s.event=(s.trials??[0,1,2])[s.floor/2-1]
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
// Fights are keyed 'floor:column' and stops 'w' + the same, for the road that
// leaves that floor. A stop already chosen shuts the others on its road.
function reachable(){
 let s=state,seen=new Set()
 if(!s.map)return seen
 let front=[[s.floor,s.at]]
 while(front.length){
  let [r,i]=front.pop(),key=r+':'+i,node=s.map[r]?.[i],stops=s.ways?.[r]
  if(!node||seen.has(key))continue
  seen.add(key)
  if(!stops){for(let j of node.e)front.push([r+1,j]);continue}
  for(let k of r===s.floor&&s.way!=null?[s.way]:node.w){
   seen.add('w'+r+':'+k)
   for(let j of stops[k].e)front.push([r+1,j])
  }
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
// ===== The stops between floors =====
const stops={
 market:['Market','coin','Spend gold on healing, a forge, a removal or a relic.'],
 rest:['Campfire','fire','Heal, or train for more max HP.'],
 forge:['Workshop','sword','Upgrade or remove one card for free.'],
 mystery:['Unknown','eye','Anything could be waiting here.'],
 chest:['Treasure','gem','A free relic, or a pile of gold.']
}
const hurt=n=>{state.hp=Math.max(1,state.hp-n)}
const topCard=()=>state.deck.reduce((a,c)=>c.v>a.v?c:a)
const lowCard=()=>state.deck.reduce((a,c)=>c.v<a.v?c:a)
function findRelic(){
 let s=state,id=shuffle(relicPool().filter(k=>!has(k)&&k!==s.shop))[0]
 if(!id){s.gold+=30;return 'You already own every relic here, so take 30 gold.'}
 s.relics.push(id);return 'You gained '+relics[id][0]+'.'
}
// Encounters: [title, text, choices]. A choice is [label, what it does, apply,
// allowed?] and `apply` returns the line that reports it. The map stores an index
// into this table, so append new ones. The last choice is always free to take.
const encounters=[
 ['The broken abacus','Beads and coins have spilled behind a tangle of sharp wire.',[
  ['Reach in','Lose 6 HP and gain 35 gold.',()=>{hurt(6);state.gold+=35;return 'You lost 6 HP and gained 35 gold.'}],
  ['Leave it','Gain nothing.',()=>'You walked on.']]],
 ['The card counter','A stranger is collecting small numbers and will take one off your hands.',[
  ['Hand one over','Remove your lowest card.',()=>{let c=lowCard();state.deck=state.deck.filter(x=>x!==c);return 'You gave away a '+c.v+'.'},()=>state.deck.length>12],
  ['Tell a story','Gain 12 gold.',()=>{state.gold+=12;return 'You gained 12 gold.'}]]],
 ['The shrine of zero','An empty plinth asks for something and offers something.',[
  ['Offer yourself','Lose 6 max HP and gain a relic.',()=>{state.max-=6;state.hp=Math.min(state.hp,state.max);return findRelic()+' You lost 6 max HP.'},()=>state.max>30],
  ['Sit a while','Heal 6 HP.',()=>{heal(6);return 'You rested for a moment.'}]]],
 ['The fair coin','A gambler flips a coin that really is fair. Heads pays three to one.',[
  ['Bet 15 gold','Half the time, win 45 gold back.',()=>{state.gold-=15;if(roll(2)){state.gold+=45;return 'Heads. You came out 30 gold ahead.'}return 'Tails. You lost 15 gold.'},()=>state.gold>=15],
  ['Keep your gold','On average the bet favors you, but it can still lose.',()=>'You kept your gold.']]],
 ['The copyist','She can reproduce one card perfectly, and always picks the largest.',[
  ['Have it copied','Add a copy of your highest card.',()=>{let c=topCard();state.deck.push({...c,id:state.serial++});return 'You now hold another '+c.v+'.'}],
  ['Sell her some ink','Gain 15 gold.',()=>{state.gold+=15;return 'You gained 15 gold.'}]]],
 ['The wandering tutor','He knows a sequence you have not learned, and his price is fair.',[
  ['Pay for a lesson','Spend 20 gold to learn a random sequence.',()=>{let i=shuffle(draftPool().filter(x=>!state.patterns.includes(x)))[0];state.gold-=20;state.patterns.push(i);return 'You learned '+seqs[i][0]+'.'},()=>state.gold>=20&&draftPool().some(x=>!state.patterns.includes(x))],
  ['Share his lunch','Heal 6 HP.',()=>{heal(6);return 'You ate well.'}]]],
 ['The cold forge','The coals can be woken, though not gently.',[
  ['Work the bellows','Lose 5 HP. Two random cards gain +3.',()=>{hurt(5);let two=shuffle(state.deck).slice(0,2);two.forEach(c=>c.p+=3);return 'You lost 5 HP. Your '+two.map(c=>c.v).join(' and ')+' each gained +3.'}],
  ['Warm your hands','Heal 5 HP.',()=>{heal(5);return 'The last heat did you good.'}]]],
 ['The mirror pool','Whatever you drop in comes back as something else.',[
  ['Drop in a relic','Trade a random relic for a different one.',()=>{let s=state,old=s.relics[roll(s.relics.length)],id=shuffle(relicPool().filter(k=>!has(k)&&k!==s.shop))[0];s.relics=s.relics.map(k=>k===old?id:k);return relics[old][0]+' became '+relics[id][0]+'.'},()=>state.relics.length>0&&relicPool().some(k=>!has(k)&&k!==state.shop)],
  ['Drink','Heal 7 HP.',()=>{heal(7);return 'The water was cold and clear.'}]]]
]
const campHeal=()=>{
 let heal=Math.round(state.max*.4)
 return ascHas('grim')?Math.max(1,Math.floor(heal/2)):heal
}
// The stops this fight leads to, as [column, node].
const roads=()=>(state.map?.[state.floor]?.[state.at]?.w||[]).map(k=>[k,state.ways[state.floor][k]])
const stopHere=()=>state.ways&&state.way!=null?state.ways[state.floor][state.way]:null
// A run from before the stops had a market at every camp, and still does.
const trading=()=>!state.ways||stopHere()?.t==='market'
function travel(k){
 let s=state
 if(s.mode!=='road'||!s.ways||s.way!=null||!roads().some(([j])=>j===k))return false
 if(s.event!=null&&s.solved==null)roadside(-1)
 s.event=null;s.way=k;s.trod=[...(s.trod||[]),k]
 s.ahead=stopHere().e.map(i=>s.map[s.floor+1][i]);s.paths=s.ahead.map(n=>n.f)
 if(s.journey)s.journey.routes=s.ahead.map(n=>n.g)
 return true
}
// Use the stop once. `id` is the card, for the workshop.
function visit(choice,id){
 let s=state,here=stopHere(),c=s.deck.find(x=>x.id===id)
 if(s.mode!=='road'||!here||s.visited!=null)return false
 let done=null
 if(here.t==='rest'){
  if(choice===0){let from=s.hp;heal(campHeal());done='You slept by the fire and healed '+(s.hp-from)+' HP.'}
  else if(choice===1){s.max+=8;s.hp+=8;done='You trained until dawn. Max HP rose by 8.'}
 }else if(here.t==='forge'&&c){
  if(choice===0){c.p+=3;done='Your '+c.v+' gained +3.'}
  else if(choice===1){s.deck=s.deck.filter(x=>x!==c);done='You left the '+c.v+' behind.'}
 }else if(here.t==='chest'){
  if(choice===0)done=findRelic()
  else if(choice===1){s.gold+=40;done='You filled your pockets with 40 gold.'}
 }else if(here.t==='mystery'){
  let pick=encounters[here.id][2][choice]
  if(pick&&(!pick[3]||pick[3]()))done=pick[2]()
 }
 if(done==null)return false
 s.visited=done
 return true
}
function restAmount(){
 let base=state.journey?.mode==='master'?6:state.journey?.mode==='hard'?8:12
 return ascHas('grim')?Math.max(1,Math.floor(base/2)):base
}
const prices={rest:18,forge:20,remove:16,shop:32}
// Every read of a price goes through here, so a rung can move all four at once
// without the camp screen and `buy` drifting apart on what something costs.
const cost=k=>Math.round(prices[k]*(1+ascSum('price')))
function buy(k,id){
 let s=state;if(s.mode!=='road'||!trading()||s.gold<cost(k)||s.bought.includes(k))return
 let c=s.deck.find(c=>c.id===id)
 if(k==='rest')heal(restAmount())
 else if(k==='forge'&&c)c.p+=3
 else if(k==='remove'&&c)s.deck=s.deck.filter(x=>x!==c)
 else if(k==='shop'&&s.shop)s.relics.push(s.shop)
 else return
 s.gold-=cost(k);s.bought.push(k)
}
// Which secret boss, if any, this run has earned. Checked at the threshold of
// the final floor and nowhere earlier — see `onward`.
//
// ── WHY THE CONDITIONS ARE RUN STATE AND NOT PROFILE STATE ────────────────
//
// Both read what THIS climb did, not what the player has ever done. A secret
// boss gated on `meta` would appear on a run that did nothing to deserve it and
// then appear on every run afterwards, which makes it scenery rather than a
// secret. These have to be re-earned each time.
//
// The tier check is not decoration: `tier-test` asserts no foe above the
// current complexity is ever fought, and a secret that ignored it would be the
// one way to break that guarantee.
function revealed(){
 let s=state
 if(!s.journey||s.stages!==7)return null
 let open=f=>foeGrade[f]<=grade()?f:null
 // ── WHY THE KEEPER NEEDS BOTH HALVES ──────────────────────────────────
 //
 // "Three correct trials" alone was the first cut, and `TRIALS=1 npm run
 // balance` showed it firing on 60 runs out of 60 — a competent player answers
 // three quizzes every time, so the Keeper became the default final boss and
 // masked the other secret completely. A secret has to be reachable on purpose
 // and not by competence alone, so it now also wants every equipped sequence
 // used: answer everything it asked AND play everything you brought.
 //
 // `seen` is appended on each primary hit, so the second half is a record of
 // use rather than of intent. It also tightens as a run drafts more sequences,
 // which is the right direction — a bigger loadout is a bigger promise.
 if((s.trialsRight||0)>=TRIAL_SLOTS&&s.patterns.length&&s.patterns.every(i=>s.seen.includes(i)))return open(14)
 // The Ordinal answers to the Atlas. Twelve links in one run is above what the
 // strongest simulated policy averages, and the link mechanic only exists from
 // College upward — which is exactly where `foeGrade` puts this boss anyway.
 if((s.links?.length||0)>=SECRET_LINKS)return open(15)
 return null
}
function onward(index){
 let s=state,node=s.ahead?.[index]
 if(s.mode!=='road'||!node)return
 if(s.event!=null&&s.solved==null)roadside(-1)
 // The column comes from the edges, not from looking `node` up in the map: after
 // a reload the two are separate copies and the lookup would find nothing.
 let edges=stopHere()?.e??s.map[s.floor]?.[s.at]?.e,column=edges?edges[index]:index
 // Walking on without choosing a stop passes through the first one that leads
 // there, and leaves it unused.
 if(s.ways&&s.way==null){
  let to=column
  s.trod=[...(s.trod||[]),roads().find(([,n])=>n.e.includes(to))[0]]
 }
 if(s.journey){s.journey.pending=node.g;s.journey.puzzle=null}
 // Record which column was taken before the floor advances, so the map can draw
 // the route walked and `openRoad` can ask the right node what it reaches.
 s.at=column
 s.taken=[...(s.taken||[]),s.at]
 s.floor++;s.way=null
 // The substitution happens HERE, on the threshold, and not when the map is
 // built. The camp screen has already named the ordinary boss and shown its
 // health; that promise being broken as you walk through the door is the entire
 // effect, and swapping any earlier would print the secret on the route map.
 let f=node.f
 if(s.floor===finalFloor()&&isBoss(f)){
  s.boss=meta.lastBoss=f
  let secret=revealed()
  if(secret!=null)f=s.boss=s.secret=secret
 }
 battle(f,node.t==='elite')
}
