// The start screen every game on aireadalong.com/games opens on: saved games,
// Settings, and a game guide.
//
// This file and startscreen.css are the same in each game. Change them in all of
// them together. A game sets its own look with the --ss- properties in its own
// stylesheet and handles the commands named here.
//
//   attr      the attribute the game reads commands from, such as data-cmd
//   saves     [{open, title, detail, when, empty, erase}]
//             open and erase are commands; an empty save has nothing to erase
//   settings  the command that opens Settings
//   guide     the command that opens the guide
//   warning   shown when the browser will not store anything
globalThis.startScreen=({name,lead,attr,saves,settings,guide,warning=''})=>{
 const safe=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
 const row=(s,i)=>`<li class="ssRow"><button class="ssSave${s.empty?' ssEmpty':''}" ${attr}="${s.open}">
  <span class="ssSlot">Save ${i+1}${s.when?' · '+safe(s.when):''}</span>
  <strong class="ssTitle">${safe(s.empty?'New game':s.title)}</strong>
  ${s.detail?`<span class="ssDetail">${safe(s.detail)}</span>`:''}</button>${
  s.empty||!s.erase?'':`<button class="ssErase" ${attr}="${s.erase}" aria-label="Erase save ${i+1}">Erase</button>`}</li>`
 return `<div class="ss"><section class="ssPanel">
 <h1 class="ssName">${safe(name)}</h1><p class="ssLead">${safe(lead)}</p>
 <h2 class="ssHeading">Saved games</h2>
 <ul class="ssSaves">${saves.map(row).join('')}</ul>
 <nav class="ssLinks" aria-label="Settings and help"><button class="ssLink" ${attr}="${settings}">Settings</button><button class="ssLink" ${attr}="${guide}">Game guide</button></nav>
 ${warning?`<p class="ssWarning" role="status">${safe(warning)}</p>`:''}</section></div>`
}
// When a save was last written, for its row. Nothing for a save with no time.
globalThis.startScreen.when=(stamp,now=Date.now())=>{
 if(!stamp)return ''
 const day=t=>{const d=new Date(t);return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5}
 const days=day(now)-day(stamp)
 return days<=0?'Today':days===1?'Yesterday':days<30?days+' days ago':new Date(stamp).toLocaleDateString()
}
