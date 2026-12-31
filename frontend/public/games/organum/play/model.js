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
 function defaults(k,c=.35){return [[7,c,0],[1,1,0],[0,1,1],[c,.29,-.13],[0,c,c],[0,1,1],[.5,0,0]][k]}
 function valid(e,k,beats){
  if(!Array.isArray(e)||![6,7].includes(e.length)||!e.slice(0,6).every(Number.isFinite))return false
  const [b,n,l,g,p,c,q]=e
  return b>=0&&b<beats&&Number.isInteger(n)&&n>=24&&n<=96&&l>=.02&&l<=beats&&g>=0&&g<=.45&&Math.abs(p)<=1&&c>=0&&c<=1&&
   (q===undefined||Array.isArray(q)&&q.length===3&&q.every((v,j)=>Number.isFinite(v)&&v>=knobs[k][j][1]&&v<=knobs[k][j][2]&&(!knobs[k][j][3]||Number.isInteger(v))))
 }
 return {knobs,formulas,defaults,valid}
})()
