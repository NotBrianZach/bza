// Run with Node 22.13+ from frontend. Exercise the real handlers with deferred IO.
import assert from 'node:assert/strict'
import { stripTypeScriptTypes } from 'node:module'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
const src=readFileSync(process.argv[2] || new URL('../components/BookReader.tsx',import.meta.url),'utf8')
const fn=name=>src.slice(src.indexOf('  const '+name+' ='),src.indexOf('\n  }\n',src.indexOf('  const '+name+' ='))+4)
const pending=[],shown=[],saved=[],errors=[]
const noop=()=>{}
const ctx=vm.createContext({
  booksQueries:{getContent:()=>new Promise(resolve=>pending.push(resolve))},
  setIsLoading:noop,setLoadError:e=>{if(e)errors.push(e)},contentCacheRef:{current:null},
  book:{id:1,total_pages:100},isChatBook:false,ingestContent:noop,getSliceForPage:String,
  parseFootnotes:text=>({text,footnotes:{}}),refsMapRef:{current:{}},citedReferences:()=>[],
  preprocessContent:String,footnoteBlock:()=>'',setPageContent:p=>shown.push(p.page_num),
  saveProgressDebounced:p=>saved.push(p),scrollMode:false,setProgressPercent:noop,
  pageRequest:{current:0},console
})
const load=vm.runInContext(stripTypeScriptTypes(fn('loadPage')+'\nloadPage'),ctx)
const first=load(1), resumed=load(37)
pending[1]('book')
await resumed
pending[0]('book')
await first
assert.deepEqual(errors,[])
assert.deepEqual(shown,[37])
assert.deepEqual(saved,[37])
await load(38)
assert.deepEqual(saved,[37,38])
ctx.scrollMode=true
await load(39)
assert.deepEqual(saved,[37,38])
