// Keep the entry point and its module graph on the same release.
import('./main.js?v=10').catch(error=>{
 const app=document.querySelector('#app')
 const card=document.createElement('main')
 card.className='wrap short panel'
 const message=document.createElement('p')
 message.textContent='The Library could not open. '+error.message
 const retry=document.createElement('button')
 retry.textContent='Reload the game'
 retry.onclick=()=>location.reload()
 card.append(message,retry)
 app.replaceChildren(card)
})
