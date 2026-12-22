const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),ts=require('typescript'),{DatabaseSync}=require('node:sqlite'),{randomUUID,randomBytes}=require('node:crypto')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'signal-api-'))
const sql=new DatabaseSync(':memory:');sql.exec(fs.readFileSync('drizzle/0000_tearful_hairball.sql','utf8'))
global.__qaDB={prepare(q){const s=sql.prepare(q);return{bind(...args){return{async run(){const r=s.run(...args);return {meta:{changes:Number(r.changes)}}},async first(){return s.get(...args)||null}}}}}}
for(const [src,out] of [['lib/signal6-content.ts','signal6-content'],['lib/signal6.ts','signal6'],['lib/cases.ts','cases'],['app/api/room/route.ts','route']]){
 const source=fs.readFileSync(src,'utf8').replaceAll('@/lib/','./').replace("import {env} from 'cloudflare:workers'","const env=global.__qaDB?{DB:global.__qaDB}:{}")
 fs.writeFileSync(path.join(dir,out+'.js'),ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText)
}
const {POST}=require(path.join(dir,'route.js'))
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',make=()=>({code:Array.from(randomBytes(8),a=>alphabet[a%32]).join(''),token:randomUUID(),role:'J',love:true,edition:6})
async function send(s,op,stage,val){const response=await POST(new Request('http://localhost/api/room',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...s,op,id:randomUUID(),stage,val})}));return{status:response.status,...await response.json()}}
;(async()=>{
 let host=make(),guest={...host,token:randomUUID(),role:'Y'},h=await send(host,'create'),g=await send(guest,'join')
 assert.equal(h.status,200);assert.equal(g.status,200);assert.equal(g.me,'Y')
 h=await send(host,'cast',-2,'0');g=await send(guest,'poll')
 assert.equal(h.renew.id,0);assert.equal(g.renew.id,-1);assert.equal(g.renew.gender,'F');assert(!('peer' in g.renew))
 assert.equal((await send(guest,'cast',-2,'1')).status,400)
 assert.equal((await send({...host,token:randomUUID(),role:'Y'},'poll')).status,403)
 g=await send(guest,'cast',-2,'5');assert.equal(g.renew.id,5)
 await send(host,'ready',-2);g=await send(guest,'ready',-2);assert.equal(g.stage,0)
 assert.equal((await send(host,'signal',0,JSON.stringify({target:1,option:'tea'}))).status,400)
 const total=g.renew.phaseCount;for(let k=0;k<total;k++){
  h=await send(host,'poll');g=await send(guest,'poll');assert.equal(h.stage,k);assert.equal(g.stage,k)
  const p=h.renew.phase,cv=(v,a)=>{const target=p.kind==='inspect'||p.kind==='final'?-1:p.kind==='reply'?(v.renew.targets[0]??-1):a;return JSON.stringify({target,option:p.kind==='final'?'seal':p.kind!=='inspect'&&target<0?'skip':p.opts[0].id,susM:-1,susF:-1})}
  h=await send(host,'signal',k,cv(h,4));assert.equal(h.status,200)
  g=await send(guest,'poll');assert.equal(g.stage,k);assert.equal(g.renew.mine,null);assert(!('final' in g.renew));assert.deepEqual(g.done,[])
  g=await send(guest,'signal',k,cv(g,2));assert.equal(g.status,200);assert.equal(g.stage,k+1)
 }
 h=await send(host,'poll');assert.equal(h.stage,total);assert.deepEqual(h.renew.final.players,[0,5]);assert.equal(h.renew.final.partner,-1)
 console.log('SQLite-backed route: separate tokens, complete revised schedule, private choice, invalid matching, final revelation passed')
 for(const hospital of [false,true]){const s={...make(),love:false,hospital,solo:true},r=await send(s,'create');assert.equal(r.status,200);assert.equal(r.hospital,hospital);assert.equal(r.stage,-1);const next=await send(s,'ready',-1);assert.equal(next.stage,0);assert(next.task);console.log('DHC original route:',hospital?'hospital':'university','PASS')}
 sql.close();fs.rmSync(dir,{recursive:true,force:true})
})().catch(e=>{console.error(e);process.exitCode=1})
