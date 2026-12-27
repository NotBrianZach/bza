'use strict'
// Three saves, each with its own run, unlocks and records.
//
// The first keeps the key the game has always used, so a run from before there
// were three is save 1 and nothing has to be moved. Sound settings belong to the
// player, so all three share them.
const SAVES=3,OPTIONS=['sound','music','effects','castMusic','musicVolume'],OPTION_KEY='breaker.options'
const saveKey=n=>n?'breaker.s'+(n+1)+'.v1':'breaker.v1'
const readKey=key=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
// Runs the browser refused to store. They last until the tab closes.
const held=[]
const readSave=n=>held[n]||readKey(saveKey(n))
function eraseSave(n){delete held[n];try{localStorage.removeItem(saveKey(n))}catch{}}
const optionsOf=m=>Object.fromEntries(OPTIONS.filter(k=>m?.[k]!==undefined).map(k=>[k,m[k]]))
// Before there were shared options, they were part of the only save.
const readOptions=()=>readKey(OPTION_KEY)||optionsOf(readKey(saveKey(0))?.meta)
// One row of the start screen. Reads the save as stored and never throws: a
// damaged save should still leave the others reachable.
function saveRow(n){
 let row={open:'slot:'+n,erase:'wipe:'+n},data=readSave(n),s=data?.state,m=data?.meta||{}
 if(!s||s.planning)return {...row,empty:true}
 let floor=s.floor||1,who=scholars[s.job]?.[0],mode=levels[s.journey?.mode]?.[0]
 return {...row,when:startScreen.when(data.at),
  title:s.mode==='won'?'Climb complete':s.mode==='lost'?'Fell on floor '+floor:'Floor '+floor+' of '+(s.stages||5),
  detail:[who,mode,m.wins?m.wins+(m.wins===1?' win':' wins'):m.best?'Best floor '+m.best:''].filter(Boolean).join(' · ')}
}
