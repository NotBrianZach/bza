'use strict'
// Shared by the in-game reader and the illustrated field edition.
const folios=[
[0,"At the garden gate","My first apprentice could name forty sequences. Duskwing ate him while he was looking for a forty-first.","Two casts   /   One Index   /   One enemy reply",[
[1,"Read the creature first","Tap the enemy pattern. Duskwing wants a 2 on its first dive. Play 2 inside a legal spell and its attack falls from 8 to 5 on Expedition. Now look at the HP forecast. If your hand already blocks all 8, that counter may be worth less than a stronger second cast."],
[null,"Set aside your second spell","Reserve a pair before spending the rest. In Numbers, 2 and 3 score as both Fibonacci and Counting for every scholar. A pair is a fine finish. Three or more terms unlock special effects, so use a longer cast first when it grants draws or a bonus to the next spell."],
[null,"Know when to ring the bell","Block expires after the enemy attacks. Banked block waits for next turn. A burning enemy takes damage before it swings. Reflection needs a hit you actually block. If the forecast reads zero, spend your remaining cast on damage, draw or a setup for the next turn. End Turn discards the rest."]
],"Drill • Select 2 and 3 in Numbers. Open Why? and find both spells before you cast."],
[0,"The first proof","The same four cards gave me three answers. Only one left me holding six cards and an unbroken coat.","1, 4, 9, 16     /     gaps of 3, 5, 7",[
[1,"Recreate the encounter","Start your first Expedition as the Analyst with no starting relic. Keep Squares at n = 1. Select ranks 1, 2, 3 and 4. Duskwing is about to strike for 8. Casting the squares directly deals 10, grants 17 block and reflects up to 7. You can afford to look for more."],
[null,"Try Differences","Open Transform. Subtract neighbors to get 4 − 1 = 3, 9 − 4 = 5 and 16 − 9 = 7. As Primes, the gaps deal 20 damage and give 2 block. You still face 6 damage if you stop here. Take that line if a second play can finish the fight or cover the gap."],
[null,"Choose Odds for a safer hand","Odds deals 13 and gives 9 block. Its odd length draws two cards. Chain rule draws one more and banks 3 block. The Squares–Odds link grants 6 reflection. If you end now, Duskwing falls from 44 HP to 25 and you lose none. You still have a cast, so check the six cards in hand first."]
],"Second cast • The original 5 and 7 still fit Odds. Check your new draws before committing."],
[0,"The brass lens","When a visitor asks where I keep the card marked 5,040, I hand them a three.","5! = 120      6! = 720      7! = 5,040",[
[null,"Bring the mountain to the hand","Numbers reads the printed ranks. Index uses them as positions in a sequence. Set Factorials to n = 5. Ranks 1, 2 and 3 now show 120, 720 and 5,040. All three count toward Deep index. A regular indexed spell of three or more terms gets 3 extra damage if any reaches 100."],
[null,"Mend a broken staircase","Suppose you draw ranks 1, 3 and 4. Shift the 1 to 2. Now 2, 3, 4 are adjacent. Double also turns 1 into 2, so save Shift if another gap needs it. These tools change ranks before the lens converts them. Suits stay put."],
[null,"Keep a charge in reserve","Before redrawing, clear your selection and open Transform to inspect the whole hand. Compare both Index and Numbers. Differences needs four inputs to leave a three-term spell. Partial sums keeps all three. A transform spends one cast and one charge. An indexed transform also spends your Index."]
],"Escape hatch • Select only the cards you can spare, then Redraw. An empty selection replaces the whole hand."],
[1,"Three apprentices","I offered each a shield. One counted its rivets, one measured their spacing, and one threw it back.","Choose a scholar   /   Specialize after floors 2 and 4",[
["s0","Arithmetician • The duelist","Cast 2, 3, 5 in Numbers. The extremes 2 and 5 share no factor above 1, so Coprime strike adds 3 damage, pierces armor and gives 3 block. That is 2 at Elementary and 6 from College up. Take Sieve for prime totals, then Riposte for counters. The pair 2, 3 totals 5 and triggers Sieve. The longer 2, 3, 5 totals 10 and misses it."],
["s1","Analyst • The chain builder","Start with four transform charges. Choose Cascade, then Synthesis. Open with Differences on squares and follow with Partial sums on printed 1, 2, 3 if available. The outputs are 1, 3, 6. Changing operations adds 6 damage. A fresh Atlas link adds another 8 once you have Synthesis."],
["s2","Geometer • The mirror bearer","Choose Spikes, then Precision. Even a pair of consecutive Squares triggers Tessellation for 4 block and up to 4 reflection. Spikes adds 2 burn when the cast grants reflection. Precision adds 4 block for two terms. With longer hands, try Rampart and Reach instead to bank block and reward four terms."]
],"Choosing a path • On a low-HP Arithmetician run, Shelter can heal 2 HP on the first counter each turn."],
[1,"What the road pays","I can recover from a wrong answer at the oak. I cannot recover from reaching it with no pulse.","Gardens 1   /   Forest 2–3   /   City 4–5   /   Stars 6–7",[
[null,"Take the path your hand can pay for","The first four ordinary fights teach length, counters, transforms and links before your first win. A first solved goal earns 4 gold each fight. An elite offers an extra relic and 18 more gold, but brings extra health and attack. Prefer it when its counter fits your usual spells."],
[null,"Read the land","In the Forest, 3 + 4 = 7 wins 3 bonus damage. In the City, cast 1, 2, 3, 4. The extremes differ by 3 and grant 4 block. In the Observatory, a link restores a transform. A linked transformation can pay back its own charge. Each link fires once per fight."],
[null,"Buy another turn","After floors 2, 4 and 6, a trial offers a relic or a guaranteed rest of up to 10 HP. Then pick a stop. A campfire heals about two fifths of your health for nothing, while a market charges 18 gold for up to 12 HP. A fire always burns below the summit. Each stop leads to certain fights, so read past it before you sit down."]
],"Keeper’s bargain • Clear floor 3 and every future run starts with a random relic. Prism gives 4 block on each turn’s first cast."],
[2,"The quartermaster’s wager","The quartermaster offered me a sword marked sixteen. I bought a match for the seven I kept throwing away.","Remove 16    /    Rest 18    /    Forge 20    /    Relic 32",[
[null,"Forge the flame you actually play","A forge adds 3 to a card’s suit bonus. A plain flame goes from 1 damage and 1 block to 4 of each. Look for the flame 4. It fits 2, 3, 4 in Counting and 2, 4, 6 in Evens. A new rank 16 has a fine bonus, but ask which neighbors you can draw with it."],
[null,"Turn a trial into a reward","Open the Codex and try an unequipped spell. Use it in a successful cast and it can appear in the reward draft, unless it belongs to another scholar. Equipping it lets you score it in Numbers and adds 2 damage and 2 block when you use it as an ordinary Index spell. Skip a weak draft to heal 6 HP."],
[null,"Build around a repeatable trick","With Right Angle, cast 3, 4, 5 in Counting. Since 9 + 16 = 25, you gain 15 damage and heal 3. With Pascal’s Chalice, try 2, 3, 5 for two draws. With Kepler’s Star, link Squares to Odds for 12 reflection. That last trick only pays once per fight."]
],"Deck check • Remove a card only if you keep discarding it. A second 1 can complete Fibonacci’s 1, 1, 2."],
[2,"Four ways to break a shell","The difference between a siege and a duel is usually one well-placed number.","A border   /   A power   /   An even term   /   A warning",[
[2,"Moss Colossus • Peel the border","On turn 3 the wall has 9 armor. Its new border is 9 − 4 = 5. Cast 3, 5 in Numbers to break it before damage. Piercing skips armor for a hit. Shattering clears it for your next cast too."],
[6,"Gearhorn • Count the sum","A missed shell grows from 2 to 4, 8 and finally 16 armor. The pair 3, 5 totals 8. It cracks the shell even when the armor itself is only 2. Lead with that pair before a heavy follow-up."],
[4,"Frostfang • Cool the bite","The target rises through 2, 4, 6 and 8. Each miss adds 2 attack. On turn 3, play 4, 6 as Evens to clear the accumulated bonus. Delay a counter only if you can afford the next turn too."],
[3,"Ash Oracle • Save the next hand","Ash falls on triangular turns 1, 3, 6, 10 and 15. Include the turn number to protect two draws. On turn 3, a small 2, 3 cast saves the hand. On turn 4 the ash sleeps. Spend freely."]
],"Drill • On the Colossus’s fourth turn, the missing border is 16 − 9 = 7. Find a pair containing 7."],
[2,"Beasts of habit","The crane folds every spell you give it. The fox only needs to see your three colors once.","Count the terms   /   Count the bits   /   Count the suits",[
[7,"Star Jelly • Stop the tide","Its healing climbs through 3, 6, 10 and 15. Use exactly three or six output terms. Transforming four squares into three gaps works. Five impressive terms may leave the creature healthier after the pulse. If you can kill it outright, ignore the tide."],
[8,"Paper Crane • Check every cast","Count the ones in the turn’s binary notation. Turn 3 is 11 in binary, so it has two ones. Play an even sum such as 3 + 5. Turn 4 is 100, so you want an odd sum such as 2 + 3. Each wrong cast deals half damage, rounded down. Check again before your second cast."],
[9,"Cinder Fox • Keep one of each","Mark one sword, shield and flame before you redraw. Spend all three in the same legal cast to quench the growing blaze. The starter shield 2, sword 3 and flame 4 form Counting. A transformation also checks every spent suit, even if its output is shorter."]
],"A useful distinction • The jelly counts what comes out of a transform. The fox checks what went in."],
[3,"Those who wait at the summit","Two of them hold the summit on any climb, and your last steps choose between them. Check the map before you commit.","A value   /   A total   /   A shape   /   A suit",[
[5,"The Last King • Break the crown first","Targets run through the primes 2, 3, 5, 7, 11 and 13. Put the marked prime in your first cast. The crown breaks, the king loses 3 attack and his rage goes quiet for that turn. Crossing half health without a counter immediately adds 5 attack. Check the forecast before a big hit."],
[10,"Lady Meridian • Buy back the hour","Her first jumps land on 1, 3, 6, 2 and 7. Match the target as a value or a sum. When she wants 3, index Counting from 1 and play 1, 2. You regain Index for the next cast. Missing costs one cast next turn. If you start with one cast, prioritize ending that cycle."],
[11,"Jade Ouroboros • Supply both parents","The first bite wants 1 and 2 together. A lone 3 does nothing to stop it. Miss and the next pair is 2 and 3, then 3 and 5. Use Fibonacci in Index and slide the start until two neighboring ranks show the pair. A counter adds 3 burn and resets the next bite to 3."],
[16,"The Tide Reckoner • Add it up","The water asks for 10, then 15, then 21. Only the total counts. The cards 4, 5, 6 make 15 on turn 2. Double your largest card if you fall short."],
[17,"The Mirror Magistrates • Say it twice","Two pairs in one turn satisfy both judges. So do two triples. Split your hand before the first cast, because the second one has to match it."],
[18,"The Remainder • Empty your hand","Finish a cast with two cards or fewer still held. With eight cards, cast three and then three more. The second leaves two."],
[19,"The Threefold Weaver • Follow the thread","She threads swords on turn 1, shields on turn 2 and flames on turn 3, then starts again. Put two of that suit into one cast."]
],"Patience has a price • New campaign bosses gain attack after turn 7. Spend your last charges before that clock beats you."],
[3,"The harder ascent","My best students learn when to leave a problem unsolved. Some problems only pay four coins.","Study   /   Expedition   /   Expert   /   Master",[
[null,"Practice one move at a time","Study gives 56 HP and two redraws per turn. Try winning a fight with no unblocked hits, then try linking two spells. On Expedition, the first three floors are practice. From floor 4, a goal lasts two turns. Its extra attack is already in the forecast on the deadline."],
[null,"Trade the deadline against the hit","Suppose a missed goal adds 4 to an attack of 12. A cast that meets it and blocks 5 leaves 7 damage. A cast that misses but blocks 11 leaves 5. If those are your last choices, the second saves 2 HP. If either kills the enemy, the attack disappears entirely."],
[null,"Change the lead spell","Expert starts timed goals on floor 2. Repeating the last primary spell costs up to 4 damage and 4 block. Master cuts each by up to 6 and gives only one turn per goal from floor 2. Try alternating Squares with Odds. Changing the starting index alone still repeats Squares."]
],"After a win • Outside Study, early ordinary paths favor less-practiced goals. Check the Field journal for your next drill."],
[3,"The singing staircase","The tower remembers the last three stones you step on. A bar later, it sings them back.","1, 4, 9, 16     /     positions 1, 4, 1, 8",[
[null,"Play the eight bells","Number the bells from 1 to 8. After 8, start again at 1. The lower four bells are notes of the current chord. The upper four repeat them an octave higher. Try the squares above. The 9 returns to the first bell, while 16 reaches the eighth. The chord can change underneath you."],
[null,"Listen to a transformation","Differences turns those squares into 3, 5, 7. Now the spell strikes three bells instead of four. The game follows the output in sequence order. Listen for the softer answer a bar later. A new spell replaces the old answer, and leaving the battle stops it."],
[null,"Find the other musicians","Open Settings and the Music box. In Primeval, the harp plays on sixteenth steps 2, 3, 5, 7, 11 and 13. In Mirror Engine, binary digit parity moves the plucks between your ears. Against the serpent, count the low drums in groups of 3, 5 and 8. Then listen for your own line."]
],"At the lectern • Open Why? or a transformation preview to see the bell positions. The Cast melodies option has its own switch in Settings."]
]
function fieldManual(arg){
 let i=Number(arg)-1
 if(!folios[i]){
  const here=state.foe===1?2:[2,3,4,6].includes(state.foe)?7:[7,8,9].includes(state.foe)?8:9
  let jump=state.mode==='battle'&&!onStart?btn('manual:'+here,portrait(state.foe)+'<section><b>Facing '+foes[state.foe][0]+'</b><small>'+folios[here-1][1]+'</small></section>','line rivalrow'):''
  let rows=folios.map(([,title],j)=>btn('manual:'+(j+1),'<span>'+String(j+1).padStart(2,'0')+'</span><b>'+title+'</b>','bookrow')).join('')
  return popup('The Keeper’s Field Guide','<div class="vista region3"></div>'+jump+rows+btn('close','Return to the tower','basic full'),'Sequencebreaker · The Last Observatory')
 }
 let [zone,title,quote,formula,entries,tip]=folios[i]
 let list=entries.map(([figure,h,body])=>{
  let art=figure==null?'':typeof figure==='number'?portrait(figure):badgeHero(+figure[1])
  return '<section class="bookentry">'+art+'<h3>'+h+'</h3><p>'+body+'</p></section>'
 }).join('')
 let nav='<div class="booknav">'+(i?btn('manual:'+i,'Previous','link'):'')+btn('manual:0','Contents','basic')+(i<folios.length-1?btn('manual:'+(i+2),'Next','link'):'')+'</div>'
 popup(title,nav+'<div class="vista region'+zone+'"></div><p class="inscription">'+quote+'</p><b class="bookformula">'+formula+'</b>'+list+'<div class="spell">'+tip+'</div>'+nav,'The Keeper’s Field Guide · '+(i+1)+' of '+folios.length)
}
