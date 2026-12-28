const Store={db:null,
open(){return new Promise(res=>{try{const r=indexedDB.open('kirana',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>{this.db=r.result;res()};r.onerror=()=>res()}catch(e){res()}})},
run(mode,fn){return new Promise(res=>{if(!this.db)return res();const t=this.db.transaction('kv',mode),q=fn(t.objectStore('kv'));t.oncomplete=()=>res(q.result);t.onerror=()=>res()})},
get(k){return this.run('readonly',s=>s.get(k))},set(k,v){return this.run('readwrite',s=>s.put(v,k))},clear(){return this.run('readwrite',s=>s.clear())},
settings:{music:false,sfx:true,vol:.6,vib:true,dark:false,preview:true},
load(){try{Object.assign(this.settings,JSON.parse(localStorage.kj||'{}'))}catch(e){}},
save(){try{localStorage.kj=JSON.stringify(this.settings)}catch(e){}}};
