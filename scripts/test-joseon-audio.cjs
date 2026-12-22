const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),cp=require('node:child_process'),ts=require('typescript');
const d=fs.mkdtempSync(path.join(os.tmpdir(),'joseon-audio-'));
try {
 for(const p of ['mystery-audio','mystery-content'])fs.writeFileSync(path.join(d,p+'.js'),ts.transpileModule(fs.readFileSync('lib/'+p+'.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)
 const {mysteryAudio,mysteryEffect}=require(path.join(d,'mystery-audio.js')), {STORIES}=require(path.join(d,'mystery-content.js'));
 const ancient=new Set(),modern=new Set();
 function add(set,o){for(const v of Object.values(o))if(v)set.add(v)}
 for(const g of ['binyeo','muyeon']){
  const set=g==='binyeo'?ancient:modern;
  add(set,mysteryAudio(g,-1,undefined,false,false));
  STORIES[g].chapters.forEach((ch,i)=>{
   const a=mysteryAudio(g,i,ch.sound,ch.music,false);
   add(set,a);
   assert.equal(!!a.score,ch.music,'music flag mismatch '+g+' '+i)
   if(g==='binyeo')assert(a.ambience.startsWith('/mystery/joseon/'))
   else {assert.equal(a.ambience,'/mystery/'+ch.sound+'.mp3');assert.equal(a.score,ch.music?'/mystery/muyeon-score.mp3':null)}
   for(const r of ['J','Y'])for(const c of ch[r].clues)set.add(mysteryEffect(g,'find',c.kind));
  });
  add(set,mysteryAudio(g,6,undefined,false,true));for(const k of ['shock','solve'])set.add(mysteryEffect(g,k))
 }
 assert.equal(ancient.size,20);assert(![...ancient].some(p=>modern.has(p)));
 for(const x of modern)assert(fs.statSync('public'+x).size>1000);
 const hash=p=>crypto.createHash('sha256').update(fs.readFileSync('public'+p)).digest('hex');
 const oldHashes=new Set([...modern].map(hash));
 const newHashes=new Set();
 for(const p of ancient) {
  const h=hash(p);assert(!oldHashes.has(h)&&!newHashes.has(h));newHashes.add(h)
  const info=JSON.parse(cp.execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json','public'+p]));
  const stream=info.streams[0];assert.equal(stream.codec_name,'mp3');assert.equal(stream.channels,2);assert.equal(stream.sample_rate,'32000');
  const dur=Number(info.format.duration);assert(dur>1.9&&dur<57);
  const raw=cp.execFileSync('ffmpeg',['-v','error','-i','public'+p,'-f','f32le','-'],{maxBuffer:32*1024*1024});
  let sq=0,peak=0,n=0;for(let i=0;i<raw.length;i+=4){const x=raw.readFloatLE(i);assert(Number.isFinite(x));peak=Math.max(peak,Math.abs(x));sq+=x*x;n++}
  const rms=20*Math.log10(Math.sqrt(sq/n));
  assert(peak<.93&&rms> -36&&rms< -12,p+' peak '+peak+' rms '+rms);console.log(p,'duration',dur.toFixed(1),'rms',rms.toFixed(1),'peak',peak.toFixed(3))
 }
 console.log('PASS: 20 distinct stereo Joseon audio assets; correct stage music on/off; no overlap; modern routes unchanged.')
}finally{fs.rmSync(d,{recursive:true,force:true})}
