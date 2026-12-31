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
execute('const $=()=>({}), data=Array(13).fill(0);'+read('projects.js'))
// share.js is two parts; the links themselves need no page.
Object.assign(context,{Blob,CompressionStream,DecompressionStream,btoa,atob,Uint8Array})
execute(read('share.js').split('const Sharing=')[0])
const {render,patch,NoteModel,Projects,LoopEngine,Links}=execute('({render,patch,NoteModel,Projects,LoopEngine,Links})')
for(let id=0;id<6;id++){
 const bpm=[108,76,136,112,82,128][id],rate=12000,bars=8
 const {events,tracks}=render(id,rate,bpm)
 const meta={format:'Organum/1',name:'Study '+id,id,rate,bpm,bars,events,levels:Array(13).fill(.85),mutes:Array(13).fill(false),solo:-1,audio:Array(13).fill(false)}
 const N=Math.round(rate*240*bars/bpm)
 const layers=[new Float32Array(N),new Float32Array(N)]
 layers[1][155]=.125
 meta.audio[1]=true
 const saved=Projects.pack(meta,[layers])
 const result=await Projects.unpack(saved)
 assert.equal(JSON.stringify(result.meta.events),JSON.stringify(events))
 assert.equal(result.layers[1][1][155],.125)
 await assert.rejects(Projects.unpack(saved.slice(0,-1)))
 // The same song out of a link, to a rounding nobody can hear.
 const link=await Links.pack(meta),back=await Links.unpack(link)
 assert(/^[\w-]+$/.test(link)&&link.length<8000,'link of '+link.length)
 assert.equal(back.name,meta.name);assert.equal(back.bpm,bpm);assert(back.audio.every(a=>!a))
 back.events.forEach((row,k)=>{assert.equal(row.length,events[k].length);row.forEach((e,j)=>e.slice(0,6).forEach((v,c)=>assert(Math.abs(v-events[k][j][c])<.006)))})
 await assert.rejects(Links.unpack(link.slice(0,-40)))
 for(let k=0;k<13;k++){
  const pcm=tracks[k], before=events[k]
  if(!before.length){assert.equal(pcm,null);continue}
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
const legacy={format:'Organum/1',name:'Legacy',id:1,bars:2,rate:44100,bpm:100,solo:6,events:Array.from({length:7},()=>[]),levels:Array(7).fill(.8),audio:Array(7).fill(false),mutes:Array(7).fill(false)}
Projects.validate(legacy)
assert.equal(legacy.events.length,13)
assert.equal(legacy.levels[6],.8)
assert.equal(legacy.levels[12],.85)
assert.throws(()=>Projects.validate({format:'Organum/1'}))
// A link is somebody else's text: a note at the very end survives, a bad song and a small one that unpacks to a huge one do not.
const song=(events,o={})=>({name:'x',id:-1,bpm:100,bars:1,solo:-1,mutes:Array(13).fill(false),levels:Array(13).fill(1),events,...o})
const row=e=>Array.from({length:13},(_,k)=>k?[]:[e])
assert.equal((await Links.unpack(await Links.pack(song(row([3.99999,60,.02,.09,0,.35]))))).events[0].length,1)
await assert.rejects(Links.unpack(await Links.pack(song(row([5,60,1,.09,0,.35])))),/Invalid/)
await assert.rejects(Links.unpack(await Links.pack(song(row([0,60,1,.09,0,.35]),{name:'y'.repeat(2000000)}))),/too large/)
await assert.rejects(Links.unpack('A'.repeat(Links.LONGEST+1)),/too large/)
assert.deepEqual(['Copper Current','Winter Meridian','Odd Hours'].map(Links.slug),['copper-current','winter-meridian','odd-hours'])
const listed=fs.readFileSync(process.argv[3] || new URL('../app/games/organum/page.tsx',import.meta.url),'utf8')
for(const [,title] of script.matchAll(/^ \['([^']+)',\d+,'/gm))assert(listed.includes("'"+Links.slug(title)+"', '"+title+"'"),title+' has no link on the page')
for(const s of [script,read('roll.js'),read('projects.js'),read('share.js')]) new vm.Script(s)
console.log('Organum: demo edits, six demos, project and link round trips, audio retention and loop lengths passed')
