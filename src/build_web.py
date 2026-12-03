"""구글 버전 화면(app.html)으로 GitHub Pages용 웹앱 파일을 만들어요.
index.html 하나로 직원용(기본)과 관리자용(?admin)을 같이 써요. manifest 두 개, sw.js, 아이콘.
"""
import json, os
from PIL import Image, ImageOps

EXEC = 'https://script.google.com/macros/s/AKfycby_7JZQupbgjxA8-wabNlNyE4qobDfIxnPx_vw8mIPCIdzoapAIU2YZsVb8uWeqBI2AqQ/exec'
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(HERE)   # 저장소 맨 위(GitHub Pages가 여기를 보여줘요)
os.makedirs(OUT, exist_ok=True)
src = open(os.path.join(HERE, 'dist', 'app.html'), encoding='utf-8').read()

old_gs = "function gs(fn) { const args = [].slice.call(arguments, 1); return new Promise((res, rej) => { const r = google.script.run.withSuccessHandler(res).withFailureHandler(rej); r[fn].apply(r, args); }); }"
assert old_gs in src
new_gs = """const API_URL = '%s';
async function gs(fn) {
  const args = [].slice.call(arguments, 1);
  let lastErr;
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: fn, args: args }) });
      const j = await r.json();
      if (!j.ok) throw Object.assign(new Error(j.error || '요청을 처리하지 못했어요'), { server: true });
      return j.result;
    } catch (e) { if (e.server) throw e; lastErr = e; await new Promise(r => setTimeout(r, 800)); }
  }
  throw lastErr;
}""" % EXEC
h = src.replace(old_gs, new_gs).replace('<base target="_top">\n', '')
h = h.replace("var PAGE = '__PAGE__';", "var PAGE = /[?&#]admin/.test(location.search + location.hash) ? 'admin' : '';")
assert "var PAGE = /" in h
h = h.replace('<title>디자인 물품 발주</title>', '<title>제롱 발주</title>')

head = """<script>(function () {
  var a = /[?&#]admin/.test(location.search + location.hash);
  var l = document.createElement('link'); l.rel = 'manifest'; l.href = a ? 'admin.webmanifest' : 'manifest.webmanifest'; document.head.appendChild(l);
  var m = document.createElement('meta'); m.name = 'apple-mobile-web-app-title'; m.content = a ? '발주 관리' : '제롱 발주'; document.head.appendChild(m);
  if (a) document.title = '발주 관리자';
})();</script>
<link rel="icon" type="image/png" href="favicon.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="theme-color" content="#ffffff">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
"""
vp = '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
assert vp in h
h = h.replace(vp, vp + head, 1)
sw = "<script>if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });</script>\n</body>"
i = h.rfind('</body>'); assert i > 0
h = h[:i] + sw + h[i + len('</body>'):]
open(OUT + '/index.html', 'w', encoding='utf-8').write(h)

icons = [
    {'src': 'icon-192.png', 'sizes': '192x192', 'type': 'image/png'},
    {'src': 'icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
    {'src': 'maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'},
]
def manifest(name, short, start, mid):
    return json.dumps({'id': mid, 'name': name, 'short_name': short, 'start_url': start, 'scope': './',
                       'display': 'standalone', 'background_color': '#ffffff', 'theme_color': '#ffffff',
                       'lang': 'ko', 'icons': icons}, ensure_ascii=False, indent=1)
open(OUT + '/manifest.webmanifest', 'w', encoding='utf-8').write(manifest('제롱쿠키 디자인 물품 발주', '제롱 발주', './', './'))
open(OUT + '/admin.webmanifest', 'w', encoding='utf-8').write(manifest('발주 관리자', '발주 관리', './?admin', './?admin'))

open(OUT + '/sw.js', 'w', encoding='utf-8').write("""const C = 'jerong-order-v1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', './index.html', './icon-192.png']).catch(() => {}))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});
""")

# 아이콘: 제롱쿠키 로고(흰 바탕 검정)
im = Image.open(os.path.join(HERE, 'screen', 'logo', 'jerong_logo.png')).convert('L')
crop = im.crop(ImageOps.invert(im).getbbox())  # 흰 여백 잘라내기
def icon(size, frac, name):
    bg = Image.new('RGB', (size, size), 'white')
    w = int(size * frac); hh = int(crop.height * w / crop.width)
    bg.paste(crop.resize((w, hh), Image.LANCZOS).convert('RGB'), ((size - w) // 2, (size - hh) // 2))
    bg.save(OUT + '/' + name, optimize=True)
icon(512, 0.72, 'icon-512.png'); icon(192, 0.72, 'icon-192.png'); icon(180, 0.74, 'apple-touch-icon.png')
icon(512, 0.6, 'maskable-512.png'); icon(64, 0.8, 'favicon.png')
print(sorted(os.listdir(OUT)))
