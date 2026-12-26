// Injected on aireadalong.com pages.
// Responds to session token requests from the extension background worker.
// Sets a DOM marker so the page can detect the extension is installed.

document.documentElement.dataset.aireadalongExt = '1'

/**
 * The site keeps its session in cookies, split into .0, .1, … when it is long,
 * and base64url-encoded. This used to look in localStorage, where the site
 * stopped keeping it, so every save was told to sign in.
 */
function sessionToken() {
  const parts = document.cookie.split('; ')
    .map(c => [c.slice(0, c.indexOf('=')), c.slice(c.indexOf('=') + 1)])
    .filter(([name]) => /^sb-.*-auth-token(\.\d+)?$/.test(name))
    .sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true }))
  if (!parts.length) return null
  let value = parts.map(([, v]) => decodeURIComponent(v)).join('')
  if (value.startsWith('base64-')) {
    const bytes = atob(value.slice(7).replace(/-/g, '+').replace(/_/g, '/'))
    value = new TextDecoder().decode(Uint8Array.from(bytes, c => c.charCodeAt(0)))
  }
  return JSON.parse(value).access_token ?? null
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type !== 'GET_SESSION') return
  let token = null
  try { token = sessionToken() } catch { /* unreadable means signed out */ }
  sendResponse({ token })
  return true
})
