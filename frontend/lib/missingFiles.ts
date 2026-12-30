/**
 * For a page that cannot start because one of its own files is not there.
 *
 * While a release spreads, one server may send the new page and another, asked
 * for the page's scripts, may not have them yet. Everything else that could
 * notice is itself in one of those scripts, so this is written into the page.
 *
 * It waits for the file to be there and loads the page again. Only before the
 * page has started (`__bzaUp`, set by UpdatePrompt): after that a reload could
 * lose something, and PageError and UpdatePrompt deal with it. At most three
 * times in five minutes, so that a file that never comes does not mean a loop.
 */
export const missingFilesScript = `(function(){
var w=window,d=document,K='bza-missing-files',busy=false;
function say(text){
  var b=d.createElement('div');
  b.setAttribute('role','status');
  b.textContent=text;
  b.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;padding:8px 16px;border-radius:8px;background:#111827;color:#fff;font:14px sans-serif';
  d.documentElement.appendChild(b);
}
w.addEventListener('error',function(e){
  var t=e.target,u=t&&(t.src||t.href);
  if(busy||w.__bzaUp||typeof u!=='string'||u.indexOf('/_next/static/')<0)return;
  if(t.tagName!=='SCRIPT'&&!(t.tagName==='LINK'&&t.rel==='stylesheet'))return;
  try{
    var now=Date.now(),was=JSON.parse(sessionStorage.getItem(K)||'[]').filter(function(x){return now-x<300000});
    if(was.length>=3){busy=true;say('Part of this page could not be downloaded. Check your connection, then reload it.');return}
    sessionStorage.setItem(K,JSON.stringify(was.concat(now)));
  }catch(_){return}
  busy=true;
  var n=0;
  say('Loading the new version\\u2026');
  (function ask(){
    fetch(u,{cache:'no-store'}).then(function(r){return r.ok},function(){return false}).then(function(ok){
      if(ok||++n>=12)w.location.reload();else setTimeout(ask,1500);
    });
  })();
},true);
})()`
