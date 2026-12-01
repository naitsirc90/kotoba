/* Kotoba offline-first: retain previous caches until the new package is complete. */
const VERSION='3.1.20-lc002-lc009-20261201';
const CACHE='kotoba-shell-'+VERSION;
const ASSETS=[
  "./",
  "./LICENSE",
  "./README-LICENSES.txt",
  "./app.js",
  "./assets/data/learning-priority.json",
  "./assets/data/legacy-compat.json",
  "./assets/data/operational-eligibility.json",
  "./assets/data/vocabulary-v320.gz.part01",
  "./assets/data/vocabulary-v320.gz.part02",
  "./assets/data/vocabulary-v320.gz.part03",
  "./assets/data/vocabulary-v320.gz.part04",
  "./assets/data/vocabulary-v320.gz.part05",
  "./assets/data/vocabulary-v320.gz.part06",
  "./assets/data/vocabulary-v320.gz.part07",
  "./assets/data/vocabulary-v320.gz.part08",
  "./bootstrap.js",
  "./desktop.css",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./index.html",
  "./licenses/JAPANESE_WORDNET_NICT_LICENSE.txt",
  "./licenses/JLPT_DATA.txt",
  "./licenses/KOTOBA_3_1_17_LIVELLI_ATTRIBUZIONI.txt",
  "./licenses/KOTOBA_3_1_17_M2_PROVA_SOURCES.txt",
  "./licenses/KOTOBA_3_1_17_WIKTIONARY_REFERENCES.json",
  "./licenses/KOTOBA_3_1_20_LC_CREDITS.json",
  "./licenses/KOTOBA_3_1_6_SOURCES_AND_ATTRIBUTIONS.txt",
  "./licenses/KOTOBA_3_1_7_PRIORITY_SOURCE_NOTE.txt",
  "./licenses/KOTOBA_3_1_8_EXPERIENCE_NOTICE.txt",
  "./licenses/KOTOBA_3_1_9_PORTABILITY.txt",
  "./licenses/LEXICAL_SOURCES_2.7.6.txt",
  "./licenses/LICENSE-CC-BY-SA-4.0.txt",
  "./licenses/MULTIWORDNET_IT_CC_BY_3.0.txt",
  "./licenses/originals/FREEDICT-ITA-JPN-2025.11.23-HEADER.xml",
  "./licenses/originals/FREQUENCYWORDS-README.md",
  "./licenses/originals/JAPANESE-LANGUAGE-DATA-ATTRIBUTION.md",
  "./licenses/originals/JAPANESE_WORDNET_NICT_LICENSE.txt",
  "./licenses/originals/JLPT_DATA.txt",
  "./licenses/originals/KOTOBA_3_1_17_LIVELLI_ATTRIBUZIONI.txt",
  "./licenses/originals/KOTOBA_3_1_17_M2_PROVA_SOURCES.txt",
  "./licenses/originals/LEEDS-44998-LICENSE.md",
  "./licenses/originals/LEXICAL_SOURCES_2.7.6.txt",
  "./licenses/originals/LICENSE-CC-BY-SA-4.0.txt",
  "./licenses/originals/LICENSE-MIT-KOTOBA.txt",
  "./licenses/originals/MULTIWORDNET_IT_CC_BY_3.0.txt",
  "./licenses/originals/OMW-IWN-2.0-LICENSE.txt",
  "./licenses/originals/OMW-IWN-2.0-README-AND-CITATION.txt",
  "./licenses/originals/OMW-JA-2.0-CITATION.txt",
  "./manifest.webmanifest",
  "./styles.css",
  "./sw.js"
];
self.addEventListener('install',event=>{
  // No skipWaiting: an update must never replace the files mid-session.
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    try {
      await cache.addAll(ASSETS);
      for (const asset of ASSETS) {
        if (!(await cache.match(asset))) throw new Error('Asset offline mancante: '+asset);
      }
    } catch(error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('kotoba-shell-')&&k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin)return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const response=await cache.match(event.request,{ignoreSearch:true});
    if(response)return response;
    try{return await fetch(event.request);}catch(e){
      if(event.request.mode==='navigate')return (await cache.match('./index.html'))||Response.error();
      return Response.error();
    }
  })());
});
