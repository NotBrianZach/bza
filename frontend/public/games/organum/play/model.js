// [start in beats, MIDI pitch, duration in beats, gain, pan, legacy color, parameters]
const NoteModel = (() => {
 const knobs = [
  [['Sectors n',3,12,1],['Opening',0,1],['Rotation φ',-1,1]],
  [['Axis x',.2,2],['Axis y',.2,2],['Shear',-1,1]],
  [['Growth μ',-1,1],['Spin ω',.3,3.3],['Damping β',.25,1.75]],
  [['Harmonic b₂',-1,1],['Harmonic b₃',-1,1],['Harmonic b₄',-1,1]],
  [['Bend a',-1.5,1.5],['Bend b',-1.5,1.5],['Twist c',-1,1]],
  [['Correlation ρ',-.98,.98],['Spread σ',.3,1.5],['Ratio k',.25,1.75]],
  [['Mode a',-1,1],['Mode b',-.7,.7],['Mode c',-1,1]]
 ]
 const formulas=[
  'Order 2n · n sets the overtone falloff, φ moves the bell across the stereo field.',
  'A = [ x  s ; 0  y ] · det A = xy shapes the reed spectrum. Shear s shifts the upper partials.',
  'r* = √(max(μ,0)/β) · orbit radius brightens the attack, β controls decay and ω controls tremolo.',
  'f(θ) = sin θ + b₂ sin 2θ + b₃ sin 3θ + b₄ sin 4θ',
  'K = ab − c² · curvature controls FM depth, bend b sets the modulator ratio.',
  'det Σ = k²σ⁴(1 − ρ²) · spread shapes the partials, ρ shifts the stereo image.',
  'Energy = π²(a² + 4b² + 9c²)/4 · modes change vibrato depth and the bow spectrum.'
 ]
 function defaults(k,c=.35){if(k>=7)return extensions[k-7][5].slice();return [[7,c,0],[1,1,0],[0,1,1],[c,.29,-.13],[0,c,c],[0,1,1],[.5,0,0]][k]}
 function valid(e,k,beats){
  if(!Array.isArray(e)||![6,7].includes(e.length)||!e.slice(0,6).every(Number.isFinite))return false
  const [b,n,l,g,p,c,q]=e
  return b>=0&&b<beats&&Number.isInteger(n)&&n>=24&&n<=96&&l>=.02&&l<=beats&&g>=0&&g<=.45&&Math.abs(p)<=1&&c>=0&&c<=1&&
   (q===undefined||Array.isArray(q)&&q.length===3&&q.every((v,j)=>Number.isFinite(v)&&v>=knobs[k][j][1]&&v<=knobs[k][j][2]&&(!knobs[k][j][3]||Number.isInteger(v))))
 }
 return {knobs,formulas,defaults,valid}
})()

// Each voice describes the same three controls in the rack and the piano roll.
const extensions=[
 ['Prime Carillon','Prime number','Bell cascade',['Prime index','Decay','Stretch'],[6,1,1],[3,.6,0],'Fold the first n primes into one octave. Stretch detunes the upper bells.',n=>[2,3,5,7,11,13][n-1],'Highest prime'],
 ['Graph Marimba','Path graph','Wood bars',['Vertices','Strike','Damping'],[9,1,1],[5,.4,0],'Strike a path of n bars. Its normal modes follow 2 sin(jπ / 2n).',n=>n-1,'Edges'],
 ['Complex Resonator','Complex exponential','Spinning reed',['Spin Hz','Radius','Chirality'],[8,1,1],[3,.7,0],'Two counter-rotating phasors create sidebands. Chirality favors one direction.',(n,r)=>n*r*2*Math.PI,'Orbit speed'],
 ['Proof Loom','Modus ponens','Logic pulses',['Premise period','Gate','Conclusion'],[8,1,1],[4,.45,0],'On a pulse divisible by n or 3 a premise sounds. When both hold, the conclusion sounds.',n=>n%3?n*3:n,'Coincidence period'],
 ['Tensor Forge','Tensor product','Metallic bass',['Rank limit','Coupling','Tilt'],[5,1,1],[3,.4,0],'Multiply two banks of modes. Coupling mixes their product with the fundamental.',n=>n*n,'Mode pairs'],
 ['Cellular Automata Drums','Elementary cellular automaton','Kick and noise',['Rule','Density','Snap'],[255,1,1],[90,.5,0],'An eight-cell ring advances by the selected rule. Live cells trigger drums in sequence.',n=>n.toString(2).split('1').length-1,'Live outputs']
]
for(const [name,topic,timbre,labels,max,defaults,formula] of extensions){
 NoteModel.knobs.push([[labels[0],1,max[0],1],[labels[1],0,1],[labels[2],-1,1]])
 NoteModel.formulas.push(formula)
}
