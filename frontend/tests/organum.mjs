import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

const base = process.argv[2] || fileURLToPath(new URL('../public/games/organum/play/', import.meta.url))
const read = name => fs.readFileSync(base+'/'+name,'utf8')
const html=read('index.html')
for(const [,src] of html.matchAll(/(?:src|href)="([\w.-]+\.(?:css|js))"/g)) assert(read(src).length)
const script=html.split('<script>')[1].split('</script>')[0]
const context=vm.createContext({Math,Float32Array,importScripts(){},Blob,TextEncoder,TextDecoder,console,postMessage(){}})
const execute=code=>vm.runInContext(code,context)
execute(read('voices.js')+'\n'+read('model.js')+'\n'+read('scores.js')+'\n'+read('engine.js'))
execute('const $=()=>({}), data=Array(7).fill(0);'+read('projects.js'))
const {render,patch,NoteModel,Projects,LoopEngine}=execute('({render,patch,NoteModel,Projects,LoopEngine})')
for(let id=0;id<3;id++){
 const bpm=[108,76,136][id],rate=12000,bars=8
 const {events,tracks}=render(id,rate,bpm)
 const meta={format:'Organum/1',name:'Study '+id,id,rate,bpm,bars,events,levels:Array(7).fill(.85),mutes:Array(7).fill(false),solo:-1,audio:Array(7).fill(false)}
 const N=Math.round(rate*240*bars/bpm)
 const layers=[new Float32Array(N),new Float32Array(N)]
 layers[1][155]=.125
 meta.audio[1]=true
 const saved=Projects.pack(meta,[layers])
 const result=await Projects.unpack(saved)
 assert.equal(JSON.stringify(result.meta.events),JSON.stringify(events))
 assert.equal(result.layers[1][1][155],.125)
 await assert.rejects(Projects.unpack(saved.slice(0,-1)))
 for(let k=0;k<7;k++){
  const pcm=tracks[k], before=events[k]
  assert(before.length&&pcm[0].length===N&&pcm[0].some(x=>Math.abs(x)>.001))
  const after=structuredClone(before)
  const note=after[0]
  note[6]=NoteModel.defaults(k,note[5])
  note[6][2]=-.2
  if(k===2||k===5)note[6][2]=1.6
  const edited=patch({id,bpm,bars,rate,k,before,after,pcm})
  assert(edited[0].some((v,n)=>Math.abs(v-pcm[0][n])>.00001),'unchanged voice '+k)
  edited[1][155]+=.125
  const audio=patch({id,bpm,bars,rate,k,before:after,after:[],pcm:edited})
  assert(Math.abs(audio[1][155]-.125)<1e-5)
  assert.equal(patch({id,bpm,bars,rate,k,before,after:[],pcm}),null)
 }
 const engine=new LoopEngine(rate,()=>{})
 engine.command({op:'setup',bars,bpm})
 assert.equal(engine.size,N)
}
assert.throws(()=>Projects.validate({format:'Organum/1'}))
for(const s of [script,read('roll.js'),read('projects.js')]) new vm.Script(s)
console.log('Organum: demo edits, 21 stems, project round trips, audio retention and loop lengths passed')
