// 共通テスト漢字問題まとめ（PWA）：ネットにつながっていなくても開けるように、ページとアイコンを保存する。
// このファイルはルートに置く必要があるが、登録時の scope で漢字ページだけに効くようにしている。
const CACHE = "kyotsu-kanji-v1";
const PAGE = new URL("共通テスト漢字問題まとめ_2019-2026.html", self.location).href;
const ASSETS = [PAGE, "kyotsu-kanji.webmanifest", "kyotsu-kanji-icon-192.png", "kyotsu-kanji-icon-512.png", "kyotsu-kanji-apple-touch-icon.png"]
  .map(u => new URL(u, self.location).href);

self.addEventListener("install", e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())));

self.addEventListener("activate", e => e.waitUntil(
  caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith("kyotsu-kanji-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    // ページ：つながっていれば最新版を取りに行って保存し直す。つながらなければ保存した版を出す。
    e.respondWith(fetch(req.url, { cache: "no-cache" })
      .then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(PAGE, copy)); } return res; })
      .catch(() => caches.match(PAGE)));
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req)));
});
