'use strict'
// Family, index used for the first displayed term, formula or construction, worked example, connection, related sequence.
const lessons=[
 ['Recurrences',1,'F(n) = F(n−1) + F(n−2)','A staircase with 4 steps has 5 routes if each stride is 1 or 2 steps. Three routes end with a single step and two with a double.','The last stride puts each route in exactly one group. That split explains why the two earlier counts add up.',12],
 ['Factors',1,'p > 1 with divisors 1 and p','Between 7 and 11, the candidates 8, 9 and 10 all fail. The first and last are even, and 9 = 3 × 3.','To test a candidate, try prime divisors through its square root. In any factor pair, at least one member is at most that large.',29],
 ['Powers',0,'a(n) = 2ⁿ','Three switches have 8 settings. A fourth switch gives each old setting an off version and an on version, making 16.','In base two each doubling appends a zero. Every power of two has exactly one 1 in binary.',37],
 ['Counting',1,'a(n) = n','The fifth positive integer is 5. Taking the gap between each pair produces 1, 1, 1, 1, …','Running totals turn counting numbers into triangular numbers. Taking differences reverses that operation.',7],
 ['Counting',1,'a(n) = 2n','Six objects make three pairs with none left over. The next complete pair brings the total to eight.','Doubling any integer gives an even number. Doubling a power of two keeps it in both families.',2],
 ['Counting',0,'a(n) = 2n + 1','Seven objects make three pairs and a leftover. The next odd number adds another pair.','The first four odd numbers sum to 16. Each new odd number wraps an L-shaped border around the previous square.',6],
 ['Geometry',1,'a(n) = n²','Grow a 3 × 3 grid into a 4 × 4 grid. Add a row of 3 and a column of 4. The new border has 7 dots.','The difference between successive squares is always odd because (n + 1)² − n² = 2n + 1.',5],
 ['Geometry',1,'T(n) = n(n + 1) / 2','Rows of 1, 2, 3 and 4 dots make a triangle of 10. Rotate a second copy to fill a 4 × 5 rectangle.','Two identical triangles make one oblong. Halving the rectangle gives the formula.',11],
 ['Recurrences',1,'P(n) = 2P(n−1) + P(n−2)','Tile a strip of length three using single tiles of two colors and plain dominoes. There are 8 all-single tilings and 4 with a domino.','The single tile has two colors, so the previous count gets doubled. Fibonacci uses just one color.',0],
 ['Geometry',1,'a(n) = n(3n − 1) / 2','The fifth pentagonal number is 35. It follows 22 by adding 13. The next layer adds 16.','Each pentagonal number is a square plus the preceding triangular number. For example, 25 + 10 = 35.',7],
 ['Powers',0,'a(n) = 3ⁿ','Each of three slots can be red, green or blue. Independent choices multiply, giving 3 × 3 × 3 = 27 patterns.','Swap three choices for two and you get the powers of two. In base three, 27 is written 1000.',2],
 ['Geometry',1,'a(n) = n(n + 1)','Twelve dots form a 3 × 4 rectangle. The next rectangle has 4 × 5 = 20 dots.','Consecutive integers always include an even one, so every oblong is even. The gaps also form the evens, starting at 4 here.',7],
 ['Recurrences',0,'L(0) = 2, L(1) = 1','Both Lucas and Fibonacci add the previous two terms. Lucas begins 2, 1, so its next terms are 3, 4, 7 and 11.','The rule alone does not determine a sequence. Initial values matter. Each Lucas term after the first also sums two Fibonacci neighbors, such as 3 + 8 = 11.',0],
 ['Recurrences',2,'T(n) = T(n−1) + T(n−2) + T(n−3)','A flight of four stairs has seven routes using strides of 1, 2 or 3. Group the routes by last stride to get 4 + 2 + 1.','Fibonacci counts the same trip with only two stride lengths. Adding a third length adds a third term to the recurrence.',0],
 ['Recurrences',1,'J(n) = J(n−1) + 2J(n−2)','For a strip of length three, allow plain squares or dominoes of two colors. One all-square tiling plus four with a domino gives five.','Pell doubles the contribution of single tiles. Jacobsthal doubles the contribution of dominoes instead.',8],
 ['Counting',0,'C(n) = choose(2n, n) / (n + 1)','Two pairs have just two legal arrangements, (()) and ()(). With three pairs, put 0, 1 or 2 pairs inside the first matching pair. The counts are 2, 1 and 2.','Every nonempty balanced string splits uniquely into an inside and a remainder. Multiply their counts, then sum over all split positions.',38],
 ['Counting',0,'B(n + 1) = Σ choose(n, k) B(k)','Three people A, B and C can sit together, all apart, or as one of three possible pairs plus a singleton. That gives five groupings.','Fix one person. Choose k of the other n to sit outside their group. Those k people can be grouped in B(k) ways. Sum from k = 0 through n.',17],
 ['Counting',0,'p(n) counts unordered sums of n','The five partitions of 4 are 4, 3+1, 2+2, 2+1+1 and 1+1+1+1. Writing 1+3 gives the same partition as 3+1.','For Bell numbers the objects have identities. Integer partitions only remember how big each group is.',16],
 ['Counting',0,'n! = n × (n−1)!','With four distinct books you have 4 choices for the first slot, then 3 choices, then 2, then 1. That gives 24 arrangements.','There is exactly one way to arrange no books. This is why 0! and 1! both equal 1.',15],
 ['Powers',1,'M(n) = 2ⁿ − 1','Four switches have 16 patterns. Exclude the all-off pattern and 15 remain.','Binary 1111 equals 15. Doubling shifts the digits left and adding 1 fills the open place. Mersenne numbers can be composite.',2],
 ['Geometry',0,'H(n) = 1 + 3n(n + 1)','One center dot surrounded by 6 dots makes 7. A second ring of 12 makes 19. The third adds 18 to reach 37.','Six copies of the nth triangular number wrap around one center. The ring count begins at zero.',7],
 ['Geometry',1,'a(n) = n³','A 3 × 3 × 3 cube has 3 layers of 9 little cubes, so it holds 27.','Adding the first three cubes gives 1 + 8 + 27 = 36. That equals the square of the third triangular number, 6².',22],
 ['Geometry',1,'a(n) = 1² + 2² + … + n²','A pyramid of four square layers needs 1 + 4 + 9 + 16 = 30 stones.','Take differences to recover the square numbers. The total also equals n(n + 1)(2n + 1) / 6.',6],
 ['Geometry',1,'a(n) = n(n + 1)(n + 2) / 6','Three triangular layers use 1 + 3 + 6 = 10 balls. A fourth layer adds 10, making 20.','The same number counts ways to choose 3 objects from n + 2. Group by the largest chosen object and each group has a triangular count.',7],
 ['Recurrences',1,'Try a(n−1) − n first','At jump 4 you stand on 6. Subtracting 4 lands on an unused 2. At jump 5, subtracting would go negative, so add 5 to reach 7.','You need the history of visited numbers. Forward jumps can revisit a number. The game restores the original jump order after you select cards.',36],
 ['Recurrences',5,'P(n) = P(n−2) + P(n−3)','In the block 2, 3, 4, skip 4 and add 2 + 3 to get 5. Then skip 5 and add 3 + 4 to get 7.','With OEIS seeds 1, 0, 0 the start is 1, 0, 0, 1, 0, 1, 1, 1. The playable stretch starts at index 5, after the last zero.',13],
 ['Digits',1,'Repeat the sum of squared digits','Start with 19. Squaring 1 and 9 gives 82. Next come 68, 100 and finally 1.','An unhappy number eventually repeats without reaching 1. For example, 4 reaches 16, then 37, 58, 89, 145, 42, 20 and back to 4.',37],
 ['Factors',1,'Sum of proper divisors > n','The proper divisors of 12 are 1, 2, 3, 4 and 6. They total 16, which exceeds 12.','Compare 6, whose proper divisors total exactly 6. That makes it perfect. A smaller sum makes a number deficient.',30],
 ['Counting',1,'Sieve by surviving positions','After removing evens, the list starts 1, 3, 5, 7, 9, 11, 13, 15, 17. Deleting every third survivor removes 5, 11 and 17.','The next step uses 7, so remove the seventh survivor, 19. The sieve counts positions in the current list. This is why 9 can survive.',1],
 ['Factors',1,'a(n) = p × q for primes p, q','The sequence goes from 6 to 9. Seven is prime, and 8 has three prime factors counting repeats. Nine qualifies as 3 × 3.','Every semiprime is composite. A square qualifies precisely when its square root is prime.',30],
 ['Factors',1,'n = a × b with a, b > 1','The first composite is 4 = 2 × 2. The first odd composite is 9 = 3 × 3.','Each integer above 1 is either prime or composite. The number 1 belongs to neither group.',1],
 ['Factors',1,'p and p + 2 must both be prime','The pair 5 and 7 contributes 5. Seven itself fails because 9 is composite. The next start is 11 from the pair 11 and 13.','The sequence lists only the smaller partner. The pair 3 and 5 shares a prime with 5 and 7.',1],
 ['Digits',2,'Binary digits read the same both ways','Nine is 1001 in binary. Reversing those digits preserves the number. Ten is 1010, so it fails.','Every positive binary palindrome starts with a 1 and therefore ends in a 1. This forces it to be odd.',5],
 ['Digits',2,'Even number of binary ones','Six is 110 in binary. It has two ones. Nine is 1001 and also has two, even though 9 is odd.','Doubling appends a zero and keeps the same class. Doubling and adding one toggles between evil and odious.',34],
 ['Digits',1,'Odd number of binary ones','Seven is 111, with three ones. Eight is 1000, with one. They are neighbors here despite the carry across all three bits.','The two classes split the nonnegative integers according to the parity of their binary weight.',33],
 ['Factors',1,'a(n) = 2ⁱ × 3ʲ × 5ᵏ for i, j, k ≥ 0','Twelve qualifies as 2² × 3. Fourteen fails because its factorization contains 7.','The first six counting numbers all qualify. After that the lists diverge. These are also called Hamming numbers.',29],
 ['Recurrences',1,'Length of run k = a(k)','The first three terms are 1, 2, 2. Read these as instructions to write one 1, two 2s and two 3s. The fourth term is now 3, so write three 4s.','The list of run lengths reproduces the sequence itself. Repeated numbers require distinct cards in your hand.',24],
 ['Digits',1,'a(n) = number of 1s in binary n','The inputs 5, 6 and 7 become 101, 110 and 111. Their weights give the card values 2, 2, 3.','Appending a zero leaves the weight unchanged. Appending a one increases it by one. The same card values can occur at different indices.',33],
 ['Counting',0,'M(n) = M(n−1) + Σ M(k) M(n−2−k)','There are four paths of length three. One is all flat. The others put a flat step before, between or after an up-down pair.','A path either starts flat or starts up. In the second case, split at its first return to zero. The inner length k ranges from 0 through n−2.',15],
 ['Geometry',0,'a(n) = 1 + n(n + 1) / 2','Three cuts can produce seven pieces. A fourth cut crosses all three earlier cuts at distinct points inside the disk, creating four new pieces.','Avoid parallel cuts and triple crossings. Each cut adds one more piece than the previous cut. This is the triangular sequence shifted up by one.',7],
 ['Recurrences',3,'T(n) = T(n−1) + T(n−2) + T(n−3) + T(n−4)','A flight of five stairs has fifteen routes using strides of 1, 2, 3 or 4. Group them by last stride to get 8 + 4 + 2 + 1.','Fibonacci allows two stride lengths and Tribonacci three. Each extra length adds one more term to the recurrence and one more group to the split.',13],
 ['Powers',1,'a(n) = F(n)³','F(4) = 3 and 3³ = 27. The cube before it is 2³ = 8, so the stretch 1, 8, 27 appears here and in the cubes themselves.','Cubing a sequence keeps its order but not its rule: these are cubes of a recurrence, not a recurrence of cubes. 8 and 27 are adjacent in both, and 64 is in only one of them.',21],
 ['Powers',1,'a(n) = F(n)²','F(5) = 5 and 5² = 25. Two identical Fibonacci squares tile a rectangle whose sides are the neighbouring terms, which is why 1, 1, 4, 9, 25 climbs like the squares but skips most of them.','The squares of a recurrence are not the recurrence of the squares. F(n)² equals F(n−1)² + F(n−2)² only when a cross term happens to vanish; the identity that does hold is F(n−1)·F(n+1) − F(n)² = ±1.',6],
 // The nine reserved sequences, in the same scholar order as `seqs`. Each
 // `related` entry points at an UNRESERVED sequence on purpose: the codex offers
 // it as a link to explore, and a relative the reading scholar cannot reach would
 // be a dead button. It is also what the Atlas edge for each one teaches.
 ['Factors',1,'d(n) counts the divisors of n','The divisors of 12 are 1, 2, 3, 4, 6 and 12, so d(12) = 6. Twelve is the first number with six.','Divisors pair up as d and n ÷ d, so the count is even unless one divisor is its own partner. That happens exactly at the perfect squares, which is why the odd entries sit at 1, 4, 9, 16 and 25.',1],
 ['Factors',1,'φ(n) counts the integers coprime to n','Of 1 through 8, the four values 1, 3, 5 and 7 share no factor with 8, so φ(8) = 4. Every even candidate fails on the shared 2.','For a prime the only shared factor possible is the prime itself, so φ(p) = p − 1 and the sequence spikes at every prime. For a prime power, φ(pᵏ) = pᵏ − pᵏ⁻¹, because the multiples of p are exactly what gets excluded and nothing else does.',1],
 ['Factors',1,'σ(n) sums the divisors of n','The divisors of 12 are 1, 2, 3, 4, 6 and 12, so σ(12) = 28. Taking 12 back off leaves 16, which is more than 12 — that is what abundant means.','Subtract n and you get the test the abundant, deficient and perfect numbers are sorted by. Perfect is the knife edge, where σ(n) − n lands exactly on n: 6, 28, 496 and 8128 are the only four below ten thousand.',27],
 ['Recurrences',1,'a(n) = 3a(n−1) − a(n−2)','From 3 and 8 the next term is 3 × 8 − 3 = 21, which is F(8). Reading every other Fibonacci number turns a two-term rule into a different two-term rule.','Skipping terms does not destroy a recurrence, it lengthens the step. The subtraction is what pays for the skip: adding twice would overshoot, so the rule takes three copies and gives one back.',0],
 ['Counting',0,'a(n) = choose(2n, n)','Row 6 of Pascal’s triangle is 1, 6, 15, 20, 15, 6, 1. Its middle entry is 20, which is the number of ways to choose 3 objects from 6.','Divide by n + 1 and you get the Catalan numbers: 20 ÷ 4 = 5. The central binomial counts all the paths; Catalan counts the ones that never cross the diagonal.',15],
 ['Counting',2,'D(n) = (n − 1) × (D(n−1) + D(n−2))','Four letters go into four envelopes. Of the 24 ways, 9 put every letter in a wrong envelope. The other 15 get at least one right.','Factorials count all the arrangements and derangements count the ones that fix nothing. The share settles quickly near 1 in e, so D(n) is always the nearest integer to n! ÷ e.',18],
 ['Geometry',0,'a(n) = 3n(n + 1) / 2 + 1','One dot, then a ring of 3, then a ring of 6. That reaches 10, and the next ring of 9 reaches 19.','Three copies of the nth triangular number wrap around a single center. The ordinary triangular numbers grow from a corner instead, which is why these are always one more than a multiple of 3.',7],
 ['Geometry',0,'a(n) = n² + (n + 1)²','A 2 × 2 square and a 3 × 3 square hold 4 + 9 = 13 dots, and those 13 dots form a square standing on its corner.','Each term is the count of lattice points within n steps of a center, counting steps along the grid. The gaps between them are the multiples of 4, because each new ring is four equal sides.',6],
 ['Geometry',1,'a(n) = n(2n² + 1) / 3','A 4-layer square pyramid holds 30 and a 3-layer one holds 14. Set base to base they hold 44, with the larger base becoming the octahedron’s middle layer.','The gaps between octahedral numbers are the centered squares, since each new shell is the tilted square that wraps the last one. Stacking the same layers in one direction instead gives the square pyramids.',22]
]
function reason(i,j){
 let a=seqs[i][2],x=a[j],p=a[j-1]??0,q=a[j-2]??0,r=a[j-3]??0,n=lessons[i][1]+j
 const sum=arr=>arr.join(' + ')+' = '+x
 const b=bits(x),w=weight(x)
 switch(i){
 case 0:case 12:return !j||i===12&&j===1?'Initial value '+x+'.':sum([q,p])
 case 1:return 'Only 1 and '+x+' divide '+x+' evenly among positive integers.'
 case 2:case 10:return j?p+' × '+(i===2?2:3)+' = '+x:'Any positive base to the zeroth power gives 1.'
 case 3:case 4:case 5:return !j?'First playable value '+x+'.':sum([p,i===3?1:2])
 case 6:return x+' = '+n+' × '+n
 case 7:return n+' × '+(n+1)+' / 2 = '+x
 case 8:return j?'2 × '+p+' + '+q+' = '+x:'First positive term 1.'
 case 9:return n+' × '+(3*n-1)+' / 2 = '+x
 case 11:return n+' × '+(n+1)+' = '+x
 case 13:return j?sum([r,q,p]):'The seed after the two zeros is 1.'
 case 14:return j?p+' + 2 × '+q+' = '+x:'First positive term 1.'
 case 15:return 'Choose '+n+' from '+2*n+' in '+choose(2*n,n)+' ways. Divide by '+(n+1)+' to get '+x+'.'
 case 16:return n?sum(first(n,k=>choose(n-1,k)*a[k]))+' groupings, split by how many people sit outside the first group.':'The empty set has one partition.'
 case 17:{
 let counts=range(n,k=>{let sums=first(n+1,h=>+(h===0));for(let h=1;h<=k;h++)for(let l=h;l<=n;l++)sums[l]+=sums[l-h];return sums[n-k]})
 return n?sum(counts)+' partitions, grouped by largest part from 1 to '+n+'.':'One empty sum makes 0.'}
 case 18:return n?p+' × '+n+' = '+x:'0! = 1 by the empty product convention.'
 case 19:return '2^'+n+' − 1 = '+x+' = '+b+' in binary.'
 case 20:return n?p+' + '+(6*n)+' dots = '+x:'Begin with one center dot.'
 case 21:return n+' × '+n+' × '+n+' = '+x
 case 22:return p+' + '+n+'² = '+x
 case 23:return p+' + '+triangle(n)+' = '+x
 case 24:return p+' − '+n+' = '+(p-n)+(p-n===x?', a new positive value.':(p-n<=0?' is not positive. ':' was already visited. ')+p+' + '+n+' = '+x+'.')
 case 25:return j<3?'The playable block starts with three ones.':sum([r,q])+' (skip '+p+').'
 case 26:return x===1?'Already at 1.':happyPath(x).join(' → ')
 case 27:{let d=proper(x);return d.join(' + ')+' = '+d.reduce((s,t)=>s+t,0)+' > '+x}
 case 28:{let line=range(x,z=>z);let trace=[]
 for(let k=0;k<line.length;k++){let step=k?line[k]:2;if(step>line.length)break;line=line.filter((_,h)=>(h+1)%step);trace.push(step)}
 return x+' survives '+(trace.length?'deleting every nth entry for n = '+trace.join(', ')+'.':'all deletions.')+' Its final position is '+n+'.'}
 case 29:case 30:case 35:return x===1?'The empty product gives 1.':x+' = '+factors(x).join(' × ')
 case 31:return x+' and '+(x+2)+' are both prime and differ by 2.'
 case 32:return x+' in binary is '+b+'. Reversing its digits gives '+b+'.'
 case 33:case 34:return x+' in binary is '+b+', with '+w+(w===1?' one':' ones')+' ('+(w%2?'odd':'even')+').'
 case 36:{let total=a.slice(0,x-1).reduce((s,t)=>s+t,0);return 'The value '+x+' fills '+a[x-1]+' position(s), starting at position '+(total+1)+'.'}
 case 37:return n+' in binary is '+bits(n)+'. Count the ones to get '+x+'.'
 case 38:return n?sum([p,...first(n-1,k=>a[k]*a[n-2-k])])+' paths, with flat starts counted first.':'One empty path has length zero.'
 case 39:return n?p+' + '+n+' new pieces = '+x:'The uncut disk is one piece.'
 // Tetranacci. `p`, `q` and `r` above reach three terms back, which covered
 // every recurrence in the catalogue until a fourth-order one arrived — so the
 // fourth predecessor is read directly here rather than by widening the shared
 // destructure for one case.
 case 40:return j?sum([a[j-4]??0,r,q,p]):'The seed after the three zeros is 1.'
 // The two derived sequences. Each names the Fibonacci term it came from rather
 // than its own predecessor, because that is the whole content of the entry — the
 // rule is "cube a Fibonacci number", not any recurrence among these values.
 case 41:case 42:{
  let k=Math.round(i===41?Math.cbrt(x):Math.sqrt(x))
  return k+(i===41?'³':'²')+' = '+x+', and '+k+' is Fibonacci number '+(j+1)+'.'
 }
 // ── The nine reserved sequences ───────────────────────────────────────────
 //
 // The two arithmetic functions show their evidence rather than their formula:
 // what makes d(12) = 6 is the six divisors, and reciting n(n+1)/2 at somebody
 // teaches nothing about why the terms jump around. Both lists are capped,
 // because φ(49) runs to forty-two entries and a sentence that long stops being
 // read at all.
 case 43:{let d=[...proper(n),n];return n===1?'Only 1 divides 1.':'The divisors of '+n+' are '+listOf(d)+' — '+x+' in all.'}
 case 44:{let c=through(n,k=>gcd(n,k)===1)
  return n===1?'Only 1 is in range, and gcd(1, 1) = 1, so φ(1) = 1.':'From 1 to '+n+', these share no factor with '+n+': '+listOf(c)+' — '+x+' in all.'}
 case 45:{let v=[...proper(n),n]
  return (n===1?'Only 1 divides 1, so the sum is 1.':listOf(v)+' divide '+n+', and they add to '+x+'.')+(x===2*n&&n>1?' That is exactly twice '+n+', which is what makes '+n+' perfect.':'')}
 // The bisection names the Fibonacci term it IS as well as the rule that got it,
 // because the rule alone would read as an unrelated recurrence.
 case 46:return j?'3 × '+p+' − '+q+' = '+x+', which is Fibonacci number '+2*n+'.'
  :'The first playable term, and Fibonacci number 2.'
 case 47:return n?'Choose '+n+' from '+2*n+' in '+x+' ways — the middle of row '+2*n+'.'
  :'Row 0 of Pascal’s triangle is a single 1.'
 // `a[j-2]` is read through `q`, which is 0 at j = 1 — and D(1) = 0 is exactly
 // what the recurrence needs there, so the shared destructure happens to be right
 // rather than merely harmless.
 case 48:return j?(n-1)+' × ('+p+' + '+q+') = '+x
  :'Two objects can only swap, so exactly one arrangement leaves neither where it started.'
 case 49:return n?'3 × '+triangle(n)+' + 1 = '+x+', after a ring of '+3*n+' dots.':'Begin with one center dot.'
 case 50:return n?n+'² + '+(n+1)+'² = '+n*n+' + '+(n+1)**2+' = '+x:'A single dot is the smallest tilted square.'
 case 51:{const pyr=k=>k*(k+1)*(2*k+1)/6
  return n>1?'Pyramids of '+n+' and '+(n-1)+' layers, set base to base: '+pyr(n)+' + '+pyr(n-1)+' = '+x:'A single dot is the whole of the smallest octahedron.'}
 }
}
// A readable list of what could be a long one. Eight is where the sentences in
// `reason` stop fitting on a phone, not a mathematical boundary.
const listOf=(a,cap=8)=>a.length>cap?a.slice(0,cap).join(', ')+', …':a.join(', ')

