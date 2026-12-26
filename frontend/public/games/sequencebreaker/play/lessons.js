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
 ['Counting',1,'a(n) = 3n','Twelve objects make four groups of three with none left over. The next full group brings the total to fifteen.','Add the decimal digits to test a number. 27 gives 2 + 7 = 9, a multiple of three, so 27 is one too.',44],
 ['Counting',0,'a(n) = 3n + 1','One square needs 4 matchsticks. Each extra square in the row shares a side, so it needs only 3 more: 4, 7, 10, 13.','Every term leaves remainder 1 when divided by three. Multiplying two terms keeps that remainder: 4 × 7 = 28 = 3 × 9 + 1.',43],
 ['Counting',1,'n = 3k + 1 or 3k + 2','Count 1, 2, skip 3, then 4, 5, skip 6. The gaps alternate between 1 and 2.','Every prime except 3 appears here. So does every power of two, because none has 3 as a factor.',43],
 ['Geometry',2,'a(n) = floor(n² / 4)','Two sides of a rectangle must add to 7. The choices 1 × 6, 2 × 5 and 3 × 4 have areas 6, 10 and 12, so 12 is the best.','When n is even the best rectangle is a square. When n is odd it is an oblong, so squares and oblongs take turns.',11],
 ['Geometry',1,'a(n) = 3n(n − 1) / 2 + 1','Start with 1 dot and add a triangle of 3 to reach 4. The next triangle has 6 dots, making 10.','Hex rings grow by multiples of six. Centered triangles grow by multiples of three, half as fast.',20],
 ['Geometry',0,'a(n) = floor(n / 2) + 1','Walk 1 right, 1 up, 2 left, 2 down, 3 right, 3 up. You trace a square spiral without crossing your path.','Total the first four sides to get 1 + 1 + 2 + 2 = 6. Running totals like this one are the quarter-squares.',46],
 ['Factors',1,'No k² > 1 divides n','Ten qualifies as 2 × 5. Twelve fails because it contains 2 × 2.','A squarefree number uses each of its primes just once. Choosing which primes to use fixes the number.',35],
 ['Factors',1,'d(n) = number of divisors of n','Six has the divisors 1, 2, 3 and 6, so its count is 4. Seven has only 1 and 7, so its count is 2.','Pair each divisor d with n ÷ d. Only a square has a divisor paired with itself, so only squares have an odd count.',6],
 ['Factors',1,'g(n) = p(n+1) − p(n)','The primes 7 and 11 are 4 apart. The next pair, 11 and 13, is only 2 apart.','A gap of 2 marks twin primes. Nobody has proved that such gaps go on forever, although most mathematicians expect it.',31],
 ['Recurrences',0,'L(n) = L(n−1) + L(n−2) + 1','From 3 and 5, add 3 + 5 + 1 to get 9. Then 5 + 9 + 1 gives 15.','Add one to every term and you get 2, 2, 4, 6, 10, 16. Those are twice the Fibonacci numbers.',0],
 ['Recurrences',2,'P(n) = P(n−2) + P(n−3)','In the block 5, 5, 7, skip 7 and add 5 + 5 to get 10. Then skip 10 and add 5 + 7 to get 12.','With seeds 3, 0, 2 the start is 3, 0, 2, 3, 2, 5. The playable stretch starts at index 2, after the zero.',1],
 ['Recurrences',0,'N(n) = N(n−1) + N(n−3)','A cow has one calf a year from its fourth year on. With herds of 4, 6 and 9, the next year adds 4 calves to reach 13.','The cows that calve this year are those alive three years ago. That is why the rule reaches three places back.',0],
 ['Powers',0,'a(n) = 2ⁿ + 1','A ruler with 8 equal spaces needs 9 marks, counting both ends. Halve every space and the 16 spaces need 17 marks.','The terms 3, 5, 17 and 257 are Fermat primes. A prime of this form above 2 needs an exponent that is a power of two.',2],
 ['Recurrences',3,'a(n) = F(n) − 1','The Fibonacci numbers 1, 1, 2 and 3 total 7. The later Fibonacci number 8 is one more than that.','Each term also adds the previous two and then one more, just as the Leonardo numbers do.',52],
 ['Counting',0,'a(n) = 3n + 2','Share 11 objects among groups of three. Three groups fill and 2 objects are left over.','No square ever appears here. A square leaves remainder 0 or 1 when divided by three.',44],
 ['Counting',1,'a(n) = 4n','Five cars have 20 wheels. One more car brings the total to 24.','Only the last two digits decide it. 316 ends in 16, a multiple of four, so 316 is one too.',4],
 ['Factors',1,'n = 2ᵏ × a(n), with a(n) odd','Twelve halves to 6 and then 3, so its odd part is 3. Seven is already odd and stays 7.','Every counting number is a power of two times its odd part, in exactly one way.',5],
 ['Geometry',1,'a(n) = n(n + 3) / 2','A square has 2 diagonals and a pentagon has 5. A hexagon has 6 corners with 3 diagonals each. Halving 18 gives 9.','Each corner joins to every corner except itself and its two neighbors. Halve the total because each diagonal has two ends.',7],
 ['Geometry',1,'a(n) = ⌈2√n⌉','Six squares fit in a 2 × 3 block. Its border is 10, so half the border is 5. A row of six would need 14.','The best shape stays as close to a square as it can.',6],
 ['Geometry',5,'Sides a ≤ b ≤ c with a + b > c','Perimeter 9 allows 1-4-4, 2-3-4 and 3-3-3, so the count is 3. Perimeter 10 allows only 2-4-4 and 3-3-4.','The two shorter sides must reach past the longest one. This is why a larger perimeter can allow fewer triangles.',43],
 ['Factors',1,'φ(n) counts the integers coprime to n','Of 1 through 8, the four values 1, 3, 5 and 7 share no factor with 8, so φ(8) = 4. Every even candidate fails on the shared 2.','A prime p shares no factor with anything below it, so φ(p) = p − 1 and the sequence jumps at every prime.',1],
 ['Factors',1,'σ(n) sums the divisors of n','The divisors of 12 are 1, 2, 3, 4, 6 and 12, so σ(12) = 28. Taking 12 back off leaves 16. That is more than 12, so 12 is abundant.','A perfect number is the exact balance, where σ(n) − n equals n. The only four below ten thousand are 6, 28, 496 and 8128.',27],
 ['Recurrences',1,'a(n) = 3a(n−1) − a(n−2)','From 3 and 8 the next term is 3 × 8 − 3 = 21, which is F(8).','Keeping every other term of a two-term rule leaves another two-term rule. Only the multipliers change.',0],
 ['Counting',0,'a(n) = choose(2n, n)','Row 6 of Pascal’s triangle is 1, 6, 15, 20, 15, 6, 1. Its middle entry is 20, the number of ways to choose 3 objects from 6.','Divide by n + 1 and you get the Catalan numbers: 20 ÷ 4 = 5. The central binomials count every path. Catalan counts the paths that never cross the diagonal.',15],
 ['Counting',2,'D(n) = (n − 1) × (D(n−1) + D(n−2))','Four letters go into four envelopes. Of the 24 ways, 9 put every letter in a wrong envelope.','Factorials count every arrangement. D(n) is always the nearest integer to n! ÷ e.',18],
 ['Geometry',0,'a(n) = n² + (n + 1)²','A 2 × 2 square and a 3 × 3 square hold 4 + 9 = 13 dots. Those 13 dots also form a square standing on its corner.','Each term counts the grid points within n steps of a center. Every new ring adds four more dots than the last.',6],
 ['Geometry',1,'a(n) = n(2n² + 1) / 3','A 4-layer square pyramid holds 30 and a 3-layer one holds 14. Set base to base they hold 44.','The gaps between octahedral numbers are the centered squares. Stack the layers in one direction instead and you get the square pyramids.',22]
]
// A long list is cut where the sentence stops fitting on a phone.
const listOf=(a,cap=8)=>a.length>cap?a.slice(0,cap).join(', ')+', …':a.join(', ')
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
 case 43:return '3 × '+n+' = '+x
 case 44:return '3 × '+n+' + 1 = '+x
 case 45:return x+' = 3 × '+Math.floor(x/3)+' + '+x%3+', so dividing by 3 leaves '+x%3+'.'
 case 46:{let u=Math.floor(n/2);return u+' × '+(n-u)+' = '+x+', with sides adding to '+n+'.'}
 case 47:return j?p+' + '+3*j+' dots = '+x:'Begin with one center dot.'
 case 48:return 'Side '+(j+1)+' is the '+(j%2?'second':'first')+' of length '+x+'.'
 case 49:return x===1?'No square above 1 divides 1.':prime(x)?x+' is prime, so no square above 1 divides it.':x+' = '+factors(x).join(' × ')+', with no prime repeated.'
 case 50:return 'The divisors of '+n+' are '+[...proper(n),n].join(', ')+'. That makes '+x+'.'
 case 51:{let two=through(220,prime);return two[j+1]+' − '+two[j]+' = '+x}
 case 52:return j<2?'Initial value 1.':sum([q,p,1])
 case 53:return j===0?'Third starting value.':j===1?'3 + 0 = 3 (skip 2).':j===2?'0 + 2 = 2 (skip 3).':sum([r,q])+' (skip '+p+').'
 case 54:return j<3?'The first three values are 1.':sum([p,r])
 case 55:return '2^'+n+' + 1 = '+x
 case 56:return (x+1)+' − 1 = '+x+', and '+(x+1)+' is Fibonacci number '+n+'.'
 case 57:return '3 × '+n+' + 2 = '+x
 case 58:return '4 × '+n+' = '+x
 case 59:{let t=[n];while(t.at(-1)%2===0)t.push(t.at(-1)/2);return t.length>1?t.join(' → '):n+' is already odd.'}
 case 60:return 'A polygon with '+(n+3)+' sides has '+(n+3)+' × '+n+' / 2 = '+x+' diagonals.'
 case 61:{let w=Math.floor(x/2);return n+(n===1?' square fits':' squares fit')+' inside '+w+' × '+(x-w)+', and '+w+' + '+(x-w)+' = '+x+'.'}
 case 62:{let t=[];for(let u=1;3*u<=n;u++)for(let v=u;u+2*v<=n;v++)if(u+v>n-u-v)t.push(u+'-'+v+'-'+(n-u-v));return 'Perimeter '+n+' allows '+(t.length>12?t.length+' triangles, such as '+t.slice(-6).join(', '):t.join(', '))+'.'}
 case 63:return n===1?'Only 1 is in range, so φ(1) = 1.':'From 1 to '+n+', these share no factor with '+n+': '+listOf(through(n,k=>gcd(n,k)===1))+'. That makes '+x+'.'
 case 64:return n===1?'Only 1 divides 1, so the sum is 1.':[...proper(n),n].join(' + ')+' = '+x+(x===2*n?'. That is exactly twice '+n+', so '+n+' is perfect.':'')
 case 65:return j?'3 × '+p+' − '+q+' = '+x+', which is Fibonacci number '+2*n+'.':'Start with Fibonacci number 2, which is 1.'
 case 66:return n?'Choose '+n+' from '+2*n+' in '+x+' ways. This is the middle of row '+2*n+'.':'Row 0 of Pascal’s triangle is a single 1.'
 case 67:return j?(n-1)+' × ('+p+' + '+q+') = '+x:'Two objects can only swap, so exactly one arrangement moves both.'
 case 68:return n?n+'² + '+(n+1)+'² = '+n*n+' + '+(n+1)**2+' = '+x:'A single dot is the smallest tilted square.'
 case 69:{let pyramid=k=>k*(k+1)*(2*k+1)/6;return n>1?'Pyramids of '+n+' and '+(n-1)+' layers, set base to base: '+pyramid(n)+' + '+pyramid(n-1)+' = '+x:'A single dot is the smallest octahedron.'}
 }
}

// Render the actual terms. Gold marks the newest layer, a set bit, or the current jump.
function picture(i,j){
 let [, ,a]=seqs[i],x=a[j],n=j+lessons[i][1]
 let dots=[],caption='',content=''
 if([2,19,32,33,34,37].includes(i)){
  let value=i===37?n:x, binary=bits(value)
  return '<div class="diagram"><div class="bits">'+[...binary].map((v,k)=>'<div class="'+(v==='1'?'lit':'')+'"><strong>'+v+'</strong><small>'+2**(binary.length-k-1)+'</small></div>').join('')+'</div><small>'+value+' in decimal · '+weight(value)+' set bit'+(weight(value)===1?'':'s')+' · place values below</small></div>'
 }
 if([6,7,9,11,20,68].includes(i)){
  if(i===20||i===68){
   for(let u=-n;u<=n;u++)for(let v=-n;v<=n;v++){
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
