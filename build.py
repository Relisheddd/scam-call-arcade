# Run: python3 build.py   Puts arcade.css and arcade.js into index.html (base: story-base.html).
from pathlib import Path
here = Path(__file__).parent
page = (here / 'story-base.html').read_text()
def swap(old, new):
    global page
    assert page.count(old) == 1, (page.count(old), old)
    page = page.replace(old, new)

# Small hooks in the story script. Without arcade.js they do nothing.
swap("  function title(){\n", "  function title(story){\n")
swap("    progress.textContent = '';\n    show('wall', el('div', {class:'page title'},",
     "    progress.textContent = '';\n    if (!story && window.SCA.home) return window.SCA.home();\n    show('wall', el('div', {class:'page title'},")
swap("and you’ll never be asked to type anything.')));", "and you’ll never be asked to type anything.')), story && 'Home');")
swap("    if (homeBtn.textContent === 'Home') return title();",
     "    if (window.SCA.onHome && window.SCA.onHome()) return;\n    if (homeBtn.textContent === 'Home') return title();")
swap("leave.close(); if (game && game.replay)", "leave.close(); if (game && game.onDone) window.SCA.restart(); else if (game && game.replay)")
swap("    progress.textContent = (game.replay", "    progress.textContent = game.onDone ? '' : (game.replay")
swap("    const s = result.s, r = recallFor(s, seen);", "    if (game.onDone) return game.onDone(result.run.points, result);\n    const s = result.s, r = recallFor(s, seen);")
swap("  title();\n}\n\nif (typeof document", """  /* used by the arcade script below */
  function playStory(s, onDone){ game = {order:[s], replay:false, i:0, results:[], onDone}; incoming(); }
  window.SCA = {el, icon, show, title, sfx, store, shuffle, countUp, playStory, share, guard, calm, homeBtn, progress};
  title();
}

if (typeof document""")
css, js = (here / 'arcade.css').read_text(), (here / 'arcade.js').read_text()
calls = (here / 'calls.js').read_text()
assert '</' not in css and '</script' not in js + calls
swap('</style>', '</style>\n<style>\n' + css + '</style>')
swap('</script>\n</body>', '</script>\n<script>\n' + calls + '</script>\n<script>\n' + js + '</script>\n</body>')

# iPhone: home-screen app, no phone-number links, no text selection or callouts while swiping
swap("img-src data:", "img-src 'self' data:; manifest-src 'self'; worker-src 'self'")
swap('<meta name="theme-color"', '''<meta name="description" content="Scam or real? A fast arcade game that trains you to spot scam calls and texts.">
<meta property="og:title" content="Scam Call Arcade">
<meta property="og:description" content="Your phone won’t stop buzzing. Scam or real? You’ve got seconds.">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Scam Arcade">
<meta name="format-detection" content="telephone=no, email=no, address=no">
<link rel="apple-touch-icon" href="icon.png">
<link rel="manifest" href="app.webmanifest">
<meta name="theme-color"''')
swap('</head>', '''<style>
html{font-size:112.5%}
#progress{white-space:nowrap;font-size:.875rem;overflow:hidden;text-overflow:ellipsis;min-width:0}
@media (max-width:380px){html{font-size:106.25%}}
@media (max-height:700px){.boss{overflow-y:auto;gap:10px}.boss-top{gap:6px;flex:none}.boss .avatar,.boss .seal{width:52px;height:52px}.boss h1{font-size:1.6rem}.boss .lead,.boss .rows{font-size:.875rem}}
body{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;overscroll-behavior:none}
.copy{-webkit-user-select:text;user-select:text}
button,.ncard{touch-action:manipulation}
.ncard{touch-action:pan-y}
.bar{padding-left:max(16px,env(safe-area-inset-left));padding-right:max(16px,env(safe-area-inset-right))}
</style>
</head>''')
page += ''
swap('</script>\n</body>', '''</script>
<script>
/* offline after the first visit, when served over https */
if (typeof location !== 'undefined' && location.protocol === 'https:' && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
/* iOS Safari only unlocks sound from a touch */
document.addEventListener('touchend', () => { if (window.SCA) window.SCA.sfx.unlock(); }, {passive:true});
</script>
</body>''')
(here / 'index.html').write_text(page)
print('index.html', len(page.encode()), 'bytes')

# Hosted folder: the game plus what iPhone needs for a home-screen icon and offline play.
import hashlib, json, shutil
dist = here / 'dist'; dist.mkdir(exist_ok=True)
shutil.copy(here / 'index.html', dist / 'index.html')
shutil.copy(here / 'icon.png', dist / 'icon.png')
(dist / 'app.webmanifest').write_text(json.dumps({'name':'Scam Call Arcade', 'short_name':'Scam Arcade', 'start_url':'./', 'display':'standalone',
    'background_color':'#0b1433', 'theme_color':'#13275a', 'icons':[{'src':'icon.png', 'sizes':'512x512', 'type':'image/png'}]}))
version = hashlib.sha1(page.encode()).hexdigest()[:8]
(dist / 'sw.js').write_text("""const V = 'sca-%s', FILES = ['./', 'index.html', 'icon.png', 'app.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => e.respondWith(fetch(e.request).catch(() => caches.match(e.request, {ignoreSearch:true}))));
""" % version)
