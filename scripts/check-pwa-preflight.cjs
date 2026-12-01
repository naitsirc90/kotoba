#!/usr/bin/env node
'use strict';
// Exact release payload verified in Colab, 1 December 2026.
// A future release must replace this pinned manifest only after candidate QA.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const files={
  "LICENSE": "03ae56e1e61dd15d7f4739158044373a43bc34d6",
  "README-LICENSES.txt": "342fe70bc0dd75695f740fffd29a186495101c88",
  "app.js": "f4bb959ff70a6632ac6bcbfd5794cdfb9ba8a50d",
  "assets/data/learning-priority.json": "f50bd31db380b14aef61436433be84b9fa823581",
  "assets/data/legacy-compat.json": "a1830a5af033b5968f98b7d6f662ef13043e3aa2",
  "assets/data/operational-eligibility.json": "d83f8a7860d06fc293606bcd0a29fce704e8a22b",
  "assets/data/vocabulary-v320.gz.part01": "5a5ac5ca7849fe065377cb350cef0d27dfa80063",
  "assets/data/vocabulary-v320.gz.part02": "d27068741f01e8395c4ad778cf5daafc97d18c90",
  "assets/data/vocabulary-v320.gz.part03": "8835bd86b4c29ba04edb80ade48fad568c6b5a12",
  "assets/data/vocabulary-v320.gz.part04": "6e346cb6c5dfdd9a2eaeffc3f339fad5a5c3cffc",
  "assets/data/vocabulary-v320.gz.part05": "04dc843a805a80c6eadcb21107993a3411c5b1f9",
  "assets/data/vocabulary-v320.gz.part06": "74701fa3479cfe0ed85789e6a2c2a68e39e691ea",
  "assets/data/vocabulary-v320.gz.part07": "851a45c5bbc1d5d42e639d8db82914d0c65b8e3f",
  "assets/data/vocabulary-v320.gz.part08": "63c2f520580dac20b2a215af92930d7669bf8b1f",
  "bootstrap.js": "57bb739e1e6b6ff9b1629f82c61a3baa511860f3",
  "desktop.css": "0c6131f181eb1be1a241971ee0657dcf33fcf75c",
  "icons/icon-192.png": "0cc6e46d06ea899f80caf4f9b196140e0fb659d8",
  "icons/icon-512.png": "7dcb77870ea9dc37e4f0711c355a4117594f58f3",
  "index.html": "a6c428df8e21a4697bbdde68cf05d7e03ece2a87",
  "licenses/JAPANESE_WORDNET_NICT_LICENSE.txt": "df4e5545293257031f8c9c9da5af96f10873a7ab",
  "licenses/JLPT_DATA.txt": "370a67eddc4753c52198dfee8ae6f4ebdb89639b",
  "licenses/KOTOBA_3_1_17_LIVELLI_ATTRIBUZIONI.txt": "98c0e59b53d74b8df17731902f76a2532f4becea",
  "licenses/KOTOBA_3_1_17_M2_PROVA_SOURCES.txt": "76a5dc33cbb325fc75e74ec14f228dd8fa12a252",
  "licenses/KOTOBA_3_1_17_WIKTIONARY_REFERENCES.json": "d77fb21026a9a95176c7d703d358c6b8f826fbbb",
  "licenses/KOTOBA_3_1_20_LC_CREDITS.json": "90dd09a1f87bdf96a3516673dc846d0463682388",
  "licenses/KOTOBA_3_1_6_SOURCES_AND_ATTRIBUTIONS.txt": "6af5ed39b148f25c5a7a13bee21a726f11a81283",
  "licenses/KOTOBA_3_1_7_PRIORITY_SOURCE_NOTE.txt": "8545c584b95496522c9dd0b452d7a264a39d25be",
  "licenses/KOTOBA_3_1_8_EXPERIENCE_NOTICE.txt": "faf6db7ec21cd616bfd70331e61f6d1bb4ad088c",
  "licenses/KOTOBA_3_1_9_PORTABILITY.txt": "1e684dd1e9b2a57526f08b34db1609bb35e75193",
  "licenses/LEXICAL_SOURCES_2.7.6.txt": "7ad76184b92d580e0903195677e7356bb5a03d7f",
  "licenses/LICENSE-CC-BY-SA-4.0.txt": "edfdf646da6e556a479181e785d9565da2acfd0a",
  "licenses/MULTIWORDNET_IT_CC_BY_3.0.txt": "6bf7580fea3acc8b9ced20916ac399e3ee8b4742",
  "licenses/originals/FREEDICT-ITA-JPN-2025.11.23-HEADER.xml": "a110efdfb24b898436cefa7b986157f4636d83c9",
  "licenses/originals/FREQUENCYWORDS-README.md": "948748cce594833dbba2447952bf3348e2cc8ac6",
  "licenses/originals/JAPANESE-LANGUAGE-DATA-ATTRIBUTION.md": "8990d9a68f58921866d63e71e0a9f4599717daf8",
  "licenses/originals/JAPANESE_WORDNET_NICT_LICENSE.txt": "df4e5545293257031f8c9c9da5af96f10873a7ab",
  "licenses/originals/JLPT_DATA.txt": "370a67eddc4753c52198dfee8ae6f4ebdb89639b",
  "licenses/originals/KOTOBA_3_1_17_LIVELLI_ATTRIBUZIONI.txt": "98c0e59b53d74b8df17731902f76a2532f4becea",
  "licenses/originals/KOTOBA_3_1_17_M2_PROVA_SOURCES.txt": "76a5dc33cbb325fc75e74ec14f228dd8fa12a252",
  "licenses/originals/LEEDS-44998-LICENSE.md": "caaf2383ba64e2c7eba28b795e5c4b9b77b8a54c",
  "licenses/originals/LEXICAL_SOURCES_2.7.6.txt": "7ad76184b92d580e0903195677e7356bb5a03d7f",
  "licenses/originals/LICENSE-CC-BY-SA-4.0.txt": "edfdf646da6e556a479181e785d9565da2acfd0a",
  "licenses/originals/LICENSE-MIT-KOTOBA.txt": "03ae56e1e61dd15d7f4739158044373a43bc34d6",
  "licenses/originals/MULTIWORDNET_IT_CC_BY_3.0.txt": "6bf7580fea3acc8b9ced20916ac399e3ee8b4742",
  "licenses/originals/OMW-IWN-2.0-LICENSE.txt": "c752ca1ec631817d6a5b78a02242130ade9d6294",
  "licenses/originals/OMW-IWN-2.0-README-AND-CITATION.txt": "91d475c7521f90ca50c3978c27209679f3425bf0",
  "licenses/originals/OMW-JA-2.0-CITATION.txt": "4490b78f785b1e16c4e329221c697cf132cbf2c3",
  "manifest.webmanifest": "a503a8f2704212288ab84ee49a00295f13756cd0",
  "styles.css": "6de0ff89c1666653b4adbbefd637a4c298357389",
  "sw.js": "6d27196be8b0d522a8ea938cde7e2b4f35398ed3"
};
const holdIds=["jmdict-1002590-3","jmdict-1002980-17","jmdict-1003450-5","jmdict-1004590-3","jmdict-1115100-1","jmdict-1132570-2","jmdict-1240825-2","jmdict-1312070-3"];
const obsolete=["assets/data/vocabulary.json","assets/data/vocabulary-v318.gz.part01","assets/data/vocabulary-v318.gz.part02","assets/data/vocabulary-v318.gz.part03","assets/data/vocabulary-v318.gz.part04","assets/data/vocabulary-v318.gz.part05","assets/data/vocabulary-v318.gz.part06","assets/data/vocabulary-v318.gz.part07","assets/data/vocabulary-v318.gz.part08"];
const read=p=>fs.readFileSync(path.join(root,p));
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const blob=b=>crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const parts=Array.from({length:8},(_,i)=>'assets/data/vocabulary-v320.gz.part'+String(i+1).padStart(2,'0'));
function checkLocal(){
  assert.equal(Object.keys(files).length,50);
  for(const [p,h] of Object.entries(files))assert.equal(blob(read(p)),h,'Candidate blob mismatch '+p);
  for(const p of obsolete)assert.ok(!fs.existsSync(path.join(root,p)),'Obsolete public corpus '+p);
  assert.ok(fs.existsSync(path.join(root,'.nojekyll')),'Static license assets must not be transformed by Jekyll');
  const sw=read('sw.js').toString('utf8'),boot=read('bootstrap.js').toString('utf8'),app=read('app.js').toString('utf8');
  const assets=JSON.parse(sw.match(/const ASSETS=\s*(\[[\s\S]*?\]);/)[1]);
  assert.deepEqual([...assets].sort(),['./',...Object.keys(files).map(p=>'./'+p)].sort());
  assert.match(sw,/3\.1\.20-lc002-lc009-20261201/);assert.ok(!sw.includes('skipWaiting('));
  assert.match(boot,/kotoba-pwa-progress-v1/);assert.match(boot,/DecompressionStream\('gzip'\)/);
  assert.match(app,/const KOTOBA_RELEASE = '3\.1\.20'/);
  assert.match(app,/nihongo-vocab-mvp-state-v1/);
  const gz=Buffer.concat(parts.map(read));
  assert.equal(hash(gz),'3ead2fdc9dba5cbf9b7d93171b529a3104d6ce636aba6949a3d614481f069df8');
  const raw=zlib.gunzipSync(gz);assert.equal(hash(raw),'483c3343831648cbd135f85729b332748c69a66932a2be0c0b2198853c1dff81');
  const d=JSON.parse(raw),by=new Map(d.entries.map(e=>[e.id,e]));
  assert.equal(d.entries.length,24538);assert.equal(by.size,24538);
  assert.equal(d.entries.filter(e=>e.exampleJapanese&&e.exampleItalian).length,21010);
  assert.equal(d.meta.releaseCandidateVersion,'3.1.20');
  assert.equal(d.meta.releaseCandidateSourceXMLSHA256,'8e1c2077467b19554cfeb6def63a7bebfca0e81fe831a13706c24fe062f03d20');
  assert.deepEqual([...d.meta.releaseContentWithheldIds].sort(),[...holdIds].sort());
  assert.equal(d.meta.storeReleaseAuthorized,false);
  for(const id of holdIds){const e=by.get(id);assert.ok(e&&e.releaseContentWithheld===true&&e.studyEnabled===false);assert.equal(e.japanese,'');assert.equal(e.kana,'');assert.equal(e.italian.length+e.alternativeItalian.length+e.alternativeJapanese.length,0);assert.ok(!e.exampleJapanese&&!e.exampleItalian);}
  const eligible=JSON.parse(read('assets/data/operational-eligibility.json'));assert.equal(eligible.blockedIdList.length,68);for(const id of eligible.blockedIdList)assert.ok(by.has(id));
  const cb=read('licenses/KOTOBA_3_1_20_LC_CREDITS.json');
  assert.equal(hash(cb),'23c386002c78184ff8e4e86679af79affa702c22ac5c66573c98ba6388d29229');
  const c=JSON.parse(cb);assert.equal(Object.keys(c.entries).length,6688);assert.ok(holdIds.every(id=>!Object.hasOwn(c.entries,id)));assert.deepEqual([...c.withheld_content_ids].sort(),[...holdIds].sort());
  const w=JSON.parse(read('licenses/KOTOBA_3_1_17_WIKTIONARY_REFERENCES.json'));assert.ok(w.records.every(e=>!holdIds.includes(e.id)));
  console.log('PASS exact 3.1.20 payload: 50 files, 51 precache assets, 24538 IDs, 21010 example pairs, 8 content-free holds, 68 M3 blocks; store remains blocked.');
}
async function checkLive(){
  const base='https://naitsirc90.github.io/kotoba/';
  const get=async p=>{const r=await fetch(base+p+'?verify='+(process.env.GITHUB_SHA||'manual')+'-'+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(30000)});return {status:r.status,bytes:Buffer.from(await r.arrayBuffer())};};
  let ready=false;
  for(let i=0;i<24;i++){try{const r=await get('sw.js');if(r.status===200&&blob(r.bytes)===files['sw.js']){ready=true;break;}}catch(e){console.log('Deployment probe:',e.message);}await new Promise(r=>setTimeout(r,10000));}
  assert.ok(ready,'Published worker is not the pinned 3.1.20 worker');
  const entries=Object.entries(files);
  for(let i=0;i<entries.length;i+=6)await Promise.all(entries.slice(i,i+6).map(async([p,h])=>{const r=await get(p);assert.equal(r.status,200,p);assert.equal(blob(r.bytes),h,'Published bytes differ '+p);console.log('PASS LIVE',p);}));
  for(const p of obsolete){const r=await get(p);assert.equal(r.status,404,'Old lexical URL still accessible '+p);}
  console.log('PASS LIVE Kotoba 3.1.20: all 50 files match; all 9 obsolete lexical URLs return 404.');
}
(async()=>{checkLocal();if(process.argv.includes('--live'))await checkLive();})().catch(e=>{console.error(e);process.exitCode=1;});