// Render the actual terms. Gold marks the newest layer, a set bit, or the current jump.
function picture(i,j){
 let [, ,a]=seqs[i],x=a[j],n=j+lessons[i][1]
 let dots=[],caption='',content=''
 if([2,19,32,33,34,37].includes(i)){
  let value=i===37?n:x, binary=bits(value)
  return '<div class="diagram"><div class="bits">'+[...binary].map((v,k)=>'<div class="'+(v==='1'?'lit':'')+'"><strong>'+v+'</strong><small>'+2**(binary.length-k-1)+'</small></div>').join('')+'</div><small>'+value+' in decimal · '+weight(value)+' set bit'+(weight(value)===1?'':'s')+' · place values below</small></div>'
 }
 // The two solids among the reserved shapes get no diagram, for the same reason
 // Cubes and Tetrahedral do not: a stack of layers drawn flat reads as a wrong
 // count rather than as a projection. Centered squares earn one because the
 // figure genuinely is flat — the taxicab ball is the tilted square, exactly.
 if([6,7,9,11,20,50].includes(i)){
  if(i===20||i===50){
   for(let u=-n;u<=n;u++)for(let v=-n;v<=n;v++){
    // Hexagonal distance for the hex rings, taxicab for the tilted square.
    let ring=i===20?Math.max(Math.abs(u),Math.abs(v),Math.abs(u+v)):Math.abs(u)+Math.abs(v)
    if(ring<=n)dots.push(i===20?[u+.5*v,v*Math.sqrt(3)/2,ring===n]:[u,v,ring===n])
   }
  }else{
   for(let y=0;y<n;y++)for(let z=0;z<(i===7?y+1:i===11?n+1:n);z++)
    dots.push([i===7?z-y/2:z,y,i===9?false:y===n-1||i!==7&&z===(i===11?n:n-1)])
   if(i===9)for(let y=0;y<n-1;y++)for(let z=0;z<=y;z++)dots.push([n+1+z,y,true])
  }
  let width=Math.max(...dots.map(d=>d[0]))-Math.min(...dots.map(d=>d[0])),height=Math.max(...dots.map(d=>d[1]))-Math.min(...dots.map(d=>d[1]))
  let unit=Math.min(24,288/(width+1),116/(height+1)),left=160-unit*(Math.min(...dots.map(d=>d[0]))+width/2),top=65-unit*(Math.min(...dots.map(d=>d[1]))+height/2)
  content=dots.map(([u,v,newest])=>'<circle cx="'+(left+u*unit)+'" cy="'+(top+v*unit)+'" r="'+unit*.36+'" fill="'+(newest?'#ffcf70':'#78caed')+'"/>').join('')
  caption=i===9?n*n+' in the square + '+triangle(n-1)+' in the triangle = '+x:(x-(a[j-1]||0))+' new in gold · '+x+' total'
 }else if(i===24){
  let jumps=[0,...a.slice(0,j+1)],scale=300/Math.max(8,...jumps)
  content='<path d="M10 65H310" stroke="#9686b9"/>'
  jumps.slice(1).forEach((end,k)=>{
   let start=jumps[k],r=Math.abs(start-end)*scale/2,color=k===j?'#ffcd72':'#8bd5f9'
   content+='<path d="M'+(10+start*scale)+' 65a'+r+' '+Math.min(52,r)+' 0 0 1 '+((end-start)*scale)+' 0" fill="none" stroke="'+color+'" stroke-width="'+(k===j?3:1.5)+'" opacity="'+(k===j?1:.52)+'"/>'
  })
  content+='<circle cx="'+(10+x*scale)+'" cy="65" r="4" fill="#ffcd72"/>'
  caption='Jump '+n+' in gold · '+(a[j-1]||0)+' to '+x
 }else return ''
 return '<div class="diagram"><svg viewBox="0 0 320 130" role="img" aria-label="'+caption+'">'+content+'</svg><small>'+caption+'</small></div>'
}
